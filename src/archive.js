import {hash, heroes, spells, units} from './logic/common.js'
import {makePool} from './logic/tavern.js'
import {damageCap} from './logic/league.js'
import {rivals, venues, shopSize, types} from './data/glossary.js'

const LIMIT=524288, PREFIX='mt.archive.2.', HISTORY=60, REPLAYS=16
const json=JSON.stringify
function check(ok){
 if(!ok)throw Error('Invalid Midnight Tavern archive')
}

// A fixed field order doubles as an allowlist. Only arrays, booleans,
// integers, the seed and a handful of enums cross the file boundary.
// Adding a field to a row requires a new version of the wire format.
function row(fields){
 const keys=Object.keys(fields), codecs=Object.values(fields)
 return (value,read)=>{
   if(read)check(Array.isArray(value)&&value.length===keys.length)
   const result=read?{}:[]
   for(let i=0;i<keys.length;i++){
     const key=keys[i],v=codecs[i](value[read?i:key],read)
     if(!read)result.push(v)
     else if(v!==undefined)result[key]=v
   }
   return result
 }
}
const list=(codec,max,min=0)=>(a,read)=>{
 check(Array.isArray(a)&&a.length>=min&&a.length<=max)
 return a.map(v=>codec(v,read))
}
const fixed=(codec,n)=>list(codec,n,n)
const optional=codec=>(v,read)=>v==null?(read?undefined:null):codec(v,read)
const nullable=codec=>(v,read)=>v===null?null:codec(v,read)
const oneOf=(...options)=>v=>{check(options.includes(v));return v}
const int=(max,min=0)=>v=>{check(Number.isInteger(v)&&v>=min&&v<=max);return v}
const bool=oneOf(false,true),num=int(999999),rng=int(0xffffffff)
const seat=int(7),opp=int(7,-1),hero=int(heroes.length-1),spell=int(spells.length-1)
const tier=int(6,1),round=int(120,1),dir=int(1,-1),uid=int(7999999,1)
const seed=v=>{
 check(typeof v==='string'&&v.length<=256&&!/[\u0000-\u001f\u007f]/.test(v))
 return v
}
const unique=a=>check(new Set(a).size===a.length)
const keywords=v=>{
 check(typeof v==='string'&&v.length<=6&&/^[TSRDVX]*$/.test(v))
 unique(v)
 return v
}
const power=row({kind:oneOf('h'),id:hero,uid:int(-1,-2)})
const scroll=row({kind:oneOf('s'),id:spell,uid})
const unitFields={kind:oneOf('u'),id:oneOf(...units.filter(d=>!d.token).map(d=>d.id)),uid,a:int(9999),h:int(9999,1),k:keywords,gold:bool}
const publicUnit=row(unitFields),unit=row({...unitFields,held:int(3),claimed:optional(bool)})
const card=(c,read)=>((read?c[0]:c.kind)==='s'?scroll:unit)(c,read)
const discover=row({kind:oneOf('discover'),tier,options:list(unit,3,1)})
const secondPower=row({kind:oneOf('power'),options:fixed(power,3)})
const decision=(q,read)=>((read?q[0]:q.kind)==='power'?secondPower:discover)(q,read)

// Never deserialize an operation or its parameters from an untrusted file.
// Each source in this version has exactly one next-combat rule.
function ahead(value,read){
 const source=read?value[0]:value.source,target=read?value[1]:value.uid
 if(read)check(Array.isArray(value)&&value.length===2)
 const encoded=((read?source[0]:source.kind)==='s'?scroll:power)(source,read)
 const c=read?encoded:source
 const rule=(c.kind==='s'?spells:heroes)[c.id].rules.find(e=>e.when==='next')
 check(rule)
 const id=optional(uid)(target,read)
 if(read)return {source:c,uid:id,action:{...rule}}
 return [encoded,id]
}
const meterEntries=list(fixed(int(64000000,-16),2),512)
function meters(v,read){
 if(!read)return meterEntries(Object.entries(v).map(([k,n])=>[Number(k),n]),false)
 const entries=meterEntries(v,true)
 for(const [,n] of entries)num(n)
 return Object.fromEntries(entries)
}
const stats=row(Object.fromEntries('bought sold rolled leveled played triple spells powers discover meals wins ties losses damage peak'.split(' ').map(k=>[k,num])))
const standing={i:seat,hp:int(30,-99),armor:int(99),tier,place:int(8)}
const profile={...standing,hero,nick:int(rivals.length-1)}
const team={i:seat,hero,nick:profile.nick,tier,hp:standing.hp,armor:standing.armor,
 powers:list(power,2,1),round,army:num,casts:num,ahead:list(ahead,128)}
