// Watch a complete screening at normal speed, including the last chapter.
// Launch as soon as the trailer button is available, even during file parsing.
import {chromium,firefox,webkit} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const engine=process.argv.find(a=>a.startsWith('--engine='))?.slice(9)||'chromium'
const browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{args:['--disable-dev-shm-usage','--no-sandbox','--enable-unsafe-swiftshader']}:undefined)
const url=pathToFileURL('dist/MidnightTavern.html')
if(process.argv.includes('--low'))url.searchParams.set('low','1')
const problems=[]
try{
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:810}})
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>problems.push(e.message.slice(0,160)))
 p.on('console',m=>{if(m.type()==='error')problems.push(m.text().slice(0,140))})
 p.on('request',req=>{if(/^https?:/.test(req.url()))problems.push(req.url().slice(0,140))})
 await p.goto(url.href,{waitUntil:'commit',timeout:360000})
 const play=p.locator('[data-act=trailer]').first()
 await play.waitFor({state:'visible',timeout:360000})
 console.log(engine,'lobby',await p.evaluate(()=>[document.readyState,performance.now()/1000]))
 await play.click()
 const video=p.locator('#reel video')
 await video.waitFor({timeout:120000})
 await p.waitForFunction(()=>document.querySelector('#reel video')?.currentTime>0)
 const sample=()=>p.evaluate(()=>{
    const v=document.querySelector('#reel video')
    if(!v)return null
    const quality=v.getVideoPlaybackQuality?.()
    return {time:+v.currentTime.toFixed(3),duration:v.duration,end:v.ended,paused:v.paused,
     fpsScale:v.playbackRate,frames:quality?.totalVideoFrames,drops:quality?.droppedVideoFrames,
     format:v.currentSrc.startsWith('data:video/webm')?'VP9':'H.264',
     cinema:midnight.sound.cinema,error:v.error?.message,dimensions:[v.videoWidth,v.videoHeight]}
 })
 assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('#weather')).visibility),'hidden')
 const first=await sample()
 assert(first.time<5&&Math.abs(first.duration-96)<.1&&first.cinema&&!first.end)
 assert.deepEqual(first.dimensions,[1920,1080])
 console.log(engine,JSON.stringify(first))
 for(const s of [12,24,36,48,60,72,84,94]){
   await p.waitForFunction(t=>document.querySelector('#reel video')?.currentTime>=t,s,{timeout:45000})
   const step=await sample()
   console.log(engine,step.time,step.frames,step.drops)
   assert(step.cinema&&!step.error&&!step.paused&&step.fpsScale===1)
 }
 await p.waitForFunction(()=>document.querySelector('#reel video')?.ended)
 const end=await sample()
 assert(end.time>95.98&&end.paused&&!end.error)
 console.log('Ended',JSON.stringify(end))
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>!midnight.sound.cinema&&!midnight.dialog)
 assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('#weather')).visibility),'visible')
 await p.locator('[data-act=new]').click()
 await p.waitForFunction(()=>midnight.place==='draft')
 assert.equal(await p.locator('video').count(),0)
 assert.deepEqual(problems,[])
 console.log(engine,'complete screening → hero draft, offline')
}finally{await browser.close()}
