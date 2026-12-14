// A continuous 20-second demonstration. Only browser pointer events touch
// the actors. The clock is stepped at 60 Hz, independent of capture speed.
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {verifiedCaptureHash} from '../pack.mjs'
import {SFX} from '../../src/data/sounds.js'
import {ACCENTS} from '../../src/data/accents.js'
import {FOLEY} from '../../src/foyer/foley.js'

const full=process.argv.includes('--final'),work='.work/counter/',fps=60,seconds=20
const src=work+(full?'raw/':'proof/')
const source=verifiedCaptureHash()
const movement=createHash('sha256').update(readFileSync('tools/counter/record.mjs')).digest('hex')
mkdirSync(src,{recursive:true})
const beats=[
  [.15,2.44,'慢慢靠近，等它翻面。','Move closer and watch the card turn.'],
  [2.56,4.86,'拖起一张，再松手。','Drag a card, then let go.'],
  [5,7.68,'绢羽，准备发车。','Kinu, give us the signal.'],
  [7.78,10.56,'店长也想搭把手。','Boss Cat wants to lend a hand.'],
  [10.70,14.27,'等一下……你到底有几只手？','Wait. How many hands do you have?'],
  [14.36,16.81,'扯一下右边的牌，绢羽来解围。','Tug the card on the right. Kinu will help.'],
  [17.02,19.83,'拨一下钟，换一组牌。','Tap the clock to deal a new set.']
]
const path=[
 [0,479,598],[.59,505,499],[1.19,564,390],[1.74,667,353],[2.25,712,413],
 [2.71,879,424],[3.13,935,399],[3.44,922,386],[3.85,774,315],[4.23,738,336],
 [4.64,854,303],[5.07,1105,203],[5.76,1290,229],[6.21,1393,295],[6.6,1448,282],
 [7.19,1492,347],[7.6,1470,431],[8.27,1377,503],[8.94,1324,565],
 [9.39,1333,601],[10.14,1406,619],[10.8,1471,573],[11.48,1426,486],
 [12.41,1297,525],[12.99,1322,588],[13.66,1260,607],[14.11,1181,565],
 [14.79,1130,484],[15.0,1130,484],[15.26,1036,440],[15.51,1005,453],
 [16.08,1112,621],[16.61,1072,745],[17.25,945,733],[17.65,923,701],[18.25,916,705],
 [18.79,720,718],[19.4,568,693],[20,479,598]
]
const clicks=[['down',3.26],['up',4.11],['down',15.0],['up',15.38],['down',17.83],['up',17.97]]
const keyframes=new Set([0,1.21,1.40,2.01,3.4,3.86,4.6,5.8,6.6,7.65,8,8.35,8.77,9.15,9.55,10.1,11.25,12.17,13.85,14.99,15.13,15.37,15.71,16.1,16.83,17.92,18.36,19.41].map(x=>Math.round(x*fps)))
function position(t){
 const index=path.findIndex(row=>row[0]>t)
 const [a,b,c,d]=[path[index-2],path[index-1],path[index],path[index+1]]
 const span=c[0]-b[0],v=(t-b[0])/span
 const slope=(i,j)=>i*j>0?2*i*j/(i+j):0
 return [1,2].map(k=>{
  const sec=(u,v)=>(v[k]-u[k])/(v[0]-u[0])
  const l=sec(b,c),m0=a?slope(sec(a,b),l):0,m1=d?slope(l,sec(c,d)):0
  return b[k]+(c[k]-b[k])*v*v*(3-2*v)+span*v*(1-v)*((1-v)*m0-v*m1)
 })
}
const py=['.venv/bin/pyftsubset','../.venv/bin/pyftsubset'].find(existsSync)||'pyftsubset'
execFileSync(py,['tools/fonts/NotoSansCJKsc-Black.otf','--text='+beats.map(b=>b[2]).join(''),'--no-hinting','--flavor=woff2','--output-file='+src+'counter.woff2'])
const font=readFileSync(src+'counter.woff2').toString('base64')
const browser=await chromium.launch({args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--force-color-profile=srgb','--disable-renderer-backgrounding']})
try{
 const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:full?1.2:1,offline:true,reducedMotion:'no-preference'})
 page.setDefaultTimeout(120000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,130))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external resource')})
 await page.goto(pathToFileURL('dist/MidnightTavern.html').href+'?lang=zh&seed=THE-COUNTER',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&midnight.foyer.active()&&document.readyState==='complete')
 const setup=await page.evaluate(async({beats,font,fps,foley})=>{
    const a=midnight,f=a.foyer,d=f.deck
    const start=20.8
    a.frameEnabled=false
    const fontface=new FontFace('Take','url(data:font/woff2;base64,'+font+')',{weight:'900'})
    await fontface.load()
    document.fonts.add(fontface)
    await document.fonts.ready
    const overlay=document.createElement('div')
    overlay.id='pointer-demo'
    overlay.style='position:fixed;inset:0;z-index:10050;pointer-events:none'
    overlay.innerHTML=`<style>
    #pointer-demo *{pointer-events:none}
    #counter-text{position:absolute;left:50%;bottom:8px;display:flex;align-items:center;gap:20px;
      width:max-content;transform:translateX(-50%);padding:9px 25px 10px;
      background:linear-gradient(96deg,#08080c77,#08080cf8 25%,#08080cf8 75%,#08080c77);color:#fff9ed;
      text-shadow:0 2px 5px #000;font:700 17px/1.08 Inter,sans-serif}
    #counter-text b{display:block;font:900 23px/1.15 Take;letter-spacing:.04em;padding-bottom:4px}
    #counter-text span{color:#ffdaa3}
    #counter-text i{height:38px;width:4px;background:#ff462e}
    #counter-text small{font:400 32px/1 var(--head);letter-spacing:.07em}
    #pointer-arrow{position:absolute;top:0;left:0;filter:drop-shadow(0 2px 3px #0a0308b5)}
    #pointer-ring{position:absolute;top:0;left:0;width:86px;height:86px;border:2px solid #fffbe8;border-radius:50%;box-shadow:0 0 6px #ff4b2894}
    </style>
    <div id="counter-text"><small></small><i></i><div><b></b><span></span></div></div>
    <div id="pointer-ring"></div>
    <svg id="pointer-arrow" width="29" height="38" viewBox="0 0 30 40">
     <path d="M2 2L26 22 16 23 22.5 34.7 16 38 10 25 2 32Z" stroke-linejoin="round" fill="#fff9e9" stroke="#180e0e" stroke-width="2"/>
     <path d="M5 9L18 20 11 20.5 5 25Z" fill="#f43d26"/>
    </svg>`
    document.body.append(overlay)
    const get=x=>overlay.querySelector(x),caption=get('#counter-text'),arrow=get('#pointer-arrow'),ring=get('#pointer-ring')
    const events=[],flags={},recent={}
    let now=0,last=-4,held=false,idx=-1
    const record=(condition,key,j)=>{if(condition){if(!flags[key])flags[key]=[j,j];else flags[key][1]=j}}
    // Preserve the title's original cues, with a sample-accurate clock for mixing.
    a.sound.unlock=()=>{}
    a.sound.sound=(name,vol=1,pan=0,rate=1,delay=0)=>events.push({t:now+delay,name,vol,pan,rate})
    f.foley.cue=(name,vol=1,pan=0)=>{
      if(now-(recent[name]??-10)<foley[name][2])return
      recent[name]=now;events.push({t:now,name,vol,pan,bank:'foyer'})
    }
    a.clock=f.prev=start-1/fps
    const scene=d.mode,paint=scene.paint
    window.moveTime=(j)=>{now=j/fps;a.clock=start+now}
    window.frameClock=({j,x,y,button,show})=>{
       if(button==='down'){last=now;held=true}
       if(button==='up')held=false
       const k=beats.findIndex(([a,b])=>now>=a&&now<b)
       if(k!==idx&&k>=0){
         get('small').textContent='0'+(k+1)
         get('b').textContent=beats[k][2];get('span').textContent=beats[k][3]
       }
       idx=k
       caption.style.opacity=k<0?'0':String(Math.min(1,9*(now-beats[k][0]),9*(beats[k][1]-now)))
       arrow.style.transform='translate('+(x-2)+'px,'+(y-2)+'px) scale('+(held?.88:1)+')'
       arrow.style.transformOrigin='2px 2px'
       const press=Math.max(0,Math.min(1,(now-last)/.45))
       ring.style.opacity=1-press
       ring.style.transform='translate('+(x-43)+'px,'+(y-43)+'px) scale('+(.20+press*(1.57-press*.70))+')'
       try{if(!show)scene.paint=()=>{};f.draw(true)}finally{scene.paint=paint}
       if(show)a.weather.draw(a.clock,a.place,0)
       const [l,m,r]=d.cards
       record(l.swing>.8||Math.abs(l.slot.flip)>2.45,'flip',j)
       record(l.slot.beam>.60,'glint',j)
       record(d.drag?.moved&&Math.abs(m.dx)>64,'drag',j)
       record(f.look.armor>.93,'visor',j)
       record(f.look.rift>.96,'open',j)
       record(d.bound&&r.slot.grip>.97,'captured',j)
       record(f.press?.caught,'tug',j)
       record(f.pose.cat.pressure>.72,'resistance',j)
       record(f.look.guard>.84,'guard',j)
       record(j>15*fps&&!d.bound&&f.look.rift<.02,'letGo',j)
       record(d.pack===1,'newSpread',j)
       if(show&&f.look.rift>.985){
         const arms=scene.cat.arms.arms
         record(arms.filter(arm=>arm.live).length===8&&arms.flatMap(a=>a.mouths).length===10&&arms.flatMap(a=>a.eyes).length===12,'allEight',j)
       }
       if(a.place!=='home'||!d.real||a.dialog)throw Error('Lost the counter')
       return [f.focus,Math.round(f.look.rift*100),scene.gpu.info.render.triangles]
    }
    window.counterLog=()=>({events,flags,spread:d.pack})
    return {webgl:d.real,scale:a.v.s,width:innerWidth,height:innerHeight,dpr:devicePixelRatio}
 },{beats,font,fps,foley:FOLEY})
 assert.equal(setup.scale,1)
 assert(setup.webgl)
 const cdp=await page.context().newCDPSession(page)
 const begin=Date.now()
 for(let j=0;j<seconds*fps;j++){
    const show=full||keyframes.has(j),button=clicks.find(([,t])=>Math.round(t*fps)===j)?.[0]
    const [x,y]=position(j/fps)
    await page.evaluate(j=>moveTime(j),j)
    await page.mouse.move(x,y)
    if(button)await page.mouse[button]()
    const state=await page.evaluate(frame=>frameClock(frame),{j,x,y,button,show})
    if(show){
       const data=await cdp.send('Page.captureScreenshot',full?{format:'png',optimizeForSpeed:true,fromSurface:true}:{format:'jpeg',fromSurface:true,quality:94})
       const dest=src+String(j).padStart(4,'0')+(full?'.png':'.jpg')
       writeFileSync(dest+'.part',Buffer.from(data.data,'base64'))
       renameSync(dest+'.part',dest)
    }
    if(!full&&show||j%60===59)console.log(j,(j/fps).toFixed(2),...state,((Date.now()-begin)/1000).toFixed(1)+'s')
    if(errors.length)throw Error(errors.join('\\n'))
 }
 const {events,flags,spread}=await page.evaluate(()=>counterLog())
 const log={source,movement,setup,seconds,fps,full,beats,path,clicks,flags,events,SFX,ACCENTS}
 writeFileSync(src+'take.json',JSON.stringify(log,null,2)+'\n')
 console.log(flags,events.map(e=>e.name).join(' '))
 for(const key of ['flip','glint','drag','visor','open','captured','allEight','tug','resistance','guard','letGo','newSpread'])assert(flags[key],key)
 assert.equal(spread,1)
 assert(flags.captured[1]-flags.captured[0]>5*fps)
 assert(flags.allEight[1]-flags.allEight[0]>3*fps)
 for(const k of ['purr','part','unfurl','snare','strain','guard','fold','tick'])assert(events.some(e=>e.name===k),k)
}finally{await browser.close()}
