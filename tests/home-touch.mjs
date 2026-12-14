// Real Chromium touch input with a little finger drift at both aspect ratios.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {lobby,start} from '../src/logic/game.js'
import {Archive} from '../src/archive.js'
const file=process.argv[2]||'dist/MidnightTavern/MidnightTavern.html'
const url=/^(?:file|https?):/.test(file)?new URL(file):pathToFileURL(file)
url.searchParams.set('low','1')
url.searchParams.set('seed','DESK-79')
const game=lobby({seed:'A-TICKET-HOME',venue:1})
assert(start(game))
const live=new Archive(null).pack(game)
const browser=await chromium.launch({args:['--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({hasTouch:true,isMobile:true,deviceScaleFactor:2,viewport:{width:390,height:844},offline:url.protocol==='file:'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.stack))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))})
 const cdp=await page.context().newCDPSession(page)
 const finger=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:0}]})
 const viewport=async(width,height)=>{
    await page.setViewportSize({width,height})
    await page.waitForFunction(([w,h])=>midnight.v.W===w&&midnight.v.H===h&&midnight.foyer.active(),[width,height])
    await page.evaluate(()=>document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
 }
 const check=async(width,height,lang,resume)=>{
    await viewport(width,height)
    const data=await page.evaluate(()=>{
       const els=[...document.querySelectorAll('#view button')].filter(el=>el.offsetWidth)
       const issues=[]
       const limits=els.map(el=>{
          const {left:x,top:y,right,bottom,width:w,height:h}=el.getBoundingClientRect(),name=el.dataset.act
          const bad=(reason)=>issues.push({name,reason,x,y,w,h})
          if(x<-.5||y<-.5||right>innerWidth+.5||bottom>innerHeight+.5)bad('off screen')
          if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad('overflow')
          if(document.elementFromPoint(x+w/2,y+h/2)?.closest('button')!==el)bad('center blocked')
          if(['spread','learn','guide','library','manual','trailer'].includes(name)&&h<23.9)bad('short target')
          return {name,x,y,right,bottom}
       })
       for(const [i,a] of limits.entries())for(const b of limits.slice(i+1)){
          const w=Math.min(a.right,b.right)-Math.max(a.x,b.x)
          const h=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)
          if(w>1&&h>1)issues.push({a,b,w,h})
       }
       return {issues,resume:!!document.querySelector('[data-act=resume]'),lang:midnight.l}
    })
    assert.deepEqual(data,{issues:[],resume,lang},JSON.stringify({width,height,lang,resume,...data}))
 }
 const card=()=>page.evaluate(()=>{
    const a=midnight,d=a.foyer.deck,c=d.cards[1].slot
    return [(d.x+c.x*d.s)*a.v.s,(d.y+c.y*d.s)*a.v.s]
 })
 const opened=()=>page.evaluate(()=>midnight.foyer.deck.cards[1].opened)
 await page.goto(url.href,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&midnight.foyer.active()&&!midnight.busy)
 for(const [width,height] of [[390,844],[667,375]]){
    await viewport(width,height)
    for(const [dx,dy,moved] of [[3,2,false],[5,4,false],[7,0,false],[0,7,false],[9,0,true],[60,-14,true]]){
       const [x,y]=await card(),before=await opened()
       await finger('touchStart',x,y)
       for(let i=1;i<=4;i++)await finger('touchMove',x+dx*i/4,y+dy*i/4)
       assert.equal(await page.evaluate(()=>midnight.foyer.deck.drag?.moved),moved,JSON.stringify({width,height,dx,dy}))
       await finger('touchEnd')
       assert.equal(await opened(),moved?before:!before)
    }
    console.log(width,height,'finger drift stays a tap, deliberate drag releases')
 }
 const sizes=[[320,568],[375,667],[390,844],[412,625],[768,1024],[844,390],[667,375],[568,320],[740,320],[1024,768],[1280,720],[700,651],[695,651]]
 for(const resume of [false,true]){
    if(resume)await page.evaluate(live=>{
       const a=midnight
       a.ar.save(a.ar.unpack(live))
       a.saved=true
       a.draw()
    },live)
    for(const lang of [0,1]){
       await page.evaluate(async l=>{if(midnight.l!==l)await midnight.act('language')},lang)
       for(const [w,h] of sizes)await check(w,h,lang,resume)
    }
 }
 assert.deepEqual(errors,[])
 console.log(4*sizes.length,'layouts clear including resumed matches')
}finally{await browser.close()}
