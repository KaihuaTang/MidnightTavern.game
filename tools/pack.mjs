// Node and browsers have limits on the size of a single JavaScript
// string. Write exact asset bytes progressively, on multiples of three.
// The core digest deliberately excludes only the two publications and
// their local reader resources. It includes the reader and film UI code.
import {createHash} from 'node:crypto'
import {packs} from '../src/foyer/stock.js'
import {openSync,closeSync,statSync,readFileSync,writeFileSync,readSync,writeSync,readdirSync,existsSync,renameSync,mkdirSync} from 'node:fs'
import {extname} from 'node:path'
export const types={'.js':'text/javascript','.map':'application/json','.html':'text/html','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.pdf':'application/pdf','.mp3':'audio/mpeg','.jpg':'image/jpeg','.ogg':'audio/ogg','.wav':'audio/wav','.woff2':'font/woff2','.webm':'video/webm','.m4a':'audio/mp4','.mp4':'video/mp4','.json':'application/json'}
export const mime=key=>types[extname(key)]||'application/octet-stream'
export const BLOCK=3<<19
export function sources(dir){
 return readdirSync(dir,{recursive:true}).filter(p=>statSync(dir+'/'+p).isFile())
  .map(p=>p.replaceAll('\\','/')).filter(p=>!p.split('/').some(x=>x[0]==='.')).sort()
}
const sha=()=>createHash('sha256')
const escaped=s=>s.replace(/<\/script/gi,'<\\/script')
export const tag=file=>'<script data-mt-file="'+file+'" type="'+mime(file)+'">'
export const endtag='</script>\n'
export const progress=p=>'<script>document.documentElement.style.setProperty("--loaded","'+(p/100).toFixed(2)+'")</script>\n'
export const startMedia='<!--midnight-exhibits-->\n',endMedia='<!--/midnight-exhibits-->\n'
// This optional stylesheet is part of the movie, inserted only where the
// book and both video streams are attached. It has no effect during play.
export const projection=()=>'<style id="mt-projection">'+readFileSync('tools/book/projector.css','utf8')+'</style>\n'
export const signal=phase=>'<script>window.dispatchEvent(new Event("mt-'+phase+'"))</script>\n'
export function firstLoad(list){
 const need=new Set(packs.flat().map(id=>'art/units/'+String(id).padStart(3,'0')+'.webp'))
 const lobby=[],other=[]
 for(const k of list){
    const early=need.has(k)||/^(audio|fonts)\//.test(k)||/^art\/(foyer\/|vista-|back[.\-]|heroes\/|powers\/|bartender\.)/.test(k)
    ;(early?lobby:other).push(k)
 }
 return [lobby,other]
}
export function pages(){
 const css=readFileSync('game.css','utf8')
 const code=readFileSync('game.js','utf8')
 const licenses=sources('docs/licenses').map(file=>'\n\n'+file+'\n'+readFileSync('docs/licenses/'+file,'utf8')).join('')
 const [top,foot]=readFileSync('src/shell.html','utf8').replace('<!--css-->',()=>'<style>'+css+'</style>').split('<!--js-->')
 return {top:top+'<script type="text/plain" id="notices">'+escaped(licenses)+endtag,boot:'<script id="midnight-bundle">'+escaped(code)+'</script>\n',foot}
}
function checkStock(files){
 for(const [letter,size] of [['units/',330],['heroes/',84],['powers/',84],['spells/',78]]){
   for(let i=0;i<size;i++)if(!files.includes('art/'+letter+('00'+i).slice(-3)+'.webp'))throw Error('Missing '+letter+i)
 }
 for(let venue=0;venue<6;venue++){
   for(const k of ['vista-'+venue,'felt-'+venue,venue?'back-'+venue:'back',...['wc','wt','pc','pt'].map(x=>'stages/'+venue+'-'+x)]){
     if(!files.includes('art/'+k+'.webp'))throw Error('Missing '+k)
   }
 }
}
export function portable(argv){
 const demo=argv.includes('--press-proof'),solo=argv.includes('--core-only')
 const dir=demo?'.work/press-test':'dist',pub=demo?'.work/press-demo':'public/exhibit'
 const media=!solo&&existsSync(pub+'/press.json')
 if(!solo&&!media)console.log('No publications found, building core cut.')
 const press=media&&JSON.parse(readFileSync(pub+'/press.json','utf8'))
 if(media&&press.proof!==demo)throw Error('Unapproved proof media')
 if(media&&!demo)for(const key of ['MidnightTavern_Manual.pdf','MidnightTavern_Trailer.mp4','alternate.webm']){
    if(!press.files[key]||!existsSync(pub+'/'+key))throw Error('Missing publication '+key)
 }
 if(!media&&argv.includes('--full'))throw Error('Run tools/book/exhibit.mjs after finalizing the two publications')
 mkdirSync(dir,{recursive:true})
 const name='MidnightTavern.html',file=dir+'/'+name
 const all=sources('public').filter(k=>!k.startsWith('exhibit/'))
 const exhibits=media?sources(pub).map(k=>'exhibit/'+k):[]
 checkStock(all)
 const manifest={version:JSON.parse(readFileSync('package.json','utf8')).version,file:name,
  sha256:'',coreSHA256:'',bytes:0,coreBytes:0,assetBytes:0,count:all.length+exhibits.length,coreCount:all.length,assets:[]}
 const html=sha(),core=sha(),{top,boot,foot}=pages()
 const fd=openSync(file+'.part','w')
 let append=false
 function write(b){
   if(typeof b==='string')b=Buffer.from(b)
   for(let i=0;i<b.length;)i+=writeSync(fd,b,i,b.length-i)
   html.update(b);manifest.bytes+=b.length
   if(!append){core.update(b);manifest.coreBytes+=b.length}
 }
 const buf=Buffer.allocUnsafe(BLOCK)
 function batch(list,from,until){
   const specs=list.map(key=>{
      const src=key.startsWith('exhibit/')?pub+'/'+key.slice(8):'public/'+key
      if(!/^[\w.\/-]+$/.test(key)||['text/javascript','text/html'].includes(mime(key)))throw Error('Unsupported data URL '+key)
      return {key,src,size:statSync(src).size}
   })
   let sent=0,tick=from,sum=specs.reduce((n,r)=>n+r.size,0)
   for(const {key,src,size} of specs){
     if(!size)throw Error('Empty asset '+key)
     const f=openSync(src,'r')
     const stamp=sha()
     try{
       for(let at=0;at<size;){
         const length=Math.min(BLOCK,size-at)
         let n=0
         while(n<length){
            const k=readSync(f,buf,n,length-n,null)
            if(!k)throw Error('Unexpected EOF '+key)
            n+=k
         }
         const bytes=buf.subarray(0,n);stamp.update(bytes)
         write(tag(key));write(bytes.toString('base64'));write(endtag)
         at+=n;sent+=n
         const next=from+Math.floor((until-from)*sent/sum)
         if(next>=tick+3||next===until&&next>tick){tick=next;write(progress(tick))}
       }
     }finally{closeSync(f)}
     manifest.assetBytes+=size
     const sha256=stamp.digest('hex')
     if(key.startsWith('exhibit/')&&press.files?.[key.slice(8)]&&press.files[key.slice(8)]!==sha256)
        throw Error('Publication differs from press.json '+key)
     manifest.assets.push({key,sha256,size})
   }
 }
 try{
   write(top)
   const [lobby,other]=firstLoad(all)
   batch(lobby,6,22)
   write(boot)
   batch(other,22,60)
   write(signal('core'))
   if(media){
     append=true
     write(startMedia);write(projection())
     batch(exhibits.filter(k=>!(/\.(mp4|webm)$/.test(k))),60,69)
     write(signal('print'))
     batch(exhibits.filter(k=>/\.(mp4|webm)$/.test(k)),69,99)
     write(signal('video'))
     write(endMedia)
     append=false
   }
   write(progress(100));write(foot)
 }finally{closeSync(fd)}
 manifest.sha256=html.digest('hex');manifest.coreSHA256=core.digest('hex')
 renameSync(file+'.part',file)
 writeFileSync(dir+'/manifest.json',JSON.stringify(manifest,null,2)+'\n')
 console.log(file,manifest.count+' embedded resources, '+(manifest.bytes/1048576).toFixed(2)+' MiB, SHA256 '+manifest.sha256)
 console.log(manifest.coreCount+' core resources. Core SHA256',manifest.coreSHA256)
}


// Check the entire file plus both sides of the publication splice before
// using it as capture input. The production trailer cannot include itself.
export function verifiedCaptureHash(file='dist/MidnightTavern.html'){
 const manifest=JSON.parse(readFileSync('dist/manifest.json','utf8'))
 const bytes=readFileSync(file)
 if(bytes.length!==manifest.bytes||sha().update(bytes).digest('hex')!==manifest.sha256)throw Error('Unexpected release SHA256')
 const lo=bytes.indexOf(startMedia),hi=bytes.indexOf(endMedia)
 if(lo<0&&hi<0&&manifest.coreSHA256===manifest.sha256)return manifest.sha256
 if(lo<1||hi<lo)throw Error('Invalid publication boundaries')
 const hash=sha().update(bytes.subarray(0,lo)).update(bytes.subarray(hi+endMedia.length)).digest('hex')
 if(hash!==manifest.coreSHA256)throw Error('Unexpected core SHA256')
 return hash
}