const player=row({...team,style:int(6),rng,aiState:rng,serial:int(8000000,1),used:list(int(1),2),
 upgrade:int(10),gold:num,bank:num,free:num,discount:num,gift:num,frozen:bool,
 shop:list(card,7),hand:list(card,10),board:list(unit,7),pending:list(decision,64),
 market:list(scroll,3),meters,shopA:num,shopH:num,outcome:nullable(dir),turnCasts:num,greeted:int(8191),lastCast:nullable(spell),
 place:standing.place,stats,history:list(opp,120),after:list(spell,4096),recent:list(opp,3),
 opponent:opp,pre:optional(int(129,1)),eliminated:optional(round)})
const side=row({...team,hand:int(10),board:list(publicUnit,7)})
const pair=fixed(opp,2)
const clash=row({ids:pair,winner:dir,dmg:int(99),raw:int(99),first:int(1),attacks:int(200),
 overtime:int(60),halted:bool,input:row({seed:rng,cap:int(99),ghost:bool,sides:fixed(side,2)})})
const turn=row({round,count:int(8,2),cap:int(99),watch:seat,view:int(3),out:list(seat,7),
 standings:fixed(row({...standing,dir}),8),clashes:list(clash,4,1)})
const details={seed,difficulty:int(2),venue:int(venues.length-1),round,tribes:fixed(oneOf(...types),5),tutorial:bool}
const match=row({...details,schema:oneOf(2),sim:oneOf(false),rng,phase:oneOf('shop','battle','end'),
 choices:fixed(hero,4),pool:fixed(int(15),units.length),players:fixed(player,8),pairs:list(pair,4,1),
 tape:list(turn,120),champion:opp,step:optional(int(100)),marks:optional(list(seat,8))})
const summary=row({...details,when:int(8640000000000000),id:v=>{
 check(typeof v==='string'&&/^[gt][0-9a-z]{1,12}-[0-9a-z]{1,7}$/.test(v))
 return v
},players:fixed(row({...profile,stats}),8)})
const index=list(summary,HISTORY)

function checkPlayers(g){
 const initial=makePool(g.tribes),total=g.pool.slice()
 unique(g.tribes)
 unique(g.choices)
 unique(g.players.map(p=>p.hero))
 unique(g.players.map(p=>p.nick))
 check(g.choices.includes(g.players[0].hero))
 check(g.tutorial||g.step===undefined)
 if(g.marks)unique(g.marks)
 for(const [i,p] of g.players.entries()){
   const base=i*1000000,ids=[]
   check(p.i===i&&base<p.serial&&p.serial<=base+1000000)
   check(p.round===(p.eliminated??g.round)&&p.round<=g.round)
   check((p.place>1)===(p.hp<=0)&&!!p.eliminated===(p.place>1))
   check(p.powers[0].id===p.hero&&p.powers.every((c,n)=>c.uid===-1-n))
   check(p.used.every(n=>n<p.powers.length))
   unique(p.used)
   const powerChoices=p.pending.filter(q=>q.kind==='power').length
   check(powerChoices+p.powers.length===(g.venue===1&&p.round>=5?2:1))
   check(p.place===0||!p.pending.length)
   check(p.shop.filter(c=>c.kind==='s').length<=1&&p.shop.length<=shopSize[p.tier]+1)
   for(const c of [...p.board,...p.hand,...p.shop,...p.market,...p.pending.flatMap(q=>q.options)]){
     if(c.kind==='h'){check(c.uid===-2);continue}
     check(c.uid>base&&c.uid<p.serial)
     ids.push(c.uid)
     if(c.kind==='u'){
       check(initial[c.id]>0&&(c.gold||c.held<=1)&&(!p.eliminated||!c.held))
       total[c.id]+=c.held
     }
   }
   unique(ids)
 }
 check(total.every((n,i)=>n===initial[i]))
}

