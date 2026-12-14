import {def,tribe,rank,units,hasRule} from '../common.js'
import {arrival,crystalOffers,printed,school} from '../specialties.js'
import {move} from '../tavern.js'

const {max,min}=Math

// Estimate the next legal swing from the public order. The previous
// lineup is a hint: new recruits and early casualties can change it.
export function scout(foe,r){
 const targets=foe.filter(c=>c.k.includes('T'))
 const line=targets.length?targets:foe
 let swing=0,span=0,high=0,shields=0,focus=0,swarm=0
 for(const c of line){
  const i=foe.indexOf(c),j=i+Number(school(c)==='slip'&&i+1<foe.length)
  if(targets.length===1)focus=foe[j].h
  swing+=foe[j].a
  span+=min(3,foe.length-1-j)
  high=max(high,foe[j].a)
  shields+=foe[j].k.includes('S')
 }
 let sweep=0,armor=0
 for(const c of foe){
  if(c.k.includes('X'))sweep=max(sweep,c.a)
  if(c.k.includes('S'))armor++
  if(c.k.includes('R'))swarm++
  for(const e of units[c.id].rules)if(e.op==='hatch'||e.op==='summon')swarm+=e.n
 }
 const avg=line.length?swing/line.length:max(2,r)
 return {focus,swarm,sweep,armor,swing:avg,high:high||avg,span:line.length?span/line.length:min(2,r/2),
   blockers:shields/max(1,line.length),flames:foe.some(c=>school(c)==='trail')}
}
export function attackUse(c){
 return 1+.85*c.k.includes('X')+.65*c.k.includes('S')+.32*c.k.includes('D')
}
export function healthUse(c){
 return 1+.52*c.k.includes('X')+.22*c.k.includes('D')+.36*hasRule(c,'hurt')+
  .42*(hasRule(c,'spawn')||hasRule(c,'allyAttack')||hasRule(c,'alliedDeath'))
}
export function prepare(s,actors){
 const {b,p,read}=s
 let trail=0
 for(const c of actors){
  const m=c.gold?2:1,e=printed(c),hero=c.kind==='h'
  if(!hero){
   s.topTier=max(s.topTier,rank(c))
   if(e?.op!=='circuit')s.sink=max(s.sink,attackUse(c))
   if(c.a<read.high)s.small++
   if(c.k.includes('X')||def(c).rules.some(o=>o.op==='blast'&&o.when==='open'))s.wound++
   if(hasRule(c,'spawn'))s.nursery++
  }
  if(!e)continue
  switch(e.op){
   case 'hunt':s.hunters+=e.n*m;break
   case 'circuit':s.current+=e.a*m;break
   case 'trail':trail+=e.n*m;s.wound+=Number(p.hand.length>0);break
   case 'soul':s.souls++;break
   case 'graft':s.grafts++;break
   case 'dues':
    s.zero+=m*(e.a+e.h)*.5
    if(hero?b.length:b.length>1)s.one+=m*(e.otherA+e.otherH)*.5
    break
   case 'crystal':s.ice+=e.n*m;break
   case 'slip':s.slips++;break
   case 'hatch':s.eggs+=m*e.n;break
   case 'rally':s.cheers+=(e.a+e.h)*m*.5;break
   case 'tide':
    if(p.turnCasts<4&&b.length){
     s.wave+=m*(p.turnCasts%2?e.h:e.a)
    }
    break
   case 'welcome':
    if((p.meters[c.uid*8+def(c).rules.findIndex(x=>x.mark)]||0)<e.charges){
     const n=e.to==='different'?s.different:e.to==='sides'||e.to==='ends'?min(2,b.length):1
     if(e.to==='sides')s.sidePlay=true
     s.greets+=m*n*(e.a+e.h)*.5
     if(e.to==='different')s.diverse+=m*(e.a+e.h)*.5
    }
    break
  }
 }
 s.cast+=s.wave*.5
 s.spawn+=min(s.eggs,max(1,b.length-s.spawn*.5))
 if(trail){
  s.reserve=max(s.reserve,3)
  const reach=min(3,max(1,p.hand.length))
  if(p.hand.length<=3)s.hold+=trail*(.07+.47*min(1,read.span/reach))
 }
}

