// env -u DISPLAY node tests/transitions.mjs [dev URL or standalone HTML] [--low]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const input=process.argv.slice(2).find(x=>!x.startsWith('--'))||'http://127.0.0.1:4188/'
const url=/^(https?|file):/.test(input)?new URL(input):pathToFileURL(input)
url.searchParams.set('seed','FOOT-LIGHTS')
url.searchParams.set('lang','en')
if(process.argv.includes('--low'))url.searchParams.set('low','')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({offline:url.protocol==='file:',viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000})
 await page.waitForFunction(()=>window.midnight?.ready)

 // Queue a scroll, then remove the wall before the browser delivers it.
 await page.evaluate(async()=>{
   for(let i=0;i<3;i++){
     await midnight.act('library')
     await midnight.act('lib-page','1')
     await midnight.act('close')
     await midnight.act('guide')
     await midnight.act('close')
     await new Promise(requestAnimationFrame)
   }
 })
 // Back must win even if the portraits for Redraw arrive afterwards.
 const state=await page.evaluate(async()=>{
   const a=midnight
   await a.act('new')
   const redraw=a.act('code')
   await a.act('home')
   await redraw
   return [a.place,a.g,a.dialog,!!document.querySelector('.station-menu')]
 })
 assert.deepEqual(state,['home',null,'',true])

 // Hold the first battle load across an actual orientation change. This
 // also exercises offline play, where browser network throttling is inert.
 await page.evaluate(async()=>{
   const a=midnight
   await a.act('new')
   await a.act('select',String(a.g.choices[0]))
   await a.act('confirm')
   a.gate.skip()
   const unit=a.g.players[0].shop.find(c=>c.kind==='u')
   await a.act('take',unit.uid)
   await a.act('take',unit.uid)
   const world=a.world,ready=world.ready
   world.ready=async function(...args){
     const result=ready.apply(this,args)
     if(args[2]){
       delete this.ready
       await new Promise(resolve=>{window.releaseBattle=resolve})
     }
     return result
   }
   window.battle=a.act('battle')
 })
 await page.waitForFunction(()=>window.releaseBattle)
 await page.setViewportSize({width:540,height:960})
 await page.waitForFunction(()=>midnight.v.narrow)
 const battle=await page.evaluate(async()=>{
   window.releaseBattle()
   await window.battle
   const {place,world,v,combat}=midnight
   if(!combat.paused)await midnight.act('playPause')
   return [place,world.real,world.combat,world.layout.battle,world.v===v,combat.active]
 })
 assert.deepEqual(battle,['battle',!url.searchParams.has('low'),true,true,true,true])
 assert.equal(await page.evaluate(()=>midnight.prefs.cam),1)
 const camera=page.locator('[data-act="cam"]')
 for(const [lang,modes] of [[1,['Close-up','Fixed','Steady']],[0,['特写','固定','平稳']]]){
   if(!lang)await page.evaluate(()=>midnight.act('language'))
   for(const [i,label] of modes.entries()){
     if(i===1)await page.keyboard.press('v')
     else await camera.click()
     const [cam,toast]=await page.evaluate(()=>[midnight.prefs.cam,document.querySelector('#toast').textContent])
     assert.equal(cam,[2,0,1][i])
     assert.ok(toast.includes(label),toast)
     assert.ok((await camera.getAttribute('aria-label')).includes(label+' → '+modes[(i+1)%3]))
   }
 }
 if(battle[1]){
   // The first Light frame needs its own plate. A resize during that load
   // must leave a paused battle at the same point with working card hits.
   const time=await page.evaluate(async()=>{
     const a=midnight
     await a.act('settings')
     const start=a.combat.time
     const change=a.act('pref','quality/0')
     a.resize()
     await change
     return start
   })
   await page.waitForFunction(()=>midnight.world.v===midnight.v&&midnight.world.key)
   const paused=await page.evaluate(async()=>{
     const a=midnight
     await a.act('close')
     return [a.world.real,a.combat.paused,a.combat.time,!!document.querySelector('.card-hit')]
   })
   assert.deepEqual(paused,[false,true,time,true])
 }
 await page.evaluate(async()=>{
   await midnight.act('skipFight')
   await midnight.act('nextTurn')
 })
 assert.deepEqual(await page.evaluate(()=>[midnight.place,midnight.world.combat,midnight.table.open]),['shop',false,true])
 assert.deepEqual(errors,[])
 console.log('Transitions passed. Archive scroll, draft cancellation, battle rotation, camera controls and next turn.')
}finally{await browser.close()}
