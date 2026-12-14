// Standalone static-site assembler. See LICENSE, independent publication tools.
// No provider token, working tree change or network request is required.
import {createHash} from 'node:crypto'
import {createReadStream,existsSync} from 'node:fs'
import {mkdir,copyFile,lstat,mkdtemp,rename,rm,readFile,readdir,writeFile} from 'node:fs/promises'
import {join,resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'
import {verifyTravel} from './travel.mjs'

const file=fileURLToPath(import.meta.url)
process.chdir(resolve(dirname(file),'..'))
const site=resolve('.work/pages')
const room=resolve('dist/MidnightTavern')
const args=new Set(process.argv.slice(2))
const verify=args.has('--verify')
const read=path=>readFile(path,'utf8')
const load=async path=>JSON.parse(await read(path))
async function digest(path){
   const h=createHash('sha256')
   for await(const chunk of createReadStream(path))h.update(chunk)
   return h.digest('hex')
}
const checksum=bytes=>createHash('sha256').update(bytes).digest('hex')
const report=verifyTravel(room)
assert.deepEqual(report,await load('dist/travel-manifest.json'),'Rebuild the small edition before publication')
const capture=await load('docs/verification/game-capture.json')
const short=await load('docs/verification/night-partners.json')
const counter=await load('docs/verification/counter.json')
const kit=await load('docs/verification/play-the-turn.json')
const manifest=await load('dist/manifest.json')
const origin='https://kaihuatang.github.io/MidnightTavern.game/'
assert.equal(capture.game,manifest.coreSHA256)
assert.equal(short.game,capture.game)
assert.equal(counter.game,capture.game)
assert.equal(counter.frames,1200)
assert.equal(report.version,manifest.version)
assert.equal(capture.distribution,manifest.sha256)
const sourceHTML=await read(join(room,report.file))
const description='Eight seats, twelve worlds, one last train. An offline-friendly 3D card battler in English and Chinese. 零时酒馆 · 十二个世界共用一趟末班车。'
const published=sourceHTML.replace('<link rel="icon" href="data:,">',`<link rel="icon" type="image/png" sizes="64x64" href="./station-64.png">
<link rel="apple-touch-icon" sizes="180x180" href="./station-180.png">
<link rel="alternate" hreflang="en" href="${origin}?lang=en">
<link rel="alternate" hreflang="zh-Hans" href="${origin}?lang=zh">`).replace('<meta name="theme-color"',`<meta name="description" content="${description}">
<meta name="author" content="Kaihua Tang · 汤凯华">
<meta property="og:title" content="Midnight Tavern · 零时酒馆">
<meta property="og:type" content="website">
<meta property="og:image" content="${origin}Posters/MidnightTavern_en_4K.jpg">
<meta property="og:image:alt" content="Kinu and Boss Cat at Station 79 · 第 79 站的绢羽和橘猫店长">
<meta property="og:image:width" content="3840">
<meta property="og:image:height" content="2160">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${origin}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${origin}">
<meta name="theme-color"`).replace('<script>',`<script>
if(location.protocol==="file:")location.replace("./${report.file}"+location.search+location.hash)
</script>
<script>`)
assert(published.includes('location.replace')&&published.includes('rel="apple-touch-icon"'))
const guide=(await read('docs/START.txt'))
   .replace('打开 MidnightTavern 文件夹','打开解压出的文件夹')
   .replace('复制整个 MidnightTavern','复制整个游戏')
   .replace('Open the MidnightTavern folder','Open the extracted game folder')
   .replace('whole MidnightTavern folder','entire game folder')
const names=new Map()
let total=0
await mkdir('.work',{recursive:true})
const target=verify?site:await mkdtemp(resolve('.work/pages-new-'))
const record=async(path,from,bytes,expected)=>{
   assert(/^[A-Za-z0-9._/-]+$/.test(path)&&!path.includes('..')&&!path.startsWith('/')&&!names.has(path),path)
   const file=join(target,path)
   if(!verify){
      await mkdir(dirname(file),{recursive:true})
      if(from)await copyFile(from,file)
      else await writeFile(file,bytes)
   }
   const info=await lstat(file)
   assert(info.isFile()&&!info.isSymbolicLink()&&info.size<100*1024**2,path)
   const sha=await digest(file)
   assert.equal(sha,expected||(from?await digest(from):checksum(bytes)),path)
   names.set(path,sha);total+=info.size
}
const cp=(path,src,sha)=>record(path,src,null,sha)
const put=(path,bytes)=>record(path,null,bytes)
try{
   for(const {path,sha256} of report.files)await cp(path,join(room,path),sha256)
   const check=name=>report.files.find(x=>x.path==='assets/exhibit/'+name)?.sha256
   assert.equal(check('MidnightTavern_Manual.pdf'),capture.manual.sha256)
   assert.equal(check('MidnightTavern_Trailer.mp4'),capture.media.sha256)
   assert.equal(check('alternate.webm'),capture.media.alternate.sha256)
   await put('.nojekyll','')
   await put('.gitattributes','* -text\n')
   await put('index.html',published)
   await put('START.txt',guide)
   await cp('LICENSE','LICENSE')
   for(const name of ['station-64.png','station-180.png'])await cp(name,'docs/gallery/'+name)
   for(const p of ['licenses/attribution.md','licenses/ringfall.md','licenses/music.md'])
      await cp('docs/'+p,'docs/'+p)
   for(const [name,sha] of Object.entries({
      'Extras/MidnightTavern_PlayTheTurn.html':kit.sha256,
      'Extras/MidnightTavern_NightPartners.mp4':short.sha256,
      'Subtitles/MidnightTavern_NightPartners.zh-en.srt':short.srt,
      'Extras/MidnightTavern_Counter.mp4':counter.sha256,
      'Subtitles/MidnightTavern_Counter.zh-en.srt':counter.srt,
      'Subtitles/MidnightTavern_Trailer.zh-en.srt':capture.subtitles
   }))await cp(name,'dist/'+name.split('/')[1],sha)
   for(const {file,sha256} of capture.posters)await cp('Posters/'+file,'dist/'+file,sha256)
   for(const [,file,sha] of capture.sources)await cp('Replays/'+file,'dist/Replays/'+file,sha)
   const list=[...names.keys()].sort().map(k=>names.get(k)+'  '+k+'\n').join('')
   await put('SHA256SUMS.txt',list)
   assert(total<1000*1000*1000,'GitHub Pages site too large')
   const all=await readdir(target,{recursive:true,withFileTypes:true})
   for(const x of all){
      assert(!x.isSymbolicLink(),x.name)
      if(x.isFile())assert(names.has(join(x.parentPath,x.name).slice(target.length+1).replaceAll('\\','/')),x.name)
   }
   if(!verify){
      if(existsSync(site)){
         assert(existsSync(join(site,'SHA256SUMS.txt'))&&existsSync(join(site,'.nojekyll')),'Target contains unrelated work')
         // Keep the last staging directory until the complete new one is installed.
         const old=target+'-previous'
         await rename(site,old)
         try{await rename(target,site)}catch(e){await rename(old,site);throw e}
         await rm(old,{recursive:true,force:true})
      }else await rename(target,site)
   }
   console.log(verify?'Checked':'Built','.work/pages',report.version,names.size+' files',(total/1048576).toFixed(2)+' MiB')
}finally{
   if(!verify)await rm(target,{recursive:true,force:true})
}

