import {verifiedCaptureHash} from '../pack.mjs'
import {chromium} from 'playwright'
import {readFileSync,writeFileSync,mkdirSync,existsSync,renameSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {shots,captions,chapters,srt} from './edit.mjs'
import {install} from './rig.mjs'
import {board,playthrough,sha} from './sessions.mjs'
import * as G from '../../src/logic/game.js'
import {SFX} from '../../src/data/sounds.js'
import {FOLEY} from '../../src/foyer/foley.js'
import {ACCENTS} from '../../src/data/accents.js'
const args=process.argv.slice(2)
const arg=(name,fallback='')=>args.find(x=>x.startsWith('--'+name+'='))?.split('=')[1]??fallback
const proof=args.includes('--proof')
const full=args.includes('--final')
const only=arg('only').split(',').filter(Boolean)
const width=Number(arg('width',full?'2560':'960')),height=Math.round(width*9/16)
const d=arg('dir',full?'raw':proof?'proof':'test'),dest='.work/film/'+d
const fps=30
const folder=arg('input','dist/MidnightTavern.html')
const pick=arg('at').split(',').filter(Boolean).map(Number)
const scene=arg('scenes','0-999').split('-').map(Number)
const extension=full?'png':'jpg'
const force=args.includes('--replace')
const fnum=x=>String(x).padStart(4,'0')
const frameName=f=>dest+'/'+fnum(f)+'.'+extension
const okfile=key=>dest+'/'+key+'.json'
mkdirSync(dest,{recursive:true})
mkdirSync('dist',{recursive:true})
const cjkSrc='tools/fonts/NotoSansCJKsc-Black.otf'
const lines=captions.map(s=>s[2]).join('')+G.venues.flatMap(v=>v[0]).join('')+readFileSync('tools/cinema/rig.mjs','utf8').match(/[\u3000-\u9fff\uFF00-\uffef]/gu).join('')
const subsetFile='.work/film/'+sha(lines).slice(0,8)+'.woff2'
const py=['.venv/bin/pyftsubset','../.venv/bin/pyftsubset'].find(existsSync)||'pyftsubset'
if(!existsSync(subsetFile))execFileSync(py,[cjkSrc,'--text='+lines,'--no-hinting','--flavor=woff2','--output-file='+subsetFile])
const letters=existsSync(subsetFile)?readFileSync(subsetFile).toString('base64'):''
if(!only.length||args.includes('--subs')){
 writeFileSync('dist/MidnightTavern_Trailer.zh-en.srt',srt())
 writeFileSync('.work/film/edit.json',JSON.stringify({shots,captions,chapters,SFX,ACCENTS},null,2)+'\n')
}
const css=readFileSync('tools/cinema/look.css','utf8')
const url=pathToFileURL(resolve(folder)).href+'?lang=zh&seed=MT-3635'
const hash=verifiedCaptureHash(resolve(folder))
const toolsHash=sha(['rig.mjs','record.mjs','look.css','edit.mjs','sessions.mjs'].map(file=>readFileSync('tools/cinema/'+file,'utf8')).join(''))
function config(shot){
 const {mode,venue,round}=shot
 const state=mode==='draft'?'draft':mode==='cup'||mode==='battle'?'snap':mode==='corner'||mode==='gate'||mode==='shop'?'shop':null
 const g=state?board(venue,round,state):null
 let closing=[]
 if(g){
   const show=playthrough(venue)
   if(show.text!==readFileSync('dist/Replays/'+show.report.file,'utf8'))throw Error('Unmatched take '+show.report.seed)
   if(shot.key==='ice'){
     const x=structuredClone(g),p=x.players[0]
     for(const [action,...args] of [['buy',0],['play',0],['freeze']])if(!G[action](x,p,...args))throw Error(action)
     x.notes.length=0;G.recruitEnd(x,p);closing=x.notes
   }

 }
 return {...shot,g,closing}
}
const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--force-color-profile=srgb','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
try {
 const page=await browser.newPage({offline:true,viewport:{width,height},deviceScaleFactor:1})
 const messages=[]
 page.on('pageerror',e=>{messages.push(e.message);console.error(e.stack)})
 page.on('console',m=>{if(m.type()==='error'||/Could not decode|Local font fallback/.test(m.text()))messages.push(m.text().slice(0,250))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))messages.push('network request')})
 page.setDefaultTimeout(65000)
 await page.goto(url,{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&document.readyState==='complete')
 await page.evaluate(install,{css,captions,letters,venues:G.venues,FOLEY})
 const client=await page.context().newCDPSession(page)
 const output=full?{format:'png',fromSurface:true,optimizeForSpeed:true}:{format:'jpeg',fromSurface:true,quality:96}
 const startTime=Date.now();let completed=0
 for(const [index,shot] of shots.entries()){
  const {key,from,to}=shot
  if(only.length&&!only.includes(key)||index<scene[0]||index>scene[1])continue
  const lo=Math.round(from*fps),hi=Math.round(to*fps)
  const all=Array.from({length:hi-lo},(_,i)=>lo+i)
  const samples=pick.length?[...new Set(pick.map(v=>Math.round(v*fps)))].filter(v=>v>=lo&&v<hi):proof?[...new Set([.17,.50,.84].map(u=>lo+Math.floor((hi-lo)*u)))]:all
  if(!samples.length)continue
  const previous=existsSync(okfile(key))?JSON.parse(readFileSync(okfile(key),'utf8')):null
  const takeID=sha(JSON.stringify({hash,toolsHash,key,width,height,lo,hi,pick,proof,full}))
  const refresh=force||previous?.takeID!==takeID
  if(!refresh&&previous&&samples.every(f=>existsSync(frameName(f))))continue
  const info=await page.evaluate(config=>studio.setup(config),config(shot))
  console.log(new Date().toISOString(),index,key,lo,hi-1,JSON.stringify(info))
  const lastTime=Date.now()
  let last
  for(const f of samples){
    last=await page.evaluate(t=>studio.frame(t),(f-lo)/fps)
    if(messages.length)throw Error(messages.join('\n'))
    if(refresh||!existsSync(frameName(f))){
      const out=await client.send('Page.captureScreenshot',output)
      const file=frameName(f)
      writeFileSync(file+'.part',Buffer.from(out.data,'base64'))
      renameSync(file+'.part',file)
      completed++
      if(full&&completed%30===0)console.log('frames',completed,'at',f,((Date.now()-startTime)/1000).toFixed(1)+'s')
    }
  }
  const {sounds:cues,actions}=await page.evaluate(()=>studio.report())
  if(full&&(actions.length<(shot.events?.length||0)||!last.triangles&&['corner','shop','battle','cup','home','gate'].includes(shot.mode)))throw Error('Incomplete shot '+key+' '+JSON.stringify(last))
  writeFileSync(okfile(key)+'.part',JSON.stringify({key,from,to,lo,hi,info,last,cues,actions,hash,toolsHash,width,height,takeID,count:samples.length},null,2)+'\n')
  renameSync(okfile(key)+'.part',okfile(key))
  console.log('   ',samples.length,'frames in',((Date.now()-lastTime)/1000).toFixed(1),'s ·',cues.length,'spatial cues ·',completed,'recorded')
 }
 console.log('Completed',completed,'new frames in',((Date.now()-startTime)/1000).toFixed(1),'s')
}finally{await browser.close()}


