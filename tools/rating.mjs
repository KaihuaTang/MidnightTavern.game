import {simulate} from '../src/logic/league.js'
import {units,heroes,tribe} from '../src/logic/common.js'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
const now=()=>Date.now()
const freeze=()=>{const m=createHash('sha256');for(const base of ['src/data/','src/logic/'])for(const p of readdirSync(base,{recursive:true}).filter(p=>p.endsWith('.js')&&p!=='sounds.js').sort())m.update(readFileSync(base+p));return m.digest('hex')}
function stats(){return {n:0,rank:0,top:0,win:0,triple:0,tier:0,power:0,spells:0,rounds:0}}
function log(stat,p){
 stat.n++;stat.rank+=p.place;stat.top+=p.place<=4;stat.win+=p.place===1
 stat.triple+=p.stats.triple;stat.tier+=p.tier;stat.power+=p.stats.peak;stat.spells+=p.stats.spells;stat.rounds+=p.history.length
}
const groups={hero:72,venue:6,unit:240,tribe:10,style:7,seat:8,player:1,firstChoice:72}
function fresh(){
 const obj={all:{n:0,rounds:0,fatigue:0,guard:0,firstDeath:0}}
 for(const [a,n] of Object.entries(groups))obj[a]=Array.from({length:n},stats)
 return obj
}
function work({i,options:o,num,step,offset}){
 const rows=fresh()
 let worst={r:0}
 for(let k=i;k<num;k+=step){
   const venue=o.venue??((k+offset)%6)
   let seen=0
   const g=simulate({...o,seed:o.seed+'-'+(k+offset),venue,onRound:g=>{
    if(!seen&&g.last.out.length){seen=g.round;rows.all.firstDeath+=seen}
    for(const f of g.last.clashes)rows.all.guard+=+f.halted
   }})
   rows.all.n++; rows.all.rounds+=g.round;rows.all.fatigue+=+(g.round>=24)
   if(g.round>worst.r)worst={r:g.round,seed:g.seed,venue}
   log(rows.player[0],g.players[0]);log(rows.venue[venue],g.players[0])
   for(const p of g.players){
     log(rows.hero[p.hero],p);log(rows.style[p.style],p);log(rows.seat[p.i],p)
     const crew=p.board
     const n=Array(10).fill(0)
     for(const c of crew)n[tribe(c)]++
     const max=Math.max(...n)
     log(rows.tribe[max>=3?n.indexOf(max):9],p)
     for(const id of new Set(crew.map(c=>c.id)))log(rows.unit[id],p)
   }
   log(rows.firstChoice[g.players[0].hero],g.players[0])
 }
 return {rows,worst}
}
if(!isMainThread){
 parentPort.postMessage(work(workerData))
}else{
 const key=process.argv[2]||'sample',num=+(process.argv[3]||3600),step=+(process.argv[4]||5),options=JSON.parse(process.argv[5]||'{"seed":"cobalt","difficulty":1,"randomHeroes":true}'),offset=+(process.argv[6]||0)
 const hash=freeze(),begin=now(),out=fresh()
 let worst={r:0}
 const packs=await Promise.all(Array.from({length:step},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{i,options,num,step,offset}})
  w.once('message',resolve);w.once('error',reject)
 })))
 for(const {rows,worst:w} of packs){
   if(w.r>worst.r)worst=w
   for(const k in rows.all)out.all[k]+=rows.all[k]
   for(const k in groups)for(let i=0;i<groups[k];i++)for(const name in out[k][i])out[k][i][name]+=rows[k][i][name]
 }
 const finalHash=freeze()
 writeFileSync('.work/'+key+'.json',JSON.stringify({hash,finalHash,options,num,offset,worst,stats:out},null,2))
 console.log(now()-begin+' ms',out.all,worst)
 const print=(k,a,z)=>{
   const sorted=out[k].map((s,id)=>({id,n:s.n,rank:(s.rank/s.n).toFixed(2),win:(s.win*100/s.n).toFixed(1),top:(s.top*100/s.n).toFixed(1),stars:(s.tier/s.n).toFixed(1),golden:(s.triple/s.n).toFixed(2),name:(k==='unit'?units:k==='hero'?heroes:[])[id]?.name[0]||''})).filter(x=>x.n>0).sort((a,b)=>a.rank-b.rank)
   console.log(k,sorted.slice(0,a).concat(z?sorted.slice(-z):[]).map(r=>r.id+r.name+' '+r.rank+'/'+r.win+'/'+r.top+'·'+r.stars+'★'+r.golden+'g').join('  '))
 }
 print('hero',10,9);print('unit',16,10);print('tribe');print('style');print('seat',2,2);print('player')
 console.log(hash,hash===finalHash)
}
