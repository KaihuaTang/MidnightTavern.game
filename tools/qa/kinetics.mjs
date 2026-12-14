// env -u DISPLAY node tools/qa/kinetics.mjs [dev URL]
// Capture an actual multi-shield exchange and a diagnostic tray of the
// thirteen solid materials. Only the material tray uses synthetic events.
import {lobby,start,battle,advance,replay} from '../../src/logic/game.js'
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const dest='.work/kinetics/'
mkdirSync(dest,{recursive:true})
function match(){
 for(const i of [2,1,0,3,5]){
   const g=lobby({seed:'MT-kinetics-'+i,venue:1})
   start(g)
   while(g.phase!=='end'){
     battle(g,true)
     const r=replay(g.last)
     const index=r.f.seq.findIndex(e=>e.impacts?.filter(hit=>hit.blocked).length>=3)
     if(index>=0)return {g,r,index}
     advance(g)
   }
 }
 assert.fail('No simultaneous triple shield break in test matches')
}
const fixture=match()
const errors=[]
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 for(const low of [false,true]){
   const page=await browser.newPage({viewport:low?{width:390,height:844}:{width:1440,height:810}})
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   const url=new URL(process.argv[2]||'http://127.0.0.1:4188/')
   url.searchParams.set('seed',fixture.g.seed)
   if(low)url.searchParams.set('low','')
   await page.goto(url.href)
   await page.waitForFunction(()=>window.midnight?.ready)
   const result=await page.evaluate(async({g,r,index})=>{
     const a=window.midnight,c=a.combat
     a.frameEnabled=false
     a.g=g
     await c.open(r,g.last,true)
     const w=a.world,f=c.dir.frames[index]
     const t=f.beat+.155
     c.jump(t)
     const first=w.canvas.toDataURL()
     const visible=w.real?w.matter.shards.filter(s=>s.mesh.visible).length:0
     c.jump(t+.67)
     c.jump(t-1)
     c.jump(t)
     const exact=first===w.canvas.toDataURL()
     a.prefs.quiet=true
     c.jump(t+.024)
     const cleared=!w.real||(!w.matter.foot.mesh.visible&&w.matter.shards.every(s=>!s.mesh.visible))
     a.prefs.quiet=false
     c.jump(f.beat-.055)
     return {real:w.real,visible,cleared,exact}
   },fixture)
   await page.screenshot({path:dest+'braced'+(+low)+'.png'})
   assert.equal(result.real,!low)
   assert.ok(low||result.visible>=3)
   assert.ok(result.cleared&&result.exact)
   if(!low){
     const gallery=await page.evaluate(()=>{
       const w=window.midnight.world
       const events=Array.from({length:13},(_,group)=>({
         type:'motif',group,t:0,x:w.layout.cx+(group%5-(group>=10?1:2))*236,
         y:w.layout.cy+(Math.floor(group/5)-1)*220+57,z:37,axis:{x:0,y:-1},
         size:1.9,duration:.72,count:11,radius:106,seed:112+group
       }))
       w.render(1.3,[],0,{},null,events,.192)
       return w.canvas.toDataURL()
     })
     writeFileSync(dest+'all.png',Buffer.from(gallery.split(',')[1],'base64'))
   }
   console.log(result)
   await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
