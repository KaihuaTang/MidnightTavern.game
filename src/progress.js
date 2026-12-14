// Progress files hold named game data. Paths, storage keys and actions are
// always chosen locally. Single-match imports still go through Archive.unpack.
import {Archive,archivePrefix,snapshotArchive,checkArchive,existingReplays} from './archive.js'
import {Itinerary,tripKey,snapshotTrip,validateTrip} from './story/itinerary.js'
import {catalog,hash,lobby,venues} from './logic/game.js'
import {drill,drills} from './logic/drills.js'

const format='Midnight Tavern Progress',version=1
export const MAX_PROGRESS_BYTES=24*1024*1024
const prefsKey='mt.1.prefs',drillsKey='mt.practiced.2',practiceKey='mt.rehearsal.1'
const verified=new WeakMap(),backends=new WeakMap()
const json=JSON.stringify
const bit=x=>x===0||x===1
const integer=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
const failure=code=>Object.assign(Error('Progress transfer failed ('+code+')'),{code})
function check(ok){if(!ok)throw failure('invalid')}
function shape(x,keys,optional=[]){
 check(x&&typeof x==='object'&&!Array.isArray(x))
 check(keys.every(k=>Object.hasOwn(x,k)))
 check(Object.keys(x).every(k=>keys.includes(k)||optional.includes(k)))
}
function freeze(x){
 if(x&&typeof x==='object'){
   Object.values(x).forEach(freeze)
   Object.freeze(x)
 }
 return x
}

const defaults={language:0,difficulty:1,mute:false,music:38,effects:74,quiet:false,speed:1,cam:1,shake:0,rays:1}
const extra=['quality','learned','favorites']
function preferences(p){
 const result={...defaults}
 for(const name of [...Object.keys(defaults),...extra])if(Object.hasOwn(p,name))result[name]=p[name]
 return result
}
function checkPrefs(p){
 shape(p,Object.keys(defaults),extra)
 check(bit(p.language)&&bit(p.rays)&&integer(p.difficulty,2)&&integer(p.shake,2)&&integer(p.cam,2))
 check(typeof p.mute==='boolean'&&typeof p.quiet==='boolean'&&[.5,1,1.5,2,3].includes(p.speed))
 check(integer(p.music,100)&&integer(p.effects,100))
 if(Object.hasOwn(p,'quality'))check(bit(p.quality))
 if(Object.hasOwn(p,'learned'))check(typeof p.learned==='boolean')
 if(Object.hasOwn(p,'favorites')){
    const list=p.favorites
    check(Array.isArray(list)&&list.length<=Object.values(catalog).reduce((n,a)=>n+a.length,0))
    check(list.every(s=>typeof s==='string'&&/^[ush](0|[1-9]\d{0,2})$/.test(s)&&catalog[s[0]][+s.slice(1)]))
    check(new Set(list).size===list.length)
 }
}
function checkDraft(d){
 if(d===null)return
 shape(d,['seed','venue','tutorial','difficulty','choice','venuePick'])
 check(typeof d.seed==='string'&&d.seed.length<=256&&!/[\u0000-\u001f\u007f]/.test(d.seed))
 check(typeof d.tutorial==='boolean'&&integer(d.difficulty,2)&&integer(d.venue,venues.length-1))
 shape(d.venuePick,['number','manual','times'])
 check(d.venuePick.number===d.venue&&typeof d.venuePick.manual==='boolean'&&integer(d.venuePick.times,999999))
 if(d.tutorial){
    check(d.seed==='TWELVE-6'&&d.venue===0&&d.difficulty===0&&(d.choice===null||d.choice===32))
 }else check(d.choice===null||lobby(d).choices.includes(d.choice))
}
function checkPractice(p){
 shape(p,['cleared','resume'])
 const {cleared,resume}=p
 check(Array.isArray(cleared)&&cleared.length<=drills.length&&cleared.every(i=>drills.includes(i)))
 check(new Set(cleared).size===cleared.length)
 if(resume===null)return
 shape(resume,['id','choice','before','hints'])
 const {id,choice,before,hints}=resume
 check(drills.includes(id)&&(choice===null||bit(choice)))
 check(typeof before==='boolean'&&typeof hints==='boolean'&&(!before||choice!==null))
 check(!drill(id,choice).correct||cleared.includes(id))
}
// A transferred exercise is consumed when that exercise is next opened.
// Only a position and the player's input travel, never generated outcomes.
export function pendingPractice(a,cleared){
 try{
    const resume=JSON.parse(a.ar.storage?.getItem(practiceKey)??'null')
    checkPractice({cleared:[...cleared],resume})
    return resume
 }catch{return null}
}
export function resumePractice(r){
 const p=r.pending
 if(!p||p.id!==r.id)return
 r.hints=p.hints
 r.before=p.before
 r.run=p.choice===null?null:drill(p.id,p.choice)
 r.pending=null
 if(!r.a.sessionOnly)try{r.a.ar.storage?.removeItem(practiceKey)}catch{}
}

function envelope(a){
 const screen=a.combat?.replay?a.returnScreen:a
 const current=screen?.g,r=a.rehearse
 const playing=screen?.dialog==='rehearse'||screen?.stack?.some(([name])=>name==='rehearse')
 const resume=playing?{id:r.id,choice:r.run?.choice??null,hints:r.hints,before:r.before}:r.pending??null
 let draft=null
 if(current?.phase==='draft'){
   const {seed,venue,difficulty,tutorial}=current
   draft={seed,venue,difficulty,tutorial,choice:a.choice??null,venuePick:a.venuePick??{number:venue,manual:true,times:0}}
 }
 const savedAt=Date.now()
 const data={
   game:snapshotArchive(a.ar,false,current),tutorial:snapshotArchive(a.ar,true,current),
   story:snapshotTrip(a.story),practice:{cleared:[...r.cleared],resume},
   preferences:preferences(a.prefs),draft
 }
 return {format,version,savedAt,data,checksum:hash(json([format,version,savedAt,data]))}
}

