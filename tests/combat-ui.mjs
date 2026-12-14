// env -u DISPLAY node tests/combat-ui.mjs [dist/MidnightTavern.html or dev URL]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {setting} from '../src/logic/location.js'
import {Archive} from '../src/archive.js'
import {advance,battle,buy,heroes,lobby,order,play,replay,start,venues,worth} from '../src/logic/game.js'

const input=process.argv[2]||'http://127.0.0.1:4188/?low'
const base=/^(https?|file):/.test(input)?new URL(input):pathToFileURL(input)
const archive=new Archive(null)
const desktop={width:1280,height:720}
const phone={width:390,height:844}

// Play all eight seats up to our last fight. Import through Settings so that the
// browser has to validate the archive and reconstruct its own combat timeline.
function lastFight(venue,seed){
 const g=lobby({seed,venue})
 assert(start(g))
 while(g.round<=120){
   assert(battle(g,true))
   if(g.players[0].place)return g
   assert(advance(g))
 }
 assert.fail('No final placement for '+g.seed)
}

function matchForControls(venue){
 // The controls exercise two full boards and post-elimination spectating.
 // AI balance changes which seats reach the final duel in a given lobby.
 for(let n=0;n<32;n++){
   const g=lastFight(venue,'MT-'+venue+(n?'-'+n:''))
   if(venue!==0)return g
   const {input}=replay(g.last)
   if(g.champion===-1&&g.players[0].place>1&&input.sides.every(p=>p.board.length===7))return g
 }
 assert.fail('No spectator match with two full boards')
}

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
async function suite(webgl,locations){
 const url=new URL(base)
 url.searchParams.set('lang','en')
 url.searchParams.set('seed','MT-opening')
 if(webgl)url.searchParams.delete('low')
 else url.searchParams.set('low','')
 const page=await browser.newPage({viewport:desktop,hasTouch:true,deviceScaleFactor:webgl?.65:1})
 page.setDefaultTimeout(webgl?45000:15000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))})
 const el=selector=>page.locator(selector)
 const button=(act,id)=>el('[data-act="'+act+'"]'+(id==null?'':'[data-id="'+id+'"]'))
 const ready=()=>page.waitForFunction(()=>window.midnight?.ready&&!window.midnight.busy)
 const click=async(act,id)=>{await button(act,id).click();await ready()}
 const resize=async size=>{
   await page.setViewportSize(size)
   await page.waitForFunction(()=>midnight.world.v.W===innerWidth&&midnight.world.v.H===innerHeight)
 }
 const moment=()=>page.evaluate(()=>{
   const c=midnight.combat
   return {time:c.time,paused:c.paused,frame:c.pose.f.i,progress:c.time/c.duration}
 })
 async function load(g){
   await click('settings')
   const [picker]=await Promise.all([page.waitForEvent('filechooser'),click('readSave')])
   await picker.setFiles({name:g.seed+'.json',mimeType:'application/json',buffer:Buffer.from(archive.pack(g))})
   await button('playPause').waitFor()
   await ready()
 }
 async function checkFight(g){
   const m=g.last.clashes[g.last.view]
   assert.deepEqual(await page.evaluate(()=>{
     const {combat:c,world:w}=midnight
     return [w.real,w.venue,c.round,c.game.input.seed,c.game.watch,c.game.opponent]
   }),[webgl,g.venue,g.round,m.input.seed,...m.ids])
   assert.equal(await el('.guest').count(),8)
   assert.equal(await el('.guest.fallen').count(),8-g.last.count)
   assert.equal(await el('.round-mark b').textContent(),'Turn '+g.round)
   for(const [i,side] of m.input.sides.entries()){
     assert.equal(await button('combatHero',i).getAttribute('aria-label'),heroes[side.hero].name[1])
   }
   assert.equal(await el('.phantom').count(),Number(m.input.ghost))
 }
 async function checkOutcome(g){
   const {winner,dmg,input,overtime}=g.last.clashes[g.last.view]
   const text=winner<0?'Draw':input.sides[winner].i===0?'Victory':
     g.last.watch===0?'Defeat':heroes[input.sides[winner].hero].name[1]+' wins'
   assert.equal(await el('.round-outcome h2').textContent(),text)
   assert.equal(await el('.scrub').inputValue(),'1000')
   for(const [i,p] of input.sides.entries()){
     if(i===1&&input.ghost){
       assert.equal(await el('.duel-1 .hero-vitals').getAttribute('data-pair'),'ghost')
       assert.equal(await el('.duel-1 .hero-vitals').textContent(),'Ghost')
       if(winner===0)assert.match(await el('.round-outcome p').textContent(),/Ghost defeated/)
       continue
     }
     const loss=(winner===1-i?dmg:0)+overtime
     const hp=Math.max(0,p.hp-Math.max(0,loss-p.armor))
     const armor=Math.max(0,p.armor-loss)
     assert.equal(await el('.duel-'+i+' .hero-vitals').getAttribute('data-pair'),hp+','+armor)
   }
   assert.equal(await button('spectate').count(),Number(g.champion===-1&&g.players[0].place>1))
 }
 async function controls(g){
   const {input,f}=replay(g.last)
   await click('playPause')
   const paused=await moment()
   assert(paused.paused)
   for(const speed of [1.5,2,3,.5,1]){
     await click('playSpeed')
     assert.equal(await button('playSpeed').textContent(),speed+'×')
   }
   const camera=()=>button('cam').getAttribute('aria-label')
   const initial=await camera()
   await click('cam')
   const changed=await camera()
   assert.notEqual(initial,changed)
   await click('language')
   assert.equal(await button('skipFight').textContent(),'跳过')
   assert.equal(await el('html').getAttribute('lang'),'zh-Hans')
   await click('language')
   assert.deepEqual(await moment(),paused)

   const r=await el('.scrub').boundingBox()
   await page.mouse.move(r.x+r.width*.2,r.y+r.height/2)
   await page.mouse.down()
   await page.mouse.move(r.x+r.width*.5,r.y+r.height/2,{steps:4})
   await page.mouse.up()
   assert(Math.abs((await moment()).progress-.5)<.015)
   await click('openLog')
   assert.equal(await button('jumpLog').count(),f.seq.length)
   await click('jumpLog',0)
   await el('.vs-intro').waitFor()
   assert.equal(await el('.first-move').textContent(),heroes[input.sides[f.first].hero].name[1]+' goes first')
   assert.equal(await el('.card-hit').count(),14)
   await click('stepForward')
   assert.equal((await moment()).frame,1)
   await page.keyboard.press('ArrowLeft')
   assert.equal((await moment()).frame,0)
   const hit=f.seq.findIndex(e=>e.type==='hit')
   assert(hit>0)
   await click('openLog')
   await click('jumpLog',hit)
   const before=await moment()
   assert.equal(before.frame,hit)
   assert(before.paused)
   assert(await el('.vs-intro').isHidden())
   await resize(phone)
   assert.deepEqual(await moment(),before)
   await button('stepForward').tap()
   assert.equal((await moment()).frame,hit+1)
   await button('stepBack').tap()
   assert.deepEqual(await moment(),before)
   await resize(desktop)
   await click('playPause')
   await page.waitForFunction(t=>midnight.combat.time>t,before.time)
   await page.reload()
   await ready()
   await click('resume')
   await checkFight(g)
   assert.equal(await camera(),changed)
   await click('skipFight')
   await checkOutcome(g)
   await click('rewatch')
   await page.waitForFunction(()=>!midnight.combat.paused&&midnight.combat.time>0)
   assert((await moment()).progress<.5)
   await checkFight(g)
 }
 // Also start a match without a fixture, let combat finish on its own and
 // verify that reloading the autosave advances to the same second turn.
 async function opening(){
   const seed=url.searchParams.get('seed'),g=lobby({seed,venue:setting(seed).number})
   assert(start(g))
   const p=g.players[0]
   assert(buy(g,p,0))
   assert(play(g,p,0))
   assert(battle(g))
   await click('new')
   await click('select',p.hero)
   await click('confirm')
   await el('.hit-shop').first().click()
   await el('.hit-hand').first().click()
   await click('battle')
   await checkFight(g)
   await button('nextTurn').waitFor()
   await checkOutcome(g)
   await resize(phone)
   await checkOutcome(g)
   await button('nextTurn').tap()
   await ready()
   assert(advance(g))
   await button('battle').waitFor()
   await page.reload()
   await ready()
   await click('resume')
   await button('battle').waitFor()
   assert.deepEqual(await page.evaluate(()=>{
     const {g}=midnight
     const p=g.players[0]
     return [g.phase,g.round,p.hp,p.armor,p.board.map(c=>c.id),p.shop.map(c=>c.id),g.tape.length]
   }),['shop',2,p.hp,p.armor,p.board.map(c=>c.id),p.shop.map(c=>c.id),1])
   console.log('Live draft, automatic outcome, mobile next turn and autosave passed')
 }
 async function standings(g){
   assert(advance(g))
   assert.equal(g.phase,'end')
   await click('nextTurn')
   await el('.last-wrap').waitFor()
   const ranked=order(g)
   assert.equal(await el('.last-rank.gold').count(),1)
   assert.equal(await el('.last-rank.self').getAttribute('data-id'),'0')
   assert.equal(await el('.last-result.champion').count(),Number(g.champion===0))
   assert.deepEqual(await el('.last-rank').evaluateAll(rows=>rows.map(row=>[
     +row.dataset.id,row.querySelector('.rank-name b').textContent,
     row.querySelectorAll('.rank-row>span').length,row.querySelectorAll('.rank-minion').length
   ])),ranked.map(p=>[p.i,heroes[p.hero].name[1],7,p.board.length]))
   assert.deepEqual(await page.evaluate(()=>{
     const {g,ar}=midnight
     return [g.champion,g.round,g.players.map(p=>p.place),g.players.filter(p=>p.hp>0).map(p=>p.i),!!ar.active()]
   }),[g.champion,g.round,g.players.map(p=>p.place),[g.champion],false])
   assert.equal(+(await el('.last-rank.gold .rank-stage').textContent()),worth(ranked[0]))
   await click('scout',g.champion)
   assert.equal(await el('.scout-unit').count(),ranked[0].board.length)
   await page.keyboard.press('Escape')
   await click('home')
   assert.equal(await button('resume').count(),0)
 }
 try{
   await page.goto(url.href)
   await ready()
   for(const venue of locations){
     const g=matchForControls(venue)
     await load(g)
     await checkFight(g)
     if(venue===0)await controls(g)
     if(webgl){
       await click('openLog')
       await click('jumpLog',replay(g.last).f.seq.findIndex(e=>e.type==='hit'))
       assert(await page.evaluate(()=>{
         const w=midnight.world
         return !w.renderer.getContext().isContextLost()&&w.renderer.info.render.triangles>0
       }))
     }
     await click('skipFight')
     await checkOutcome(g)
     if(venue===0){
       assert(g.champion===-1&&g.players[0].place>1)
       while(g.champion===-1){
         assert(advance(g,true))
         await click('spectate')
         await checkFight(g)
         await click('skipFight')
         await checkOutcome(g)
       }
     }
     await standings(g)
     assert.deepEqual(errors,[])
     console.log(venues[venue][1],webgl?'WebGL':'2D','passed, place',g.players[0].place,'after',g.round,'turns')
   }
   if(!webgl)await opening()
   assert.deepEqual(errors,[])
 }catch(e){
   console.error('Browser errors',errors)
   throw e
 }finally{await page.close()}
}
try{
 await suite(false,[0,1,2,3,4])
 await suite(true,[5])
}finally{await browser.close()}
