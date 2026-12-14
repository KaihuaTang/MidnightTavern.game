// env -u DISPLAY node tests/conductor.mjs [URL or offline HTML path] [--webgl]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const webgl=process.argv.includes('--webgl')
const input=process.argv.slice(2).find(x=>x!=='--webgl')||'dist/MidnightTavern/MidnightTavern.html'
const url=/^(https?|file):/.test(input)?new URL(input):pathToFileURL(input)
url.searchParams.set('seed','MOTION-838')
if(webgl)url.searchParams.delete('low')
else url.searchParams.set('low','')

const browser=await chromium.launch({args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 const errors=[]
 const page=await browser.newPage({viewport:{width:1600,height:900},offline:url.protocol==='file:'})
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))})
 await page.goto(url.href,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&midnight.foyer.active()&&!midnight.busy)
 const real=await page.evaluate(()=>{
   const a=midnight,f=a.foyer,d=f.deck
   a.frameEnabled=false
   a.clock=f.prev=22.17
   // Keep real browser input, hit testing and simulation. Only paint key frames
   // so that slow software WebGL cannot change the timing of a gesture.
   window.advance=(frames,render)=>{
     const mode=d.mode,paint=mode.paint
     let maxFlip=0
     try{
       mode.paint=()=>{}
       for(let i=1;i<=frames;i++){
         if(render&&i===frames)mode.paint=paint
         a.clock+=1/60
         f.draw()
         maxFlip=Math.max(maxFlip,Math.abs(d.cards[2].slot.flip))
       }
     }finally{mode.paint=paint}
     const [left,,right]=d.cards
     return {focus:f.focus,near:left.near,gloss:left.slot.gloss,beam:left.slot.beam,flip:left.slot.flip,
       maxFlip,bound:d.bound,grip:right.slot.grip,rift:f.look.rift,pressure:f.pose.cat.pressure,
       host:f.pose.host,caught:!!f.press?.caught,drag:!!d.drag,opened:right.opened,dx:right.dx,z:right.slot.z}
   }
   return d.real
 })
 assert.equal(real,webgl)
 const step=(n,render=false)=>page.evaluate(([n,r])=>advance(n,r),[n,render])
 const move=async(x,y,n=8,render=false)=>{await page.mouse.move(x,y);return step(n,render)}
 await page.mouse.click(420,275) // Unlock audio outside the interaction areas.
 await move(480,305)
 await move(512,335)
 const early=await move(540,352)
 await move(557,372)
 await move(565,382)
 const front=await move(570,387,8,true)
 assert.equal(early.focus,'')
 assert.equal(front.focus,'')
 assert(early.near>.3&&early.flip>.2&&front.flip>2.7,'turn begins outside the card')
 assert(front.gloss>.8&&front.beam>early.beam+.4,'foil travels across the turning card')
 assert.equal((await move(690,427)).focus,'card0')
 assert(await page.evaluate(async()=>!!(await midnight.foyer.foley.bank)),'foyer sounds decoded')

 await move(922,802,120)
 await move(1190,802)
 await move(1267,787)
 const near=await move(1316,767)
 assert(near.focus===''&&near.rift>0&&near.rift<.2,'first response before cat hover')
 for(const y of [742,701,655,607,556,556]){
   const s=await move(1336,y)
   assert(s.maxFlip<.5,'capture must not spin the right card')
 }
 const locked=await step(85,true)
 assert(locked.maxFlip<.5&&locked.bound&&locked.grip>.99&&locked.host.brace>.9)
 await move(1266,506)
 const target=await move(1130,484)
 assert(target.focus==='card2'&&target.bound&&target.grip>.99,'snare persists away from cat')
 await page.mouse.down()
 const tug=await move(1050,445,7)
 assert(tug.caught&&!tug.drag&&tug.dx===0&&tug.pressure>.9,'tug resists dragging')
 await page.mouse.up()
 const guard=await step(16,true)
 assert(guard.host.guard>.9&&guard.host.armor>.9&&guard.host.brace>.9,'Kinu braces and suits up')
 const free=await step(92)
 assert(Math.max(tug.maxFlip,guard.maxFlip,free.maxFlip)<Math.PI+.5,'no extra revolution on release')
 assert(!free.bound&&!free.opened&&free.grip===0&&free.host.guard===0)
 assert.deepEqual(await page.evaluate(()=>[...midnight.foyer.foley.last.keys()]),
   ['foil','purr','part','unfurl','snare','strain','guard','fold'])

 await move(1090,457,75)
 await page.mouse.down()
 const held=await move(1336,556,35,true)
 assert(held.drag&&held.dx>180&&held.z>780&&held.rift===0,'card clears the cat while dragging')
 // Compare the muzzle with the same frame repainted without the held card
 // covering it. A high z alone cannot catch an incorrect 2D paint order.
 const covered=await page.evaluate(()=>{
   const a=midnight,f=a.foyer,d=f.deck,m=d.mode
   const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
   const sample=()=>{
     c.drawImage(m.canvas,1312,532,48,48,0,0,48,48)
     return c.getImageData(0,0,48,48).data
   }
   const before=sample()
   const slots=d.cards.map(c=>c.i===2?{...c.slot,x:700}:c.slot)
   m.paint(slots,a.clock,a.l,f.pose,f.look,0,1,true)
   const after=sample()
   let changed=0
   for(let i=0;i<before.length;i+=4){
     if(Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2])>48)changed++
   }
   return changed/(48*48)
 })
 assert(covered>.6,'fraction of cat covered by card '+covered)
 await page.mouse.up()
 await move(420,275,90)
 await page.locator('button[data-act="settings"]').click()
 await step(1)
 await page.mouse.move(1336,556)
 await page.mouse.down()
 await step(100)
 assert.deepEqual(await page.evaluate(()=>[midnight.dialog,midnight.foyer.pointer,midnight.foyer.press]),['settings',null,null])
 await page.mouse.up()
 await page.locator('button[data-id="quiet/1"]').click()
 await page.keyboard.press('Escape')
 assert(await page.evaluate(()=>midnight.prefs.quiet&&midnight.foyer.active()))
 const still=await move(1336,556,130)
 const quiet=await move(570,387,50)
 assert(still.rift===0&&quiet.gloss===0&&quiet.near===0&&Math.abs(quiet.flip)<.2)
 assert.deepEqual(quiet.host,still.host)
 assert.deepEqual(errors,[])
 console.log(webgl?'WebGL':'Canvas','• proximity, foil, snare, rescue, foley, drag occlusion, modal and quiet mode')
}finally{await browser.close()}
