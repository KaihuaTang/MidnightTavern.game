// env -u DISPLAY node tests/trading.mjs [URL or offline HTML path] [--webgl]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import * as G from '../src/logic/game.js'

const webgl=process.argv.includes('--webgl')
const input=process.argv.slice(2).find(x=>x!=='--webgl')||'http://127.0.0.1:4188/'
const url=/^(https?|file):/.test(input)?new URL(input):pathToFileURL(input)
if(webgl)url.searchParams.delete('low')
else url.searchParams.set('low','')
// A passive hero with a vanilla first purchase makes the sale proceeds unambiguous.
const seed='MT-089'
url.searchParams.set('seed',seed)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const desktop={width:1280,height:720}
 const page=await browser.newPage({viewport:desktop,hasTouch:true,deviceScaleFactor:webgl?.7:1})
 page.setDefaultTimeout(webgl?45000:15000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))})
 const button=(act,id)=>page.locator('[data-act="'+act+'"]'+(id==null?'':'[data-id="'+id+'"]'))
 const card=(zone,i=0)=>page.locator('[data-act="slot"][data-zone="'+zone+'"][data-i="'+i+'"]')
 const idle=()=>page.waitForFunction(()=>!window.midnight.busy)
 const click=async node=>{await node.click();await idle()}
 const tap=async node=>{await node.tap();await idle()}
 const press=async key=>{await page.keyboard.press(key);await idle()}
 const player=()=>page.evaluate(()=>window.midnight.g.players[0])
 const ids=async zone=>(await player())[zone].map(c=>c.id)
 const point=async node=>{
   const b=await node.boundingBox()
   assert(b,'No hit area for '+node)
   return [b.x+b.width/2,b.y+b.height/2]
 }
 async function drag(from,to){
   const source=await point(from),dest=Array.isArray(to)?to:await point(to)
   await page.mouse.move(...source)
   await page.mouse.down()
   await page.mouse.move(...dest,{steps:5})
   await page.mouse.up()
   await idle()
 }
 // All trades below use the public interface. Seed uncommon turns via the same game engine.
 function recruitTurn(fixtureSeed,hero,venue,round){
   const g=G.lobby({hero,venue,seed:fixtureSeed,tribes:[0,1,2,3,4]})
   assert(G.start(g))
   for(let i=1;i<round;i++){assert(G.battle(g));assert(G.advance(g))}
   assert.equal(g.phase,'shop')
   return g
 }
 async function fixture({hero=8,venue=0,round=1,board=[],hand=[],spells=[],shop=[24,0,5],game}={}){
   const g=game??recruitTurn(seed,hero,venue,round)
   const p=g.players[0]
   G.setShop(g,p,shop,5)
   for(const id of board)p.board.push(G.blankMinion(id,p.serial++))
   for(const id of hand)p.hand.push(G.blankMinion(id,p.serial++))
   for(const id of spells)p.hand.push(G.spellCard(id,p.serial++))
   await page.evaluate(async game=>{
     const a=window.midnight
     if(a.dialog||a.busy)throw Error('Previous action unfinished')
     a.g=game
     await a.board()
   },g)
   return p
 }
 await page.goto(url.href)
 await page.waitForFunction(()=>window.midnight?.ready)
 await click(button('new'))
 await click(button('select',3))
 await click(button('confirm'))
 await card('shop').waitFor()
 assert.equal(await page.evaluate(()=>window.midnight.world.real),webgl)
 assert.equal((await player()).hero,3)
 await card('shop').click({button:'right'})
 await page.locator('#modals .lib').waitFor()
 await press('Escape')
 assert.equal((await player()).hand.length,0)
 await click(button('power',0))
 await page.locator('.pinned').waitFor()
 assert.equal(await button('take').count(),0)
 await press('Escape')
 const first=(await player()).shop[0].uid
 await click(card('shop'))
 assert.equal((await player()).hand[0].uid,first)
 await click(card('shop'))
 assert.equal((await player()).hand.length,1)
 await click(card('hand'))
 assert.equal((await player()).board[0].uid,first)
 await click(card('board'))
 await click(button('sell'))
 assert.deepEqual(await ids('board'),[])
 assert.equal((await player()).gold,1)
 console.log('Click trades and passive power passed')

 await click(button('language'))
 await fixture({board:[0,5]})
 // Release over the original card after aborting a drag. No synthetic click may buy it.
 const [sx,sy]=await point(card('shop'))
 await page.mouse.move(sx,sy)
 await page.mouse.down()
 await page.mouse.move(sx,sy+30,{steps:3})
 await page.locator('#stage.dragging').waitFor()
 await press('Escape')
 await page.mouse.up()
 await idle()
 assert.deepEqual(await ids('hand'),[])
 assert.equal((await player()).gold,3)
 await drag(card('shop'),page.locator('.rest'))
 assert.deepEqual(await ids('hand'),[24])
 const [x,y]=await point(card('board'))
 await drag(card('hand'),[x-45,y])
 assert.deepEqual(await ids('board'),[24,0,5])
 await drag(card('board'),card('board',2))
 assert.deepEqual(await ids('board'),[0,5,24])
 await click(card('board',1))
 await click(button('position'))
 await click(card('board'))
 assert.deepEqual(await ids('board'),[5,0,24])
 await drag(card('board'),button('dealer'))
 assert.deepEqual(await ids('board'),[0,24])
 assert.equal((await player()).gold,1)
 console.log('Drag trades and placement passed')

 const p=await fixture({hero:1,board:[24,0],spells:[0,1]})
 await press('1')
 assert.equal(await page.locator('.eligible').count(),2)
 await click(card('shop'))
 assert.deepEqual(await ids('hand'),[0,1])
 await click(button('cancelTarget'))
 assert.equal(await page.locator('.eligible').count(),0)
 await click(card('hand'))
 await click(card('board',1))
 assert.equal((await player()).board[1].a,p.board[1].a+G.spells[0].rules[0].a)
 await drag(card('hand'),card('board'))
 assert.equal((await player()).board[0].h,p.board[0].h+G.spells[1].rules[0].h)
 await press('q')
 await press('Escape')
 assert.deepEqual((await player()).used,[])
 await click(button('power',0))
 await click(card('board'))
 assert.deepEqual(await ids('hand'),[24])
 assert.deepEqual((await player()).used,[0])
 assert.equal((await player()).gold,0)
 await click(button('power',0))
 assert.deepEqual(await ids('hand'),[24])
 await fixture({hero:26})
 await press('q')
 assert.equal(await page.locator('.hit-shop.eligible').count(),3)
 await click(card('shop'))
 assert.equal(G.rank((await player()).shop[0]),2)
 assert.deepEqual(await ids('hand'),[])
 console.log('Targeting, cancellation, spells and active power passed')

 const stock=await fixture({round:4})
 await click(button('freeze'))
 assert((await player()).frozen)
 await press('f')
 assert(!(await player()).frozen)
 await press('u')
 assert.equal((await player()).tier,2)
 await press('r')
 assert.equal((await player()).gold,stock.gold-stock.upgrade-1)
 await click(button('roll'))
 assert.equal((await player()).stats.rolled,2)
 console.log('Tavern controls passed')

 await fixture({board:[24,0],hand:[24]})
 assert.equal(await card('shop').locator('.counter-pair.gold').count(),1)
 await click(card('shop'))
 assert((await player()).hand[0].gold)
 await press('1')
 await button('choose',0).waitFor()
 const reward=(await player()).pending[0].options[1]
 await click(button('viewOffer'))
 // Resizing reinitializes the board. The offers remain hidden and must ignore numeric shortcuts.
 await page.setViewportSize({...desktop,height:desktop.height+24})
 await page.waitForFunction(()=>window.midnight.world.v.H===innerHeight)
 await press('1')
 assert.equal((await player()).pending.length,1)
 await click(card('board'))
 await page.locator('#hover .peek').waitFor()
 await click(button('backOffer'))
 assert.equal(await page.locator('#hover .peek').count(),0)
 await press('2')
 assert.deepEqual(await ids('hand'),[reward.id])
 assert.equal((await player()).pending.length,0)
 assert.equal(await button('choose').count(),0)
 console.log('Triple reward passed')

 const night=await fixture({venue:2,round:4})
 await click(button('market'))
 await press('Escape')
 await click(button('market'))
 await click(button('takeMarket',2))
 assert.deepEqual(await ids('hand'),[night.market[2].id])
 assert.equal((await player()).gold,night.gold-2)
 console.log('Night Market passed')

 // Search real round-five offers so roster changes cannot silently alter the power.
 const repeatPower=p=>p.pending[0].options.findIndex(c=>G.def(c).rules.some(r=>r.op==='repeatPlay'))
 let game
 for(let n=0;n<256;n++){
   const candidate=recruitTurn('MT-'+String(n).padStart(3,'0'),8,1,5)
   if(repeatPower(candidate.players[0])>=0){game=candidate;break}
 }
 assert(game,'No repeat-play second power offered')
 const extra=await fixture({game,board:[1,24]})
 const second=repeatPower(extra)
 assert(second>=0)
 await click(button('choose',second))
 assert.equal(await button('power').count(),2)
 await press('w')
 assert.equal(await page.locator('.hit-board.eligible').count(),1)
 await click(card('board'))
 assert.deepEqual((await player()).used,[1])
 console.log('Second power choice and shortcut passed')

 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>window.midnight.world.layout.narrow)
 await fixture()
 await tap(card('shop'))
 assert.deepEqual(await ids('hand'),[])
 await tap(button('take'))
 assert.deepEqual(await ids('hand'),[24])
 await tap(card('hand'))
 assert.deepEqual(await ids('board'),[])
 await tap(card('hand'))
 assert.deepEqual(await ids('board'),[24])
 await tap(card('board'))
 await tap(button('sell'))
 assert.deepEqual(await ids('board'),[])
 assert.equal((await player()).gold,1)
 await fixture({hero:1,board:[24]})
 await tap(button('power',0))
 assert.equal(await page.locator('.eligible').count(),0)
 await tap(button('take'))
 await tap(card('board'))
 assert.deepEqual(await ids('hand'),[24])
 assert.deepEqual(errors,[])
 console.log('Mobile preview and tap trades passed')
}finally{await browser.close()}
