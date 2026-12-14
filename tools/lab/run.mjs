// Run in the midnight directory. No test-only changes to rules or to the bots.
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {fingerprint} from './fingerprint.mjs'
import {writeFileSync,readFileSync,renameSync,rmSync} from 'node:fs'
import {lobby,start,advance,battle,hash,shuffle,tribe,tribes,heroes,units} from '../../src/logic/game.js'
import {schedule,panelTable,panelSize,combinations,venueCount} from './schedule.mjs'
import {draft} from '../../src/logic/ai.js'

const array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const zeros=n=>Array(n).fill(0)
const counts=()=>({n:0,rank:0,square:0,top:0,win:0})
function log(row,p){
 const r=p.place
 row.n++;row.rank+=r;row.square+=r*r;row.top+=r<=4;row.win+=r===1
}
function group(board,min){
 const n=zeros(tribes.length)
 for(const c of board)n[tribe(c)]++
 const max=Math.max(...n)
 return max>=min&&n.indexOf(max)===n.lastIndexOf(max)?n.indexOf(max):9
}

const seatLevel=(k,seat)=>(seat+Math.floor(k/venueCount)+k%venueCount)%3

function mixedOffers(g,k){
 // The public league API normally supplies one draft difficulty to all
 // seats. Get the regular seat/style assignment without changing g's RNG.
 // Only a seat's own style, four offers and normal draft seed reach draft().
 const layout=lobby({seed:g.seed,venue:g.venue,tribes:g.tribes,sim:true})
 layout.randomHeroes=true
 start(layout)
 const menu={tribes:g.tribes,venue:g.venue}
 for(const {i,style} of layout.players){
  const slot=i*4,list=g.mix.slice(slot,slot+4)
  const chosen=draft(menu,list,seatLevel(k,i),style,hash(g.seed+' · draft '+i))
  const index=slot+list.indexOf(chosen)
  if(index<slot)throw Error('Unlisted hero at '+g.seed)
  ;[g.mix[slot],g.mix[index]]=[g.mix[index],g.mix[slot]]
 }
 g.choices=g.mix.slice(0,4)
 // The choices have just been made. Use the first slot on each seat
 // to avoid asking the league to draft a second time.
 g.randomHeroes=true
}

function sample({seed,n,mode,difficulty,step,i}){
 const a={
  games:0,firstOut:0,rounds:0,extra:0,halted:0,clashes:0,
  duration:zeros(121),first:zeros(121),venues:array(venueCount,()=>({rounds:0,n:0,first:0})),
  hero:array(heroes.length,()=>({...counts(),power:0,triples:0,spells:0})),
  byVenue:array(venueCount,()=>array(heroes.length,counts)),style:array(7,counts),difficulty:array(3,counts),seat:array(8,counts),
  tribes:zeros(tribes.length),combos:array(combinations.length,()=>zeros(venueCount)),
  heroSeats:heroes.map(()=>zeros(8)),second:array(heroes.length,counts),
  venueDifficulty:array(venueCount,()=>array(3,counts)),
  withTribe:array(tribes.length,()=>array(heroes.length,counts)),
  transitions:array(tribes.length,()=>array(tribes.length,counts)),
  cohorts:Object.fromEntries([6,8,10,'last'].map(t=>[t,array(tribes.length,counts)])),
  unit:array(units.length,()=>({early:counts(),late:counts(),last:counts()}))
 }
 const deal=schedule(seed)
 for(let k=i;k<n;k+=step){
  const setup=deal(k),{venue,index}=setup
  const g=lobby({...setup,sim:true,difficulty:difficulty==='mixed'?1:difficulty})
  if(String(g.tribes)!==String(setup.tribes))throw Error('Rejected tribes at '+g.seed)
  a.combos[index][venue]++
  if(mode==='panel'){
   const table=panelTable(seed,k)
   g.mix=shuffle({rng:hash(seed+' offers '+k)},g.mix.filter(id=>!table.includes(id)))
   table.forEach((id,s)=>g.mix.splice(4*s,0,id))
   g.choices=g.mix.slice(0,4)
  }
  g.randomHeroes=mode!=='draft'
  if(mode==='draft'&&difficulty==='mixed')mixedOffers(g,k)
  const lead=g.randomHeroes?g.choices[0]:draft(g,g.choices,g.difficulty,hash(g.seed+' · lead')%7,hash(g.seed+' · draft 0'))
  start(g,lead)
  if(difficulty==='mixed')for(const p of g.players)p.level=seatLevel(k,p.i)
  for(const t of g.tribes)a.tribes[t]++
  // Keep references to the relevant counters until each finish is known.
  const marks=array(8,()=>[]),intent=[]
  let first
  while(g.phase!=='end'){
   if(g.round>120)throw Error('No champion at '+g.seed)
   battle(g,true)
   if(!first&&g.last.out.length)first=g.round
   for(const f of g.last.clashes){a.clashes++;a.halted+=+f.halted}
   if([6,8,10].includes(g.round))for(const p of g.players){
    // Include this round’s casualties. Only prior casualties are excluded.
    if(p.round!==g.round)continue
    const list=marks[p.i]
    const t=group(p.board,g.round===6?2:3)
    if(g.round===8)intent[p.i]=t
    list.push(a.cohorts[g.round][t])
    if(g.round!==6)for(const id of new Set(p.board.map(c=>c.id)))list.push(a.unit[id][g.round===8?'early':'late'])
   }
   advance(g)
  }
  if(!first||g.players.some(p=>p.place<1||p.place>8)||new Set(g.players.map(p=>p.place)).size!==8)throw Error('Broken rankings at '+g.seed)
  a.games++;a.firstOut+=first;a.rounds+=g.round;a.extra+=g.round>=24
  a.duration[g.round]++;a.first[first]++
  const v=a.venues[venue]
  v.n++;v.rounds+=g.round;v.first+=first
  for(const p of g.players){
   const h=a.hero[p.hero]
   a.heroSeats[p.hero][p.i]++
   h.power+=p.stats.powers;h.triples+=p.stats.triple;h.spells+=p.stats.spells
   for(const row of [h,a.byVenue[venue][p.hero],a.style[p.style],a.seat[p.i],a.difficulty[p.level??g.difficulty],...marks[p.i]])log(row,p)
   log(a.venueDifficulty[venue][p.level??g.difficulty],p)
   const final=group(p.board,3)
   log(a.cohorts.last[final],p)
   if(intent[p.i]!=null)log(a.transitions[intent[p.i]][final],p)
   for(const t of g.tribes)log(a.withTribe[t][p.hero],p)
   if(p.powers[1])log(a.second[p.powers[1].id],p)
   for(const id of new Set(p.board.map(c=>c.id)))log(a.unit[id].last,p)
  }
 }
 return a
}

