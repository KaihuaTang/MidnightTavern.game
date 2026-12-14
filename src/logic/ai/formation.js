import {units,hasRule,allowed} from '../common.js'
import {printed,school} from '../specialties.js'
import {attackUse,healthUse} from './specialties.js'
import {move} from '../tavern.js'
import {body,copyDelta,cryValue,endValue,openValue} from './evaluate.js'

// An ordered edge can benefit either side. Price each direction once,
// then search whole formations using only table lookups in the inner loop.
function link(s,x,y,side){
 const {p}=s
 let gain=0
 const id=x.id
 for(const e of units[id].rules){
  if(e.mark||e.to!==side&&e.to!=='sides'||e.when==='play'||e.when==='sell')continue
  const f=y.k.includes('X')?1.7:y.k.includes('S')?1.4:1
  switch(e.op){
   case 'repeatPlay':gain+=cryValue(y,p)*1.7;break
   case 'repeatEnd':gain+=endValue(y,p)*1.8;break
   case 'repeatOpen':gain+=openValue(y,p)*1.25;break
   case 'echoDeath':if(hasRule(y,'death'))gain+=units[y.id].tier+2;break
   case 'copyStats':if(allowed(e,p))gain+=copyDelta(x,y,p);break
   case 'mirrorStats':gain+=(y.a+y.h)*.52*(x.gold?2:1);break
   case 'copyKey':gain+=y.k.length*1.3+3*y.k.includes('X')+5*y.k.includes('V');break
   case 'haunt':gain+=units[y.id].tier+4*hasRule(y,'death');break
   case 'eat':gain+=f*(s.food||3);break
   case 'grant':
    if(!y.k.includes(e.key)){
     if(e.key==='S')gain+=y.a*.75
     if(e.key==='R')gain+=units[y.id].a*.65+hasRule(y,'death')*5
     if(e.key==='D')gain+=y.a*(y.k.includes('X')?.7:.16)
    }
    // falls through
   case 'buff':gain+=((e.h||0)+(e.a||0))*.5*f;break
  }
 }
 if(y.k.includes('T')){
  if(s.cleave)gain-=Math.min(x.h,s.d===2?s.read.sweep:s.read.high)*.62
  if(s.read.flames&&side==='left')gain-=Math.min(x.h,9)*.5
 }
 return gain
}
// A Graft needs two neighbors, and an entire Circuit can share a
// receiver. Cache card properties before evaluating any permutation.
function lines(s){
 const {b,p}=s,n=b.length
 const attack=b.map(attackUse),health=b.map(healthUse),tier=b.map(c=>units[c.id].tier)
 const marks=b.map(printed),mult=b.map(c=>c.gold?2:1)
 const heroes=p.powers.map(printed).filter(Boolean)
 const relay=heroes.find(e=>e.op==='circuit'),graft=heroes.find(e=>e.op==='graft')
 const slip=heroes.find(e=>e.op==='slip')
 const shield=b.map(c=>c.k.includes('S')?2:hasRule(c,'death')?1:0)
 const redirect=(e,i,m)=>(e.a*attack[i]+e.h*health[i])*.5*m+shield[i]
 function feed(e,m,left,right){
  const factor=(e.axis==='a'?0:health[right])+(e.axis==='h'?0:attack[right])
  return Math.min(e.cap,tier[left])*m*factor*.8
 }
 return order=>{
  const first=order[0],last=order[n-1]
  let total=(graft?feed(graft,1,first,last):0)+(slip?redirect(slip,order[1],1):0)
  // Walking backwards retains the first non-conductor to the right,
  // even across several adjacent conductors.
  let sink=-1,egg=0
  for(let j=n-1;j>=0;j--){
   const i=order[j],e=marks[i],m=mult[i],right=order[j+1]
   if(e?.op==='circuit'){
    if(sink>=0)total+=(e.a*attack[sink]+e.h*health[sink])*m*.53
    continue
   }
   sink=i
   if(!e)continue
   switch(e.op){
    case 'graft':if(j&&j+1<n)total+=feed(e,m,order[j-1],right);break
    case 'dues':if(p.gold===1&&j+1<n)total+=(e.otherA*attack[right]+e.otherH*health[right])*m*.68;break
    case 'slip':if(j+1<n)total+=redirect(e,right,m);break
    case 'hatch':{
     const u=units[e.id]
     // Only their relative order matters. A parent with spawn effects
     // should still be free to stay behind a sacrificial attacker.
     total-=egg*e.n*m*.26
     egg+=(u.a+u.h+u.k.includes('S')*u.a)*e.n*m
     break
    }
   }
  }
  if(relay&&sink>=0)total+=(relay.a*attack[sink]+relay.h*health[sink])*.55
  return total
 }
}
export function formation(g,s){
 const {b,p,H,d}=s,n=b.length
 if(n<2)return
 const priority=[],front=[],rear=[],edge=[],order=[]
 const wind=d&&p.ahead.some(o=>o.action.to==='front'&&o.action.key==='D')
 const strip=d===2&&s.read.blockers&&(H.has(35)||s.has.has(88)||p.ahead.some(o=>o.action.to==='allFoes'))
 const linked=s.current||s.grafts||s.slips||s.one||s.eggs>1
 const scaled=linked?.72:Math.min(5,1+s.best*.04)
 for(let i=0;i<n;i++){
  const c=b[i],k=c.k,u=units[c.id],score=body(c,p.army),death=hasRule(c,'death')
  const multi=k.includes('X'),fast=k.includes('D'),shield=k.includes('S')
  let weight=(score/(s.best+1))*1.5+multi*6+fast*1.5+hasRule(c,'attack')*2
  if(death)weight+=[12,39,53,59,192,203,209].includes(c.id)?4:[17,71,215].includes(c.id)?-3:.35
  if(u.rules.some(e=>['alliedDeath','spawn','allyAttack','reborn','shield'].includes(e.when)))weight-=2.6
  if(k.includes('V'))weight+=s.peak>score*2?1.7:.3
  // Lead with one-slot deaths before crowded multi-summons. Delay
  // listeners so the first friendly losses and Reborn can trigger them.
  if(k.includes('R')&&(s.has.has(70)||s.has.has(62)||H.has(46)))weight+=2
  if(death&&u.rules.some(e=>e.op==='summon'&&e.n>=2)&&n>=6)weight-=.65
  if(death&&(s.has.has(18)||s.has.has(20)||H.has(44)))weight+=1.25
  const mark=school(c)
  if(mark==='soul')weight-=1.65
  if(mark==='hunt'&&!s.wound)weight-=.85
  if(mark==='trail'&&p.hand.length&&s.read.span)weight+=2
  if(mark==='rally')weight-=1.25
  if(s.cheers&&c.a<s.read.high)weight+=Math.min(3.5,s.cheers*.42)*(multi?1.45:1)
  let intercept=0
  if(d===2&&s.read.focus){
   // Against a single large Taunt, strip its Shield before risking
   // Venom. A small expendable attacker can set up the next swing.
   if(k.includes('V')&&s.read.focus>c.a*2)weight+=8
   else if(s.read.blockers&&!strip&&c.a>0&&c.a*3<s.best&&!multi)intercept=scaled*(s.traits.has('V')?10:2)/(1+.02*score)
  }
  const protect=(H.has(36)||s.has.has(91))&&!shield
  const receiver=(multi?4:shield?2:0)+score/(s.best+1)
  // A front grant resolves after the tavern closes. Double Strike needs
  // a survivor, and doesn't add another swing to an existing pair.
  const second=wind&&!fast?(multi?4:0)+(shield||protect?3:0)+Math.min(7,Math.min(c.a,c.h)*.36):0
  front.push(intercept+second+(protect?c.a*.54:0)+(H.has(22)||H.has(67)||s.has.has(83)?receiver:0)+
    (H.has(10)&&death?3:0)+(H.has(72)?attackUse(c):0)+
    (H.has(75)&&p.hand.length?(multi?-1:2)+shield:0)+
    (H.has(77)&&p.gold===0?attackUse(c):0)+(H.has(80)&&k.includes('T')?5:0))
  rear.push((H.has(3)||H.has(69)?receiver:0)+(H.has(15)&&!k.includes('R')?u.a*.6+death*4:0)+
    (H.has(74)?attackUse(c)*3-k.includes('T')*3:0)+(H.has(77)&&p.gold===1?attackUse(c)*2:0))
  priority.push(weight*scaled)
  edge.push(Array(n).fill(0))
  order.push(i)
 }
 order.sort((i,j)=>priority[j]-priority[i])
 if(d){
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j){
    edge[i][j]=link(s,b[i],b[j],'right')+link(s,b[j],b[i],'left')
  }
  const positional=linked?lines(s):null
  const total=()=>{
   let val=front[order[0]]+rear[order[n-1]]+(positional?positional(order):0)
   for(let i=0;i<n;i++){
    val+=priority[order[i]]*(n-i)/n
    if(i)val+=edge[order[i-1]][order[i]]
   }
   return val
  }
  const swap=(i,j)=>{const tmp=order[i];order[i]=order[j];order[j]=tmp}
  let high=total()
  // A group of adjacent conductors may need to move together. A single
  // swap can strand part of the chain at the end and hide a better order.
  if(s.current){
   const group=order.filter(i=>school(b[i])==='circuit')
   const rest=order.filter(i=>school(b[i])!=='circuit')
   let best=order.slice()
   for(let i=0;i<rest.length;i++){
    order.splice(0,n,...rest.slice(0,i),...group,...rest.slice(i))
    const val=total()
    if(val>high+.001){high=val;best=order.slice()}
   }
   order.splice(0,n,...best)
  }
  for(let pass=0;pass<(d===2?6:3);pass++){
   let first=-1,second=-1
   for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++){
    swap(i,j)
    const val=total()
    if(val>high+.001){high=val;first=i;second=j}
    swap(i,j)
   }
   if(first<0)break
   swap(first,second)
  }
 }
 const want=order.map(i=>b[i])
 for(let i=0;i<n-1;i++)if(want[i]!==b[i])move(g,p,b.indexOf(want[i]),i)
}
