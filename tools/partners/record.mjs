import {verifiedCaptureHash} from '../pack.mjs'
import {chromium} from 'playwright'
import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {shots,FPS,SECONDS,captions,credit} from './plan.mjs'
import {install} from './rig.mjs'
import {board,sha,playthrough} from '../cinema/sessions.mjs'
import {SFX} from '../../src/data/sounds.js'
import {ACCENTS} from '../../src/data/accents.js'
import assert from 'node:assert/strict'
const work='.work/partners/'
const argv=process.argv.slice(2)
const arg=(k,d='')=>argv.find(x=>x.startsWith('--'+k+'='))?.split('=')[1]??d
const full=argv.includes('--final')
const width=full?1080:+arg('width',432),height=width*16/9
const dir=work+(full?'raw':'proof')+'/'
const name=n=>dir+String(n).padStart(4,'0')+(full?'.png':'.jpg')
const read=p=>readFileSync(p,'utf8')
const toolsHash=sha(['plan.mjs','rig.mjs','portrait.css','record.mjs','../cinema/sessions.mjs'].map(f=>read('tools/partners/'+f)).join(''))
const hash=verifiedCaptureHash(),source=pathToFileURL('dist/MidnightTavern.html').href+'?lang=zh&seed=MT-3635'
const at=arg('at').split(',').filter(Boolean).map(Number)
const use=arg('only').split(',').filter(Boolean)
mkdirSync(dir,{recursive:true})
const lines=Array.from(new Set([read('tools/partners/plan.mjs'),read('tools/partners/rig.mjs')].join('').match(/[\u3000-\u9fff\uFF00-\uffef\u2000-\u20FF]/gu))).sort().join('')
const sub=work+sha(lines).slice(0,8)+'.woff2'
const py=['.venv/bin/pyftsubset','../.venv/bin/pyftsubset'].find(existsSync)||'pyftsubset'
if(!existsSync(sub))execFileSync(py,['tools/fonts/NotoSansCJKsc-Black.otf','--text='+lines,'--no-hinting','--flavor=woff2','--output-file='+sub])
const font=readFileSync(sub).toString('base64')
const css=read('tools/partners/portrait.css')
writeFileSync((full?work:dir)+'plan.json',JSON.stringify({hash,toolsHash,shots,FPS,SECONDS,captions,credit,SFX,ACCENTS}))
const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--force-color-profile=srgb','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
try{
 const page=await browser.newPage({offline:true,viewport:{width,height},deviceScaleFactor:1})
 const messages=[]
 page.on('pageerror',e=>{messages.push(e.message);console.error(e.stack)})
 page.on('console',m=>{if(m.type()==='error'||/Could not decode|Local font fallback/.test(m.text()))messages.push(m.text().slice(0,250))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))messages.push('network')})
 page.setDefaultTimeout(125000)
 await page.goto(source,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&document.readyState==='complete')
 await page.evaluate(install,{font,css,captions,credit,fps:FPS})
 const driver=await page.context().newCDPSession(page)
 const begin=Date.now()
 for(const s of shots){
    const {key}=s
    if(use.length&&!use.includes(key))continue
    const lo=s.from*FPS,hi=s.to*FPS
    const all=Array.from({length:hi-lo},(_,i)=>lo+i)
    const frames=full?all:at.length?at.map(t=>Math.round(t*FPS)).filter(n=>n>=lo&&n<hi):
       all.filter(n=>n%20===10||n===hi-1)
    if(!frames.length)continue
    const g=s.venue!=null?board(s.venue,s.round,'snap'):null
    if(g){const rec=playthrough(g.venue);assert.equal(read('dist/Replays/'+rec.report.file),rec.text)}
    const rec=dir+key+'.json',id=sha(JSON.stringify({s,hash,toolsHash,width,height,full}))
    if(!argv.includes('--replace')&&full&&existsSync(rec)&&JSON.parse(read(rec)).id===id&&frames.every(n=>existsSync(name(n))))continue
    const info=await page.evaluate(c=>partners.start(c),{...s,g})
    console.log(new Date().toISOString(),key,lo,hi-1,JSON.stringify(info))
    let last
    for(const n of frames){
      last=await page.evaluate(j=>partners.sample(j),n-lo)
      if(messages.length)throw Error(messages.join('\n'))
      const out=await driver.send('Page.captureScreenshot',full?{format:'png',fromSurface:true,optimizeForSpeed:true}:{format:'jpeg',fromSurface:true,quality:95})
      const dest=name(n)
      writeFileSync(dest+'.part',Buffer.from(out.data,'base64'));renameSync(dest+'.part',dest)
      if(full&&(n+1)%60===0)console.log('frames',n+1,((Date.now()-begin)/1000).toFixed(1)+'s')
    }
    const {sounds,flags}=await page.evaluate(()=>partners.report())
    console.log('motion',JSON.stringify(flags),sounds.length,'cues',last.triangles,'tris')
    writeFileSync(rec,JSON.stringify({info,hash,toolsHash,id,key,width,height,lo,hi,frames:frames.length,last,sounds,flags},null,2))
 }
}finally{await browser.close()}