// The most recent card, scouting records and ghost are views into the tape.
// Rebuild those references while checking the progression of all eight seats.
function restore(g,relink=true){
 checkPlayers(g)
 const shop=g.phase==='shop'
 check(g.tape.length===g.round-Number(shop)&&(!shop||!g.players[0].place))
 const live=new Set(g.players.map(p=>p.i)),history=g.players.map(()=>[])
 const places=Array(8).fill(0)
 g.notes=[]
 g.scout={}
 g.ghost=null
 g.last=shop?null:g.tape.at(-1)
 function checkPairs(pairs){
   const seats=pairs.flat()
   unique(seats)
   check(seats.length===live.size+live.size%2)
   check(pairs.every(([a,b])=>live.has(a)&&(live.has(b)||b===-1&&g.ghost)))
 }
 for(const [r,t] of g.tape.entries()){
   check(t.round===r+1&&t.count===live.size&&t.cap===damageCap(t.round,t.count))
   check(t.clashes[t.view]?.ids[0]===t.watch)
   checkPairs(t.clashes.map(c=>c.ids))
   for(const m of t.clashes){
     const {ids,input}=m
     check(input.ghost===(ids[1]===-1)&&input.cap===t.cap&&m.dmg===Math.min(t.cap,m.raw))
     check((m.winner===-1)===(m.raw===0))
     for(const [j,i] of ids.entries()){
       const s=input.sides[j]
       if(i===-1){
         check(json(s)===json(g.ghost))
         if(relink)input.sides[j]=g.ghost
         continue
       }
       const p=g.players[i]
       check(s.i===i&&s.hero===p.hero&&s.nick===p.nick&&s.round===t.round&&s.hp>0)
       check(s.powers[0].id===s.hero&&s.powers.every((c,n)=>c.uid===-1-n))
       unique(s.board.map(c=>c.uid))
       check(s.board.every(c=>c.uid>i*1000000&&c.uid<p.serial))
       history[i].push(ids[1-j])
       g.scout[i]=s
     }
   }
   for(const i of t.out){
     places[i]=live.size
     check(live.delete(i)&&live.size&&g.players[i].eliminated===t.round)
     g.scout[-1]=g.ghost=g.scout[i]
   }
   if(live.size===1)places[live.values().next().value]=1
   unique(t.standings.map(s=>s.i))
   for(const s of t.standings)check(s.place===places[s.i]&&(s.hp<=0)===(s.place>1))
 }
 check(g.champion===places.indexOf(1))
 check(g.phase==='battle'||(g.phase==='end')===(g.champion!==-1))
 if(shop)checkPairs(g.pairs)
 else{
   check(g.pairs.length===g.last.clashes.length)
   for(const [i,[a,b]] of g.pairs.entries()){
     const ids=g.last.clashes[i].ids
     check(a!==b&&ids.includes(a)&&ids.includes(b))
   }
 }
 for(const [a,b] of g.pairs)check(a>=0&&g.players[a].opponent===b&&(b===-1||g.players[b].opponent===a))
 for(const p of g.players){
   const prev=history[p.i],s=g.tape.at(-1)?.standings.find(o=>o.i===p.i)
   check(p.place===places[p.i]&&json(prev)===json(p.history)&&json(prev.slice(-3).reverse())===json(p.recent))
   check(prev.length===p.stats.wins+p.stats.ties+p.stats.losses)
   if(s)check(p.hp===s.hp&&p.armor===s.armor&&p.outcome===s.dir&&(shop||p.tier===s.tier))
 }
 return g
}