if(!isMainThread)parentPort.postMessage(sample(workerData))
else{
 const [file,seed,size='5544',mode='panel',d='1',workers='5',checkpoint]=process.argv.slice(2)
 const n=Number(size),step=Number(workers),difficulty=d==='mixed'?d:Number(d)
 if(!file||!seed||!['panel','random','draft'].includes(mode)||!['mixed',0,1,2].includes(difficulty)||!Number.isInteger(n)||n<=0||!Number.isInteger(step)||step<1||mode==='panel'&&n%panelSize)
  throw Error('Usage: node tools/lab/run.mjs file.json seed games [panel|random|draft] [0|1|2|mixed] [workers]. Panel requires multiples of '+panelSize+'.')
 const options={seed,n,mode,difficulty}
 const before=fingerprint(),begin=Date.now()
 function merge(a,b){
   for(const key of Object.keys(a))if(typeof a[key]==='object')merge(a[key],b[key]);else a[key]+=b[key]
   return a
 }
 // Long runs save an aggregate after each complete batch. Worker indices
 // still refer to the original schedule, independent of batch size.
 const cache=file+'.progress',batch=checkpoint?2700:n
 let stats
 if(checkpoint==='resume'){
  try{
   const saved=JSON.parse(readFileSync(cache,'utf8'))
   if(saved.hash===before&&JSON.stringify(saved.options)===JSON.stringify(options)
     &&saved.stats.games>0&&saved.stats.games<n&&saved.stats.games%batch===0)stats=saved.stats
  }catch{} // Missing or interrupted checkpoints can be rebuilt.
 }
 for(let k=stats?.games??0;k<n;k+=batch){
  const end=Math.min(k+batch,n)
  const rows=await Promise.all(array(step,i=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:{...options,i:i+k,n:end,step}})
    w.once('message',resolve);w.once('error',reject)
  })))
  stats=stats?rows.reduce(merge,stats):rows.reduce(merge)
  if(stats.games!==end||before!==fingerprint())throw Error('Incomplete batch or changed source')
  if(end<n){
   writeFileSync(cache+'.tmp',JSON.stringify({options,hash:before,stats}))
   renameSync(cache+'.tmp',cache)
   console.log(seed,end+'/'+n,'games cached',Math.round((Date.now()-begin)/1000),'sec')
  }
 }
 if(before!==fingerprint())throw Error('Data changed during run')
 writeFileSync(file,JSON.stringify({options,hash:before,stats})+'\n')
 if(checkpoint)rmSync(cache,{force:true})
 console.log(options,stats.rounds/stats.games,'rounds,',stats.halted,'guards,',(Date.now()-begin)/1000,'sec')
}
