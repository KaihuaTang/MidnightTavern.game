// Read-only. Run at project root with Node 22. stdout is one JSON document.
import {readFileSync as read,readdirSync as list} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import sharp from 'sharp'
import {heroes} from '../../src/data/heroes.js'
import {units} from '../../src/data/units.js'
import {spells} from '../../src/data/spells.js'
import {focal} from '../../src/data/focal.js'
import {artKey} from '../../src/assets.js'
import {comparePrints,inspect,signature} from './audit-vision.mjs'
import {checkPlates} from './audit-plates.mjs'

const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=file=>JSON.parse(read(file,'utf8'))
const categories={h:'heroes',p:'powers',s:'spells',u:'units'}
const catalogs={h:heroes,p:heroes,s:spells,u:units}
const expected={heroes:84,powers:84,units:330,spells:78}
// Studio, roster kind, number of used sheets, unit tribes where applicable.
const studios=[
  ['engravers','u',41,[0,1,2]],['shadowshow','u',41,[3,4,5]],
  ['reliquary','u',41,[6,7,8]],['manga','u',28,[9,12]],['clay','u',32,[10,11]],
  ['headliners','h',43],['talismans','p',22],['incantations','s',39]
]
const report={
  expected,decoded:{heroes:0,powers:0,units:0,spells:0},sheets:{},dimensions:{},
  nativeCrops:0,resizedIcons:0,worstMeanRGBError:0,errors:[],review:[]
}
const replay=process.argv.includes('--reencode')
if(replay) report.exactEncodes=0
const fail=message=>report.errors.push(message)
const groups=new Map(),ids=new Set(),encoded=new Map(),pixels=new Map(),sources=new Map()
const prints=[],ledger=[]
function unique(map,digest,key,label){
  if(map.has(digest)) fail('Duplicate '+label+' '+key+' and '+map.get(digest))
  map.set(digest,key)
}

function indexCrops(){
  const folders=list('art/proof/terminal',{withFileTypes:true}).filter(d=>d.isDirectory())
  for(const {name} of folders) if(!studios.some(([studio])=>name===studio))
    fail('Unrecognized proof directory '+name)
  for(const [studio,kind,count,tribes] of studios){
    const folder='terminal/'+studio
    const entries=json('art/proof/'+folder+'/index.json')
    if(!Array.isArray(entries)) throw Error('Expected an array in '+folder+'/index.json')
    const used=new Set()
    for(const [i,entry] of entries.entries()){
      const {id,source,box}=entry
      const item=catalogs[kind][id]
      if(entry.kind!==kind || !Number.isInteger(id) || item?.id!==id ||
         item.kind!==(kind==='p'?'h':kind) || (tribes && !tribes.includes(item.tribe))){
        fail('Wrong roster or tribe in '+folder+' row '+i)
        continue
      }
      const key=artKey(kind,id)+'.webp'
      if(ids.has(key)) fail('Repeated crop ID '+key)
      ids.add(key)
      const name=kind==='p'?item.title:item.name
      if(!Array.isArray(name) || name.length!==2 || !name.every(n=>typeof n==='string' && n.trim()))
        fail('Missing bilingual name '+key)
      if(typeof source!=='string' || !source.startsWith(folder+'/') ||
         !/^[\w-]+\.png$/.test(source.slice(folder.length+1))){
        fail('Wrong source path '+key)
        continue
      }
      used.add(source)
      if(!groups.has(source)) groups.set(source,[])
      groups.get(source).push({kind,key,box,name})
    }
    report.sheets[folder]=used.size
    if(used.size!==count) fail('Expected '+count+' active sheets in '+folder)
  }
  for(const [kind,category] of Object.entries(categories)){
    const n=expected[category]
    if(catalogs[kind].length!==n) fail('Unexpected roster length '+category)
    for(let id=0;id<n;id++){
      const key=artKey(kind,id)+'.webp'
      if(!ids.has(key)) fail('Missing crop '+key)
    }
    for(const file of list('public/art/'+category))
      if(!ids.has(category+'/'+file)) fail('Unexpected file '+category+'/'+file)
  }
  if(focal.length!==heroes.length || !heroes.every(({id})=>Number.isFinite(focal[id]) && focal[id]>=0 && focal[id]<=100))
    fail('Invalid hero object-position table')
  report.unitTokens=units.filter(u=>u.token).length
  if(report.unitTokens!==18) fail('Expected 18 summoned units')
}

