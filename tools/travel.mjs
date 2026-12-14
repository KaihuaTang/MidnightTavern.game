// Build the small double-click edition from the same compiled code and
// asset inventory as the standalone edition. No server or runtime tools.
import {createHash} from 'node:crypto'
import {copyFileSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,renameSync,rmSync,writeFileSync,
        openSync,readSync,closeSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {mime,sources} from './pack.mjs'

const destination='dist/MidnightTavern'
const page='MidnightTavern.html',record='assets/checksums.json'
const digest=data=>createHash('sha256').update(data).digest('hex')
const block=Buffer.allocUnsafe(1024*1024)
function measure(file){
 const fd=openSync(file,'r'),hash=createHash('sha256')
 let size=0
 try{
    for(;;){
       const n=readSync(fd,block,0,block.length,null)
       if(!n)break
       size+=n
       hash.update(block.subarray(0,n))
    }
 }finally{closeSync(fd)}
 return {size,sha256:hash.digest('hex')}
}
function html(){
 const [head,body]=readFileSync('tools/travel/open.html','utf8').split('<!--body-->')
 const platform=readFileSync('tools/travel/platform.html','utf8')
 const source=readFileSync('src/shell.html','utf8')
 if(!/<div id="boot">.*<\/div>/.test(source))throw Error('Missing startup markup')
 return source.replace(/<div id="boot">.*<\/div>/,()=>platform).replace('<!--css-->',()=>head).replace('<!--js-->',()=>body)
}
// Wrap only files read by fetch or sampled by the GL/Canvas renderers.
// The low-detail plates also need origin-clean pixels for photo mode.
function wrapped(key){
 if(key.startsWith('audio/')||key==='exhibit/press.json')return true
 return /^art\/(units\/|spells\/|stages\/|back[.\-]|vista-|felt-|raw-matter\.|foyer\/(?!concourse\.|carriage\.|terminus\.))/.test(key)
}
function inventory(dir){
 const names=[]
 for(const path of readdirSync(dir,{recursive:true})){
    const s=lstatSync(join(dir,path))
    if(s.isDirectory())continue
    if(!s.isFile())throw Error('Expected a regular file at '+join(dir,path))
    names.push(path.replaceAll('\\','/'))
 }
 return names
}
function processFiles(dir,check){
 const actual=check?new Set(inventory(dir)):null
 const files=[],assets=[],routes=Object.create(null),paths=new Set()
 const version=JSON.parse(readFileSync('package.json','utf8')).version
 let assetBytes=0
 function put(path,data,original){
    if(paths.has(path.toLowerCase()))throw Error('Duplicate output '+path)
    paths.add(path.toLowerCase())
    const target=join(dir,path)
    const stamp=original||{size:Buffer.byteLength(data),sha256:digest(data)}
    if(check){
       if(!actual.delete(path))throw Error('Missing file '+path)
       const found=measure(target)
       if(found.size!==stamp.size||found.sha256!==stamp.sha256)throw Error('Different bytes in '+path)
    }else{
       mkdirSync(dirname(target),{recursive:true})
       if(original)copyFileSync(data,target)
       else writeFileSync(target,data)
    }
    files.push({path,...stamp})
    return stamp
 }
 const {size:bytes,sha256}=put(page,html())
 for(const [path,source] of [['game.js','game.js'],['game.css','game.css'],['projector.css','tools/book/projector.css'],
    ...sources('docs/licenses').map(key=>['licenses/'+key,'docs/licenses/'+key])]){
    put('assets/'+path,source,measure(source))
 }
 const keys=sources('public')
 const press=keys.includes('exhibit/press.json')&&JSON.parse(readFileSync('public/exhibit/press.json','utf8'))
 if(!press||press.proof!==false)
    throw Error('Missing full publications. Build the approved press edition first.')
 for(const name of ['MidnightTavern_Manual.pdf','MidnightTavern_Trailer.mp4','alternate.webm'])
    if(!keys.includes('exhibit/'+name)||!press.files[name])throw Error('Missing publication '+name)
 for(const {path} of press.fonts)if(!keys.includes(path))throw Error('Missing reader font '+path)
 for(const {body} of press.pages)for(const [,key] of body.matchAll(/src="mt:([^"]*)"/g))
    if(!keys.includes(key))throw Error('Missing reader image '+key)
 for(const key of keys){
    if(!/^[\w./-]+$/.test(key)||/\.(?:js|html|css)$/i.test(key))throw Error('Unsupported asset '+key)
    const file='public/'+key,bridge=wrapped(key)
    const path='assets/'+key+(bridge?'.js':'')
    let info
    if(bridge){
       const source=readFileSync(file)
       info={size:source.length,sha256:digest(source)}
       routes[key]=[mime(key),info.size]
       put(path,'document.currentScript.mtSupply('+JSON.stringify(key)+',"'+source.toString('base64')+'")\n')
    }else{
       info=measure(file)
       routes[key]=null
       put(path,file,info)
    }
    if(!info.size)throw Error('Empty asset '+key)
    if(key.startsWith('exhibit/')&&press.files[key.slice(8)]&&press.files[key.slice(8)]!==info.sha256)
       throw Error('Publication differs from press.json '+key)
    assets.push({key,...info,path})
    assetBytes+=info.size
 }
 put('assets/routes.js','globalThis.__MIDNIGHT_ROUTES__='+JSON.stringify(routes)+'\n')
 const report={version,file:page,bytes,sha256,count:assets.length,assetBytes,assets,files}
 // The on-disk list excludes its own digest. Callers also receive that entry.
 put(record,JSON.stringify(report,null,2)+'\n')
 if(actual?.size)throw Error('Unexpected file '+actual.values().next().value)
 return {...report,totalBytes:files.reduce((sum,f)=>sum+f.size,0)}
}
export function verifyTravel(dir=destination){
 const root=lstatSync(dir)
 if(!root.isDirectory())throw Error('Expected a folder at '+dir)
 return processFiles(dir,true)
}
function previousEdition(dir){
 const s=lstatSync(dir,{throwIfNoEntry:false})
 if(!s)return false
 if(!s.isDirectory())throw Error('Expected a folder at '+dir)
 if(!readdirSync(dir).length)return true
 const files=inventory(dir)
 if(!files.includes(record))throw Error('Use a separate, empty destination for the folder edition')
 const known=JSON.parse(readFileSync(join(dir,record),'utf8'))
 if(known.file!==page)throw Error('Unrecognized folder edition in '+dir)
 const generated=new Set([record,...known.files.map(f=>f.path)])
 for(const path of files)if(!generated.has(path))throw Error('Destination contains another file '+path)
 return true
}
export function travel(dir=destination){
 dir=resolve(dir)
 const replace=previousEdition(dir)
 mkdirSync(dirname(dir),{recursive:true})
 const scratch=mkdtempSync(join(dirname(dir),'.mt-'))
 const stage=join(scratch,'new'),old=join(scratch,'previous')
 let report,installed=false
 try{
    report=processFiles(stage,false)
    if(replace)renameSync(dir,old)
    try{renameSync(stage,dir);installed=true}catch(error){
       if(replace)renameSync(old,dir)
       throw error
    }
 }finally{
    // Keep an existing release recoverable even if rollback itself failed.
    if(installed||!lstatSync(old,{throwIfNoEntry:false}))
       rmSync(scratch,{recursive:true,force:true})
 }
 console.log(join(dir,page),report.bytes+' B HTML,',report.count+' assets,',
   (report.totalBytes/1048576).toFixed(2)+' MiB total')
 return report
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2),dir=args.find(x=>!x.startsWith('--'))
 if(args.includes('--verify')){
    const {files,count}=verifyTravel(dir)
    console.log('Verified',files.length,'files including',count,'source assets')
 }else travel(dir)
}
