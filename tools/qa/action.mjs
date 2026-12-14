// env -u DISPLAY node tools/qa/action.mjs [url] [--gl] [--phone] [--capture]
// Uses recorded unmodified games. Scrubs the real compositor backward and
// forward, then compares overlay pixels with and without photo text.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {lobby,start,battle,advance} from '../../src/logic/game.js'
import {Director} from '../../src/scene/director.js'
import {layout} from '../../src/scene/layout.js'

const args=process.argv.slice(2)
const base=args.find(s=>!s.startsWith('--'))||'http://127.0.0.1:4188/'
const url=/^(http|file)/.test(base)?new URL(base):pathToFileURL(base)
const gl=args.includes('--gl'),narrow=args.includes('--phone'),capture=args.includes('--capture')
const viewport=narrow?{width:390,height:844}:{width:1366,height:768}
if(!gl)url.searchParams.set('low','')
else url.searchParams.delete('low')
url.searchParams.set('lang',narrow?'zh':'en')
const dir='.work/livewire/'+(gl?'gl':'canvas')+(narrow?'-phone':'-wide')
if(capture)mkdirSync(dir,{recursive:true})

// Locate actions on live tapes so the checks survive draft and AI tuning.
// Prefer the film's original shots where they are still present.
const preferred={
  swarm:[0,8],hatch:[0,8],pair:[0,11],voltage:[0,6],cleave:[1,10],human:[2,4],
  circuit:[3,7],trail:[4,9],fire:[5,7],final:[5,18],midnight:[5,18]
}
const choose={
  swarm:f=>f.motion?.group===10&&f.motion.shield,
  hatch:f=>f.e.op==='hatch',
  pair:f=>f.e.type==='hit'&&f.impacts.filter(i=>i.blocked).length===2,
  voltage:f=>f.e.type==='spell'&&f.e.source?.kind==='s'&&f.e.source?.id===29,
  cleave:f=>f.cleave&&f.impacts.length>2,
  human:f=>f.motion?.group===12,
  circuit:f=>f.e.op==='circuit',
  trail:f=>f.e.trail&&f.impacts.filter(i=>i.burn).length>=2,
  fire:f=>f.e.type==='spell'&&f.e.source?.id===88,
  final:f=>f.grand,
  midnight:f=>f.e.type==='end'&&f.e.side>=0
}
const wide=layout({w:1600,h:900,narrow:false},true)
const clips=new Map()
for(let i=0;i<36;i++){
 const venue=i%6
 const seed='MT-'+([522,773,369,2322,2308,2336][i]??900+i)
 const g=lobby({venue,seed})
 start(g)
 while(g.phase==='shop'){
   const d=new Director(battle(g,true),wide)
   for(const [name,pick] of Object.entries(choose)){
     const found=d.frames.find(pick)
     if(!found)continue
     const [v,n]=preferred[name]
     const good=i===v&&g.round===n
     const score=good?1000:found.before.length+Math.min(g.round,14)
     if((clips.get(name)?.score??-1)>=score)continue
     clips.set(name,{index:found.i,score,game:structuredClone(g)})
   }
   advance(g)
 }
 if(i>=5&&clips.size===Object.keys(choose).length)break
}
assert.deepEqual([...clips.keys()].sort(),Object.keys(choose).sort())
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport,deviceScaleFactor:narrow?2:1})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.stack))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,300))})
 await page.goto(url.href,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
 const defaults=await page.evaluate(()=>{midnight.frameEnabled=false;return midnight.prefs.shake||0})
 assert.equal(defaults,0)
 let previous=''
 for(const name of Object.keys(choose)){
   const {game,index}=clips.get(name)
   const id=game.seed+'-T'+game.round
   if(previous!==id){
     await page.evaluate(async g=>{
       const a=midnight
       a.g=g;a.closeModal(true);a.prefs.quiet=false
       await a.resumeFight()
     },game)
     previous=id
   }
   const result=await page.evaluate(({name,index})=>{
     const a=midnight,c=a.combat,fx=a.fx
     const f=c.dir.frames[index]
     if(!f)throw Error('No '+name+' in this replay')
     const canvas=fx.canvas
     const data=()=>fx.c.getImageData(0,0,canvas.width,canvas.height).data
     const target=f.beat+(name==='hatch'||name==='circuit'?0:.057)
     const read=t=>{c.draw(t,false,true);return data()}
     // A real frame occasionally spans two audio cues. Each one should
     // be dispatched once even when playback starts directly at the beat.
     const save=a.sound.sound,heard=[]
     const planned=c.dir.cues.filter(q=>q.time>f.beat-.041&&q.time<=f.beat+.041).map(q=>q.name)
     try{
       a.sound.sound=n=>heard.push(n)
       c.draw(f.beat-.041,false)
       c.draw(f.beat,true)
       c.draw(f.beat,true)
       c.draw(f.beat+.041,true)
     }finally{a.sound.sound=save}
     if(JSON.stringify(planned)!==JSON.stringify(heard))throw Error('Wrong cue sequence in '+name)
     const before=read(target)
     const pose=JSON.stringify(c.pose.slots)
     c.draw(f.at+.002)
     c.draw(f.at+f.duration-.001)
     const after=read(target)
     const poseEqual=pose===JSON.stringify(c.pose.slots)
     c.photo.text=false
     const clean=read(target)
     c.photo.text=true;a.prefs.quiet=true
     const quiet=read(target)
     const movingInQuiet=c.pose.slots.some(s=>s.shatter||s.dim||s.flip||s.rot||s.stretchY)
     a.prefs.quiet=false
     const final=read(target)
     let changed=0,withoutNumbers=0,ink=0,still=0,restored=0
     for(let i=3;i<before.length;i+=4){
       if(before[i]>10)ink++
       if(quiet[i]>10)still++
       if(before[i]!==clean[i])withoutNumbers++
       for(let j=i-3;j<=i;j++){
         if(before[j]!==after[j])changed++
         if(before[j]!==final[j])restored++
       }
     }
     return {real:a.world.real,frame:f.i,heard,poseEqual,ink,still,withoutNumbers,changed,restored,movingInQuiet}
   },{name,index})
   console.log(name,id,JSON.stringify(result))
   assert.equal(result.real,gl)
   assert.ok(result.poseEqual)
   assert.equal(result.changed,0)
   assert.equal(result.restored,0)
   assert.equal(result.movingInQuiet,false)
   assert.ok(result.ink>250)
   if(!['circuit','hatch'].includes(name))assert.ok(result.withoutNumbers>50)
   if(capture){
     await page.screenshot({path:dir+'/'+name+'.png'})
     if(!['circuit','hatch'].includes(name)){
       await page.evaluate(i=>{
         const c=midnight.combat,f=c.dir.frames[i]
         c.draw(f.beat-(f.e.type==='end'?.135:.066))
       },result.frame)
       await page.screenshot({path:dir+'/'+name+'-drive.png'})
     }
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
