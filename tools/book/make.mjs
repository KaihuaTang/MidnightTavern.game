import {verifiedCaptureHash} from '../pack.mjs'
// Regenerate the searchable bilingual field guide after tools/book/shoot.mjs.
import {chromium} from 'playwright'
import sharp from 'sharp'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {pages,render,number} from './press.mjs'
import {descriptions} from './descriptions.mjs'
import {sha} from '../cinema/sessions.mjs'
import assert from 'node:assert/strict'
const work='.work/book'
mkdirSync(work,{recursive:true})
const options=process.argv.slice(2)
const required=o=>options.includes('--'+o)
const tool=name=>['.venv/bin/'+name,'../.venv/bin/'+name].find(existsSync)||name
// The waveform depicts the exact recorded score in 424 stereo RMS bins.
function levelMeter(){
 const wav=readFileSync('film/midnight-score.wav'),pos=wav.indexOf('data')+8
 const sampleCount=wav.readUInt32LE(pos-4)/6
 assert.equal(sampleCount,4608000)
 let bins=[]
 for(let i=0;i<424;i++){
    const b=Math.floor(sampleCount*i/424),e=Math.floor(sampleCount*(i+1)/424)
    let p=0
    for(let j=b;j<e;j++){
       let l=wav.readIntLE(pos+j*6,3),r=wav.readIntLE(pos+j*6+3,3)
       p+=l*l+r*r
    }
    bins.push(Math.sqrt(p/(2*(e-b))))
 }
 const peak=Math.max(...bins)
 writeFileSync(work+'/motif.json',JSON.stringify(bins.map(n=>+(n/peak).toFixed(3))))
}
levelMeter()
await import('./arrival.mjs')
await import('./lineups.mjs')
await import('./after.mjs')
assert.equal(pages.length,36)
let html='<!doctype html><html lang="zh"><meta charset="utf-8"><title>零时酒馆 · 末班列车 / Station 79 Field Guide</title><style>'+readFileSync('tools/book/page.css','utf8')+'</style><body>'+pages.map(o=>'<div id="p'+o.n+'" class="leaf">'+render(o)+'</div>').join('')+'</body></html>'
html=html.replace(/<img alt="" src="stills\/([a-z0-9]+)\.jpg"/gi,(_,key)=>{
 const alt=descriptions[key]
 assert(alt&&!/["<&]/.test(alt),'Missing description for '+key)
 return '<img alt="'+alt+'" src="stills/'+key+'.jpg"'
})
assert(!/<img alt="" src="stills\//.test(html))
const keys=[...new Set(Array.from(html.matchAll(/src="art\/([^"]+)\.jpg"/g),m=>m[1]))]
const stills=[...new Set(Array.from(html.matchAll(/src="stills\/([^"]+)\.jpg"/g),m=>m[1]))]
const proof=JSON.parse(readFileSync(work+'/stills/manifest.json','utf8'))
const hash=verifiedCaptureHash()
for(const key of stills){
 assert.equal(proof[key].source,hash,key)
 const src=work+'/stills/'+key+'.jpg'
 assert.equal(proof[key].sha256,sha(readFileSync(src)),key)
 const target=work+'/scaled/'+key+'-'+proof[key].sha256.slice(0,10)+'.jpg'
 mkdirSync(work+'/scaled',{recursive:true})
 if(!existsSync(target)||required('refresh')){
   const scale=key.startsWith('venue')||['one','mirror','copy','twins','result'].includes(key)?864:['merge','discover','spark','rebirth','wall','exercise','gate','tickets','trial','solve','stub','lunch'].includes(key)?1080:1920
   await sharp(src).resize({width:scale,withoutEnlargement:true}).jpeg({quality:91,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(target)
 }
 html=html.replaceAll('stills/'+key+'.jpg',target.slice(work.length+1))
}
for(const key of keys){
 const src=key==='cover'?'art/source/terminal/host/nighttall.png':'public/art/'+key+'.webp',dest=work+'/art/'+key+'.jpg'
 mkdirSync(dirname(dest),{recursive:true})
 if(existsSync(dest)&&!required('refresh'))continue
 const width=key==='cover'||key.startsWith('tales/')?2048:key.startsWith('back')?290:key.startsWith('vista')?815:key.startsWith('powers')?104:476
 await sharp(src).resize({width,withoutEnlargement:true}).flatten({background:'#071423'}).jpeg({quality:94,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(dest)
}
const glyph=[...new Set(html.match(/[\u2000-\u206f\u2190-\u21ff\u25a0-\u9fff\uf900-\uffef]/gu))].sort().join('')
if(!existsSync(work+'/text-glyphs')||readFileSync(work+'/text-glyphs','utf8')!==glyph){
 writeFileSync(work+'/glyphs-input',glyph)
 for(const [key,f,...args] of [
    ['black','tools/fonts/NotoSansCJKsc-Black.otf'],
    ['regular','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','--font-number=2'],
    ['bold','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','--font-number=2']]){
    execFileSync(tool('pyftsubset'),[f,...args,'--flavor=woff2','--no-hinting','--text-file='+work+'/glyphs-input','--output-file='+work+'/'+key+'.woff2'])
 }
 writeFileSync(work+'/text-glyphs',glyph)
}
console.log('Source plates',keys.length,'game captures',stills.length,'CJK characters and punctuation',glyph.length)
writeFileSync(work+'/index.html',html)
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
try{
 const book=await browser.newPage({viewport:{width:794,height:1123},offline:true})
 book.on('pageerror',e=>console.error(e))
 book.on('console',e=>{if(e.type()==='error')console.log(e.text())})
 await book.goto(pathToFileURL(resolve(work,'index.html')).href)
 const layout=await book.evaluate(async()=>{
   await document.fonts.ready
   await Promise.all(Array.from(document.images).map(e=>e.decode()))
   const all=[...document.querySelectorAll('.page')]
   const box=e=>e.getBoundingClientRect()
   const word=document.querySelector('.wordmark h1')
   const measure=document.createElement('span')
   measure.style.display='inline-block'
   measure.textContent=word.textContent;word.replaceChildren(measure)
   word.style.transform='scaleX('+(word.clientWidth/measure.offsetWidth)+')'
   const records=all.map((leaf,i)=>{
      const find=s=>leaf.querySelector(s),nodes=s=>[...leaf.querySelectorAll(s)]
      const a=find('article'),overflow=[]
      let factor=1
      if(a){
         const list=[...a.children]
         while(box(list.at(-1)).bottom>box(a).bottom+.45&&factor>.75){
           factor=+(factor-.005).toFixed(3)
           a.style.setProperty('--f',factor)
         }
         if(box(list.at(-1)).bottom>box(a).bottom+1)overflow.push('bottom '+(box(list.at(-1)).bottom-box(a).bottom).toFixed(1))
      }
      const bounds=box(leaf)
      for(const el of nodes('h1,h2,h3,small,header,footer,p,em,.tinycode,.serial,.cutlist b,figcaption,td,th,.foliotag,article a,.face,article img')){
         const printed=el.closest('figure.detail>div>img')?.parentElement
         const r=box(printed||el)
         if(printed){
            const src=box(el)
            if(getComputedStyle(printed).overflow!=='hidden'||src.left>r.left+.5||src.top>r.top+.5||src.right<r.right-.5||src.bottom<r.bottom-.5)overflow.push('crop '+el.src)
         }
         if(r.x<bounds.x-1||r.right>bounds.right+1||r.top<bounds.top-1||r.bottom>bounds.bottom+1)overflow.push('edge '+el.className+' '+el.textContent.slice(0,20))
         if(el.clientWidth&&el.scrollWidth>el.clientWidth+2&&!el.closest('.wordmark'))overflow.push('scroll '+el.className+' '+el.textContent.slice(0,20))
         if((el.tagName==='IMG'||el.tagName==='P')&&r.height<4)overflow.push('empty')
      }
      const links=nodes('a').map(n=>n.href.split('#').at(-1))
      const smallest=Math.min(...nodes('article p').map(n=>parseFloat(getComputedStyle(n).fontSize)))
      const rects=nodes('a').map(n=>{
          const r=box(n)
          return [(r.left-bounds.left)/bounds.width,1-(r.bottom-bounds.top)/bounds.height,(r.right-bounds.left)/bounds.width,1-(r.top-bounds.top)/bounds.height]
      })
      return {index:i+1,links,rects,factor,smallest,overflow}
   })
   return {records,fonts:[...document.fonts].map(f=>f.family+' / '+f.status)}
 })
 console.log(layout.fonts.join(' · '))
 const failures=layout.records.filter(x=>x.overflow.length)
 console.log('Adjusted type',layout.records.filter(x=>x.factor<1).map(x=>x.index+'×'+x.factor).join(' '))
 if(failures.length)console.log('Layout issues',JSON.stringify(failures))
 const manifest=pages.map(({n,id,title,zh,en,sub},i)=>({n,id,title,zh,en,sub:!!sub,...layout.records[i]}))
 writeFileSync(work+'/pages.json',JSON.stringify(manifest,null,2)+'\n')
 await book.pdf({path:work+'/paginated.pdf',printBackground:true,preferCSSPageSize:true,tagged:true,outline:false})
 if(required('proof')){
   mkdirSync(work+'/proof',{recursive:true})
   const list=options.find(q=>q.startsWith('--pages='))?.slice(8).split(',').map(Number)||[]
   for(const p of pages)if(!list.length||list.includes(p.n)){
      await book.locator('#p'+p.n).screenshot({path:work+'/proof/'+number(p.n)+'.jpg',type:'jpeg',quality:90})
   }
 }
 if(failures.length&&!required('review'))throw Error('Layout review required')
 if(layout.records.some(r=>r.factor<.831)&&!required('review'))throw Error('Type size review required')
}finally{await browser.close()}
if(!required('review'))execFileSync(tool('python'),['tools/book/links.py'],{stdio:'inherit'})


