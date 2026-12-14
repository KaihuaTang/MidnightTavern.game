import test from 'node:test'
import assert from 'node:assert/strict'
import {Archive,archivePrefix} from '../src/archive.js'
import {
  exportProgress,readProgress,isProgress,commitProgress,
  pendingPractice,resumePractice,MAX_PROGRESS_BYTES
} from '../src/progress.js'
import {lobby,start,battle,advance,replay,hash} from '../src/logic/game.js'
import {drill} from '../src/logic/drills.js'
import {Itinerary,tripKey} from '../src/story/itinerary.js'

const json=JSON.stringify
const error=code=>e=>e.code===code
const answer=i=>+!drill(i,0).correct
class Storage{
 files=new Map([['neighbor','KEEP'],['mt.else','PRIVATE']])
 getItem(key){return this.files.get(key)??null}
 setItem(key,text){this.files.set(key,String(text))}
 removeItem(key){this.files.delete(key)}
}
function app(storage=new Storage()){
 const hand={clear(){Object.assign(this,{choice:null,report:null,errors:0,hints:false,inspect:null})}}
 hand.clear()
 const a={ar:new Archive(storage),prefs:{language:0},story:{trip:new Itinerary(null,storage),hand},
    rehearse:{cleared:new Set()},g:null}
 a.rehearse.a=a
 return a
}
function game(seed,tutorial=false){
 const g=lobby({seed,tutorial})
 assert(start(g))
 return g
}
function finish(seed,tutorial=false){
 const g=game(seed,tutorial)
 while(g.phase!=='end'){
   if(g.phase==='shop')battle(g,true)
   else advance(g)
 }
 return g
}
function copy(source,target=app(),options={}){
 assert(commitProgress(target,readProgress(exportProgress(source)),options))
 return target
}

test('Two live slots, current unsaved tape, records, missing replay rows, favorites and settings survive a new browser',()=>{
 const a=app(null),b=app()
 const old=b.ar.finish(finish('former'))
 a.prefs={language:1,quality:0,speed:1.5,music:0,effects:68,rays:0,cam:2,shake:2,
    learned:true,quiet:true,difficulty:2,mute:false,favorites:['h81','u0','s72']}
 const g=a.g=game('初雪 ❄️')
 a.ar.save(g)
 g.marks=[2,4]
 battle(g,true)
 const lesson=game('tutorial',true)
 lesson.step=4
 a.ar.save(lesson)
 const missing=a.ar.finish(finish('older'))
 a.ar._drop(missing)
 const ended=finish('newer')
 const id=a.ar.finish(ended)
 a.ar.finish(finish('training',true))
 a.rehearse.cleared=new Set([0,7,12])
 const text=exportProgress(a),v=readProgress(text)
 assert(isProgress(text))
 assert.deepEqual(v.game,{seed:g.seed,phase:'battle',round:1})
 assert.deepEqual(v.tutorial,{seed:lesson.seed,phase:'shop',round:1,step:4})
 assert.deepEqual([v.records,v.replays,v.practiced,v.favorites,v.language,v.learned],[3,2,3,3,1,true])
 assert(Object.isFrozen(v)&&Object.isFrozen(v.story.at)&&Object.isFrozen(v.game))
 assert.throws(()=>{v.story.at.n=4})
 const prefs=b.prefs,storage=b.ar.storage
 assert(commitProgress(b,v))
 assert(b.saved&&!b.sessionOnly&&b.prefs===prefs)
 assert.deepEqual(prefs,a.prefs)
 assert.deepEqual(b.rehearse.cleared,a.rehearse.cleared)
 assert.deepEqual(JSON.parse(storage.getItem('mt.1.prefs')),prefs)
 assert.deepEqual(JSON.parse(storage.getItem('mt.practiced.2')),[0,7,12])
 assert(!storage.files.has(archivePrefix+old))
 assert.equal(storage.getItem('neighbor'),'KEEP')
 assert.equal(storage.getItem('mt.else'),'PRIVATE')
 assert(!exportProgress(b).includes('PRIVATE'))
 const reopened=new Archive(storage)
 assert.equal(reopened.pack(reopened.active()),a.ar.pack(g))
 assert.equal(reopened.pack(reopened.active(true)),a.ar.pack(lesson))
 assert.deepEqual(reopened.list(),a.ar.list())
 assert.deepEqual(reopened.list(true),a.ar.list(true))
 assert.equal(reopened.load(missing),null)
 assert.deepEqual(replay(reopened.load(id).tape[0],0),replay(ended.tape[0],0))
 assert.deepEqual(replay(reopened.active().last,0),replay(g.last,0))
 // Watching a finished replay leaves the hidden live state and records intact.
 a.returnScreen={g}
 a.g=ended
 a.combat={replay:true}
 const restored=copy(a)
 assert.equal(restored.ar.pack(restored.ar.active()),a.ar.pack(g))
 assert.equal(restored.ar.count,2)
 assert.equal(a.ar.count,2)
})

