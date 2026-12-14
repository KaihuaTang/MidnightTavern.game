// env -u DISPLAY node tests/photo.mjs [dist/MidnightTavern.html]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import sharp from 'sharp'

const input=process.argv[2]||'http://127.0.0.1:4188/'
const base=/^(https?|file):/.test(input)?new URL(input):pathToFileURL(input)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
mkdirSync('.work/photo',{recursive:true})
try{
 for(const [id,viewport] of [[0,{width:1280,height:720}],[1,{width:403,height:886}]]){
   const errors=[]
   const page=await browser.newPage({viewport,acceptDownloads:true,hasTouch:!!id})
   page.on('pageerror',e=>errors.push(String(e)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   const url=new URL(base)
   url.searchParams.set('seed','MT-411')
   if(id)url.searchParams.set('lang','en')
   const get=code=>page.evaluate(code=>eval('(a=>('+code+'))(window.midnight)'),code)
   const click=key=>page.locator('[data-act="'+key+'"]:visible').last().click()
   await page.goto(url.href)
   await page.waitForFunction(()=>window.midnight?.ready)
   const original=await page.evaluate(async(id)=>{
     const a=window.midnight
     a.frameEnabled=false
     if(id)a.prefs.quality=0
     await a.act('new');await a.act('select',String(a.g.choices[0]));await a.act('confirm')
     const p=a.g.players[0]
     await a.act('take',p.shop[0].uid);await a.act('take',p.hand[0].uid)
     await a.act('battle')
     const c=a.combat,f=c.dir.frames.find(f=>f.e.type==='hit')
     c.jump(f.beat+.074)
     return [c.time,c.duration,c.pose.cam,JSON.stringify(a.g)]
   },id)
   assert.equal(await get('a.world.real'),!id)
   assert(await get('a.combat.paused'))
   await click('audio')
   assert(await get('document.querySelector(".vs-intro").hidden'))
   await click('settings')
   for(const quality of id?[1,0]:[0,1]){
     await page.locator('[data-act="pref"][data-id="quality/'+quality+'"]').first().click()
     await page.waitForFunction(q=>window.midnight.world.real===!!q&&window.midnight.world.key&&window.midnight.world.combat,quality)
     assert(await get('a.combat.paused && document.querySelector(".vs-intro").hidden'))
     assert.equal(await get('a.combat.time'),original[0])
   }
   await page.keyboard.press('Escape')
   await click('photo-open')
   await page.waitForSelector('.photo-touch')
   const {width:w,height:h}=viewport
   await page.mouse.move(w*.5,h*.5)
   await page.mouse.down()
   await page.mouse.move(w*.43,h*.41,{steps:3})
   await page.mouse.up()
   await page.mouse.wheel(0,-67)
   await page.waitForFunction(zoom=>window.midnight.combat.photo.rig?.zoom>zoom,original[2].zoom)
   assert.notEqual(await get('a.combat.photo.rig.'+(id?'x':'orbit')),original[2][id?'x':'orbit'])
   await click('photo-next')
   await page.waitForFunction(t=>window.midnight.combat.time>t,original[0])
   await click('photo-prev')
   await page.waitForFunction(t=>Math.abs(window.midnight.combat.time-t)<1e-6,original[0])
   await click('photo-text')
   assert.equal(await get('a.combat.photo.text'),false)
   await click('photo-text')
   // Freeze ambient motion for a pixel comparison of the player's framing.
   await page.screenshot({path:'.work/photo/view-'+id+'.png'})
   const dl=page.waitForEvent('download')
   await click('photo-save')
   const file=await dl
   assert.equal(await file.failure(),null)
   const path='.work/photo/output-'+id+'.png'
   await file.saveAs(path)
   const meta=await sharp(path).metadata()
   assert.equal(meta.format,'png')
   assert(Math.max(meta.width,meta.height)>=2540)
   const src=await sharp(path).resize(w,h,{fit:'fill'}).removeAlpha().raw().toBuffer()
   const dst=await sharp('.work/photo/view-'+id+'.png').removeAlpha().raw().toBuffer()
   let sum=0,n=0
   for(let y=Math.ceil(h*.22);y<h*.73;y++)for(let x=Math.ceil(w*.2);x<w*.8;x++)for(let ch=0;ch<3;ch++){
     const j=(y*w+x)*3+ch
     sum+=Math.abs(src[j]-dst[j]);n++
   }
   assert(sum/n<14,'Framing or mismatch '+sum/n)
   await page.waitForFunction(()=>!window.midnight.combat.photo.saving)
   await click('photo-reset')
   assert.deepEqual(await get('a.combat.photo.r'),original[2])
   await page.keyboard.press('Escape')
   assert.equal(await get('a.combat.photo.active'),false)
   assert.equal(await get('a.combat.time'),original[0])
   assert.equal(await get('a.combat.duration'),original[1])
   assert.equal(await get('JSON.stringify(a.g)'),original[3])
   await click('playPause')
   assert.equal(await get('a.combat.paused'),false)
   assert.deepEqual(errors,[])
   console.log({id,width:meta.width,height:meta.height,displayToFileMeanPixelError:sum/n,download:file.suggestedFilename()})
   await page.close()
 }
}finally{await browser.close()}
