import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base=process.argv[2]||'http://127.0.0.1:4188/'
const url=base.match(/^https?:|^file:/)?base:pathToFileURL(resolve(base)).href
const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const testMode=process.argv[3]||'all'
const shots=process.env.CAPTURE_LESSON
if(shots)fs.mkdirSync(shots,{recursive:true})
const rows=[]
try{
for(const device of [0,1,2,3]){
 if(testMode!=='all'&&Number(testMode)!==device)continue
 const mobile=device===1,keyboard=device===3
 const [width,height]=[[1280,720],[390,844],[1366,768],[667,375]][device]
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:mobile})
 const bad=[]
 page.on('pageerror',e=>bad.push(e.message))
 page.on('console',o=>{if(o.type()==='error')bad.push(o.text().slice(0,140))})
 const view=u=>page.evaluate(arg=>eval('(a)=>'+arg)(window.midnight),u)
 // A pass under the CPU WebGL rasterizer can spend several seconds
 // compiling the first program. All phase and hand assertions still apply.
 page.setDefaultTimeout(device===2?28000:11000)
 const ready=async()=>{
   await page.waitForFunction(()=>window.midnight?.ready&&!window.midnight?.busy)
   const issues=await page.evaluate(()=>{
     const all=s=>[...document.querySelectorAll(s)]
     const coach=document.querySelector('.lesson-box')
     const errors=[]
     for(const el of all('.lesson-box,.lesson-done section,.pick-box,.pinned .peek-card,.round-outcome')){
       const r=el.getBoundingClientRect()
       if(r.left<-.5||r.right>innerWidth+.5||el.offsetHeight>midnight.v.h||el.scrollWidth>el.clientWidth+1)errors.push(el.className)
     }
     if(coach&&!midnight.table.pin){
       const r=coach.getBoundingClientRect()
       if(r.top<0||r.bottom>innerHeight)errors.push('coach outside viewport')
       for(const el of all('.lesson-lit,.hero-row,.bar-right,.my-powers,.cash,.choose-target,.bar-trade')){
         const b=el.getBoundingClientRect()
         if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)errors.push(['covered',el.className])
       }
     }
     return errors
   })
   assert.deepEqual(issues,[])
 }
 const press=async(key,focus)=>{
   await ready()
   if(focus)await page.waitForSelector(focus+':focus')
   await page.keyboard.press(key)
 }
 const click=async(sel,idx=0)=>{
   if(keyboard&&sel!==act('learn')){
     if(sel==='.hero-card.lesson-lit')return press('1')
     if(sel==='.metal.roll')return press('r')
     if(sel===act('skipFight'))return press('Enter')
     if(sel===act('choose')||sel==='.hit-board.lesson-lit'&&idx===2){
       await press('ArrowLeft',sel)
       assert.equal(await page.locator(sel+':focus').getAttribute(sel===act('choose')?'data-id':'data-i'),'2')
     }
     return press('Enter',sel)
   }
   await ready()
   const el=page.locator(sel).nth(idx)
   if(mobile)await el.tap()
   else await el.click()
 }
 const act=k=>'[data-act="'+k+'"]'
 const card=async(zone,i=0)=>{
   await click('.hit-'+zone+'.lesson-lit',i)
   if(mobile){
     const step=await view('a.lesson.step')
     if([2,3,20].includes(step))await shot('inspect-'+step)
     await click(act('take'))
   }
 }
 const end=async()=>{
   await click(act('battle'));await click(act('skipFight'))
   await page.waitForSelector(act('nextTurn'))
   const {a,r}=await page.evaluate(()=>({a:midnight.ar.active(true).step,r:midnight.g.round}))
   if(shots){await page.waitForTimeout(440);await page.screenshot({path:shots+'/D'+device+'-result'+r+'.png'})}
   await click(act('nextTurn'))
 }
 const shot=async(label)=>{
   if(!shots)return
   await page.waitForTimeout(670);await page.screenshot({path:shots+'/D'+device+'-'+label+'.png'})
 }
 const log=async(tag)=>{const v=await view('[a.lesson.step, a.lesson.expected, a.g.phase, a.dialog, a.g.players[0]?.gold]');console.log(device,tag,v);if(bad.length)throw Error(bad.join())}
 try{
  await page.goto(url+'?lang='+(device===2?'zh':'en')+(device===2?'':'&low'))
  await page.waitForFunction(()=>window.midnight?.ready)
  await click(act('learn'))
  await shot('hero')
  await click('.hero-card.lesson-lit');await shot('select')
  await click(act('confirm'))
  await log('Round 1');await shot('buy')
  await click('.metal.roll')
  assert.equal(await view('a.lesson.step'),2)
  assert.equal(await page.locator('.lesson-retry').count(),1)
  await card('shop');await shot('play')
  assert.equal(await page.locator('.lesson-retry').count(),0)
  await card('hand')
  await click('.power.lesson-lit')
  if(mobile)await click(act('take'))
  await shot('power')
  await click('.hit-board.lesson-lit')
  await end()
  await log('Round 2');await shot('upgrade')
  await click(act('level'));await click(act('freeze'))
  await end()
  await log('Round 3')
  await card('shop');await card('hand')
  await card('shop');await shot('spell')
  await card('hand')
  await click('.hit-board.lesson-lit')
  await click(act('roll'));await shot('freeze')
  await click(act('freeze'));await end()
  await log('Round 4')
  await card('shop')
  await shot('gold')
  await card('hand')
  await page.waitForSelector(act('choose'))
  const choices=await view('a.g.players[0].pending[0].options.map(c=>c.id)')
  assert.deepEqual(choices,[106,34,8])
  await shot('pick')
  if(device===0){
    const tip=await page.locator('.pick-head p').textContent()
    await click(act('viewOffer'))
    await press('Escape')
    assert.equal(await page.locator('.pick-head p').textContent(),tip)
    await page.reload()
    await click(act('learn'))
    await click(act('resume')+'[data-id=tutorial]')
    await page.waitForSelector(act('choose'))
  }
  await click(act('choose'),keyboard?2:device)
  await card('hand')
  await card('shop');await card('hand')
  await log('Reorder')
  await click('.hit-board.lesson-lit',2)
  await shot('move')
  await click(act('position'))
  assert.equal(await page.locator('.hit-board.lesson-lit').count(),2)
  await click('.hit-board',0)
  await click('.hit-board.lesson-lit')
  await click(act('sell'))
  await card('hand')
  await click('.power.lesson-lit')
  if(mobile)await click(act('take'))
  await click('.hit-board.lesson-lit',0)
  await end()
  await log('Done')
  await shot('done')
  if(keyboard){
    await press('Tab',act('freePractice'))
    await press('Tab','.lesson-done '+act('home'))
  }
  await click(act('freePractice'))
  const stats=await view('a.g.players[0].stats')
  assert.equal(await view('a.lesson.on'),false)
  assert.equal(await view('a.g.step'),100)
  assert.equal(await view('a.g.round'),5)
  assert.deepEqual([stats.sold,stats.leveled,stats.spells,stats.powers,stats.discover,stats.triple],[1,1,2,2,1,1])
  assert.equal(await view('!!a.ar.active()'),false)
  assert.equal(await view('a.ar.active(true).step'),100)
  assert.deepEqual(bad,[])
  rows.push([device,stats])
 }catch(e){
  console.error(e,'Errors',bad)
  if(page.isClosed())throw e
  console.error(await view('({place:a.place,expected:a.lesson.expected,step:a.lesson.step,dialog:a.dialog,busy:a.busy,hand:a.g?.players[0]?.hand,layout:document.querySelector("#guidance").textContent})'))
  await page.screenshot({path:(shots||'.work')+'/fail-lesson-'+device+'.png'})
  throw e
 }finally{await page.close()}
}
}finally{await browser.close()}
console.log(rows)