function encode(codec,value){
 const data=codec(value,false)
 const text=json(['Midnight Tavern',2,hash(json(data)),data])
 check(text.length<=LIMIT)
 return text
}
function decode(codec,text){
 check(typeof text==='string'&&text.length<=LIMIT)
 const envelope=JSON.parse(text)
 check(Array.isArray(envelope)&&envelope.length===4)
 const [tag,version,checksum,data]=envelope
 check(tag==='Midnight Tavern'&&version===2)
 const result=codec(data,true)
 check(hash(json(data))===checksum)
 return result
}
const mode=tutorial=>tutorial?'t':'g'
const digest=text=>hash(text).toString(36)
const validFile=(id,text)=>!!text&&text.length<=LIMIT&&id.endsWith('-'+digest(text))
function summaries(text,tutorial){
 const entries=decode(index,text)
 for(const s of entries){
   check(s.tutorial===tutorial&&s.id.startsWith(mode(tutorial)+s.when.toString(36)+'-'))
   unique(s.tribes)
   unique(s.players.map(p=>p.place))
   check(s.players.every((p,i)=>p.i===i&&p.place>0))
 }
 return entries
}

// Each slot is replaced by one atomic setItem. A write failure leaves a
// session-only overlay so reads don't resurrect stale data from disk.
export class Archive {
 constructor(storage){
   if(storage===undefined){
     try{storage=globalThis.localStorage}catch{}
   }
   this.storage=storage
   this.stored=!!storage
   this.memory=new Map()
   this.finished=new WeakMap()
 }
 pack(g){
   const text=encode(match,g)
   restore({...g},false)
   return text
 }
 unpack(text){return restore(decode(match,text))}
 _read(key){
   if(this.memory.has(key))return this.memory.get(key)
   try{return this.storage?.getItem(PREFIX+key)??null}catch{return null}
 }
 _drop(key){
   try{
     this.storage?.removeItem(PREFIX+key)
     this.memory.delete(key)
   }catch{
     this.memory.set(key,null)
     this.stored=false
   }
 }
 _write(key,text,old){
   if(this.storage){
     // Evict only replay files in this mode, oldest first. Never clear
     // preferences, the other slot, or the other mode's history.
     let candidates
     const evicted=[]
     for(;;){
       try{
         this.storage.setItem(PREFIX+key,text)
         this.memory.delete(key)
         return
       }catch(error){
         if(error?.name!=='QuotaExceededError'&&error?.code!==22)break
         candidates??=(old??this._history(key[0]==='t')).slice(0,REPLAYS)
         let id,file
         while(candidates.length&&!file){
           id=candidates.pop().id
           if(!this.memory.has(id))file=this._read(id)
         }
         if(!file)break
         try{
           this.storage.removeItem(PREFIX+id)
           evicted.push([id,file])
         }catch{break}
       }
     }
     // The new file itself may exceed the entire quota. In that case
     // put back the previous files instead of losing the whole library.
     for(const [id,file] of evicted){
       try{this.storage.setItem(PREFIX+id,file)}catch{this.memory.set(id,file)}
     }
   }
   this.stored=false
   this.memory.set(key,text)
 }
 _history(tutorial){
   try{
     const text=this._read(mode(tutorial)+'.history')
     if(!text)return []
     return summaries(text,tutorial)
   }catch{return []}
 }
 active(tutorial=false){
   try{
     const text=this._read(mode(tutorial)+'.active')
     if(!text)return null
     const g=this.unpack(text)
     if(g.tutorial===tutorial&&g.phase!=='end')return g
   }catch{}
   return null
 }
 save(g){
   if(g?.phase!=='shop'&&g?.phase!=='battle')return false
   const text=this.pack(g)
   this.stored=!!this.storage
   this._write(mode(g.tutorial)+'.active',text)
   return true
 }
 retire(g){
   this.stored=!!this.storage
   this._drop(mode(g.tutorial)+'.active')
 }
 finish(g,{imported=false}={}){
   if(g?.phase!=='end')return false
   if(this.finished.has(g))return this.finished.get(g)
   const tutorial=g.tutorial,slot=mode(tutorial)
   const text=this.pack(g),old=this._history(tutorial)
   const when=Math.max(Date.now(),(old[0]?.when??0)+1)
   const id=slot+when.toString(36)+'-'+digest(text)
   const next=[{...g,id,when},...old].slice(0,HISTORY)
   const history=encode(index,next)
   this.stored=!!this.storage
   const current=this.active(tutorial)
   if(!imported&&current&&current.seed===g.seed&&current.players[0].hero===g.players[0].hero&&
      current.venue===g.venue&&current.difficulty===g.difficulty&&json(current.tribes)===json(g.tribes))this.retire(g)
   this._write(id,text,old)
   this._write(slot+'.history',history,old)
   if(this.memory.has(slot+'.history')){
     // A file without a persistent index entry would be unreachable on reload.
     this._drop(id)
     this.memory.set(id,text)
   }
   if(old.length>=REPLAYS)this._drop(old[REPLAYS-1].id)
   this.finished.set(g,id)
   return id
 }
 list(tutorial=false){
   return this._history(tutorial).map((s,i)=>({...s,available:i<REPLAYS&&validFile(s.id,this._read(s.id))}))
 }
 load(id){
   if(typeof id!=='string'||!this._history(id[0]==='t').slice(0,REPLAYS).some(s=>s.id===id))return null
   const text=this._read(id)
   if(!validFile(id,text))return null
   try{
     const g=this.unpack(text)
     if(g.phase==='end'&&mode(g.tutorial)===id[0])return g
   }catch{}
   return null
 }
 get count(){return this._history(false).length}
}

