// node tests/records.mjs [dev URL or file URL]
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {Archive} from '../src/archive.js'
import {lobby,start,battle,advance} from '../src/logic/game.js'

const ar=new Archive(null)
function game(seed,tutorial=false){
 const g=lobby({seed,tutorial})
 start(g)
 while(g.phase!=='end'){battle(g,true);advance(g)}
 return g
}
const old=ar.finish(game('expired'))
const tutorial=ar.finish(game('tutorial',true))
const g=game('main')
const latest=ar.finish(g)
const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1600,height:900},hasTouch:true})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',r=>errors.push(r.url().slice(0,160)))
 await page.goto(process.argv[2]||'http://127.0.0.1:4188/')
 await page.waitForFunction(()=>window.midnight?.ready)
 const btn=(name,id)=>page.locator('#modals [data-act="'+name+'"]'+(id!=null?'[data-id="'+id+'"]':''))
 const click=(name,id)=>btn(name,id).first().click()
 const open=()=>page.locator('#view [data-act="records"]').click()
 const esc=()=>page.keyboard.press('Escape')
 const fit=async()=>assert.deepEqual(await page.locator('.records').evaluate(async root=>{
   const until=performance.now()+15000
   while(root.querySelector('img[data-mt-pending]')){
      if(performance.now()>until)throw Error('Timed out preparing archive artwork')
      await new Promise(resolve=>requestAnimationFrame(resolve))
   }
   await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode()))
   const issues=[...root.querySelectorAll('*')].filter(el=>
      !el.matches('.scroll-x')&&el.clientWidth&&el.scrollWidth>el.clientWidth+4
   ).map(el=>[el.className,el.textContent])
   for(const image of root.querySelectorAll('.rec-duel:only-child .rec-side img')){
     if(image.clientWidth<image.parentElement.clientWidth*.8)issues.push(['portrait',image.clientWidth])
   }
   return issues
 }),[])
 await open()
 await page.locator('.rec-blank').waitFor()
 await fit()
 assert.equal(await btn('readSave').count(),1)
 await esc()
 await page.evaluate(files=>{
  const ar=window.midnight.ar
  for(const text of files)ar.finish(ar.unpack(text))
  ar._drop(ar.list().at(-1).id)
 },[old,tutorial,latest].map(id=>ar.pack(ar.load(id))))
 await open()
 assert.equal(await btn('rec-open').count(),2)
 await fit()
 await click('rec-filter')
 assert.equal(await btn('rec-open').count(),1)
 await click('rec-filter')
 assert.equal(await btn('rec-open').count(),2)
 await click('rec-mode',1)
 assert.equal(await btn('rec-open').count(),1)
 await click('rec-mode',0)
 await page.keyboard.press('ArrowDown')
 await page.keyboard.press('ArrowDown')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),await btn('rec-open').last().getAttribute('data-id'))
 await btn('rec-open').last().click()
 assert.equal(await btn('rec-seat').count(),8)
 assert.equal(await btn('rec-watch').count(),0)
 await click('rec-seat',1)
 assert.equal(await page.locator('.rec-unavailable dd').last().innerText(),String(ar.load(old).players[1].stats.peak))
 await fit()
 await esc()
 await click('rec-open')
 assert.equal(await btn('rec-watch').count(),g.tape[g.players[0].round-1].clashes.length)
 await page.keyboard.press('End')
 assert.equal(await btn('rec-turn',g.tape.length-1).getAttribute('aria-pressed'),'true')
 await fit()
 await page.keyboard.press('Home')
 assert.equal(await btn('rec-turn',0).getAttribute('aria-pressed'),'true')
 await page.keyboard.press('ArrowRight')
 assert.equal(await btn('rec-turn',1).getAttribute('aria-pressed'),'true')
 await page.keyboard.press('ArrowLeft')
 await click('rec-turn',0)
 assert.equal(await btn('rec-watch').count(),4)
 const [download]=await Promise.all([page.waitForEvent('download'),click('rec-download')])
 assert.equal(ar.unpack(await readFile(await download.path(),'utf8')).seed,g.seed)
 await click('language')
 await page.setViewportSize({width:390,height:844})
 await page.waitForSelector('.narrow .records')
 await fit()
 await page.keyboard.press('End')
 await fit()
 await page.keyboard.press('Home')
 await click('rec-seat',2)
 assert.equal(await btn('rec-unit').count(),g.scout[2].board.length)
 await page.locator('.rec-units canvas').first().waitFor()
 await click('rec-unit',0)
 await page.locator('.lib').waitFor()
 await esc()
 await btn('rec-watch',2).waitFor()
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'rec-unit')
 assert.equal(await btn('rec-seat',2).getAttribute('aria-pressed'),'true')
 await page.setViewportSize({width:1366,height:768})
 await click('rec-watch',2)
 await page.waitForFunction(()=>window.midnight.combat.replay&&window.midnight.combat.game)
 assert.equal(await page.evaluate(()=>window.midnight.combat.game.input.seed),g.tape[0].clashes[2].input.seed)
 await page.locator('[data-act="exitReplay"]').last().click()
 await btn('rec-watch',2).waitFor()
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'rec-watch')
 assert.equal(await btn('rec-turn',0).first().getAttribute('aria-pressed'),'true')
 await esc()
 await esc()
 await page.locator('.records').waitFor({state:'detached'})
 await open()
 const [file]=await Promise.all([page.waitForEvent("filechooser"),click("readSave")])
 await file.setFiles(await download.path())
 await btn("rec-download").waitFor()
 assert.equal(await page.evaluate(()=>window.midnight.records.g.seed),g.seed)
 assert.deepEqual(errors,[])
 console.log('History, replay navigation and export passed')
}finally{
 await browser.close()
}
