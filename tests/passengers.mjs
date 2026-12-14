// Drive the player-facing route. Both input paths follow the same twelve
// real positions. Check that a normal eight-seat game survives a whole run.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'
import {drill,drills} from '../src/logic/drills.js'
const url=new URL(process.argv[2]?.includes('://')?process.argv[2]:pathToFileURL(resolve('dist/MidnightTavern.html')))
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const errors=[],requests=[]
async function act(page,key,id){
 await page.evaluate(async([k,i])=>{await midnight.act(k,i==null?undefined:String(i))},[key,id])
}
const el=(p,k,i)=>p.locator('[data-act="'+k+'"]'+(i!=null?'[data-id="'+i+'"]':'')).last()
const ready=p=>p.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
async function click(p,key,id,touch=false){
 const b=el(p,key,id)
 assert(await b.count(),key+' / '+id)
 if(touch)await b.tap()
 else await b.click()
 await ready(p)
}
async function inspect(p,where){
 await p.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()))})
 const failures=await p.evaluate(()=>{
   const trouble=[],px=midnight.v.s
   const r=n=>n.getBoundingClientRect()
   for(const n of document.querySelectorAll('.st-script button:enabled,.st-caption p,.st-request>p,.st-request h2,.st-locale,.st-destination h1,.st-decision h1,.st-resolution p,.st-fare b,.st-portrait strong,.st-stop p,.st-stop b,.st-map-head p,.st-odometer,.st-read,.st-card,.st-instruct,.st-gain,.st-option,.st-controls button>span,.st-submit>span,.st-card .st-num')){
     if(n.matches('.st-tap'))continue
     const b=r(n)
     if(b.x< -2||b.y< -2||b.right>innerWidth+2||b.bottom>innerHeight+2)trouble.push(['offscreen',n.className,n.innerText,b.x,b.y,b.right,b.bottom])
     // Off-edge adornments are measured at the actual label.
     if(n.matches('.st-stop,.st-fare,.call,.st-card'))continue
     if(n.scrollWidth>n.clientWidth+3&&n.clientWidth>0)trouble.push(['overflow',n.className,n.innerText,n.scrollWidth,n.clientWidth])
   }
   function compare(a,b){
     const m=document.querySelector(a),n=document.querySelector(b)
     if(!m||!n)return
     const x=r(m),y=r(n)
     if(Math.min(x.right,y.right)>Math.max(x.left,y.left)+1&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+1)trouble.push(['overlap',a,b])
   }
   compare('.st-bar','.bar-right')
   compare('.st-bar','.st-map')
   compare('.st-bar','.st-hand')
   compare('.st-card','.st-opposition')
   compare('.st-pair','.st-read')
   compare('.st-caption','.st-destination')
   compare('.st-caption','.st-titles')
   compare('.st-request p','.st-instruct')
   const q=document.querySelector('.st-request p')
   if(q&&r(q).bottom>r(q.closest('aside')).bottom+2)trouble.push(['objective runs out',q.textContent,(r(q).bottom-r(q.closest('aside')).bottom)/px])
   if(/undefined|NaN|\[object Object\]/.test(document.querySelector('.st-script').innerText))trouble.push(['bad label'])
   return trouble
 })
 if(failures.length)errors.push([where,failures])
}
async function play(language){
 const mobile=!!language
 const p=await browser.newPage({offline:url.protocol==='file:',viewport:mobile?{width:375,height:613}:{width:1440,height:810},hasTouch:true})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',x=>{if(x.type()==='error')errors.push(x.text().slice(0,180))})
 p.on('request',req=>{if(url.protocol==='file:'&&/^http/.test(req.url()))requests.push(req.url())})
 p.setDefaultTimeout(30000)
 url.searchParams.set('low','1');url.searchParams.set('lang',language?'en':'zh')
 url.searchParams.set('seed','79-story')
 await p.goto(url.href,{timeout:150000});await ready(p)
 const status=()=>p.evaluate(()=>{const {trip,hand,scene}=midnight.story;return {scene,at:trip.at,n:trip.n,solved:hand.report?.correct,taken:hand.choice,data:trip.data}})
 const stable=async()=>p.evaluate(()=>{midnight.prefs.quiet=true;midnight.preferences();midnight.draw()})
 const next=()=>click(p,'st-next',null,mobile)
 const choose=(k,id)=>act(p,'st-'+k,id)
 const show=async name=>{await inspect(p,[language,name])}
 await stable()
 await act(p,'new')
 const first=await p.evaluate(()=>String(midnight.g.choices[0]))
 await act(p,'select',first);await act(p,'confirm')
 const save=await p.evaluate(()=>midnight.ar.active())
 assert(save)
 await act(p,'home');await click(p,'story',null,mobile)
 assert.equal((await status()).scene,'intro')
 await show('first')
 if(!mobile){
   for(let j=0;j<8;j++){
     await show('intro-'+j)
     await next()
   }
 }else await click(p,'st-skip')
 assert.equal((await status()).scene,'wish')
 for(const [n,idx] of drills.entries()){
   await show('wish-'+idx)
   const winning=Number(!drill(idx,0).correct)
   assert.equal((await status()).n,n)
   await next();await show('serve-'+idx)
   await click(p,'st-read-card',0,mobile)
   assert(await p.locator('.st-inspect').count())
   await p.keyboard.press('Escape')
   assert.equal(await p.locator('.st-inspect').count(),0)
   await click(p,'st-hint',null,mobile);await show('hint-'+idx)
   await choose('pick',1-winning);await choose('play')
   assert.equal((await status()).solved,false)
   await show('try-'+idx)
   await click(p,'st-retry',null,mobile)
   if(idx===0){
     await choose('pick',1-winning);await choose('play');await choose('retry')
     assert(await el(p,'st-auto').isVisible())
     if(!mobile){
       const before=await p.locator('.st-face').nth(1).boundingBox()
       const after=await p.locator('.st-face').first().boundingBox()
       await p.mouse.move(before.x+50,before.y+50);await p.mouse.down()
       await p.mouse.move(after.x+34,after.y+50,{steps:7});await p.mouse.up()
       await ready(p)
     }else await click(p,'st-auto',null,true)
   }else if(idx===1)await p.keyboard.press(winning?'2':'1')
   else await click(p,'st-pick',winning,mobile)
   assert.equal((await status()).taken,winning,'selection '+idx)
   await show('choice-'+idx);await click(p,'st-play',null,mobile)
   assert.equal((await status()).solved,true)
   await show('earned-'+idx)
   if(n===2){
      // A completed hand survives a reload even before watching the train.
      if(!mobile){await p.reload({timeout:150000});await ready(p);await click(p,'story');await choose('return')}
      else{await choose('map');await choose('return')}
   }else await next()
   assert.equal((await status()).scene,'arrive')
   await show('arrive-'+idx);await next();await show('stub-'+idx);await next()
   if(n===3){await choose('skip');await show('where');await click(p,'st-select',language,mobile)}
   if(n===7){await choose('skip')}
   if(n===4){
     const primary=await status()
     await choose('map');await show('map')
     await click(p,'st-replay',0,mobile)
     await next();await choose('pick',1);await choose('play');await next();await next();await next()
     assert.equal((await status()).scene,'map')
     await choose('return')
     assert.deepEqual((await status()).data,primary.data)
   }
 }
 assert.equal((await status()).data.stamps,12)
 await choose('skip');await show('escort');await click(p,'st-other',null,mobile)
 assert.equal((await status()).data.food,1-language)
 await click(p,'st-select',1-language,mobile)
 for(let i=0;i<8;i++){await show('departure-'+i);await next()}
 assert.equal((await status()).scene,'final')
 await show('final')
 for(let j=0;j<4;j++){
   await click(p,'st-outcome',j,mobile);await choose('skip')
   assert.equal((await status()).scene,'final')
   await show('ending-'+j)
 }
 assert.equal((await status()).data.endings,15)
 await choose('map');await show('finished')
 assert.deepEqual(await p.evaluate(()=>midnight.ar.active()),save)
 await choose('return');await click(p,'resume',null,mobile)
 assert.equal(await p.evaluate(()=>midnight.place),'shop')
 assert.deepEqual(await p.evaluate(()=>midnight.ar.active()),save)
 await p.close()
 console.log(language?'Mobile EN':'Desktop ZH','12 stops, wrong turns, hints, effect, replay, all four endings, original game restored')
}
try{
 await play(0);await play(1)
 if(errors.length)console.log(JSON.stringify(errors.slice(0,18)))
 assert.deepEqual(requests,[])
 assert.equal(errors.length,0,'Review route display')
 console.log('PASS Station 79')
}finally{await browser.close()}

