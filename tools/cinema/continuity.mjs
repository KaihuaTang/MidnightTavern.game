// A camera pickup changes edit.mjs and hence the global hash. Keep the
// original negative's record intact. Reuse a take only if we have its
// exact decision list, the recorder, setup, time range, overlays, render
// size, source and every instruction for this shot still match.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import * as cut from './edit.mjs'
const source=p=>readFileSync(p,'utf8')
const hash=s=>createHash('sha256').update(s).digest('hex')
const current='tools/cinema/edit.mjs'
const review='tools/cinema/edits/review.mjs'
const assembly=path=>hash(['rig.mjs','record.mjs','look.css','edit.mjs','sessions.mjs']
  .map(f=>source(f==='edit.mjs'?path:'tools/cinema/'+f)).join(''))
export const toolsHash=assembly(current)
const old=existsSync(review)&&assembly(review)!==toolsHash?assembly(review):null
let previous
const shape=({key,from,to,mode,venue,round})=>[key,from,to,mode,venue,round]
export async function verifyTakes(){
 const game=JSON.parse(source('dist/manifest.json')).coreSHA256
 const data=JSON.parse(source('.work/film/edit.json'))
 for(const k of ['shots','captions','chapters'])assert.deepEqual(data[k],JSON.parse(JSON.stringify(cut[k])))
 const counts={}
 for(const [i,s] of cut.shots.entries()){
   const c=JSON.parse(source('.work/film/raw/'+s.key+'.json'))
   if(c.toolsHash!==toolsHash){
     assert(old&&c.toolsHash===old,'Unrecognized session '+s.key)
     // The archived EDL is local production code. Check its digest against
     // the existing take *before* using it.
     if(!previous){
       previous=await import(pathToFileURL(resolve(review)).href)
       assert.deepEqual(previous.shots.map(shape),cut.shots.map(shape))
       assert.deepEqual(previous.captions,cut.captions)
       assert.deepEqual(previous.chapters,cut.chapters)
     }
     assert.deepEqual(previous.shots[i],s,'This shot needs a fresh capture: '+s.key)
   }
   const lo=Math.round(s.from*30),hi=Math.round(s.to*30)
   const id=hash(JSON.stringify({hash:game,toolsHash:c.toolsHash,key:s.key,width:2560,height:1440,lo,hi,pick:[],proof:false,full:true}))
   assert.deepEqual([c.key,c.from,c.to,c.width,c.height,c.lo,c.hi,c.count,c.hash,c.takeID,c.info.gl],
       [s.key,s.from,s.to,2560,1440,lo,hi,hi-lo,game,id,true])
   counts[c.toolsHash]=(counts[c.toolsHash]||0)+1
 }
 return counts
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)
 console.log('All camera instructions matched',await verifyTakes())

