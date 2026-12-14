// Contact rules affect the one clash that is about to happen. They never
// re-enter target selection. The ordinary attack cursor remains authoritative.
import {pick,incr} from './common.js'
import {printed,school,receiver} from './specialties.js'

const live=c=>c.h>0
const value=(c,key)=>(printed(c)?.op===key?printed(c).n*(c.gold?2:1):0)+(c.vow?.[key]?.n||0)
const delta=(o,a,h)=>{
 const [da,dh]=incr(o,a,h)
 return {uid:o.uid,a:da,h:dh,key:''}
}
function boost(trace,s,c,e,deltas,beam){
 trace('buff',s,c,{why:e,op:e,deltas,beam,permanent:false})
}
export function oath(t){
 const board=t.board
 t.eggs=[]
 for(const c of [...t.powers,...board]){
    const e=printed(c)
    if(!e)continue
    if(e.op==='hatch'){
       const eggs=e.n*(c.gold?2:1)
       for(let i=0;i<eggs;i++)t.eggs.push({c,id:e.id})
    }
    if(c.kind==='h'&&board.length&&['hunt','trail','slip','soul'].includes(e.op)){
       const to=e.op==='soul'?board.at(-1):board[0]
       ;(to.vow??={})[e.op]=e
    }
 }
}
export function circuits(t,s,trace){
 // Sum printed contributions by receiver, never the producer's current stats.
 let buses
 for(const c of t.powers.concat(t.board)){
   const e=printed(c)
   if(e?.op!=='circuit')continue
   const end=receiver(t.board,t.board.indexOf(c))
   if(!end)continue
   buses??=new Map()
   if(!buses.has(end))buses.set(end,{a:0,h:0,group:[]})
   const bus=buses.get(end),m=c.gold?2:1
   bus.a+=m*e.a;bus.h+=m*e.h;bus.group.push(c)
 }
 if(buses)for(const [card,b] of buses){
    boost(trace,s,b.group[0],'circuit',[delta(card,b.a,b.h)],b.group.map(c=>c.uid))
 }
}
export function collect(t,s,over,trace){
   if(!over)return
   const gains=[]
   let first
   for(const c of t.board){
     if(!live(c))continue
     const cap=value(c,'soul')
     if(!cap)continue
     const pay=Math.min(cap-(c.caught||0),over)
     if(pay<=0)continue
     first??=c
     c.caught=(c.caught||0)+pay
     if(c.caught===cap)c.drySoul=true
     gains.push(delta(c,pay,0))
   }
   if(gains.length)boost(trace,s,first,'soul',gains,[])
}
function switchTarget(line,first,s,trace){
   const own=printed(first),gift=first.vow?.slip
   if(first.slipped||!gift&&own?.op!=='slip')return first
   first.slipped=true
   const next=line[line.indexOf(first)+1]
   if(!next)return first
   const m=own?.op==='slip'?(first.gold?2:1):0
   const a=(gift?.a||0)+(m?m*own.a:0),h=(gift?.h||0)+(m?m*own.h:0)
   boost(trace,s,first,'slip',[delta(next,a,h)],[first.uid])
   return next
}
function rally(t,s,c,target,trace){
   // Simultaneous check. Later supporters still cheer if an earlier one
   // makes the challenger the new favorite.
   if(c.a>=target.a)return
   let a=0,h=0,first,choir
   for(const x of t.powers.concat(t.board)){
      const e=printed(x)
      if(e?.op!=='rally'||x.cheers>=e.charges)continue
      x.cheers=(x.cheers||0)+1
      const m=x.gold?2:1
      a+=e.a*m;h+=e.h*m
      first??=x
      ;(choir??=[]).push(x.uid)
   }
   if(first)boost(trace,s,first,'rally',[delta(c,a,h)],choir)
}
export function engage(t,s,c,line,rng,trace){
 const foe=1-s,blockers=line.filter(x=>x.k.includes('T'))
 const legal=blockers.length?blockers:line,hunt=value(c,'hunt')
 const wounded=hunt?legal.filter(x=>x.wounded):[]
 const first=pick(rng,wounded.length?wounded:legal)
 const target=switchTarget(line,first,foe,trace)
 rally(t,s,c,target,trace)
 const strike=target.wounded?hunt:0
 const flame=c.fired?0:value(c,'trail')
 if(flame)c.fired=true
 const shots=[{target,side:foe,d:c.a+strike,attacker:c},{target:c,side:s,d:target.a,attacker:target}]
 const at=line.indexOf(target),sweep=c.k.includes('X')
 if(sweep&&line[at-1])shots.push({target:line[at-1],side:foe,d:c.a,attacker:c})
 // Overlap of Cleave and Firetrail only hits once. If Cleave wins a tie,
 // the original contact properties (e.g. Venom) are preserved.
 const reach=flame?Math.min(3,t.hand.length):0
 let burned=0
 for(let i=1;i<=Math.max(reach,+sweep);i++){
   const part=line[at+i]
   if(!part)break
   if(i===1&&sweep&&(reach===0||c.a>=flame))shots.push({target:part,side:foe,d:c.a,attacker:c})
   else {shots.push({target:part,side:foe,d:flame,burn:true});burned++}
 }
 return {shots,meta:{hunt:strike,trail:burned?flame:0,redirect:first!==target?first.uid:0,cleave:sweep}}
}