// Check actual cuts against the physical sheet, including unused halves and
// the shifted horizontal joins in three icon plates.
function region(source,box,sw,sh){
  if(!Array.isArray(box) || box.length!==4 || !box.every(Number.isInteger)) throw Error('Invalid crop box')
  const [left,top,width,height]=box
  if(left<0 || top<0 || width<=0 || height<=0 || left+width>sw || top+height>sh)
    throw Error('Out of bounds '+box)
  const [,studio,file]=source.split('/')
  if(studio==='talismans'){
    const join=file==='36.png'?587:['0.png','52.png'].includes(file)?624:627
    if(sw!==1254 || sh!==1254 || width!==621 || ![0,633].includes(left) ||
       !(top===0 && height===join-6 || top===join+6 && top+height===sh))
      throw Error('Unsafe icon cut '+box)
  }else if(sw<sh){
    if(sw<1000 || sh<1400 || width!==sw || height!==sh) throw Error('Expected full solo portrait')
  }else{
    const gap=['engravers','shadowshow'].includes(studio)?5:8
    if(sw!==1536 || sh!==1024 || width!==768-gap || ![0,768+gap].includes(left) ||
       height<(studio==='manga'?876:1024)) throw Error('Unsafe diptych cut '+box)
  }
  return {left,top,width,height}
}

async function checkCrop({kind,key,box,name},source,sheet,stamp,taken){
  const {width:sw,height:sh}=sheet.info
  const crop=region(source,box,sw,sh)
  const {left,top,width,height}=crop
  for(const p of taken){
    if(left<p.left+p.width && top<p.top+p.height && p.left<left+width && p.top<top+height)
      throw Error('Overlaps '+p.key+' in '+source)
  }
  taken.push({...crop,key})
  const bytes=read('public/art/'+key),sha=hash(bytes)
  unique(encoded,sha,key,'WebP')
  const img=sharp(bytes,{failOn:'warning'})
  const meta=await img.metadata()
  if(meta.format!=='webp' || meta.hasAlpha || meta.pages>1) throw Error('Expected opaque static WebP')
  const {data,info:{width:w,height:h,channels}}=await img.toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
  if(channels!==3) throw Error('Expected RGB')
  const category=categories[kind]
  report.decoded[category]++
  const dimensions=report.dimensions[category]??={}
  const size=w+'x'+h
  dimensions[size]=(dimensions[size]||0)+1
  unique(pixels,hash(data),key,'RGB')
  const side=Math.min(width,height)
  if(w!==(kind==='p'?side:width) || h!==(kind==='p'?side:height))
    throw Error('Wrong dimensions '+size+' for '+box)
  prints.push(inspect(key,data,w,h,report.review))

  // Compare every channel of the delivered file to the uncompressed crop.
  // Icons are squeezed to the shorter side only when the join was off-center.
  function cut(){
    const img=sharp(sheet.data,{raw:{width:sw,height:sh,channels:3}}).extract(crop)
    return kind==='p'?img.resize(w,h,{fit:'fill'}):img
  }
  if(replay){
    const effort=source.startsWith('terminal/engravers/')?5:4
    const output=await cut().webp({quality:90,effort}).toBuffer()
    if(output.equals(bytes)) report.exactEncodes++
    else fail('WebP replay mismatch '+key)
  }
  let error=0
  if(w!==width || h!==height){
    const original=await cut().raw().toBuffer()
    for(let i=0;i<data.length;i++) error+=Math.abs(data[i]-original[i])
    report.resizedIcons++
  }else{
    for(let y=0,i=0;y<h;y++){
      let j=((top+y)*sw+left)*3
      for(let x=0;x<w*3;x++) error+=Math.abs(data[i++]-sheet.data[j++])
    }
    report.nativeCrops++
  }
  const mean=error/data.length
  report.worstMeanRGBError=Math.max(report.worstMeanRGBError,+mean.toFixed(3))
  if(mean>12) fail('Crop RGB mismatch '+key+' '+mean.toFixed(3))
  ledger.push([key,name,source,stamp,box,sha])
}