function inspect(file){
 shape(file,['format','version','savedAt','data','checksum'])
 check(file.format===format&&file.version===version&&integer(file.savedAt,8640000000000000))
 const {savedAt,data}=file
 check(hash(json([format,version,savedAt,data]))===file.checksum)
 shape(data,['game','tutorial','story','practice','preferences','draft'])
 const {story,practice,preferences:p,draft}=data
 checkPrefs(p)
 checkDraft(draft)
 checkPractice(practice)
 validateTrip(story)
 const files=new Map([
   [prefsKey,json(p)],[tripKey,json(story)],[drillsKey,json(practice.cleared)],
   [practiceKey,practice.resume===null?null:json(practice.resume)]
 ])
 for(const slot of [data.game,data.tutorial])shape(slot,['active','history','replays'])
 const game=checkArchive(data.game,false,files)
 const tutorial=checkArchive(data.tutorial,true,files)
 const {at,stamps,endings,food,escort,match}=story
 const preview=freeze({savedAt,game:game.live,tutorial:tutorial.live,draft,story:{at,stamps,endings,food,escort,match},
   records:game.records+tutorial.records,replays:game.replays+tutorial.replays,
   practiced:practice.cleared.length,favorites:p.favorites?.length??0,learned:!!p.learned,language:p.language})
 verified.set(preview,files)
 return preview
}
function sized(text){
 return typeof text==='string'&&text.length<=MAX_PROGRESS_BYTES&&new TextEncoder().encode(text).length<=MAX_PROGRESS_BYTES
}
export function isProgress(text){
 if(typeof text!=='string'||text.length>MAX_PROGRESS_BYTES||!(/^\s*\{/.test(text)))return false
 try{return JSON.parse(text)?.format===format}catch{return false}
}
export function readProgress(text){
 try{
    check(sized(text))
    return inspect(JSON.parse(text))
 }catch{throw failure('invalid')}
}
export function exportProgress(a){
 try{
   const text=json(envelope(a))
   // Verify our own file too, including any locally edited or damaged rows.
   readProgress(text)
   return text
 }catch{throw failure('invalid')}
}

function sessionArchive(storage,files){
 const ar=new Archive(null)
 for(const [key,value] of files){
    if(key.startsWith(archivePrefix))ar.memory.set(key.slice(archivePrefix.length),value)
 }
 backends.set(ar,storage)
 return ar
}
function write(storage,key,text){
 if(text===null)storage.removeItem(key)
 else storage.setItem(key,text)
 if(storage.getItem(key)!==text)throw failure('storage')
}
function replaceFiles(a,storage,files){
 if(!storage)throw failure('storage')
 const next=new Map(files),before=new Map()
 try{
   for(const key of existingReplays(storage))if(!next.has(key))next.set(key,null)
   for(const key of next.keys())before.set(key,storage.getItem(key))
 }catch{throw failure('storage')}
 // Do not let ordinary autosave quota eviction discard any previous replays.
 // Stage additions before replacements, and remove obsolete files last.
 const changes=[...next].filter(([key,v])=>before.get(key)!==v)
 const order=([key,v])=>v===null?2:before.get(key)===null?0:1
 changes.sort((a,b)=>order(a)-order(b))
 try{
   for(const [key,v] of changes)write(storage,key,v)
 }catch{
   // Remove additions first, then undo expansions before restoring larger
   // rows. A previous value must fit even if quota was hit on a later row.
   const delta=([key,v])=>(before.get(key)?.length??0)-(v?.length??0)
   changes.sort((x,y)=>delta(x)-delta(y))
   for(const [key] of changes){
     try{
       if(storage.getItem(key)!==before.get(key))write(storage,key,before.get(key))
     }catch{}
   }
   let restored=false
   try{restored=[...before].every(([key,value])=>storage.getItem(key)===value)}catch{}
   if(restored)throw failure('storage')
   // Storage itself became unusable mid-write. Keep the previous session
   // exportable without reading partially changed keys from this backend.
   if(!a.sessionOnly){
      const old=sessionArchive(storage,before)
      for(const [key,v] of a.ar.memory)old.memory.set(key,v)
      old.finished=a.ar.finished
      a.ar=old
      a.story.trip.store=false
      a.sessionOnly=true
   }
   throw failure('rollback')
 }
}
export function commitProgress(a,preview,{temporary=false}={}){
 const files=verified.get(preview)
 if(!files||typeof temporary!=='boolean')throw failure('invalid')
 const storage=backends.has(a.ar)?backends.get(a.ar):a.ar.storage
 const prefs=JSON.parse(files.get(prefsKey))
 const cleared=new Set(JSON.parse(files.get(drillsKey)))
 const pending=JSON.parse(files.get(practiceKey))
 const trip=new Itinerary(JSON.parse(files.get(tripKey)),temporary?false:storage)
 if(!temporary)replaceFiles(a,storage,files)
 a.ar=temporary?sessionArchive(storage,files):new Archive(storage)
 a.saved=!!preview.game
 a.sessionOnly=temporary
 // Sound and other managers retain the original preferences object.
 for(const key of Object.keys(a.prefs))delete a.prefs[key]
 Object.assign(a.prefs,prefs)
 a.story.trip=trip
 a.story.hand?.clear?.()
 a.rehearse.cleared=cleared
 a.rehearse.pending=pending
 return true
}
