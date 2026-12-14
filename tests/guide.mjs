// node tests/guide.mjs [dev URL or file:///.../dist/MidnightTavern.html]
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {units} from '../src/logic/common.js'
import {tribes,words} from '../src/data/glossary.js'
import {bands} from '../src/data/marks.js'
import {describe} from '../src/data/text.js'

const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(12000)
 const guide=page.locator('#modals .fg')
 const tap=(act,id)=>guide.locator('[data-act="'+act+'"]'+(id!=null?'[data-id="'+id+'"]':'')).first().tap()
 const check=async()=>assert.deepEqual(await guide.evaluate(async root=>{
   const until=performance.now()+15000
   while(root.querySelector('img[data-mt-pending]')){
      if(performance.now()>until)throw Error('Timed out preparing guide artwork')
      await new Promise(resolve=>requestAnimationFrame(resolve))
   }
   await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode()))
   return [...root.querySelectorAll('*')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+4).map(el=>[el.className,el.innerText])
 }),[])
 await page.goto(process.argv[2]||'http://127.0.0.1:4188/')
 await page.waitForFunction(()=>window.midnight?.ready)
 await page.locator('[data-act="guide"]').first().tap()
 await check()
 const sections=['basics','tavern','combat','controls','keywords','tribes']
 async function inspect(l){
   for(const id of sections){
     await tap('guide-tab',id)
     await guide.locator('.fg-'+id).waitFor()
     await check()
     if(id==='combat'&&l===1){
       const hit=guide.locator('.fg-hit output')
       assert.equal(await hit.innerText(),'5 damage')
       await tap('guide-cap',1)
       assert.equal(await hit.innerText(),'9 damage')
       await tap('guide-tier',2)
       await tap('guide-tier',2)
       assert.equal(await hit.innerText(),'10 damage')
       await tap('guide-cap',3)
       assert.equal(await hit.innerText(),'11 damage')
     }
     if(id==='controls'){
       const keys=await guide.locator('kbd').allTextContents()
       for(const key of ['V','B','P','R','Q / W'])assert.ok(keys.includes(key))
     }
     if(id==='keywords'){
       const terms=await guide.locator('.fg-defs b').allTextContents()
       assert.deepEqual(terms.sort(),Object.values(words).map(w=>w[l]).sort())
       const marks=await guide.locator('.fg-defs').last().locator('button').evaluateAll(cards=>cards.map(c=>c.dataset.id))
       assert.deepEqual(marks.map(key=>units[+key.slice(1)].mark.op),bands.filter(Boolean))
       await page.keyboard.press('End')
       assert.ok(await guide.locator('.fg-scroll').evaluate(el=>el.scrollTop>0&&Math.abs(el.scrollHeight-el.scrollTop-el.clientHeight)<2))
       await page.keyboard.press('Home')
       assert.equal(await guide.locator('.fg-scroll').evaluate(el=>el.scrollTop),0)
     }
   }
   assert.equal(await guide.locator('.fg-types button').count(),tribes.length)
   for(let i=0;i<tribes.length;i++){
     await tap('guide-tribe',i)
     await check()
     const combo=guide.locator('.fg-combo')
     const cards=await combo.locator('.fg-duo button').evaluateAll(nodes=>nodes.map(el=>({
       id:+el.dataset.id.slice(1),name:el.querySelector('b').textContent,stats:el.querySelector('strong').textContent,
       tier:+el.querySelector('small').textContent,body:el.querySelector('p').textContent
     })))
     assert.equal(cards.length,2)
     for(const {id,name,stats,tier,body} of cards){
       const d=units[id]
       assert.equal(d.tribe,i)
       assert.ok(!d.token&&tier<=2)
       assert.equal(d.tier,tier)
       assert.equal(d.name[l],name)
       assert.equal(d.a+'/'+d.h,stats)
       assert.equal(describe(d,l),body)
     }
     if(i!==9)assert.ok(cards.some(c=>units[c.id].mark?.op===bands[i]))
     const practice=await combo.locator('[data-act=rehearse]').evaluateAll(buttons=>buttons.map(b=>+b.dataset.id))
     assert.deepEqual(practice,i===9?[]:[i])
   }
 }
 await tap('language')
 await inspect(1)
 await tap('guide-tab','keywords')
 await page.keyboard.press('/')
 const search=guide.locator('.fg-find input')
 assert.ok(await search.evaluate(el=>el===document.activeElement))
 await search.fill('not a real keyword')
 await guide.locator('.fg-empty').waitFor()
 await search.fill('追猎')
 assert.ok((await guide.locator('.fg-defs button:visible b').allTextContents()).includes('Hunt'))
 await guide.locator('[data-term=hunt]').tap()
 await page.locator('.lib').waitFor()
 await page.keyboard.press('Escape')
 assert.equal(await search.inputValue(),'追猎')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.term),'hunt')
 await tap('guide-clear')
 assert.equal(await guide.locator('.fg-defs button:visible').count(),Object.keys(words).length)
 await search.fill('graft')
 await page.keyboard.press('Escape')
 assert.equal(await search.inputValue(),'')
 await tap('guide-tab','tribes')
 await tap('guide-tribe',4)
 await guide.locator('.fg-duo canvas').last().waitFor()
 assert.equal(await guide.locator('.fg-duo canvas').count(),2)
 await tap('guide-card','u102')
 await page.locator('.lib').waitFor()
 await page.keyboard.press('Escape')
 assert.equal(await guide.locator('.fg-types [aria-pressed=true]').getAttribute('data-id'),'4')
 await page.setViewportSize({width:320,height:568})
 await page.locator('.narrow .fg').waitFor()
 await check()
 await tap('language')
 await inspect(0)
 await tap('guide-tab','keywords')
 await check()
 await tap('guide-card','s75')
 await page.locator('.lib').waitFor()
 await page.keyboard.press('Escape')
 assert.ok(await guide.locator('.fg-scroll').evaluate(el=>el.scrollTop>0))
 await tap('guide-card','u300')
 await page.locator('.lib').waitFor()
 await page.keyboard.press('Escape')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.id),'u300')
 await page.keyboard.press('ArrowLeft')
 await guide.locator('.fg-combat').waitFor()
 await page.keyboard.press('Escape')
 await guide.waitFor({state:'hidden'})
 await page.locator('[data-act="new"]').first().tap()
 const tribe=page.locator('.tribe-tag').first()
 const id=await tribe.getAttribute('data-id')
 await tribe.tap()
 assert.equal(await guide.locator('.fg-types [aria-pressed=true]').getAttribute('data-id'),id)
 assert.equal(await guide.locator('.fg-types .ic').count(),6)
 await tap('guide-back')
 await guide.waitFor({state:'hidden'})
 assert.deepEqual(errors,[])
 console.log('Guide navigation, art, glossary, combos and card links passed.')
}finally{await browser.close()}
