import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Archive} from '../src/archive.js'
import {lobby,start,battle,advance,replay,hash,ability,heroes,buy,play} from '../src/logic/game.js'

const json=JSON.stringify
const plain=g=>JSON.parse(json(g))
class Storage {
 files=new Map()
 limit=Infinity
 getItem(key){return this.files.get(key)??null}
 removeItem(key){this.files.delete(key)}
 setItem(key,text){
   let size=text.length
   for(const [k,value] of this.files)if(k!==key)size+=value.length
   if(size>this.limit)throw new DOMException('Full','QuotaExceededError')
   this.files.set(key,String(text))
 }
}
function game(options={}){
 const g=lobby(options)
 assert(start(g))
 return g
}
function complete(g){
 while(g.phase!=='end'){
   if(g.phase==='shop')battle(g,true)
   else advance(g)
 }
 return g
}

test('All six venues resume recruitment, pending choices and battles with deterministic replays',()=>{
 const ar=new Archive(new Storage())
 let sawGhost=false,sawChoice=false
 for(let venue=0;venue<6;venue++){
   const g=game({seed:'保存 · '+venue,venue,difficulty:venue%3})
   while(g.phase!=='end'){
     if(g.phase==='shop'){
       if(g.players[0].pending.length)sawChoice=true
       ar.save(g)
       const restored=ar.active()
       assert.deepEqual(plain(restored),plain(g))
       const observed=battle(g,true)
       assert.deepEqual(observed,battle(restored,true))
     }
     const before=structuredClone(g)
     ar.save(g)
     assert.deepEqual(g,before)
     const b=ar.active()
     assert.equal(b.last,b.tape.at(-1))
     if(b.ghost){
       sawGhost=true
       assert.equal(b.ghost,b.scout[-1])
       assert.equal(b.ghost,b.scout[b.ghost.i])
     }
     assert.deepEqual(plain(b),plain(g))
     advance(g,true)
   }
   const text=ar.pack(g),restored=ar.unpack(text)
   assert(text.length<json(g).length/2)
   for(const [r,t] of g.tape.entries()){
     for(let i=0;i<t.clashes.length;i++)assert.deepEqual(replay(restored.tape[r],i),replay(t,i))
   }
 }
 assert(sawGhost&&sawChoice)
})

test('Live slots, bookmarks, queued powers, tutorial progress and histories stay separate',()=>{
 const storage=new Storage(),ar=new Archive(storage)
 const hero=heroes.find(h=>h.rules.some(e=>e.when==='next'&&e.op==='blast')).id
 const g=game({seed:'雪 ❄️',hero}),lesson=game({seed:'lesson',tutorial:true})
 g.marks=[7,1]
 lesson.step=100
 const p=g.players[0]
 assert(buy(g,p,0)&&play(g,p,0)&&ability(g,p))
 assert(p.ahead.length&&g.notes.length)
 ar.save(g)
 ar.save(lesson)
 assert(ar.stored)
 assert.equal(ar.finish(lesson),false)
 assert.equal(ar.active(true).step,100)
 const copy=new Archive(storage).active()
 assert.deepEqual(copy.notes,[])
 assert.deepEqual(copy.marks,[7,1])
 assert.deepEqual(copy.players[0].ahead,p.ahead)
 copy.players[0].gold=99
 assert.equal(ar.active().players[0].gold,p.gold)
 const id=ar.finish(complete(lesson))
 assert.equal(ar.finish(lesson),id)
 assert.equal(ar.list(true).length,1)
 assert.equal(ar.list().length,0)
 assert.equal(ar.active(true),null)
 assert.equal(ar.active().seed,g.seed)
 assert.equal(ar.load(id).step,100)
 assert.equal(ar.save(lesson),false)
 ar.retire(g)
 assert.equal(ar.active(),null)
 assert(ar.load(id))
})

