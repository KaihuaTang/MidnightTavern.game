// End-to-end normal game. No fixtures, state writes, imported files, hidden
// actions, or automatic recruit on the user seat. The independent engine
// supplies the expected receipt for each click as well as the final table.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import * as G from '../src/logic/game.js'
import {drawVenue} from '../src/logic/location.js'
import {Archive} from '../src/archive.js'
import {createHash} from 'node:crypto'
const flags=process.argv.slice(2)
// The default seed covers a full board, a Triple, a sale, spells, a
// Discover, all tavern tiers, a fifth-turn restart and elimination.
const seed=flags.find(x=>x.startsWith('MT-'))||'MT-21178'
const cardValue=c=>c.kind==='u'?c.a+c.h+2*c.k.length+2*G.rank(c)+(c.gold?9:0):1
const best=(list,score)=>list.reduce((k,c,i)=>score(c,i)>(k<0?-Infinity:score(list[k],k))?i:k,-1)
const seal=c=>[c.kind,c.id,c.uid,!!c.gold,c.a??0,c.h??0,c.k??'']
function receipt(p){
 return [p.hp,p.armor,p.gold,p.tier,p.upgrade,p.frozen,...[p.shop,p.hand,p.board,p.powers].map(a=>a.map(seal)),p.pending.map(x=>x.options.map(seal))]
}
function scoreOffer(p,c){
 return cardValue(c)+(c.kind==='u'?[0,6,200][G.owned(p,c.id).length]||0:0)
}
function walk(seed){
 const g=G.lobby({seed,venue:drawVenue(seed)})
 assert(G.start(g))
 const p=g.players[0],turns=[]
 while(g.phase==='shop'){
   const commands=[],round=g.round
   const command=(op,...args)=>{
     const before=receipt(p)
     assert.ok(G[op](g,p,...args),op+' '+args.join())
     commands.push({op,args,before,after:receipt(p)})
   }
   let budget=84,upgraded=false,rolls=0
   const sellOne=()=>command('sell',best(p.board,c=>-cardValue(c)))
   while(budget-->0){
      if(p.pending.length){
        command('choose',best(p.pending[0].options,c=>scoreOffer(p,c)))
        continue
      }
      const index=p.hand.findIndex((c,i)=>G.canPlay(p,i))
      if(index>=0){
        const target=G.targets(p,p.hand[index])[0]?.uid
        command('play',index,p.board.length,target??null)
        continue
      }
      if(p.board.length===7&&p.hand.some(c=>c.kind==='u')){sellOne();continue}
      if(!upgraded&&p.tier<6&&p.gold>=p.upgrade&&round>=2*p.tier){
        command('level');upgraded=true;continue
      }
      const worst=p.board.length<7?-Infinity:Math.min(...p.board.map(cardValue))
      const pick=best(p.shop,(c,i)=>c.kind==='u'&&G.canBuy(p,i)&&scoreOffer(p,c)>worst?scoreOffer(p,c):-Infinity)
      if(pick>=0){command('buy',pick);continue}
      const spell=p.shop.findIndex((c,i)=>c.kind==='s'&&G.canBuy(p,i))
      if(spell>=0&&p.board.length&&p.hand.length<3){command('buy',spell);continue}
      if(rolls<3&&p.gold>=G.rollPrice(p)&&p.gold>=2){
         command('roll');rolls++;continue
      }
      if(!p.frozen&&p.shop.some(c=>c.kind==='u'&&G.owned(p,c.id).length>0))command('freeze')
      break
   }
   assert(budget>0,seed+' turn '+g.round+' '+JSON.stringify(commands.slice(-8).map(x=>[x.op,x.args])))
   const battle=G.battle(g,false,0,[])
   assert(battle)
   turns.push({commands,round,damage:battle.f.dmg,won:battle.f.winner,seed:battle.input.seed,after:receipt(p)})
   G.advance(g)
 }
 return {turns,g,p}
}
const {g,p,turns}=walk(seed)
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const url=pathToFileURL(flags.find(x=>x.endsWith('.html'))||'dist/MidnightTavern.html')
url.searchParams.set('seed',seed)
url.searchParams.set('lang','zh')
if(!flags.includes('--webgl'))url.searchParams.set('low','')
const errors=[]
const ctx=await browser.newContext({offline:true,viewport:{width:1456,height:819},deviceScaleFactor:.8})
let page,at='',clicks=0
const ready=()=>page.waitForFunction(()=>window.midnight?.ready&&!midnight.busy&&!midnight.drafting)
async function open(){
 page=await ctx.newPage()
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',e=>{if(/^https?:/.test(e.url()))errors.push(e.url())})
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 page.setDefaultTimeout(19000)
 await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:90000})
 await ready()
}
const click=async locator=>{await locator.first().click();clicks++;await ready()}
const hit=(key,id)=>click(page.locator('[data-act="'+key+'"]'+(id==null?'':'[data-id="'+id+'"]')))
const slot=(z,i)=>click(page.locator('[data-act="slot"][data-zone="'+z+'"][data-i="'+i+'"]'))
const see=async expected=>assert.deepEqual(receipt(await page.evaluate(()=>midnight.g.players[0])),expected,at)
const stage=x=>page.waitForFunction(k=>midnight.place===k&&!midnight.busy,x)
try{
 await open()
 await hit('new');await stage('draft')
 await hit('select',p.hero)
 await hit('confirm');await stage('shop')
 console.log('Offline game',seed,g.venue,p.hero,await page.evaluate(()=>midnight.world.real?'WebGL':'Canvas'))
 for(const {round,commands,won,damage,after,seed:exchange} of turns){
    at='turn '+round
    if(round===5){
       await page.close()
       await open()
       await hit('resume');await stage('shop')
       console.log('Reopened at turn 5')
    }
    if(round===7)await hit('language')
    assert.equal(await page.evaluate(()=>midnight.g.round),round)
    for(const [step,{op,args,before,after:expected}] of commands.entries()){
       at=[round,step,op,...args].join(' ')
       await see(before)
       const [i,,target]=args
       if(op==='buy')await slot('shop',i)
       else if(op==='sell'){
          await slot('board',i)
          await hit('sell',before[8][i][2])
       }else if(op==='play'){
          await slot('hand',i)
          if(target!=null)await hit('slot',target)
       }else await hit(op,i)
       await see(expected)
    }
    at='round '+round+' combat'
    await hit('battle');await stage('battle')
    assert.deepEqual(await page.evaluate(()=>{const x=midnight.combat.game;return [x.input.seed,x.f.winner,x.f.dmg]}),[exchange,won,damage])
    await see(after)
    if(!await page.evaluate(()=>midnight.combat.done))await page.keyboard.press('Enter')
    await page.waitForFunction(()=>midnight.combat.done&&!midnight.busy)
    await hit('nextTurn');await stage(round===turns.length?'end':'shop')
    console.log('Turn',round,commands.length,'operations, winner',won,'damage',damage)
 }
 at='champion and archive'
 if(seed==='MT-21178')assert.ok(p.tier===6&&p.stats.triple>=1&&p.stats.sold>0&&p.stats.spells>0&&p.stats.discover>0)
 const result=await page.evaluate(()=>({places:midnight.g.players.map(q=>q.place),champion:midnight.g.champion,active:!!midnight.ar.active(),match:midnight.ar.pack(midnight.g)}))
 assert.deepEqual(result.places,g.players.map(q=>q.place))
 assert.deepEqual([...result.places].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8])
 assert.equal(result.champion,g.champion);assert.equal(result.active,false)
 const hash=b=>createHash('sha256').update(b).digest('hex')
 assert.equal(hash(result.match),hash(new Archive(null).pack(g)))
 assert.deepEqual(errors,[])
 console.log(clicks,'clicks, placement',p.place,'of 8, all turns and final replay matched.',hash(result.match))
 console.log('Stats',JSON.stringify(p.stats))
} catch(e){
 console.error('Last operation',at,errors)
 throw e
} finally {await browser.close()}

