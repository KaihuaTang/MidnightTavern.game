// The movie, two file exports and the interactive book must all be usable
// in an otherwise empty folder with the network disabled.
import assert from 'node:assert/strict'
import {chromium,firefox,webkit} from 'playwright'
import {readFileSync,createReadStream,copyFileSync,mkdirSync,rmSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
const demo=process.argv.includes('--press-proof')
const dir=demo?'.work/press-test':'dist'
const overture=demo&&process.argv.includes('--proof-book')
const requested=process.argv.find(x=>x.startsWith('--engine='))?.slice(9)||'chromium'
const shoot=requested==='chromium'?['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']:[]
const manifest=JSON.parse(readFileSync(dir+'/manifest.json'))
const art=new Map(manifest.assets.map(a=>[a.key,a.sha256]))
const solo='.work/exhibition-'+requested
mkdirSync(solo,{recursive:true})
const html=solo+'/单文件试玩 (79).html'
copyFileSync(dir+'/'+manifest.file,html)
const browser=await ({chromium,firefox,webkit})[requested].launch({args:shoot})
const file=pathToFileURL(html)
file.searchParams.set('lang','zh');file.searchParams.set('seed','TICKET-OFFICE')
try{
 const p=await browser.newPage({offline:true,acceptDownloads:true,viewport:{width:1440,height:810}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,240))})
 p.on('console',e=>{if(e.type()==='error'){errors.push(e.text().slice(0,230));console.log(e.text().slice(0,190))}})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(30000)
 const act=async(name,id)=>{await p.locator('[data-act="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]')).first().click()}
 await p.addInitScript(()=>{function measure(){if(window.midnight?.ready)window.launchMS=performance.now();else requestAnimationFrame(measure)}measure()})
 const start=Date.now()
 await p.goto(file.href,{waitUntil:'domcontentloaded',timeout:340000})
 await p.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
 console.log(requested,'interactive at',await p.evaluate(()=>window.launchMS/1000),'s, full DOM in',(Date.now()-start)/1000,'s')
 const was=await p.evaluate(()=>midnight.prefs.mute)
 async function save(name){
    const wait=p.waitForEvent('download')
    await act('ex-save')
    const data=await wait
    assert.equal(data.suggestedFilename(),name)
    assert.equal(await data.failure(),null)
    const hash=createHash('sha256')
    for await(const b of createReadStream(await data.path()))hash.update(b)
    const sum=hash.digest('hex')
    assert.equal(sum,art.get('exhibit/'+name))
    console.log('Exported exact copy of',name,sum)
    await data.delete()
 }
 const pressed=()=>p.waitForFunction(()=>midnight.exhibit.press&&document.querySelector('.ex-print')?.shadowRoot?.querySelector('.page'))
 const page=()=>p.evaluate(()=>midnight.exhibit.index)
 await act('manual');await pressed()
 const size=await p.evaluate(()=>midnight.exhibit.press.pages.length)
 assert(!demo||size>=22)
 if(!demo||overture)assert.equal(size,36)
 await p.keyboard.press('ArrowRight')
 assert.equal(await page(),1)
 await act('ex-spread')
 assert.equal(await p.locator('.ex-print .sheet').count(),2)
 const target=await p.locator('a[data-sheet]').first().getAttribute('data-sheet')
 await p.locator('a[data-sheet]').first().click()
 assert.equal(await page(),+target-1)
 await act('ex-back')
 assert.equal(await page(),1)
 await act('ex-plus')
 const brief=await p.locator('.ex-print').boundingBox()
 assert(brief.height>810)
 await act('ex-minus')
 await act('ex-toc')
 assert.equal(await p.locator('[data-act=ex-go]').count(),size)
 await act('ex-go',size-1)
 assert.equal(await page(),size-1)
 await p.setViewportSize({width:390,height:844})
 await p.waitForFunction(()=>midnight.v.narrow)
 await act('ex-toc')
 await act('ex-go',1)
 await pressed()
 assert.equal(await page(),1)
 assert.equal(await p.locator('.ex-print .sheet').count(),1)
 const info=await p.evaluate(async()=>{
   const e=midnight.exhibit,links=[],problems=[]
   let images=0,described=0
   for(let i=0;i<e.press.pages.length;i++){
     e.go(i)
     const root=e.shadow,q=s=>[...root.querySelectorAll(s)]
     await Promise.all(q('img').map(async im=>{await im.decode();images++;if(im.alt.length)described++}))
     links.push(...q('a[data-sheet]').map(a=>+a.dataset.sheet))
     for(const el of q('article,h1,h2')){
       if(el.clientWidth&&el.scrollWidth>el.clientWidth+3&&!el.closest('.wordmark'))problems.push([i+1,el.tagName,el.scrollWidth,el.clientWidth])
     }
   }
   e.go(2)
   return {images,links,problems,described}
 })
 assert(info.images>25)
 if(!demo||overture)assert(info.described>=40)
 assert(info.links.length>=size)
 assert(info.links.every(n=>n>=1&&n<=size))
 console.log('Manual',size,'pages;',info.images,'rendered images;',info.links.length,'working links, overflow reports',JSON.stringify(info.problems).slice(0,360))
 await save('MidnightTavern_Manual.pdf')
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>!midnight.dialog)
 await p.setViewportSize({width:1280,height:720})
 await act('language')
 await act('manual');await pressed()
 assert.equal(await page(),2)
 await p.keyboard.press('Escape')
 await act('trailer')
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.05||!document.querySelector('video'))
 if(await p.locator('video').count()){
   const hidden=await p.evaluate(()=>['#weather','#foyer','#view'].every(k=>getComputedStyle(document.querySelector(k)).visibility==='hidden'))
   assert.equal(hidden,true,'The film must cover the animated lobby')
   const stream=await p.evaluate(async()=>{
     const v=document.querySelector('video')
     v.pause()
     await new Promise((ok,no)=>{
       v.onseeked=ok;v.onerror=()=>no(Error(v.error?.message||'Seek failed'))
       v.currentTime=v.duration*.53
     })
     await v.play()
     return [v.videoWidth,v.videoHeight,v.duration,v.currentTime,midnight.sound.cinema]
   })
   assert.deepEqual(stream.slice(0,2),[1920,1080])
   const seconds=overture?13.4333:demo?72:96
   assert(Math.abs(stream[2]-seconds)<.1&&stream[3]>stream[2]/2&&stream[4])
   console.log('Movie decoded, seeked and playing',stream.slice(0,4))
 }else{
   console.log('H.264 decoder unavailable. Using local downloadable MP4 fallback.')
   assert.notEqual(requested,'chromium')
   assert.match(await p.locator('#reel').innerText(),/MP4/)
 }
 await save('MidnightTavern_Trailer.mp4')
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>!midnight.dialog&&!midnight.sound.cinema)
 assert.deepEqual(await p.evaluate(()=>[midnight.prefs.mute,midnight.place]),[was,'home'])
 assert.ok(await p.evaluate(()=>['#weather','#foyer','#view'].every(k=>getComputedStyle(document.querySelector(k)).visibility==='visible')))
 await p.keyboard.press('n')
 await p.waitForFunction(()=>midnight.foyer.last.head>=0)
 await p.keyboard.press('b')
 await p.waitForFunction(()=>midnight.foyer.last.cat>=0)
 await p.keyboard.press('2')
 await p.waitForFunction(()=>midnight.foyer.deck.cards[1].turn===1)
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>midnight.foyer.deck.cards[1].turn===0)
 await p.locator('[data-act="new"]').first().click()
 await p.waitForFunction(()=>midnight.place==='draft')
 assert.deepEqual(errors,[])
 console.log('Print, film, exports, sound restore, both languages, no network. PASS')
}finally{
 await browser.close()
 rmSync(html,{force:true})
}

