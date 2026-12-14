// Native render proofs. No HTTP server or game simulation is needed.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {pathToFileURL} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='.work/holders/'
mkdirSync(base,{recursive:true})
const param=n=>process.argv.find(s=>s.startsWith('--'+n+'='))?.split('=')[1]
const ids=(param('ids')||'0,24,48,72,96,120,144,168,192,219,252,276,300').split(',').map(id=>+id)
const cols=+(param('cols')||5),w=+(param('width')||300)
const height=Math.ceil(424/300*w),g=Math.ceil(.036*w)
const l=param('lang')==='en'?1:0,mode=param('zone')||'show'
const out=param('out')||'prints'
const result=await build({stdin:{contents:"import {face} from './src/scene/prints.js';import {typeset,preload,artKey} from './src/assets.js';import {blankMinion} from './src/logic/common.js';window.plate={face,typeset,preload,artKey,blankMinion}",resolveDir:process.cwd()},write:false,format:'iife',bundle:true})
writeFileSync(base+'print.html','<!doctype html><base href="../../"><body style="margin:0;background:#131415"><script>'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
const browser=await chromium.launch({args:['--disable-dev-shm-usage','--disable-gpu','--no-sandbox']})
try{
 const page=await browser.newPage({viewport:{width:cols*(w+g)+g,height:Math.ceil(ids.length/cols)*(height+g)+g},offline:true})
 page.on('pageerror',e=>console.error(e))
 await page.goto(pathToFileURL(base+'print.html').href)
 await page.evaluate(async({ids,l,mode,w,height,g,cols})=>{
  const {face,typeset,preload,artKey,blankMinion}=plate
  await typeset()
  await preload(ids.map(v=>artKey(v<0?'s':'u',v<0?-v-1:v%1000)))
  const body=document.body
  body.style.padding=g+'px'
  body.style.display='grid'
  body.style.gridTemplateColumns='repeat('+cols+',1fr)'
  body.style.gap=g+'px'
  for(const id of ids){
    const c=id<0?{kind:'s',id:-id-1}:blankMinion(id%1000,7,id>=1000)
    const q={zone:mode,c,...(mode==='shop'?{price:3}:{})}
    const sheet=face(q,l,2.4)
    sheet.style.width=w+'px'
    sheet.style.height='auto'
    body.appendChild(sheet)
  }
 },{ids,l,mode,w,height,g,cols})
 assert.equal(await page.locator('canvas').count(),ids.length)
 await page.screenshot({path:base+out+'.png'})
 console.log(out,'·',mode,l?'EN':'中文',ids.length)
}finally{await browser.close()}

