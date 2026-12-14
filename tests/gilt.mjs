// env -u DISPLAY node tests/gilt.mjs [URL or offline HTML path] [--webgl]
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import * as G from '../src/logic/game.js'

const webgl=process.argv.includes('--webgl')
const input=process.argv.slice(2).find(x=>x!=='--webgl')||'http://127.0.0.1:4188/'
const url=/^(https?|file):/.test(input)?new URL(input):pathToFileURL(input)
if(webgl)url.searchParams.delete('low')
else url.searchParams.set('low','')
const seed='MT-089'
url.searchParams.set('seed',seed)
mkdirSync('.work/gilt',{recursive:true})

function fixture(full){
 const g=G.lobby({seed,hero:8,venue:0,tribes:[0,1,2,3,4]})
 assert(G.start(g))
 for(let i=1;i<5;i++){assert(G.battle(g));assert(G.advance(g))}
 const p=g.players[0],unit=(id,gold=false)=>G.blankMinion(id,p.serial++,gold)
 G.setShop(g,p,full?[5,0,24,16,14,22]:[5,0,24,16],5)
 p.tier=full?6:2
 p.board.push(unit(5),unit(7,true),unit(0),unit(6,true))
 p.hand.push(unit(21,true),unit(0),unit(16,true))
 return g
}

const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 for(const tablet of [false,true]){
   const viewport=tablet?{width:768,height:1024}:{width:1600,height:900}
   const en=webgl===tablet,lang=en?'en':'zh'
   const name=(webgl?'webgl':'light')+'-'+lang+(tablet?'-tablet':'-desk')
   url.searchParams.set('lang',lang)
   const page=await browser.newPage({viewport,hasTouch:tablet})
   page.setDefaultTimeout(60000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))})
   const shot=suffix=>page.screenshot({path:'.work/gilt/'+name+'-'+suffix+'.png'})
   await page.goto(url.href)
   await page.waitForFunction(()=>window.midnight?.ready)
   const g=fixture(tablet)
   const result=await page.evaluate(async g=>{
     const a=window.midnight
     a.frameEnabled=false;a.clock=2.64;a.prefs.quiet=false
     a.g=g;a.change('shop');await a.board()
     // Only read the world, excluding the animated HTML labels and HUD.
     const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
     canvas.width=a.world.canvas.width;canvas.height=a.world.canvas.height
     const ids=[g.players[0].shop[0],g.players[0].shop[1],g.players[0].hand[0],g.players[0].board[1]].map(c=>c.uid)
     let last
     window.sample=()=>{
       const scale=a.world.px
       ctx.drawImage(a.world.canvas,0,0)
       const samples=ids.map(id=>{
         const s=a.slots.find(q=>q.c.uid===id)
         return ctx.getImageData((s.x-s.w*.5)*scale,(s.y-s.h*.5)*scale,s.w*scale,s.h*scale).data
       })
       const changes=samples.map((v,i)=>{
         if(!last)return 0
         let changed=0
         for(let j=0;j<v.length;j+=4){
           for(let k=0;k<3;k++)if(Math.abs(last[i][j+k]-v[j+k])>48){changed++;break}
         }
         return changed
       })
       last=samples
       return changes
     }
     window.sample()
     return [a.world.real,a.l,a.slots.filter(s=>s.matches).map(s=>s.matches)]
   },g)
   assert.deepEqual(result,[webgl,+en,[1,2]])
   const labels=()=>page.locator('.counter-pair').allTextContents()
   const expected=en?['Pair','Triple']:['对子','可三连']
   assert.deepEqual(await labels(),expected)
   await shot('offers')
   const moving=await page.evaluate(()=>{
     const a=window.midnight
     a.clock+=.43;a.table.tick();return window.sample()
   })
   assert(moving.every(n=>n>25),name+' motion '+moving)
   assert(moving[1]>moving[0],name+' pair vs triple '+moving)
   const quiet=await page.evaluate(()=>{
     const a=window.midnight
     a.prefs.quiet=true;a.world.rays=false;a.table.tick();window.sample()
     a.clock+=.8;a.table.tick()
     return window.sample()
   })
   console.log(name,{moving,quiet})
   assert(quiet.every((n,i)=>n<moving[i]*.25),name+' quiet '+quiet)
   assert.deepEqual(await page.evaluate(()=>window.midnight.g),g)
   await page.evaluate(async()=>{
     const a=window.midnight
     a.prefs.quiet=false;a.world.rays=true
     await a.table.trade('freeze');a.clock+=1;a.table.tick()
   })
   assert.deepEqual(await labels(),expected)
   await shot('frozen')
   const triple=await page.evaluate(async()=>{
     const a=window.midnight
     await a.table.trade('buy',1);a.clock+=.79;a.table.tick()
     const q=a.table.motion.shown.find(q=>q.c.id===0&&q.c.gold)
     return [q?.zone,q?.size,q?.polish,a.g.players[0].stats.triple]
   })
   assert(triple[0]==='hand'&&triple[1]>1&&triple[2]>0&&triple[2]<1&&triple[3]===1)
   await shot('merge')
   await page.evaluate(()=>{const a=window.midnight;a.clock+=1.5;a.table.tick()})
   assert.deepEqual(await labels(),expected.slice(0,1))
   assert.equal(await page.locator('.hit-hand[aria-label*="'+(en?'Golden':'金色')+'"]').count(),3)
   await shot('hand')
   const replay=await page.evaluate(async()=>{
     const a=window.midnight
     await a.act('battle')
     const c=a.combat,time=c.dir.frames.find(f=>f.e.type==='hit').beat-.28
     const state=JSON.stringify(a.g)
     const sample=t=>{
       c.jump(t)
       const active=a.slots.filter(s=>s.c.gold&&!s.shatter)
       if(!active.length)throw Error('Missing golden battle cards')
       if(!a.world.real)return a.world.canvas.toDataURL()
       const pos=active.map(s=>{
         const m=a.world.pieces.get(s.c.uid)?.glints?.mesh
         if(!m?.visible)throw Error('Missing battle glints')
         return Array.from(m.geometry.attributes.position.array.slice(0,m.geometry.drawRange.count*2))
       })
       return JSON.stringify(pos)
     }
     const at=sample(time)
     sample(Math.min(c.duration,time+.71))
     const repeated=sample(time)
     c.photo.open()
     return [at===repeated,c.photo.active,state===JSON.stringify(a.g)]
   })
   assert.deepEqual(replay,[true,true,true])
   await shot('battle')
   assert.deepEqual(errors,[])
   await page.close()
 }
}finally{await browser.close()}
