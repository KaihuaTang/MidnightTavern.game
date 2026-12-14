// Exercise all signature flourishes on actual draws. In addition to drawing the
// table, render one emblem at a time in the live viewport and measure ink.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Director} from '../src/scene/director.js'
import * as G from '../src/logic/game.js'
import {layout} from '../src/scene/layout.js'
const gl=process.argv.includes('--webgl')
const input=process.argv.slice(2).find(s=>!s.startsWith('--'))||'dist/MidnightTavern.html'
const url=/^(http|file)/.test(input)?new URL(input):pathToFileURL(input)
if(!gl)url.searchParams.set('low','')
const dest=process.env.CAPTURE_MARKS
if(dest)mkdirSync(dest,{recursive:true})
// Collect real triggers from live play. A balance change may move a beat
// or change the winner in the trailer. Keep all sixteen checks independent.
const combat=['death','S','circuit','hatch','rally','hunt','R','V','slip','soul','trail']
const shop=['graft','dues','crystal','tide','welcome']
const shots=[...combat,...shop]
const clips=new Map()
const wide=layout({w:1600,h:900,narrow:false},true)
for(let i=0;i<36&&clips.size<shots.length;i++){
 const seed='MT-'+([522,773,369,2322,2308,2336][i]??900+i)
 const g=G.lobby({seed,venue:i%6})
 G.start(g)
 while(g.phase==='shop'&&clips.size<shots.length){
   // Copy the shop at the instant the transaction's signature is posted.
   const notes=g.notes
   Object.defineProperty(notes,'push',{configurable:true,value:(...items)=>{
     const n=Array.prototype.push.apply(notes,items)
     for(const {op,type} of items){
       if(type!=='signature'||!shop.includes(op)||clips.has(op))continue
       const snap=structuredClone(g)
       clips.set(op,{op,g:snap,notes:snap.notes.filter(q=>q.type==='signature'&&q.op===op)})
     }
     return n
   }})
   const d=new Director(G.battle(g,true),wide)
   delete notes.push
   for(const q of d.fx){
     const {op,minor}=q.opt
     if(q.type==='emblem'&&!minor&&combat.includes(op)&&!clips.has(op)){
       clips.set(op,{op,g:structuredClone(g)})
     }
   }
   G.advance(g)
 }
}
assert.deepEqual(shots.filter(op=>!clips.has(op)),[],'Every printed signature should trigger')
const b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 const errors=[]
 const page=await b.newPage({offline:url.protocol==='file:',viewport:{width:1440,height:810}})
 page.on('pageerror',e=>errors.push(e.stack))
 await page.goto(url.href,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
 await page.evaluate(()=>{midnight.frameEnabled=false;midnight.prefs.shake=0;midnight.prefs.quiet=false})
 for(const op of shots){
   const result=await page.evaluate(async({op,g,notes})=>{
     const a=midnight,fx=a.fx,cues=[]
     a.g=g;a.closeModal(true);a.clock=2
     a.sound.sound=name=>cues.push(name)
     if(notes){
       a.change('shop');await a.board()
       a.table.motion.plan(a.slots,a.slots,notes)
     }else{
       await a.resumeFight()
       for(const cue of a.combat.dir.cues)cues.push(cue.name)
     }
     const q=fx.events.find(e=>e.type==='emblem'&&e.op===op&&!e.minor)
     if(!q)throw Error('No emblem for '+op)
     const at=q.t+q.duration*.36
     a.clock=at
     const draw=()=>notes?a.table.tick():a.combat.draw(at,false,true)
     draw()
     const pixels=(quiet,t=at)=>{
       a.prefs.quiet=quiet;fx.paint(t,[q],false)
       const data=fx.c.getImageData(0,0,fx.canvas.width,fx.canvas.height).data
       let hit=0
       for(let i=3;i<data.length;i+=4)if(data[i]>8)++hit
       return hit
     }
     const key={V:'poison',S:'shield',R:'rebirth'}[op]||op
     const result={gl:a.world.real,sound:cues.includes(key),px:pixels(false),quiet:pixels(true),ended:pixels(false,q.t+q.duration+.01)}
     a.prefs.quiet=false;draw()
     return result
   },clips.get(op))
   console.log(op,result)
   assert.equal(result.gl,gl)
   assert.ok(result.sound)
   assert.ok(result.px>100)
   // Shield/Last Breath already use the built-in keyword plates. With
   // reduced motion the second layer is intentionally suppressed.
   if(['death','S'].includes(op))assert.equal(result.quiet,0)
   else assert.ok(result.quiet>50)
   assert.equal(result.ended,0)
   if(dest)await page.screenshot({path:dest+'/'+op+'.png'})
 }
 assert.deepEqual(errors,[])
 console.log('12 signatures + 4 classic effects, normal and reduced motion, '+(gl?'WebGL':'Canvas'))
}finally{await b.close()}

