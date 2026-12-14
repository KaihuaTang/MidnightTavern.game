// A screen edition of the actual book. Text, links and source artwork are
// retained as live HTML. Only game stills and print-specific fonts are added.
import {readFileSync,copyFileSync,writeFileSync,mkdirSync,existsSync,renameSync,rmSync} from 'node:fs'
import {dirname,basename} from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const archival=process.argv.includes('--proof-nightshift')
const short=process.argv.includes('--proof-book')
const preview=archival||short
const work=archival?'.work/before3/book':'.work/book'
const path=archival?'preview/NightShift-2.0':'dist'
const publish=preview?'.work/press-demo':'public/exhibit'
const out='.work/press-package'
const html=readFileSync(work+'/index.html','utf8')
const records=JSON.parse(readFileSync(work+'/pages.json','utf8'))
const tag=/<div id="p(\d+)" class="leaf">/g
const data=Array.from(html.matchAll(tag))
const stamp=b=>createHash('sha256').update(b).digest('hex')
assert.equal(records.length,data.length)
rmSync(out,{recursive:true,force:true})
mkdirSync(out,{recursive:true})
const css=html.match(/<style>([\s\S]*?)<\/style>/)[1].replaceAll(':root',':host').replaceAll('body{',':host{')
const fonts=Array.from(css.matchAll(/@font-face\{font-family:([\w-]+);src:url\((.*?)\);font-weight:(.*?)[;}]/g),([,name,src,weight])=>{
 const f=src.includes('public/fonts/')?'fonts/'+basename(src):'exhibit/'+basename(src)
 if(f.startsWith('exhibit/'))copyFileSync(work+'/'+src,out+'/'+basename(src))
 return {name,path:f,weight}
})
assert.ok(fonts.length>=6)
const pages=records.map((rec,i)=>{
 const {zh,en,links,factor}=rec
 const start=data[i].index+data[i][0].length,end=data[i+1]?.index??html.indexOf('</body>')
 const body=html.slice(start,end).trim().replace(/<\/div>$/,'').replace(/<article>/g,'<article style="--f:'+factor+'">')
   .replace(/href="https:\/\/midnight.invalid\/#p(\d+)"/g,'href="#p$1" data-sheet="$1"')
   .replace(/src="([^"]+)"/g,(_,src)=>{
     assert(!src.includes('..')&&/[\w/-]/.test(src),src)
     const known=src.replace(/\.jpg$/,'.webp')
     if(src.startsWith('art/')&&existsSync('public/'+known))return 'src="mt:'+known+'"'
     mkdirSync(dirname(out+'/'+src),{recursive:true})
     copyFileSync(work+'/'+src,out+'/'+src)
     return 'src="mt:exhibit/'+src+'"'
   })
 assert.equal((body.match(/data-sheet=/g)||[]).length,links.length)
 assert.doesNotMatch(body,/<script\b|<iframe\b| on\w+=|href="https:/i)
 return {zh,en,body}
})
let style=css.replace(/@(page|font-face)\{.*?\}/g,'')

const files={}
for(const filename of ['MidnightTavern_Manual.pdf','MidnightTavern_Trailer.mp4']){
 const src=short&&filename.endsWith('.mp4')?'preview/Station79-Overture.mp4':path+'/'+filename
 copyFileSync(src,out+'/'+filename)
 files[filename]=stamp(readFileSync(src))
}
const alt=archival?'.work/press-demo/alternate.webm':short?'.work/film/opener.webm':'.work/film/alternate.webm'
copyFileSync(alt,out+'/alternate.webm')
files['alternate.webm']=stamp(readFileSync(alt))
const meta={css:style,fonts,pages,files,proof:preview}
writeFileSync(out+'/press.json',JSON.stringify(meta))
if(existsSync(publish+'/press.json')){
 rmSync('.work/press-old',{recursive:true,force:true})
 renameSync(publish,'.work/press-old')
}
renameSync(out,publish)
console.log(preview?'PROOF ONLY':'Release',pages.length,'pages,',fonts.length,'embedded fonts',files)
