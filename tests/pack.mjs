// Independent comparison against the directory edition. No monolithic
// UTF-16 string is created, even for very large single-file distributions.
import {existsSync,openSync,closeSync,readFileSync,readSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {sources,mime,BLOCK,pages,signal,firstLoad} from '../tools/pack.mjs'
import assert from 'node:assert/strict'
const sha=()=>createHash('sha256')
export function checkPack(demo=false){
 const dir=demo?'.work/press-test':'dist'
 const manifest=JSON.parse(readFileSync(dir+'/manifest.json','utf8'))
 const path=dir+'/'+manifest.file
 const file=openSync(path,'r'),main=sha(),all=sha(),chunk=Buffer.alloc(BLOCK*4/3)
 let total=0,coreBytes=0,assetBytes=0,media=false
 const read=length=>{
    const b=chunk.subarray(0,length)
    assert.equal(b.length,length)
    let readBytes=0
    while(readBytes<length){
       const n=readSync(file,chunk,readBytes,length-readBytes,null)
       assert(n>0,'Short read at '+total)
       readBytes+=n
    }
    all.update(b);total+=length
    if(!media){main.update(b);coreBytes+=length}
    return b
 }
 const same=text=>{
   const b=Buffer.from(text)
   for(let off=0;off<b.length;off+=chunk.length){
     const sub=b.subarray(off,off+chunk.length)
     assert(read(sub.length).equals(sub),'Byte difference at '+(total-sub.length)+' near '+sub.subarray(0,50).toString())
   }
 }
 const progress=n=>same('<script>document.documentElement.style.setProperty("--loaded","'+(n/100).toFixed(2)+'")</script>\n')
 const ordinary=sources('public').filter(p=>!p.startsWith('exhibit/'))
 const plates=demo?'.work/press-demo':'public/exhibit'
 const extra=manifest.coreCount<manifest.count
 const mediaKeys=extra?sources(plates).map(x=>'exhibit/'+x):[]
 const [lobby,other]=firstLoad(ordinary)
 const video=mediaKeys.filter(k=>/\.(mp4|webm)$/.test(k))
 const print=mediaKeys.filter(k=>!video.includes(k))
 const keys=[...lobby,...other,...print,...video]
 assert.equal(statSync(path).size,manifest.bytes)
 assert.equal(manifest.coreCount,ordinary.length)
 assert.equal(manifest.count,keys.length)
 assert.deepEqual(manifest.assets.map(a=>a.key),keys)
 assert.equal(new Set(keys).size,keys.length)
 const pub=new Map(manifest.assets.map(a=>[a.key,a]))
 function section(list,lo,hi){
    let progressCounter=lo,sent=0
    const expected=list.reduce((s,k)=>s+pub.get(k).size,0)
    for(const key of list){
      const disk=media?plates+'/'+key.slice(8):'public/'+key
      assert.equal(statSync(disk).size,pub.get(key).size,key)
      const f=openSync(disk,'r'),check=sha()
      try{
        for(let left=pub.get(key).size;left>0;){
          const len=Math.min(BLOCK,left)
          same('<script data-mt-file="'+key+'" type="'+mime(key)+'">')
          const part=Buffer.from(read(4*Math.ceil(len/3)).toString('ascii'),'base64')
          same('</script>\n')
          const compare=readSync(f,chunk,0,len,null)
          assert.equal(compare,len)
          assert(part.equals(chunk.subarray(0,len)),'Offline mismatch '+key)
          check.update(part);left-=len;sent+=len;assetBytes+=len
          const next=lo+Math.floor((hi-lo)*sent/expected)
          if(next-progressCounter>=3||next===hi&&next>progressCounter){progress(next);progressCounter=next}
        }
        assert.equal(check.digest('hex'),pub.get(key).sha256,key)
      }finally{closeSync(f)}
    }
 }
 try{
    const {top,boot,foot}=pages()
    same(top)
    section(lobby,6,22);same(boot);section(other,22,60);same(signal('core'))
    if(extra){
      media=true
      same('<!--midnight-exhibits-->\n')
      same('<style id="mt-projection">'+readFileSync('tools/book/projector.css','utf8')+'</style>\n')
      section(print,60,69);same(signal('print'));section(video,69,99);same(signal('video'))
      same('<!--/midnight-exhibits-->\n')
      media=false
    }
    progress(100)
    same(foot)
    assert.equal(total,manifest.bytes)
    assert.equal(coreBytes,manifest.coreBytes)
    assert.equal(assetBytes,manifest.assetBytes)
    assert.equal(manifest.sha256,all.digest('hex'))
    assert.equal(manifest.coreSHA256,main.digest('hex'))
    if(extra){
       const p=JSON.parse(readFileSync(plates+'/press.json','utf8'))
       assert.equal(p.proof,demo)
       for(const key of ['MidnightTavern_Manual.pdf','MidnightTavern_Trailer.mp4']){
           assert.equal(p.files[key],pub.get('exhibit/'+key).sha256)
           if(!demo&&existsSync('dist/'+key))assert.equal(p.files[key],sha().update(readFileSync('dist/'+key)).digest('hex'),key)
       }
    }
 }finally{closeSync(file)}
 console.log('Compared',keys.length,'resources, HTML, CSS, JS & notices,',total,'bytes. SHA256',manifest.sha256)
 return {path,manifest,keys}
}

