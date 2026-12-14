// Simulate a suspended tab losing its WebGL context while in a match.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const where=process.argv[2]||'http://127.0.0.1:4188/'
const url=/^(https?|file):/.test(where)?new URL(where):pathToFileURL(where)
url.searchParams.set('seed','MT-001')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:.75})
 page.setDefaultTimeout(27000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)})
 await page.goto(url.href)
 const ready=()=>page.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
 await ready()
 const click=async key=>{await page.locator('[data-act="'+key+'"]').first().click();await ready()}
 const state=()=>page.evaluate(()=>[midnight.place,midnight.g,midnight.combat.time,midnight.combat.paused])
 const lose=async()=>{
    const before=await state()
    assert.ok(await page.evaluate(()=>{
      const w=midnight.world
      if(!w.real)return false
      w.renderer.getContext().getExtension('WEBGL_lose_context').loseContext()
      return true
    }))
    await page.waitForFunction(()=>!midnight.busy&&!midnight.world?.real&&midnight.world?.key)
    assert.deepEqual(await state(),before)
    assert.ok(await page.evaluate(()=>midnight.world.plate?.naturalWidth>0))
    await click('settings')
    assert.equal(await page.locator('[data-id="quality/0"]').getAttribute('aria-pressed'),'true')
    await page.locator('[data-id="quality/1"]').click()
    await page.waitForFunction(()=>midnight.world?.real&&midnight.world.key&&midnight.world.renderer.info.render.triangles>0)
    await page.keyboard.press('Escape')
    assert.deepEqual(await state(),before)
    console.log(before[0],'restored without changing the queue, clock, match, turn, shop or gold.')
 }
 await click('new');await click('select');await click('confirm')
 await page.locator('[data-act="slot"][data-zone="shop"]').first().click()
 await ready()
 await lose()
 await page.locator('[data-act="slot"][data-zone="hand"]').first().click()
 await ready()
 await click('battle')
 await page.evaluate(()=>midnight.combat.pause(true))
 await lose()
 assert.deepEqual(errors,[])
}finally{await browser.close()}
