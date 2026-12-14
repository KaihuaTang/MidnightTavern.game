// Test every hero, and every card preview in both languages & viewports.
import {blankMinion,spellCard,heroes,units,spells} from '../src/logic/game.js'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const input=process.argv[2]||'dist/MidnightTavern.html'
const url=/^(http|file)/.test(input)?new URL(input):pathToFileURL(input)
url.searchParams.set('low','')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:url.protocol==='file:'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url.href)
 await page.waitForFunction(()=>midnight?.ready)
 const previews=[
   ...units.flatMap(d=>[blankMinion(d.id,8000+d.id),{...blankMinion(d.id,9000+d.id,true),a:321,h:264}]),
   ...spells.map(d=>spellCard(d.id,10100+d.id)),
   ...heroes.map(d=>({kind:'h',id:d.id,uid:-d.id-1}))
 ]
 for(const [width,height] of [[1280,720],[390,844]]){
   await page.setViewportSize({width,height})
   await page.waitForFunction(()=>midnight.v.W===innerWidth)
   const stats=await page.evaluate(async ({cards,heroCount})=>{
     const a=midnight
     a.frameEnabled=false;a.prefs.quiet=true
     await a.newGame()
     const issues=[],max=[0,0]
     for(let lang=0;lang<2;lang++){
      a.prefs.language=lang
      for(let i=0;i<heroCount;i+=4){
       a.g.choices=Array.from({length:4},(_,k)=>i+k);a.g.venue=i/4%6
       a.draw()
       const draft=[...document.querySelectorAll('.hero-card')]
       if(draft.length!==4||draft.some((el,k)=>+el.dataset.id!==i+k))
         issues.push(['draft heroes',lang,i,draft.map(el=>el.dataset.id)])
       for(const el of draft){
        const q=s=>el.querySelector(s),b=q('.hero-body'),t=q('strong'),p=q('p'),h=p.offsetTop+p.offsetHeight-b.offsetTop
        if(t.scrollWidth>t.offsetWidth||t.offsetHeight>45||h>b.offsetHeight-2||q('.hero-name').offsetWidth+73>el.offsetWidth)
         issues.push(['draft',lang,el.dataset.id,t.scrollWidth-t.offsetWidth,t.offsetHeight,h-b.offsetHeight,q('.hero-name').offsetWidth+73-el.offsetWidth])
       }
      }
     }
     await a.newGame();a.choice=a.g.choices[0];await a.enterLobby()
     for(let lang=0;lang<2;lang++){
      a.prefs.language=lang;a.draw()
      for(const c of cards){
        const zone=c.kind==='h'?'power':c.gold?'board':c.kind==='s'?'hand':'shop'
        const s={...a.slots[1],i:0,c,zone}
        a.table.chooseSlot(s)
        const el=document.querySelector('.pinned'),body=el.querySelector('.peek-copy')
        const r=el.getBoundingClientRect()
        max[lang]=Math.max(max[lang],el.offsetHeight)
        if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||body.scrollWidth>body.clientWidth+1)
           issues.push(['card',lang,c.kind,c.id,!!c.gold,[r.left,r.top,r.right-innerWidth,r.bottom-innerHeight].map(x=>x.toFixed(1)),body.scrollWidth-body.clientWidth])
        a.table.cancel()
      }
     }
     a.ar.clear?.()
     return {issues,max}
   },{cards:previews,heroCount:heroes.length})
   console.log(width+'x'+height,previews.length*2,'previews, '+heroes.length*2+' draft cards. Height maxima',stats.max,'Overflow',stats.issues.length,stats.issues.slice(0,8))
   assert.equal(stats.issues.length,0)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