async function checkSheet(source,entries){
  const file='art/source/'+source
  const prompt=read(file.replace(/png$/,'txt'),'utf8').trim()
  if(!prompt) fail('Empty prompt '+source)
  const bytes=read(file),digest=hash(bytes)
  unique(sources,digest,source,'source PNG')
  const img=sharp(bytes,{failOn:'warning'})
  const meta=await img.metadata()
  if(meta.format!=='png' || meta.pages>1 || meta.hasAlpha) throw Error('Expected opaque static PNG')
  const sheet=await img.toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
  if(sheet.info.channels!==3) throw Error('Expected RGB sheet')
  const taken=[],stamp=[digest,hash(prompt)]
  for(const entry of entries){
    try{await checkCrop(entry,source,sheet,stamp,taken)}
    catch(e){fail(entry.key+' '+e.message)}
  }
}

async function nightShift(){
  const manifest=json('preview/NightShift.json')
  const html=read('preview/MidnightTavern-NightShift.html')
  if(manifest.version!=='2.0.0' || hash(html)!==manifest.sha256) throw Error('Unexpected Night Shift archive')
  const archive=[]
  // Night Shift encoded assets in manifest order in one large JS object.
  // Locate the base64 strings in sequence without evaluating the old game.
  let cursor=0
  for(const {key,sha256} of manifest.assets){
    if(!/^art\/(units|spells|powers|heroes)\/\d{3}\.webp$/.test(key)) continue
    const prefix='"'+key+'":"data:image/webp;base64,'
    const start=html.indexOf(prefix,cursor)
    if(start<0) throw Error('Missing archived image '+key)
    cursor=html.indexOf('"',start+prefix.length)
    if(cursor<0) throw Error('Incomplete archived image '+key)
    const bytes=Buffer.from(html.toString('ascii',start+prefix.length,cursor),'base64')
    if(hash(bytes)!==sha256) throw Error('Wrong archived image '+key)
    if(encoded.has(sha256)) fail('Reused Night Shift WebP '+key+' as '+encoded.get(sha256))
    const {data,info}=await sharp(bytes,{failOn:'warning'}).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
    const digest=hash(data)
    if(pixels.has(digest)) fail('Reused Night Shift RGB '+key+' as '+pixels.get(digest))
    archive.push(signature(key.slice(4),data,info.width,info.height))
  }
  if(archive.length!==576) fail('Incomplete Night Shift roster')
  report.nightShift={sha256:manifest.sha256,decoded:archive.length,...comparePrints(prints,archive)}
}

function offline(){
  // Reuse the streaming release verifier in isolation. Its progress line must
  // not enter the JSON report, even for a build with embedded film and manual.
  const {assets,count,sha256,version}=json('dist/manifest.json')
  if(version!==json('package.json').version) throw Error('Stale offline build '+version)
  execFileSync(process.execPath,['--input-type=module','--eval',
    "import {checkPack} from './tests/pack.mjs'; checkPack()"],{stdio:'pipe'})
  report.offline={publicFiles:count,matched:assets.length,art:assets.filter(r=>r.key.startsWith('art/')).length,sha256}
}

try{
  indexCrops()
  for(const [source,entries] of groups){
    try{await checkSheet(source,entries)}
    catch(e){fail(source+' '+e.message)}
  }
  report.distinctWebP=encoded.size
  report.distinctRGB=pixels.size
  report.distinctSheets=sources.size
  ledger.sort(([a],[b])=>a<b?-1:a>b?1:0)
  report.cardLedgerSHA256=hash(JSON.stringify(ledger))
  report.similarity=comparePrints(prints)
  await checkPlates(report,fail)
  if(process.argv.includes('--nightshift')) await nightShift()
  if(process.argv.includes('--offline')) offline()
}catch(e){fail(e.message)}
console.log(JSON.stringify(report,null,2))
if(report.errors.length) process.exitCode=1
