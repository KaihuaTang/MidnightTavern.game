// Deterministic diagnostic strip of the character eyes and peripheral staging.
import {chromium} from 'playwright'
import sharp from 'sharp'
import fs from 'node:fs'
const dest='.work/diagnostics/'
fs.mkdirSync(dest,{recursive:true})
const url=process.argv[2]||'http://127.0.0.1:4188/'
const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const p=await browser.newPage({viewport:{width:2400,height:1350}})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text())})
 p.on('pageerror',e=>console.log(e))
 await p.goto(url+'?lang=zh',{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.midnight?.ready)
 await p.evaluate(()=>{const a=window.midnight;a.frameEnabled=false;a.foyer.release();a.clock=0;a.foyer.draw(true)})
 const plates=[]
 for(const [i,[key,t,x,y]] of [
 ['head',0,1400,240],['head',.15,1400,240],['head',.169,1400,240],['head',.186,1400,240],['head',.2,1400,240],['head',.28,1400,240],['head',.37,1400,240],['head',.431,1400,240],
 ['cat',.21,80,72],['cat',.25,80,72],['cat',.287,1152,811],['cat',.302,1520,584],['cat',.336,1480,584],['cat',.512,1315,586],['cat',.728,1270,555],['cat',.89,1320,588]
 ].entries()){
   const [src,k]=await p.evaluate(([i,key,t,x,y])=>{
      const a=window.midnight,f=a.foyer
      const age=i<8?0:1
      a.clock=age+t
      f.last[key]=age
      f.pointer={x,y}
      f.hover(key);f.draw(true)
      const c=f.deck.mode.canvas
      const dst=document.createElement('canvas')
      const info=key==='cat'?[1824,718,384,379]:[1869,252,430,430]
      dst.width=info[2];dst.height=info[3]
      dst.getContext('2d').drawImage(c,...info,0,0,dst.width,dst.height)
      return [dst.toDataURL('image/png').split(',')[1],f.pose[key==='head'?'host':'cat'].blink]
   },[i,key,t,x,y])
   
   const input=Buffer.from(src,'base64')
   plates.push({input:await sharp(input).resize(320,320,{fit:'cover'}).png().toBuffer(),left:320*(i%4),top:Math.floor(i/4)*320})
   console.log(i,t,k.toFixed(3))
 }
 await sharp({create:{width:1280,height:1280,channels:3,background:'#111213'}}).composite(plates).png().toFile(dest+'residents.png')
}finally{await browser.close()}
