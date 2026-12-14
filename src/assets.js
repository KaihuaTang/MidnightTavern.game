import {travelAssets} from './travel.js'
// Each embedded section is an inert base64 text node. On-demand binary
// decoding bounds peak memory during startup and when opening the film.
// Keep a non-eager view of the original data URLs for capture diagnostics.
const pending={}
function inventory(){
 const files=new Map(),map=Object.create(null),known=new WeakSet()
 function scan(){
   for(const node of document.querySelectorAll('script[data-mt-file]')){
      if(known.has(node))continue
      known.add(node)
      const key=node.dataset.mtFile
      if(!files.has(key)){
        const f={mime:node.type,chunks:[]}
        files.set(key,f)
        Object.defineProperty(map,key,{enumerable:true,get(){
          return 'data:'+f.mime+';base64,'+f.chunks.map(n=>n.textContent).join('')
        }})
      }
      files.get(key).chunks.push(node)
   }
 }
 scan()
 if(!files.size)return null
 globalThis.__MIDNIGHT_ASSETS__=map
 for(const phase of ['core','print','video']){
    pending[phase]=new Promise(done=>{
       const release=()=>{
         if(!pending[phase])return
         scan();delete pending[phase];done()
       }
       window.addEventListener('mt-'+phase,release,{once:true})
       document.addEventListener('DOMContentLoaded',release,{once:true})
    })
 }
 return files
}
// Opening a second book during loading is safe. Ordinary gameplay need
// never wait for either publication. The lobby and hero draft come first.
const immediate=new Set(['language','audio','spread','screen','home','new','select','code','difficulty','chooseVenue','venue','close'])
export const waitingFor=act=>immediate.has(act)?null:
 act==='manual'?pending.print:act==='trailer'?pending.video:pending.core
function binary(encoded){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(encoded)
 const bin=atob(encoded)
 const buf=new Uint8Array(bin.length)
 for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i)
 return buf
}
const folder=globalThis.__MIDNIGHT_ROUTES__?travelAssets(globalThis.__MIDNIGHT_ROUTES__,binary):null
const offline=!folder&&typeof document==='object'?inventory():null
export const localFolder=!!folder&&location.protocol==='file:'
export const bindAssets=root=>folder?.bind(root)
export const asyncAsset=async k=>folder?folder.read(k):asset(k)
const fixedImages=new Map()
export function retain(group,keys){fixedImages.set(group,new Set(keys))}
export function forget(group){fixedImages.delete(group)}
const paths=new Map(),cache=new Map(),loading=new Map()
export const backKey=venue=>venue?'back-'+venue:'back'
export const pad=id=>String(id).padStart(3,'0')
export const artKey=(kind,id)=>({u:'units/',s:'spells/',h:'heroes/',p:'powers/'})[kind]+pad(id)
export function asset(k){
 if(folder)return folder.url(k)
 if(!offline)return 'public/'+k
 if(paths.has(k))return paths.get(k)
 const data=offline.get(k)
 if(!data)throw Error('Missing asset '+k)
 // Decode only the selected file, without concatenating its base64 chunks.
 const type=data.mime
 let src
 try{
  if(type==='video/webm'){
    // The alternate codec is small enough to hand to decoders as a data
    // URL. Some Linux WebKit ports mishandle seeks on local WebM blobs.
    src=globalThis.__MIDNIGHT_ASSETS__[k]
  }else if(type.startsWith('video/')){
    // Some media backends misread byte ranges spanning nested Blob
    // boundaries. Store the compressed bitstream in one seekable span.
    let size=0
    for(const n of data.chunks){
       const b=n.textContent
       size+=b.length*3/4-(b.endsWith('==')?2:b.endsWith('=')?1:0)
    }
    const bytes=new Uint8Array(size)
    let offset=0
    for(const n of data.chunks){const part=binary(n.textContent);bytes.set(part,offset);offset+=part.length}
    src=URL.createObjectURL(new Blob([bytes],{type}))
  }else{
    const parts=data.chunks.map(n=>new Blob([binary(n.textContent)],{type}))
    src=URL.createObjectURL(parts.length===1?parts[0]:new Blob(parts,{type}))
  }
 }catch(err){
  if(data.chunks.length>2)throw err
  src=globalThis.__MIDNIGHT_ASSETS__[k]
 }
 paths.set(k,src)
 return src
}
export const art=k=>asset('art/'+k+'.webp')
export const portrait=(kind,id)=>art(artKey(kind,id))
export const peek=k=>cache.get(k)
export function loadArt(k){
 if(cache.has(k)){
  const img=cache.get(k)
  cache.delete(k);cache.set(k,img)
  return Promise.resolve(img)
 }
 if(loading.has(k))return loading.get(k)
 const img=new Image()
 const promise=asyncAsset('art/'+k+'.webp').then(src=>new Promise((yes,no)=>{
  img.onload=()=>{
    if(cache.size>=140){
       for(const key of cache.keys())if(!Array.from(fixedImages.values()).some(list=>list.has(key))){
          cache.delete(key)
          break
       }
     }
    cache.set(k,img);yes(img)
  }
  img.onerror=()=>{
     folder?.missing('art/'+k+'.webp')
     no(Error('Image not found '+k))
  }
  img.src=src
 })).finally(()=>loading.delete(k))
 loading.set(k,promise)
 return promise
}
export const preload=list=>Promise.all([...new Set(list)].map(loadArt))
const families=[
 ['Inter','inter','100 900'],['Noto','regular','400'],['Noto','bold','700'],['Noto','black','900'],
 ['Cond','cond','700'],['Anton','head','400'],['Mono','plex','500']
]
export async function typeset(){
 await Promise.all(families.map(async ([family,key,weight])=>{
  try{
   const font=new FontFace(family,'url("'+asset('fonts/'+key+'.woff2')+'")',{weight})
   await font.load();document.fonts.add(font)
  }catch(e){
   folder?.missing('fonts/'+key+'.woff2',true)
   console.warn('Local font fallback',key,e.message)
  }
 }))
 await document.fonts.ready
}
export const isOffline=!!offline||!!folder