// Whole-progress transfers carry the same versioned rows as single games.
// Pair replay files by position in the checked index. Never import a map
// of localStorage keys from the file, even if all of its checksums match.
export const archivePrefix=PREFIX
export function snapshotArchive(ar,tutorial,current){
 const slot=mode(tutorial)
 const live=current?.tutorial===tutorial&&['shop','battle'].includes(current.phase)
 const active=live?ar.pack(current):ar._read(slot+'.active')
 const history=ar._read(slot+'.history')
 const entries=history===null?[]:summaries(history,tutorial)
 const rows=text=>text===null?null:JSON.parse(text)
 return {active:rows(active),history:rows(history),
   replays:entries.slice(0,REPLAYS).map(s=>rows(ar._read(s.id)))}
}
export function checkArchive(data,tutorial,files){
 const slot=mode(tutorial),ar=new Archive(null)
 const {active,history,replays}=data
 const entries=history===null?[]:summaries(json(history),tutorial)
 const count=Math.min(entries.length,REPLAYS)
 check(Array.isArray(replays)&&replays.length===count)
 let live=null,available=0
 if(active!==null){
    const g=ar.unpack(json(active))
    check(g.tutorial===tutorial&&g.phase!=='end')
    live={seed:g.seed,round:g.round,phase:g.phase}
    if(tutorial)live.step=g.step??0
 }
 files.set(PREFIX+slot+'.active',active===null?null:json(active))
 files.set(PREFIX+slot+'.history',history===null?null:json(history))
 for(const [i,s] of entries.entries()){
    check(!i||s.when<entries[i-1].when)
    unique(s.players.map(p=>p.hero))
    unique(s.players.map(p=>p.nick))
    check(s.players.every(p=>(p.place===1)===(p.hp>0)))
    const checksum=s.id.split('-')[1],value=parseInt(checksum,36)
    check(value<=0xffffffff&&value.toString(36)===checksum)
    if(i>=count)continue
    const text=replays[i]===null?null:json(replays[i])
    if(text!==null){
       check(validFile(s.id,text))
       const g=ar.unpack(text)
       check(g.phase==='end'&&g.tutorial===tutorial)
       const expected=summary({...g,when:s.when,id:s.id},false)
       check(json(expected)===json(summary(s,false)))
       available++
    }
    files.set(PREFIX+s.id,text)
 }
 return {live,records:entries.length,replays:available}
}
export function existingReplays(storage){
 const result=[]
 for(const tutorial of [false,true]){
    const history=storage.getItem(PREFIX+mode(tutorial)+'.history')
    if(history==null)continue
    // Corrupt local indexes do not authorize deleting any named file.
    let entries
    try{entries=summaries(history,tutorial)}catch{continue}
    for(const {id} of entries.slice(0,REPLAYS))result.push(PREFIX+id)
 }
 return result
}
