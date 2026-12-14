// V3 venue triptychs, GL fallback renders and resident portraits. Story
// plates may arrive independently, so inventory the published files by name.
import {readFileSync as read,readdirSync as list,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {posix} from 'node:path'
import sharp from 'sharp'
import {backKey} from '../../src/assets.js'
import {house} from '../../src/foyer/actors.js'

const {basename,dirname,join,normalize}=posix
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=file=>JSON.parse(read(file,'utf8'))
const terminal='art/source/terminal/'
const wide=[1672,941],portrait=[1024,1536],square=[1254,1254]

function inventory(fail){
  const files=new Map()
  const add=(key,src,size,alpha=false)=>files.set(key+'.webp',{key,src,size,alpha})
  for(let v=0;v<6;v++){
    add('vista-'+v,terminal+'locations/vista-'+v,wide)
    add('felt-'+v,terminal+'materials/felt-'+v,wide)
    add(backKey(v),terminal+'backs/'+(v?backKey(v):'back-orange'),portrait)
    for(const suffix of ['wc','wt','pc','pt']){
      const key='stages/'+v+'-'+suffix
      add(key,null,suffix[0]==='w'?[1920,1080]:[936,1950],true)
    }
  }
  for(const k of ['concourse','terminus','carriage']) add('foyer/'+k,terminal+'host/'+k,wide)
  for(const k of ['kinu','captain']) for(const suffix of ['','-lids'])
    add('foyer/'+k+suffix,terminal+'host/'+k+suffix,k==='kinu'?portrait:[1536,1024],true)
  for(const k of ['marmalade','marmalade-lids','waistcoat','gullet','mantle'])
    add('foyer/'+k,'art/source/conductor/'+k,['mantle','waistcoat'].includes(k)?[1536,1024]:square,k!=='mantle')
  add('bartender',terminal+'host/bartender',square)
  add('cup',null,[990,810],true)
  for(const k of ['raw-matter','iron-door']) add(k,'art/source/'+k,square)
  for(const file of list('public/art',{recursive:true,withFileTypes:true})){
    if(!file.isFile()) continue
    const path=posix.relative('public/art',join(file.parentPath.replaceAll('\\','/'),file.name))
    if(files.has(path) || /^(units|powers|heroes|spells)\//.test(path)) continue
    if(!/^(?:(?:foyer|tales|posters)\/)?[\w-]+\.webp$/.test(path)){
      fail('Unexpected artwork '+path)
      continue
    }
    const key=path.slice(0,-5)
    if(key.startsWith('tales/')) add(key,terminal+key,wide)
    else if(key.startsWith('posters/') || key.startsWith('foyer/'))
      add(key,terminal+'host/'+basename(key),null,null)
    else add(key,'art/source/'+key,null,null)
  }
  return files
}

function checkPrompt(src,alpha){
  const info=json(src+'.json')
  if(info.key!==basename(src) || !info.prompt?.trim() || info.transparent_background!==alpha)
    throw Error('Invalid source metadata '+src)
  if(info.references!=null && !Array.isArray(info.references)) throw Error('Invalid references '+src)
  for(const ref of info.references??[]){
    // RINGFALL references point into a separate supplied project.
    if(ref.startsWith('game_scp_card/')) continue
    const local=ref.replace(/^game_heartstone\/midnight\//,'')
    const path=/^(art|public)\//.test(local)?normalize(local):join(dirname(src),local+(/\.\w+$/.test(local)?'':'.png'))
    if(!/^(?:art\/source|public\/art)\/[\w/-]+\.(png|webp)$/.test(path) || !existsSync(path))
      throw Error('Missing reference '+ref+' for '+src)
  }
}

async function compareSource(src,data,info){
  const {width,height,channels}=info
  checkPrompt(src,channels===4)
  const image=sharp(src+'.png',{failOn:'warning'})
  const meta=await image.metadata()
  if(meta.format!=='png' || meta.pages>1 || meta.width!==width || meta.height!==height || meta.hasAlpha!==(channels===4))
    throw Error('Wrong source format or dimensions '+src)
  const original=await image.toColourspace('srgb').raw().toBuffer()
  if(data.length!==original.length) throw Error('Wrong source channels '+src)
  // WebP may discard RGB underneath transparent regions.
  let visible=0,error=0,matte=0
  for(let i=0;i<data.length;i+=channels){
    const weight=channels===4?original[i+3]/255:1
    if(channels===4) matte+=Math.abs(original[i+3]-data[i+3])
    visible+=weight
    error+=weight*(Math.abs(original[i]-data[i])+Math.abs(original[i+1]-data[i+1])+Math.abs(original[i+2]-data[i+2]))
  }
  if(!visible || matte/(width*height)>1) throw Error('Alpha mismatch '+src)
  const mean=error/(visible*3)
  if(mean>8) throw Error('Source RGB mismatch '+src+' '+mean.toFixed(3))
  return +mean.toFixed(3)
}

// The two expression drawings must register where the shader samples them.
// Compare the silhouettes and both 100 x 72 windows at the actual eye anchors.
function checkBlink(open,closed,width,eyes){
  let both=0,either=0
  for(let i=3;i<open.length;i+=4){
    if(open[i]>127 || closed[i]>127) either++
    if(open[i]>127 && closed[i]>127) both++
  }
  if(!either || both/either<.95) throw Error('Misaligned blink silhouettes')
  const eyeDelta=eyes.map(([x,y])=>{
    let error=0,alpha=0
    for(let j=y-36;j<y+36;j++) for(let i=x-50;i<x+50;i++){
      const p=(j*width+i)*4
      for(let c=0;c<3;c++) error+=Math.abs(open[p+c]-closed[p+c])
      alpha+=Math.min(open[p+3],closed[p+3])
    }
    if(!(alpha/7200>200 && error/21600>12)) throw Error('Check eye at '+x+','+y)
    return +(error/21600).toFixed(2)
  })
  return {silhouetteIoU:+(both/either).toFixed(4),eyeDelta}
}

export async function checkPlates(report,fail){
  const seen=new Map(),portraits=new Map()
  report.blinks={}
  report.otherArtDecoded=0
  report.plates={renders:0,sources:0,tales:0,worstMeanRGBError:0}
  for(const [path,{key,src,size,alpha}] of inventory(fail)){
    try{
      const bytes=read('public/art/'+path),sha=hash(bytes)
      if(seen.has(sha)) fail('Duplicate plate '+path+' and '+seen.get(sha))
      seen.set(sha,path)
      const image=sharp(bytes,{failOn:'warning'})
      const meta=await image.metadata()
      if(meta.format!=='webp' || meta.pages>1 || (alpha!=null && meta.hasAlpha!==alpha))
        throw Error('Wrong format or alpha')
      const {data,info}=await image.toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
      if(size && (info.width!==size[0] || info.height!==size[1])) throw Error('Expected '+size.join('x'))
      if(meta.hasAlpha){
        // The glass and mist in some GL renders are translucent throughout.
        const threshold=key.startsWith('stages/')?240:16
        let clear=0,solid=0
        for(let i=3;i<data.length;i+=4){
          if(data[i]<threshold) clear++
          if(data[i]>240) solid++
        }
        if(!clear || !solid) throw Error('Empty or opaque cutout')
      }
      report.otherArtDecoded++
      if(src){
        const error=await compareSource(src,data,info)
        report.plates.worstMeanRGBError=Math.max(error,report.plates.worstMeanRGBError)
        report.plates.sources++
        if(key.startsWith('tales/')) report.plates.tales++
        for(const actor of Object.values(house)){
          const name='foyer/'+actor.key
          if(key===name) portraits.set(name,data)
          if(key===name+'-lids') report.blinks[actor.key]=checkBlink(portraits.get(name),data,info.width,actor.eyes)
        }
      }else{
        if(key.startsWith('stages/')){
          const proof=json('art/proof/'+key+'.json')
          const [venue,mode]=basename(key).split('-')
          if(proof.sha256!==sha || proof.venue!==Number(venue) || proof.combat!==(mode[1]==='c') ||
             proof.bounds.narrow!==(mode[0]==='p') || proof.render.join()!==size.join())
            throw Error('Stage proof mismatch')
        }
        report.plates.renders++
      }
    }catch(e){fail(path+' '+e.message)}
  }
}
