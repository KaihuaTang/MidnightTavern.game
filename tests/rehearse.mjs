import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {drills,drill} from '../src/logic/drills.js'

const target=process.argv[2]||'http://127.0.0.1:4188/'
const b=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await b.newPage({viewport:{width:1280,height:720},hasTouch:true})
 const errors=[]
 page.setDefaultTimeout(10500)
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 const tap=(name,id)=>page.locator('[data-act="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]')).first().tap()
 await page.goto(target+'?low&seed=MT-097')
 await page.waitForFunction(()=>window.midnight?.ready)
 await tap('guide');await tap('guide-tab','tribes');await tap('guide-tribe',0)
 await tap('rehearse')
 await page.keyboard.press('1')
 assert.equal(await page.evaluate(()=>midnight.rehearse.run.correct),false)
 await tap('try-hint')
 assert(await page.evaluate(()=>midnight.rehearse.hints))
 await tap('try-reset')
 await page.keyboard.press('2')
 assert(await page.evaluate(()=>midnight.rehearse.run.correct))
 await page.locator('.try-piece canvas').waitFor()
 assert.equal(await page.locator('.try-piece').count(),1)
 await page.keyboard.press('c')
 assert.equal(await page.locator('.try-piece').count(),2)
 assert.equal(await page.locator('[data-act=try-compare][aria-pressed=true]').getAttribute('data-id'),'0')
 await tap('try-card',4)
 await page.locator('.lib').waitFor()
 await page.keyboard.press('Escape')
 await page.locator('.try-room').waitFor()
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'try-card')
 assert.equal(await page.locator('[data-act=try-compare][aria-pressed=true]').getAttribute('data-id'),'0')
 await tap('try-compare',1)
 assert.equal(await page.locator('.try-piece').count(),1)
 assert.equal(await page.evaluate(()=>midnight.rehearse.cleared.size),1)
 await page.keyboard.press('ArrowRight')
 assert.equal(await page.evaluate(()=>midnight.rehearse.id),1)
 await page.keyboard.press('Escape')
 await page.waitForSelector('.fg-try')
 await tap('guide-back')
 await tap('new')
 await page.locator('.hero-card').first().tap()
 await tap('confirm')
 await page.waitForSelector('.hit-shop')
 await page.waitForFunction(()=>!midnight.busy)
 const before=await page.evaluate(()=>JSON.stringify(midnight.g))
 await tap('guide')
 await tap('guide-tab','tribes');await tap('guide-tribe',5)
 await tap('rehearse')
 const viewports=[[1280,720],[1120,820],[360,640],[320,568],[390,844],[844,390],[820,1024],[1024,768]]
 const issues=[]
 for(const [width,height] of viewports){
   await page.setViewportSize({width,height})
   await page.waitForTimeout(110)
   for(const lang of [0,1]){
     if(await page.evaluate(()=>midnight.l)!==lang)await page.locator('.try-room [data-act="language"]').tap()
     const defects=await page.evaluate(async()=>{
       const a=midnight
       await document.fonts.ready
       let issues=[]
       for(let i=0;i<13;i++){
         if(i===9)continue
         a.rehearse.open(i)
         for(const which of [0,1,null]){
           if(which==null)a.rehearse.action('hint')
           else a.rehearse.action('pick',which)
           const check=(cls,detail)=>issues.push([i,which,cls,detail])
           const scope=document.querySelector('.try-room')
           const notes=scope.querySelector('.try-notes')
           if(notes.scrollHeight>notes.clientHeight+2)check('notes',notes.scrollHeight-notes.clientHeight)
           if(scope.querySelector('p').getBoundingClientRect().bottom>notes.getBoundingClientRect().bottom+1)check('copy','clipped')
           const line=scope.querySelector('.try-row')
           for(const node of line.querySelectorAll('.try-piece')){
             if(!node.offsetHeight||node.offsetLeft<0||node.offsetLeft+node.offsetWidth>line.clientWidth+1||
                node.offsetTop<0||node.offsetTop+node.offsetHeight>line.clientHeight+1)check('card',node.dataset.testCard)
           }
           for(const el of scope.querySelectorAll('button,.try-notes h2,.try-notes h3,.try-foe,.try-badge')){
             const r=el.getBoundingClientRect()
             if((el.scrollWidth>el.clientWidth+3||r.left<-2||r.right>innerWidth+2||r.top<0||r.bottom>innerHeight+1)&&!el.matches('.call'))check(el.textContent,[r.left,r.right,r.top,r.bottom,el.scrollWidth,el.clientWidth].map(Math.round))
           }
           if(document.querySelector('#stage').scrollTop||document.querySelector('#stage').scrollLeft)check('viewport','scroll')
         }
       }
       return issues
     })
     if(defects.length)issues.push({width,height,lang,count:defects.length,sample:defects.slice(0,4)})
   }
 }
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(140)
 for(const i of drills){
   await tap('try-select',i)
   await tap('try-pick',drill(i,0).correct?0:1)
   assert(await page.evaluate(()=>midnight.rehearse.run.correct))
 }
 assert.equal(await page.evaluate(()=>midnight.rehearse.cleared.size),12)
 await tap('try-close')
 assert.equal(await page.locator('.fg-types [aria-pressed=true]').getAttribute('data-id'),'5')
 await tap('guide-back')
 assert.equal(await page.evaluate(()=>JSON.stringify(midnight.g)),before)
 await page.reload()
 await page.waitForFunction(()=>window.midnight?.ready)
 assert.equal(await page.evaluate(()=>midnight.rehearse.cleared.size),12)
 assert.deepEqual(errors,[])
 console.log('Exercises, keyboard, tap, 12 / 12, reload and return to the exact roster. Layouts',viewports.length,'x 2')
 if(issues.length)console.log(JSON.stringify(issues))
 assert.equal(issues.length,0)
}finally{await b.close()}