test('An imported final table preserves a different live run and history retains 60 summaries',()=>{
 const storage=new Storage(),ar=new Archive(storage),g=complete(game({seed:'finished'}))
 const active=game({seed:'in progress'})
 ar.save(active)
 const ids=[]
 for(let i=0;i<62;i++)ids.unshift(ar.finish(structuredClone(g)))
 const reloaded=new Archive(storage),entries=reloaded.list()
 assert.equal(reloaded.active().seed,active.seed)
 assert.deepEqual(entries.map(s=>s.id),ids.slice(0,60))
 assert.equal(entries.filter(s=>s.available).length,16)
 assert.equal(entries[0].players[0].stats.wins,g.players[0].stats.wins)
 assert.equal(reloaded.load(entries.at(-1).id),null)
 assert.deepEqual(plain(reloaded.load(ids[0])),plain(g))
 assert.equal(storage.files.size,18)
})

test('A blocked or full storage backend keeps the session playable and protects other slots',()=>{
 const denied=()=>{throw new DOMException('Denied','SecurityError')}
 for(const storage of [null,{getItem:denied,setItem:denied,removeItem:denied}]){
   const ar=new Archive(storage),g=game()
   ar.save(g)
   assert.equal(ar.stored,false)
   assert.equal(ar.active().seed,g.seed)
   const id=ar.finish(complete(g))
   assert.equal(ar.active(),null)
   assert.equal(ar.load(id).seed,g.seed)
   assert.equal(ar.stored,false)
 }
 const storage=new Storage(),ar=new Archive(storage)
 const regular=game({seed:'regular'}),finished=complete(game({seed:'other'}))
 storage.setItem('mt.1.prefs','abc')
 ar.save(regular)
 const first=ar.finish(finished)
 storage.limit=ar.pack(finished).length+ar.pack(regular).length+6000
 const latest=ar.finish(structuredClone(finished))
 assert(ar.stored)
 assert.equal(ar.load(first),null)
 assert(ar.load(latest))
 const lesson=game({tutorial:true})
 ar.save(lesson)
 complete(lesson)
 const small=new Archive(storage)
 const lessonId=small.finish(lesson)
 assert.equal(small.stored,false)
 assert(small.load(lessonId))
 assert(small.load(latest))
 assert.equal(small.active().seed,regular.seed)
 assert.equal(storage.getItem('mt.1.prefs'),'abc')
})

test('Corrupted data, invalid content with a new checksum, and unsupported formats fail closed',()=>{
 const storage=new Storage(),ar=new Archive(storage),g=game()
 ar.save(g)
 const data=ar.pack(g),key=[...storage.files.keys()][0]
 function forge(change){
   const a=JSON.parse(data)
   change(a[3])
   a[2]=hash(json(a[3]))
   return json(a)
 }
 for(const text of [null,{},'[]','{',data.slice(0,-1),' '.repeat(524289),
    data.replace('MIDNIGHT','MIDNIGHX'),data.replace('",1,','",2,'),
    forge(a=>a[0]=JSON.parse('{"__proto__":{"injected":true}}')),
    forge(a=>a[0]='x'.repeat(257)),forge(a=>a[1]=1.25),
    forge(a=>a[4][0]=a[4][1]),forge(a=>a[11][0]=16),forge(a=>a[12][0][1]=999),
    forge(a=>a[13][0][1]=a[13][0][0]),forge(a=>a[14].push([]))]){
   assert.throws(()=>ar.unpack(text))
 }
 assert.equal({}.injected,undefined)
 assert.equal(storage.getItem(key),data)
 storage.setItem(key,'[]')
 assert.equal(ar.active(),null)
 const id=ar.finish(complete(g))
 const file=[...storage.files.keys()].find(k=>k.endsWith(id))
 storage.setItem(file,'truncated')
 assert.equal(ar.load(id),null)
 assert.equal(ar.list()[0].available,false)
})

test('Importing an ended replay never retires a live run of the same hero and seed',()=>{
 const ar=new Archive(new Storage()),opts={seed:'MT-72',venue:0}
 const active=game(opts)
 battle(active,true);advance(active)
 ar.save(active)
 const before=ar.active()
 const id=ar.finish(ar.unpack(ar.pack(complete(game(opts)))),{imported:true})
 assert.ok(id)
 assert.deepEqual(ar.active(),before)
 assert.equal(ar.load(id)?.phase,'end')
})
