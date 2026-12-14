// Only local requests. Exercise the developer build's real PDF and video sources.
import {spawn} from 'node:child_process'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {openSync,readSync,statSync,closeSync} from 'node:fs'
import {once} from 'node:events'
const sub=spawn(process.execPath,['tools/build.mjs','--dev'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']})
let b
try{
 const base=await new Promise((ok,fail)=>{
    const timer=setTimeout(()=>fail(Error('Server startup timeout')),25000)
    sub.once('error',fail)
    sub.once('exit',n=>{clearTimeout(timer);fail(Error('Unscheduled exit '+n))})
    sub.stdout.on('data',s=>{
      const url=String(s).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
      if(url){clearTimeout(timer);ok(url)}
    })
 })
 for(const f of ['MidnightTavern_Trailer.mp4','alternate.webm','MidnightTavern_Manual.pdf']){
   const file='public/exhibit/'+f,size=statSync(file).size,url=base+'/'+file
   const head=await fetch(url,{method:'HEAD'})
   assert.equal(head.status,200)
   assert.equal(head.headers.get('content-length'),String(size))
   assert.equal(head.headers.get('accept-ranges'),'bytes')
   const fd=openSync(file)
   try{
     for(const [range,lo,hi] of [['0-63',0,63],['71000-80999',71000,80999],['-24',size-24,size-1],[(size-100)+'-',size-100,size-1],[(size-10)+'-'+size,size-10,size-1]]){
       const res=await fetch(url,{headers:{range:'bytes='+range}})
       assert.equal(res.status,206)
       assert.equal(res.headers.get('content-range'),'bytes '+lo+'-'+hi+'/'+size)
       const ref=Buffer.alloc(hi-lo+1)
       assert.equal(readSync(fd,ref,0,ref.length,lo),ref.length)
       assert(ref.equals(Buffer.from(await res.arrayBuffer())))
     }
     for(const range of [size+'-','-0','16-12']){
       const res=await fetch(url,{headers:{range:'bytes='+range}})
       assert.equal(res.status,416)
       assert.equal(res.headers.get('content-range'),'bytes */'+size)
       await res.arrayBuffer()
     }
   }finally{closeSync(fd)}
   console.log(f,'size',size,'single-range and bounds checks passed')
 }
 b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:1328,height:747}})
 const failures=[],media=[]
 p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==base)failures.push(r.url().slice(0,140))})
 p.on('pageerror',e=>failures.push(e.message))
 p.on('response',r=>{if(/\.(mp4|webm)$/.test(r.url()))media.push(r.status())})
 await p.goto(base+'/?low=1&lang=en')
 await p.waitForFunction(()=>window.midnight?.ready)
 await p.locator('[data-act=trailer]').click()
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.1)
 for(const t of [86,32,14,93]){
    await p.evaluate(t=>document.querySelector('video').currentTime=t,t)
    await p.waitForFunction(t=>{
       const v=document.querySelector('video')
       return v&&!v.seeking&&v.readyState>=3&&Math.abs(v.currentTime-t)<1.5
    },t)
    console.log('Ready and playing at',t)
 }
 await p.keyboard.press('Escape')
 await p.locator('[data-act=manual]').click()
 await p.waitForFunction(()=>document.querySelector('.ex-print')?.shadowRoot?.querySelector('.page.cover img.bleed')?.naturalWidth>0)
 await p.locator('[data-act=ex-next]').click()
 await p.waitForFunction(()=>document.querySelector('.ex-print')?.shadowRoot?.querySelectorAll('a[data-sheet]').length>4)
 assert.deepEqual(failures,[])
 assert(media.includes(206))
 console.log('Four video seeks and the interactive book passed',media)
}finally{
 if(b)await b.close()
 if(sub.exitCode===null){
   const stopped=once(sub,'exit')
   sub.kill('SIGTERM')
   await stopped
 }
}