test('An unconfirmed hero selection and a saved game can coexist',()=>{
 const a=app()
 a.ar.save(game('in progress'))
 const g=a.g=lobby({seed:'A & B',venue:2,difficulty:2})
 a.choice=g.choices[2]
 a.venuePick={number:2,manual:false,times:4}
 const v=readProgress(exportProgress(a))
 assert.equal(v.game.seed,'in progress')
 assert.deepEqual(v.draft,{seed:g.seed,venue:2,difficulty:2,tutorial:false,choice:a.choice,venuePick:a.venuePick})
 assert(Object.isFrozen(v.draft.venuePick))
 assert(!Object.isFrozen(a.venuePick))
 a.g=lobby({seed:'TWELVE-6',difficulty:0,venue:0,tutorial:true,hero:32})
 a.venuePick={number:0,manual:true,times:0}
 a.choice=32
 assert.equal(readProgress(exportProgress(a)).draft.choice,32)
 a.choice=19
 assert.throws(()=>exportProgress(a),error('invalid'))
})

test('Each story chapter, both outcomes of a hand, replaying an old ticket and all ending flags survive transfer',()=>{
 const a=app(),{trip,hand}=a.story
 const verify=()=>assert.deepEqual(readProgress(exportProgress(a)).story,trip.data)
 verify()
 trip.advance(true)
 for(let n=0;n<12;n++){
    verify()
    trip.advance()
    const i=trip.guest.tribe
    hand.choice=1-answer(i)
    hand.hints=true
    hand.inspect=0
    const checkHand=()=>{
       const b=copy(a)
       // A second copy, even before visiting Story, keeps the pending hand.
       const c=copy(b),storage=c.ar.storage
       const reopened=new Itinerary(JSON.parse(storage.getItem(tripKey)),storage)
       assert(reopened.resume(c.story.hand))
       assert.deepEqual(reopened.at,trip.at)
       assert.deepEqual(reopened.extra,trip.extra)
       assert.deepEqual(reopened.data,trip.data)
       for(const k of ['choice','errors','hints','inspect','report'])assert.deepEqual(c.story.hand[k],hand[k])
       assert(!reopened.resume(c.story.hand))
       assert(!JSON.parse(storage.getItem(tripKey)).resume)
    }
    checkHand()
    hand.inspect=null
    hand.report=trip.attempt(hand.choice)
    hand.errors++
    checkHand()
    hand.choice=answer(i)
    hand.report=trip.attempt(hand.choice)
    checkHand()
    hand.clear()
    verify()
    trip.advance()
    verify()
    trip.advance()
    verify()
    if(n===3){trip.advance(true);verify();trip.choice(1)}
    if(n===7)trip.advance(true)
    assert(trip.revisit(n))
    trip.advance()
    checkHand()
    trip.reset()
 }
 trip.advance(true)
 verify()
 trip.choice(0)
 verify()
 trip.advance(true)
 for(let i=0;i<4;i++){
    assert(trip.revisit('escort'))
    if(trip.home.food!==i>>1)trip.meal()
    trip.choice(i%2)
    trip.advance()
    const b=copy(a)
    assert(b.story.trip.resume(b.story.hand))
    assert.deepEqual(b.story.trip.extra,trip.extra)
    trip.advance(true)
    verify()
 }
 assert.equal(copy(a).story.trip.data.endings,15)
})

