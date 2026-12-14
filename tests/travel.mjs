// Run from midnight/. The normal file: and local HTTP paths share the
// exact same folder. The loopback server serves only its listed files.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {once} from 'node:events'
import {createReadStream,copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {join,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {chromium,firefox,webkit} from 'playwright'
import {mime} from '../tools/pack.mjs'
import {verifyTravel} from '../tools/travel.mjs'
import {run} from './engines.mjs'

const folder='dist/MidnightTavern'
const pdf='MidnightTavern_Manual.pdf',movie='MidnightTavern_Trailer.mp4'
const sorted=items=>items.map(({key,sha256,size})=>({key,sha256,size})).sort((a,b)=>a.key.localeCompare(b.key))
export function checkTravel(dir=folder,compare=false){
 const report=verifyTravel(dir)
 const html=readFileSync(join(dir,report.file),'utf8')
 assert(report.bytes<1048576)
 assert(!html.includes('data-mt-file')&&!html.includes(';base64,'))
 for(const file of report.assets){
    if(file.path.endsWith('.js')){
       const text=readFileSync(join(dir,file.path),'utf8')
       const start='document.currentScript.mtSupply('+JSON.stringify(file.key)+',"'
       assert(text.startsWith(start)&&text.endsWith('")\n'),file.key)
       const data=Buffer.from(text.slice(start.length,-3),'base64')
       assert(data.equals(readFileSync('public/'+file.key)),file.key)
    }else assert.equal(file.path,'assets/'+file.key)
 }
 if(compare){
    const full=JSON.parse(readFileSync('dist/manifest.json','utf8'))
    assert.equal(report.version,full.version)
    assert.equal(report.assetBytes,full.assetBytes)
    assert.deepEqual(sorted(report.assets),sorted(full.assets))
 }
 console.log('Verified',report.count,'assets and',report.files.length,'files,',report.bytes,'byte HTML')
 return report
}

async function fallback(browser,dir,name){
 mkdirSync('.work',{recursive:true})
 const scratch=mkdtempSync('.work/拆开的入口 (79) & #% ')
 const page=await browser.newPage({offline:true,viewport:{width:390,height:700}})
 try{
    const entry=join(scratch,name)
    copyFileSync(join(dir,name),entry)
    await page.goto(pathToFileURL(entry).href+'?lang=en')
    const box=page.locator('#mt-help[open]')
    await box.waitFor()
    const body=await box.innerText()
    for(const phrase of ['完整解压','Extract','assets',name,'Retry'])assert(body.includes(phrase))
    assert(await box.evaluate(node=>node.scrollWidth<=node.clientWidth))
    assert.equal(await page.evaluate(()=>!!window.midnight),false)
    // Simulate an interrupted extraction. The registry is present, but the
    // compiled application was cut short. Retry should identify that file.
    mkdirSync(join(scratch,'assets'))
    for(const file of ['game.css','projector.css','routes.js'])
       copyFileSync(join(dir,'assets',file),join(scratch,'assets',file))
    const code=readFileSync(join(dir,'assets/game.js'))
    writeFileSync(join(scratch,'assets/game.js'),code.subarray(0,256))
    await box.locator('button[autofocus]').click()
    await page.waitForFunction(()=>document.querySelector('#mt-help[open] code')?.textContent==='./assets/game.js')
    assert.equal(await page.evaluate(()=>!!window.midnight),false)
 }finally{
    await page.close()
    rmSync(scratch,{recursive:true,force:true})
 }
}

export async function host(dir,report,prefix='/旅行 79 (local) #%/'){
 const paths=new Map(report.files.map(f=>[prefix+f.path,f]))
 if(!report.file&&paths.has(prefix+'index.html'))paths.set(prefix,paths.get(prefix+'index.html'))
 const ranges=[]
 const server=createServer((req,res)=>{
    let file
    try{file=paths.get(decodeURIComponent(new URL(req.url,'http://localhost').pathname))}catch{}
    if(!file){res.writeHead(404);res.end();return}
    const {size,path}=file
    let start=0,end=size-1
    res.setHeader('Accept-Ranges','bytes')
    res.setHeader('Content-Type',mime(path))
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
    if(range){
       start=Number(range[1])
       if(range[2])end=Math.min(end,Number(range[2]))
       if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
       res.statusCode=206
       res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
       if(/\.(mp4|webm)$/.test(path))ranges.push(start)
    }
    res.setHeader('Content-Length',end-start+1)
    if(req.method==='HEAD'){res.end();return}
    const source=createReadStream(join(dir,path),{start,end})
    res.on('close',()=>source.destroy())
    source.on('error',e=>res.destroy(e))
    source.pipe(res)
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const url='http://127.0.0.1:'+server.address().port+'/'+encodeURIComponent(prefix.slice(1,-1))+'/'+report.file
 return {url,ranges,close(){server.close();server.closeAllConnections()}}
}

async function publication(page,report,name,local){
 const item=report.assets.find(x=>x.key==='exhibit/'+name)
 const source=page.url(),target=new URL(item.path,source).href
 const result=[page.waitForEvent('download')]
 // A browser may display the original or save a copy automatically.
 if(local)result.push(page.waitForEvent('popup').then(async tab=>{
    await tab.waitForURL(target,{waitUntil:'commit'})
    return tab
 }))
 const saved=Promise.any(result)
 await page.locator('[data-act="ex-save"]').click()
 const file=await saved
 assert.equal(file.url(),target)
 assert.equal(page.url(),source)
 if(file.suggestedFilename){
    assert.equal(file.suggestedFilename(),name)
    assert.equal(await file.failure(),null)
    const hash=createHash('sha256')
    for await(const chunk of createReadStream(await file.path()))hash.update(chunk)
    assert.equal(hash.digest('hex'),item.sha256)
    await file.delete()
 }else await file.close()
 await page.bringToFront()
}

async function readBook(page,complete){
 await page.waitForFunction(()=>midnight.exhibit.press&&document.querySelector('.ex-print')?.shadowRoot?.querySelector('.page'))
 const result=await page.evaluate(async complete=>{
    const e=midnight.exhibit,pages=e.press.pages.length
    let images=0,links=0
    for(let i=0;i<(complete?pages:2);i++){
       e.go(i)
       const shadow=e.shadow
       for(let n=0;shadow.querySelector('img[data-mt-pending]');n++){
          if(n>=800)throw Error('Unresolved picture on page '+(i+1))
          await new Promise(r=>setTimeout(r,10))
       }
       await Promise.all([...shadow.querySelectorAll('img')].map(async img=>{
          await img.decode()
          if(!img.naturalWidth)throw Error('Empty picture on page '+(i+1))
          images++
       }))
       links+=shadow.querySelectorAll('a[data-sheet]').length
    }
    return {pages,images,links}
 },complete)
 assert.equal(result.pages,36)
 if(complete)assert(result.images>40&&result.links>=result.pages)
 console.log('Reader',result)
}

async function inspect(browser,report,url,local){
 const page=await browser.newPage({offline:local,acceptDownloads:true,viewport:{width:1280,height:720}})
 const errors=[],requests=[]
 page.setDefaultTimeout(40000)
 const root=new URL('.',url)
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',m=>{
    if(m.type()==='error'||/Local font fallback|Unable to play|Sound unavailable/.test(m.text()))
       errors.push(m.text().slice(0,200))
 })
 page.on('request',req=>{
    const src=new URL(req.url())
    if(['data:','blob:'].includes(src.protocol))return
    const path=decodeURIComponent(src.pathname),base=decodeURIComponent(root.pathname)
    if(!path.startsWith(base)||src.origin!==root.origin||src.protocol!==root.protocol)errors.push(src.href)
    else requests.push(path.slice(base.length))
 })
 const act=key=>page.locator('[data-act="'+key+'"]').first().click()
 try{
    // Browsers expose no Resource Timing records for many local files.
    // Track what the user actually sees before the lobby removes its sign.
    await page.addInitScript(()=>{
       const sequence=window.arrivalSignals=[]
       const observer=new MutationObserver(()=>{
          const text=document.querySelector('#boot .mt-arriving b')?.textContent
          if(text&&parseInt(text,10)!==sequence.at(-1))sequence.push(parseInt(text,10))
          if(window.midnight?.ready)observer.disconnect()
       })
       observer.observe(document,{childList:true,subtree:true})
    })
    await page.goto(url+'?seed=MT-089&lang=en'+(local?'':'&low=1'))
    await page.waitForFunction(()=>window.midnight?.ready)
    assert.deepEqual(await page.evaluate(()=>[document.documentElement.lang,document.fonts.size,Object.keys(window.__MIDNIGHT_ASSETS__).length]),['en',7,report.count])
    const signals=await page.evaluate(()=>window.arrivalSignals)
    assert(signals.length>=2&&signals.at(-1)>=15&&signals.at(-1)<=25&&
           signals.every((s,i)=>!i||s>signals[i-1]),'Loading signal '+signals.join(','))
    assert(!requests.some(x=>/^(assets\/(audio|exhibit)\/)/.test(x)))
    if(requests.length){
       const sizes=new Map(report.files.map(f=>[f.path,f.size]))
       const bytes=requests.reduce((sum,path)=>sum+sizes.get(path),0)
       assert(Number.isFinite(bytes),'Unknown resource in startup requests')
       console.log(root.protocol,requests.length,'startup requests,',(bytes/1048576).toFixed(2),'MiB')
    }
    await act('manual')
    await readBook(page,local)
    await publication(page,report,pdf,local)
    await page.keyboard.press('Escape')
    await act('language')
    assert.equal(await page.evaluate(()=>document.documentElement.lang),'zh-Hans')
    await act('trailer')
    await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.05)
    const video=await page.evaluate(()=>{
       const v=document.querySelector('video')
       return [v.videoWidth,v.videoHeight,v.duration,v.getAttribute('src')]
    })
    assert.deepEqual(video.slice(0,2),[1920,1080])
    assert(Math.abs(video[2]-96)<.1)
    assert(['./assets/exhibit/'+movie,'./assets/exhibit/alternate.webm'].includes(video[3]))
    for(const time of [85,12,53]){
       await page.evaluate(time=>document.querySelector('video').currentTime=time,time)
       await page.waitForFunction(time=>{
          const v=document.querySelector('video')
          return v&&!v.seeking&&v.readyState>=3&&Math.abs(v.currentTime-time)<1.5
       },time)
    }
    console.log('Played and sought',video)
    await publication(page,report,movie,local)
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!midnight.dialog&&!midnight.sound.cinema)
    assert.deepEqual(errors,[])
 }finally{await page.context().close()}
}

export async function runTravel(name='chromium',dir=folder,options={}){
 const report=checkTravel(dir,options.compare)
 if(options.bytesOnly)return report
 const file=join(dir,report.file)
 const browser=await ({chromium,firefox,webkit})[name].launch()
 try{
    await fallback(browser,dir,report.file)
    await inspect(browser,report,pathToFileURL(file).href,true)
    const server=await host(dir,report)
    try{
       await inspect(browser,report,server.url,false)
       assert(server.ranges.length,'No range requests for the trailer')
    }finally{server.close()}
 }finally{await browser.close()}
 await run(name,file,!!options.allArt,report.assets.map(a=>a.key))
 return report
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2)
 await runTravel(args.find(x=>x.startsWith('--engine='))?.slice(9),args.find(x=>!x.startsWith('--')),
    {allArt:args.includes('--all-art'),compare:args.includes('--compare'),bytesOnly:args.includes('--bytes-only')})
}
