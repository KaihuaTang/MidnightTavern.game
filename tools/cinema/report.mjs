import {verifiedCaptureHash} from '../pack.mjs'
// Crosslink the media to the release bytes, replay payloads and edit decisions.
import {readFileSync,statSync,writeFileSync} from 'node:fs'
import {shots,captions,chapters,srt} from './edit.mjs'
import {sha,playthrough} from './sessions.mjs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const raw='.work/film/raw/',dir='dist/MidnightTavern'
const read=f=>readFileSync(f,'utf8')
const json=f=>JSON.parse(read(f))
const hash=f=>sha(readFileSync(f))
const game=verifiedCaptureHash()
const distribution=json('dist/manifest.json').sha256
const show=json('docs/verification/showcase.json')
import {toolsHash,verifyTakes} from './continuity.mjs'
const editions=await verifyTakes()
const sources=show.map((s,i)=>{
 const recovered=playthrough(i)
 assert.deepEqual(s,recovered.report)
 assert.equal(sha(recovered.text),s.sha256)
 assert.equal(hash('dist/Replays/'+s.file),s.sha256)
 return [s.seed,s.file,s.sha256]
})
assert.equal(sources.length,6)
assert.equal(show.reduce((n,s)=>n+s.rounds,0),93)
assert.equal(show.reduce((n,s)=>n+s.clashes,0),308)
let next=0
const cueList=[]
const shotsUsed=shots.map(s=>{
 const c=json(raw+s.key+'.json')
 assert.ok(editions[c.toolsHash])
 assert.equal(c.hash,game)
 assert(c.info.gl)
 assert.equal(c.width,2560)
 assert.equal(c.height,1440)
 assert.equal(c.count,c.hi-c.lo)
 assert.equal(c.lo,next)
 assert.equal(c.lo,Math.round(s.from*30))
 assert.equal(c.hi,Math.round(s.to*30))
 next=c.hi
 if(c.info.seed){
   assert.equal(sources[s.venue][0],c.info.seed)
   assert.equal(c.info.round,s.mode==='draft'?0:s.round)
 }
 if(s.mode==='battle')assert(c.info.duel)
 for(const item of c.cues){
   assert(Number.isFinite(item.t)&&Number.isFinite(item.vol)&&Number.isFinite(item.pan))
   cueList.push(item)
 }
 return {key:c.key,take:c.takeID,edition:c.toolsHash,mode:s.mode,first:c.lo,last:c.hi-1,setup:c.info,trianglesOnLastFrame:c.last.triangles,actions:c.actions,cues:c.cues.length}
})
assert.equal(next,2880)
assert.equal(shotsUsed.length,46)
assert.equal(srt(),read(dir+'_Trailer.zh-en.srt'))
assert.equal(captions.length,31)
assert.equal(chapters.length,11)
const edit=json('.work/film/edit.json')
assert.deepEqual(edit.shots,JSON.parse(JSON.stringify(shots)))
assert.deepEqual(edit.captions,captions)
assert.deepEqual(edit.chapters,chapters)
const mix=json('.work/film/mix.json')
assert.deepEqual(mix.slice(0,cueList.length),cueList)
const meter=json('.work/film/measured.json')
assert.equal(hash(dir+'_Trailer.mp4'),meter.sha256)
assert.equal(meter.frames,2880)
assert.equal(meter.samples,4608000)
const alternate=json('.work/film/alternate.json')
assert.equal(alternate.mp4,meter.sha256)
assert.equal(alternate.sha256,hash('.work/film/alternate.webm'))
assert.equal(alternate.frames,next)
const frames=json('.work/film/qc.json')
assert.equal(frames.delta.length+1,next)
assert.equal(frames.brightness.length,next)
const bookPlates=json('.work/book/stills/manifest.json'),used=[...new Set([...read('.work/book/index.html').matchAll(/src="scaled\/([^"]+?)-[a-f\d]{10}\.jpg"/g)].map(m=>m[1]))].sort()
assert.ok(used.length>=40)
for(const key of used){
  assert.equal(bookPlates[key].source,game)
  assert.equal(bookPlates[key].sha256,hash('.work/book/stills/'+key+'.jpg'))
}
const print=json('.work/book/pages.json')
assert.equal(print.length,36)
assert(print.every(p=>p.overflow.length===0&&p.factor>=.83))
const posters=[]
for(const vertical of [false,true])for(const lang of ['zh','en']){
  const p=dir+'_'+lang+(vertical?'_Vertical':'')+'_4K.jpg'
  const {width,height}=await sharp(p).metadata()
  assert.deepEqual([width,height],vertical?[2160,3840]:[3840,2160])
  posters.push({file:p.slice(5),sha256:hash(p),width,height})
}
const inventory=json('dist/manifest.json')
const offline=inventory.assets.filter(v=>v.key.startsWith('exhibit/'))
if(offline.length){
 const reader=json('public/exhibit/press.json')
 assert.equal(reader.proof,false)
 assert.equal(reader.pages.length,print.length)
 for(const [n,check] of Object.entries(reader.files)){
   const p=n.startsWith('Midnight')?'dist/'+n:'public/exhibit/'+n
   assert.equal(hash(p),check)
   assert.equal(offline.find(a=>a.key==='exhibit/'+n).sha256,check)
 }
}
const report={game,distribution,embedded:offline.length,toolsHash,editions,sources,subtitles:hash(dir+'_Trailer.zh-en.srt'),chapters,captions:captions.length,
 record:{width:2560,height:1440,fps:30,format:'png',mode:'WebGL2',soundEvents:cueList.length,extraCues:mix.length-cueList.length},
 media:{...meter,alternate,bytes:statSync(dir+'_Trailer.mp4').size},shots:shotsUsed,manual:{pages:print.length,links:print.reduce((n,p)=>n+p.links.length,0),sha256:hash(dir+'_Manual.pdf'),captures:used.map(key=>({key,...bookPlates[key]}))},posters}
writeFileSync('docs/verification/game-capture.json',JSON.stringify(report,null,2)+'\n')
console.log('Release',game,'matches',shotsUsed.length,'shots,',sources.length,'replayed matches,',cueList.length,'game sounds.',used.length,'book captures.')