// A mark's utility is per regular card. Combat-only stats get a discount.
// In particular, one queued egg consumes both a casualty and a vacant slot.
export function markValue(s,c,e,owned){
 const {b,p,future,read}=s
 const l=b.length-Number(owned)
 const half=((e.a||0)+(e.h||0))*.5
 switch(e.op){
  case 'hunt':return e.n*min(.83,.15+.11*l+.15*s.wound)*(1-read.blockers*.4)*.65
  case 'circuit':return (e.a*max(1,s.sink)+e.h)*.43*(s.sink?1:.24)
  case 'soul':return min(e.n,l*max(1,read.swing*.5)+s.spawn*2)*.48
  case 'trail':return e.n*(.2+min(read.span,max(.25,p.hand.length-Number(p.hand.includes(c))))*.57)
  case 'graft':return min(e.cap,s.topTier)*future*(e.axis==='both'?1:.5)*(l>=2?1:l*.3)
  case 'dues':return future*(l?max(half,(e.otherA+e.otherH)*.5-.65):half)
  case 'crystal':return e.n*future*(l<5?.59:.32)*(e.edge==='all'?1.6:e.edge==='ends'?1.3:1)
  case 'tide':return half*.5*future*min(2.8,.39+p.casts/max(1,p.round)+s.types[7]*.23)
  case 'slip':return l?half*(c.k.includes('T')?.95:.47):0
  case 'hatch':{
   const child=units[e.id],n=e.n
   const others=max(0,s.eggs-(owned?n*(c.gold?2:1):0))
   const room=max(1,l+1-s.reborn*.6)
   const count=n*min(1,room/(others+n))
   return count*((child.a+child.h)*.42+child.k.includes('S')*child.a*.55+min(5,s.nursery*1.9))
  }
  case 'rally':{
   const chances=s.small+Number(!owned&&c.a<read.high)
   return half*min(e.charges,.23+chances*.68+s.spawn*.3)*.86
  }
  case 'welcome':{
   const count=e.to==='different'?max(1,s.different):e.to==='sides'?min(l,2):e.to==='ends'?min(l+1,2):1
   const arrivals=min(e.charges,l<6?1.32:.8+s.sold*.1)
   return count*half*arrivals*future
  }
 }
 return 0
}
export function support(s,c){
 const t=tribe(c)
 let v=0
 if(s.greets&&arrival(s.p,c))v+=s.greets+(!s.types[t]?s.diverse:0)
 if(s.current&&school(c)!=='circuit')v+=s.current*max(0,attackUse(c)-s.sink)*.55
 if(s.cheers&&c.a<s.read.high)v+=min(5,s.cheers*.62)*(c.k.includes('X')?1.45:1)
 if(s.souls&&c.h<s.read.swing)v+=min(3,s.souls*.9)
 if(s.grafts&&rank(c)>s.topTier)v+=(rank(c)-s.topTier)*.5
 if(s.slips&&(hasRule(c,'death')||c.k.includes('S')))v+=.85
 if(s.hunters&&(c.k.includes('X')||def(c).rules.some(o=>o.when==='open'&&o.op==='blast')))v+=min(4,s.hunters*.36)
 if(s.eggs&&hasRule(c,'spawn'))v+=min(3,s.eggs)*1.4
 return v
}

// Temporary ordering for buffs that resolve during recruitment. A targeted
// two-sided buff uses seat 1 as its center (seat 0 in a two-card line).
// Score both the spell and any simultaneous listeners, without spending
// a cast, advancing a counter or guessing a random target.
export function setRecipients(g,s,card){
 const {b,p}=s,n=b.length
 if(!s.d||n<2)return
 const spell=card.kind==='s'
 const e=def(card).rules[0]
 const front=e.when==='use'&&e.to==='front',ends=e.when==='use'&&e.to==='ends'
 const sides=e.to==='sidesOfPick',wave=spell?s.wave:0,neighbors=spell&&s.sideCast
 if(!front&&!ends&&!sides&&!wave&&!neighbors)return
 const health=p.turnCasts%2
 const edges=[],tide=[],links=[],line=[]
 for(let i=0;i<n;i++){
  const c=b[i],a=attackUse(c)+.28*c.h/(c.a+c.h+1)+.035*rank(c)
  const h=healthUse(c)+.28*c.a/(c.a+c.h+1)+.035*rank(c)
  line.push(i)
  edges.push((e.a||0)*a+(e.h||0)*h)
  tide.push(wave*(health?h:a))
  if(neighbors){
   const r=def(c).rules.find(x=>x.when==='cast'&&x.to==='sides')
   if(r)links.push({i,gain:b.map(o=>(r.a*attackUse(o)+r.h*healthUse(o))*(c.gold?2:1))})
  }
 }
 function gain(){
  const first=line[0],last=line[n-1]
  let v=tide[health?last:first]
  if(front||ends)v+=edges[first]
  if(ends)v+=edges[last]
  if(sides)v+=n===2?edges[last]:edges[first]+edges[line[2]]
  for(const link of links){
   const j=line.indexOf(link.i)
   if(j)v+=link.gain[line[j-1]]
   if(j+1<n)v+=link.gain[line[j+1]]
  }
  return v
 }
 const swap=(i,j)=>{const tmp=line[i];line[i]=line[j];line[j]=tmp}
 let high=gain()
 for(let pass=0;pass<(neighbors?4:sides||ends?2:1);pass++){
  let x=-1,y=-1,slide=false
  for(let i=0;i<n-1;i++)for(let j=i+1;j<n;j++){
   swap(i,j)
   const v=gain()
   if(v>high+.001){high=v;x=i;y=j}
   swap(i,j)
  }
  // A listener may have to slide between two adjacent recipients.
  // Exchanging it with either one can leave the other out of reach.
  for(const link of links){
   const i=line.indexOf(link.i)
   for(let j=1;j<n-1;j++)if(i!==j){
    line.splice(j,0,...line.splice(i,1))
    const v=gain()
    if(v>high+.001){high=v;x=i;y=j;slide=true}
    line.splice(i,0,...line.splice(j,1))
   }
  }
  if(x<0)break
  if(slide)line.splice(y,0,...line.splice(x,1))
  else swap(x,y)
 }
 const want=line.map(i=>b[i])
 for(let i=0;i<n-1;i++)if(b[i]!==want[i])move(g,p,b.indexOf(want[i]),i)
}
export function bankIce(s,floor){
 if(!s.ice||!s.stock||s.meals>=s.stock)return false
 const buffs=new Map()
 for(const c of s.b.concat(s.p.powers)){
  const e=printed(c)
  if(e?.op!=='crystal')continue
  for(const o of crystalOffers(s.p.shop,e.edge)){
   buffs.set(o,(buffs.get(o)||0)+e.n*(c.gold?2:1))
  }
 }
 for(const [o,n] of buffs){
  if((o.a+o.h)*.5+n*attackUse(o)+s.coin>floor||s.meals||s.copies.has(o.id))return true
 }
 return false
}