test('A rehearsal survives nested dialogs, reopening and one use only',()=>{
 const a=app(),r=a.rehearse
 a.dialog='library'
 a.stack=[['rehearse',12]]
 r.cleared.add(12)
 Object.assign(r,{id:12,run:drill(12,answer(12)),before:true,hints:true})
 const b=copy(a),p=b.rehearse
 assert.deepEqual(p.pending,pendingPractice(b,p.cleared))
 p.id=0
 resumePractice(p)
 assert(p.pending)
 p.id=12
 resumePractice(p)
 assert.deepEqual(p.run,r.run)
 assert(p.before&&p.hints)
 assert.equal(p.pending,null)
 assert.equal(pendingPractice(b,p.cleared),null)
})

test('An explicit temporary load never reads or writes durable data, and can later be saved',()=>{
 const storage=new Storage(),a=app(null),b=app(storage)
 b.ar.save(game('previous'))
 const old=new Map(storage.files)
 a.g=game('temporary')
 a.story.trip.advance(true)
 const v=readProgress(exportProgress(a))
 let reads=0,writes=0
 storage.getItem=()=>{reads++;throw Error('denied')}
 storage.setItem=storage.removeItem=()=>{writes++;throw Error('denied')}
 assert.throws(()=>commitProgress(b,v),error('storage'))
 assert.equal(writes,0)
 reads=0
 assert(commitProgress(b,v,{temporary:true}))
 assert(b.sessionOnly)
 const game2=b.ar.active()
 battle(game2,true)
 b.ar.save(game2)
 b.story.trip.advance()
 assert.equal(b.story.trip.page,'serve')
 const updated=readProgress(exportProgress(b))
 assert.equal(updated.game.phase,'battle')
 assert.deepEqual([reads,writes],[0,0])
 assert.deepEqual(storage.files,old)
 delete storage.getItem
 delete storage.setItem
 delete storage.removeItem
 assert(commitProgress(b,updated))
 assert(!b.sessionOnly)
 assert.equal(new Archive(storage).active().seed,'temporary')
 assert.equal(b.story.trip.page,'serve')
})

test('A full, silently failing or interrupted storage backend rolls back all writes and deletions',()=>{
 const a=app()
 a.g=game('incoming')
 a.prefs.language=1
 a.ar.finish(finish('incoming history'))
 const preview=readProgress(exportProgress(a))
 for(const kind of ['quota','silent','failure','deletion']){
   const b=app(),ar=b.ar,s=ar.storage
   ar.save(game('original'))
   ar.save(game('old tutorial',true))
   ar.finish(finish('previous history'))
   b.story.trip.advance(true)
   s.setItem('mt.1.prefs',json(b.prefs))
   const old=new Map(s.files),oldSession=JSON.parse(exportProgress(b)).data
   let count=0
   s.setItem=(k,v)=>{
     count++
     if(kind==='quota')throw new DOMException('Full','QuotaExceededError')
     if(kind==='silent'&&count===3)return
     if(kind==='failure'&&count===5)throw Error('interrupted')
     s.files.set(k,v)
   }
   s.removeItem=k=>{
     if(kind==='deletion'&&k.endsWith('t.active'))throw Error('deletion denied')
     s.files.delete(k)
   }
   assert.throws(()=>commitProgress(b,preview),error('storage'),kind)
   assert.deepEqual(s.files,old,kind)
   assert.equal(b.ar,ar)
   assert.deepEqual(JSON.parse(exportProgress(b)).data,oldSession)
 }
})

test('Losing storage during rollback isolates a recoverable copy of the original session',()=>{
 const a=app(),b=app(),s=b.ar.storage
 a.g=game('incoming')
 b.ar.save(game('original'))
 b.ar.finish(finish('keep'))
 b.story.trip.advance(true)
 const before=JSON.parse(exportProgress(b)).data
 let writes=0
 s.setItem=(k,v)=>{
    if(++writes>1)throw Error('interrupted')
    s.files.set(k,v)
 }
 s.removeItem=()=>{throw Error('denied')}
 assert.throws(()=>copy(a,b),error('rollback'))
 assert(b.sessionOnly)
 assert.deepEqual(JSON.parse(exportProgress(b)).data,before)
 assert.equal(b.ar.active().seed,'original')
 assert.equal(b.ar.count,1)
})

