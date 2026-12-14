// Smoke test the staged Pages site and the exact same deployed subpath.
// The optional --deployed mode only reads public game and verification files.
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {host} from './travel.mjs'
const site='.work/pages',origin='https://kaihuatang.github.io/MidnightTavern.game/'
const live=process.argv.includes('--deployed')
const raw=process.argv.includes('--light')
const report=JSON.parse(readFileSync('dist/travel-manifest.json','utf8'))
const sums=readFileSync(join(site,'SHA256SUMS.txt'),'utf8')
const allowed=sums.trimEnd().split('\n').map(row=>row.slice(66)).concat('SHA256SUMS.txt')
const files=allowed.map(path=>({path,size:statSync(join(site,path)).size}))
for(const readme of ['README.md','README.zh-CN.md']){
   const md=readFileSync(readme,'utf8')
   const refs=Array.from(md.matchAll(/(?:href="|src="|\]\()([^" )]+)["\)]/g),m=>m[1])
   for(const ref of refs){
      if(ref.startsWith(origin)){
         const path=decodeURI(new URL(ref).pathname.slice(new URL(origin).pathname.length))
         assert(!path||allowed.includes(path),ref)
      }else if(!/^(?:https?:|#)/.test(ref))assert(statSync(ref.split('#')[0]),ref)
   }
   assert(refs.length>=30,readme)
   console.log(readme,refs.length,'references, all bundled and site links resolve')
}
const local=live?null:await host(site,{files,file:''},new URL(origin).pathname)
const base=local?.url||origin
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const errors=[]
async function arrival(){
 // Stall the last backing plate to inspect the real waiting screen. Even
 // in a warm cache the counter should never issue two network transfers.
 const p=await browser.newPage({reducedMotion:'reduce',locale:'en-US'})
 const seen=[]
 p.on('request',r=>{if(r.url().startsWith(base+'assets/'))seen.push(r.url().slice(base.length))})
 const gate=Promise.withResolvers()
 await p.route('**/art/back-5.webp.js',async r=>{await gate.promise;await r.continue()})
 try{
   await p.goto(base+'?lang=en&low=1',{waitUntil:'domcontentloaded'})
   await p.waitForFunction(()=>document.querySelector('#boot b')?.textContent==='24 / 25')
   for(const [width,height] of [[360,740],[667,320],[1440,860]]){
      await p.setViewportSize({width,height})
      const fitting=await p.evaluate(()=>{
         const q=document.querySelector('#boot .mt-pass'),r=q.getBoundingClientRect()
         return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
           getComputedStyle(q.querySelector('.mt-emblem'),'::after').animationName==='none'
      })
      assert(fitting,width+' × '+height+' boarding signal')
   }
   gate.resolve()
   await p.waitForFunction(()=>window.midnight?.ready&&!document.getElementById('boot'))
   assert.equal(new Set(seen).size,25)
   assert.equal(seen.length,25)
   assert(!seen.some(k=>/\/(exhibit|audio)\//.test(k)),seen)
   const bytes=seen.reduce((s,k)=>s+statSync(join(site,k)).size,0)
   console.log('Opening signal, three screen sizes,',seen.length,'lobby requests,',bytes,'B')
 }finally{gate.resolve();await p.close()}
}
try{
 if(!live)await arrival()
 const page=await browser.newPage({viewport:{width:1366,height:768},locale:'en-US',reducedMotion:'no-preference'})
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,160))})
 page.on('request',r=>{
    if(/^https?:/.test(r.url())&&!r.url().startsWith(base))errors.push('external request '+r.url().slice(0,160))
 })
 const url=new URL(base)
 url.searchParams.set('lang','en')
 url.searchParams.set('seed','MT-21178')
 if(raw)url.searchParams.set('low','1')
 const play=async name=>{await page.locator('[data-act="'+name+'"]').first().click()}
 const at=async name=>{await page.waitForFunction(n=>window.midnight?.ready&&midnight.place===n&&!midnight.busy&&!midnight.dialog,name)}
 const load=async url=>{
    const response=await page.goto(url,{waitUntil:'domcontentloaded'})
    assert.equal(response.status(),200)
    await at('home')
    assert.equal(await page.evaluate(()=>Object.keys(__MIDNIGHT_ASSETS__).length),report.count)
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),origin)
 }
 await load(url.href)
 assert.equal(await page.locator('html').getAttribute('lang'),'en')
 const check=await page.evaluate(async()=>{const r=await fetch('SHA256SUMS.txt',{cache:'no-store'});return [r.status,await r.text()]})
 assert.equal(check[0],200)
 assert(check[1]===sums,'Published checksums differ from the prepared site')
 console.log(base,'same file list as staging',files.length,'files')
 const drawn=await page.evaluate(()=>midnight.foyer.deck.real)
 assert.equal(drawn,!raw)
 await page.keyboard.press('b')
 await page.waitForFunction(()=>midnight.foyer.deck.bound)
 await page.keyboard.press('n')
 await page.waitForFunction(()=>!midnight.foyer.deck.bound)
 await play('manual')
 await page.waitForFunction(()=>midnight.exhibit.press?.pages?.length===36&&midnight.exhibit.shadow?.querySelector('.page'))
 const book=await page.evaluate(()=>{const {proof,files}=midnight.exhibit.press;return {proof,files}})
 assert.equal(book.files['MidnightTavern_Manual.pdf'],report.assets.find(i=>i.key.endsWith('.pdf')).sha256)
 assert.equal(book.proof,false)
 await page.keyboard.press('Escape')
 await at('home')
 await play('trailer')
 await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.08)
 assert.deepEqual(await page.evaluate(()=>{
    const v=document.querySelector('video')
    v.currentTime=69
    return [v.videoWidth,v.videoHeight,Math.round(v.duration)]
 }),[1920,1080,96])
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.seeking&&v.readyState>=3&&v.currentTime>=69})
 await page.keyboard.press('Escape')
 await at('home')
 console.log('English foyer, capture, rescue, manual and film seek OK')
 url.searchParams.set('lang','zh')
 await load(url.href)
 assert.equal(await page.locator('html').getAttribute('lang'),'zh-Hans')
 await play('new');await at('draft')
 assert.equal(await page.locator('[data-act=select]').count(),4)
 await play('select');await play('confirm');await at('shop')
 assert.equal(await page.evaluate(()=>midnight.g.players.length),8)
 const slot=zone=>page.locator('[data-act=slot][data-zone='+zone+']').first()
 await slot('shop').click()
 await slot('hand').click()
 await slot('board').waitFor()
 await play('battle');await at('battle')
 const stage=await page.evaluate(()=>({round:midnight.g.round,webgl:midnight.world.real,venue:midnight.g.venue}))
 assert.equal(stage.webgl,!raw)
 console.log('Chinese 4-hero draft, buy, play and first fight OK',stage)
 await page.goto(base+'Extras/MidnightTavern_PlayTheTurn.html?lang=en#6')
 assert.equal(await page.locator('[aria-current=page]').getAttribute('data-a'),'station:5')
 assert.equal(await page.locator('html').getAttribute('lang'),'en')
 if(!live){
    const offline=await browser.newPage({offline:true})
    await offline.goto(pathToFileURL(join(site,'index.html')).href+'?lang=en&low=1#local',{waitUntil:'commit'})
    await offline.waitForURL('**/MidnightTavern.html?lang=en&low=1#local')
    await offline.waitForFunction(()=>window.midnight?.ready)
    assert.equal(await offline.locator('html').getAttribute('lang'),'en')
    console.log('Double-clicking index.html opens the portable entry offline')
 }
 assert.deepEqual(errors,[])
 console.log('Finale companion, cache and links OK')
}finally{
 await browser.close()
 local?.close()
}