test('Unsupported, truncated, misplaced and rechecksummed invalid rows cannot modify the target',()=>{
 const a=app(),b=app()
 a.g=game('source')
 a.ar.finish(finish('ended'))
 b.ar.save(game('original'))
 const text=exportProgress(a),single=a.ar.pack(a.g),old=new Map(b.ar.storage.files)
 assert.equal(b.ar.unpack(single).seed,'source')
 assert(!isProgress(single)&&!isProgress(null)&&!isProgress('{'))
 for(const t of [null,'',single,text.slice(0,-8),text.replace('source','edited'),'x'.repeat(MAX_PROGRESS_BYTES+1)]){
    assert.throws(()=>readProgress(t),error('invalid'))
 }
 const bad=[
   x=>x.version=2,x=>x.savedAt='yesterday',x=>x.localStorage={neighbor:'bad'},
   x=>x.data.preferences.favorites=['h0','h0'],x=>x.data.preferences.favorites=['u999'],
   x=>x.data.preferences.language=5,x=>x.data.preferences.mute=1,x=>x.data.preferences.music=-1,
   x=>x.data.preferences.constructor={},x=>x.data.preferences=JSON.parse('{"__proto__":{"bad":1}}'),
   x=>x.data.story.at.n=8,x=>x.data.story.stamps=12,x=>x.data.story.food=0,
   x=>x.data.story.at.page='constructor',x=>x.data.story.endings=1,
   x=>x.data.story.resume={extra:null,hand:{choice:0,attempted:true,hints:false,errors:0,inspect:null}},
   x=>x.data.practice.cleared=[9],x=>x.data.practice.resume={id:0,choice:null,before:true,hints:false},
   x=>x.data.game.active[2]++,x=>x.data.game.replays[0]=x.data.game.active,
   x=>x.data.game.replays.push(null),x=>x.data.game.history=null,
   x=>{[x.data.game,x.data.tutorial]=[x.data.tutorial,x.data.game]},
   x=>{
     const h=x.data.game.history
     h[3][0][7]='neighbor'
     h[2]=hash(json(h[3]))
   }
 ]
 for(const mutate of bad){
    const f=JSON.parse(text)
    mutate(f)
    f.checksum=hash(json([f.format,f.version,f.savedAt,f.data]))
    assert.throws(()=>commitProgress(b,readProgress(json(f))),error('invalid'),String(mutate))
 }
 assert.throws(()=>commitProgress(b,{...readProgress(text)}),error('invalid'))
 assert.deepEqual(b.ar.storage.files,old)
 assert.equal({}.bad,undefined)
})

test('Restart replaces just the story including pending hand, and keeps the journey when a write fails',()=>{
 const a=app(),t=a.story.trip
 a.ar.save(game('stay'))
 a.ar.save(game('practice',true))
 a.rehearse.cleared.add(1)
 t.advance(true);t.advance()
 a.story.hand.choice=1
 const b=copy(a),trip=b.story.trip,s=b.ar.storage
 assert(trip.data.resume)
 const before=structuredClone(trip.data),old=new Map(s.files)
 s.setItem=()=>{throw Error('full')}
 assert.equal(trip.restart(),false)
 assert.deepEqual(trip.data,before)
 assert.deepEqual(s.files,old)
 delete s.setItem
 let reads=0
 s.getItem=k=>{
   if(++reads===2)throw Error('readback denied')
   return s.files.get(k)??null
 }
 assert.equal(trip.restart(),false)
 assert.deepEqual(trip.data,before)
 assert.deepEqual(s.files,old)
 delete s.getItem
 assert.equal(trip.restart(),true)
 assert.deepEqual(trip.data,new Itinerary(null,false).data)
 old.set(tripKey,json(trip.data))
 assert.deepEqual(s.files,old)
 assert.equal(b.ar.active().seed,'stay')
 assert.equal(b.ar.active(true).seed,'practice')
 assert(b.rehearse.cleared.has(1))
})
