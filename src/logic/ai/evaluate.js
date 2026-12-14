// Utility is denominated in roughly +1/+1. Expected future gains are
// discounted for survival, board space and the chance of missing a trigger.
import {units,heroes,def,tribe,hasRule,scale,rand,allowed} from '../common.js'
import {prepare,scout,markValue,support} from './specialties.js'
import {turnGains} from '../specialties.js'
import {targets} from '../tavern.js'

const {min,max,sqrt}=Math
// [preferred tribes, favored heroes, development speed, pair interest]
const styles=[
 [[3,6,11],[75,23,26,28,41,53,60],1.2,.9],
 [[0,2,10],[72,74,81,3,10,14,15,44,46,51],.95,1],
 [[7,3,12],[79,6,12,25,43,50,66],1,1],
 [[4,8,12],[76,80,1,13,19,29,57,62],1,1.65],
 [[5,6],[77,78,0,41,42,48,54,58],1.05,.9],
 [[1,0,11],[73,82,17,32,36,39,49,65],.88,1],
 [[4,7,12],[83,24,34,37,64,68,71],.95,1.1]
]
export function heroScore(id,tribes,venue,style,second=false){
 // Starting armor already compensates for the strength of each power.
 // Only a second power joins without that armor. Compare pairings with
 // this table's five tribes and rules instead of a fixed tier list.
 let v=6+(styles[style][1].includes(id)?.95:0)
 if(second)v+=(10-heroes[id].armor)*.18
 if(id===39)v+=tribes.includes(1)?.85:-.85
 if(id===46)v+=tribes.includes(2)?.85:-.85
 if(id===44)v+=tribes.includes(0)||tribes.includes(2)?.5:-.6
 if(id===72&&tribes.some(x=>[0,2,3].includes(x)))v+=.35
 if(id===74&&tribes.some(x=>[2,10].includes(x)))v+=.34
 if(id===75&&tribes.includes(3))v+=.52
 if(id===78&&tribes.includes(5))v+=.45
 if(id===79&&(venue===2||venue===4||tribes.includes(7)))v+=.55
 if((id===81||id===44)&&tribes.includes(10))v+=.5
 if(id===83&&(tribes.includes(4)||tribes.includes(12)))v+=.42
 if(tribes.includes(7)&&[6,12,14,25,43,50,52,66].includes(id))v+=.55
 if(tribes.includes(5)&&[13,41,42,48].includes(id))v+=.6
 if(tribes.includes(6)&&[0,54,58].includes(id))v+=.45
 if(tribes.includes(4)&&[13,29,37,64].includes(id))v+=.5
 if(venue===5&&[1,19,62].includes(id))v+=1.15
 if(venue===4&&[12,53,60,69].includes(id))v+=.65
 if(id===43)v+=venue===2||venue===4?1.25:-.45
 if(venue===3&&[23,26,28,53,60].includes(id))v+=.45
 return v
}
export function body(c,army=0){
 const a=c.a+(units[c.id].tribe===2?army:0),h=c.h,k=c.k
 return sqrt((a+.2)*(h+.2))*.72+.14*(a+h)+
   (k.includes('S')?a*.62+.45:0)+(k.includes('X')?a*.64:0)+
   (k.includes('D')?min(a,h)*.14:0)+(k.includes('R')?1+units[c.id].a*.65:0)+(k.includes('V')?10:0)
}
// Copy overwrites the receiver's body, including any existing investment.
// Only the donor's numbers transfer. The receiver keeps its own keywords.
export function copyDelta(c,donor,p){
 const m=c.gold?2:1
 const a=donor.a+(tribe(donor)===2?p.army:0)
 return body({id:c.id,k:c.k,a:min(9999,a*m),h:min(9999,donor.h*m)})-body(c,p.army)
}
function bestCopy(c,p){
 let gain=0
 for(const donor of p.board)if(donor!==c)gain=max(gain,copyDelta(c,donor,p))
 return gain
}
export function context(g,p,d,read){
 const b=p.board,r=p.round,t=p.tier,foe=g.scout?.[p.opponent]?.board||[]
 const style=styles[p.style%7],v=g.venue,health=p.hp+p.armor
 if(!read){
  read=scout(foe,r)
  read.enemy=0;read.peak=0;read.cleave=false
  for(const c of foe){read.enemy+=body(c);read.peak=max(read.peak,c.h);read.cleave ||= c.k.includes('X')}
 }
 const {enemy,peak,cleave}=read
 let force=0
 const types=Array(13).fill(0),copies=new Map(),has=new Set(),traits=new Set()
 const H=new Set(p.powers.map(c=>c.id))
 let shield=0,reborn=0,spawn=0,best=0,cry=0,finish=0,open=0,death=0,taunts=0
 for(const c of b){
  const y=body(c,p.army)
  force+=y;best=max(best,y);types[tribe(c)]++
  has.add(c.id)
  if(c.k.includes('T'))taunts++
  if(c.k.includes('S'))shield++
  if(c.k.includes('R')){reborn++;spawn++}
  for(const k of c.k)traits.add(k)
  for(const e of units[c.id].rules){
   if(e.op==='summon')spawn+=min(e.n||1,max(1,8-b.length))
   if(e.when==='play'&&e.op!=='repeatPlay')cry=max(cry,cryValue(c,p))
   if(e.when==='end'&&!e.op.startsWith('repeat'))finish=max(finish,endValue(c,p))
   if(e.when==='open'&&e.op!=='repeatOpen')open=max(open,openValue(c,p))
   if(e.when==='death'&&e.op!=='echoDeath')death=max(death,units[c.id].tier+1)
  }
 }
 for(const c of b.concat(p.hand))if(c.kind==='u'&&!c.gold)copies.set(c.id,(copies.get(c.id)||0)+1)
 const pairs=[...copies.values()].includes(2)
 const different=types.filter((n,i)=>n&&i!==9).length
 const danger=health<=12||health<=20&&enemy>force*.85
 const future=(danger?.95:r>=12?1.45:2.45)*(d===0?.54:d===1?.88:1)
 const coin=1.08+.44*(t-1)+.13*(p.shopA+p.shopH)
 let stock=0,food=0
 for(const c of p.shop)if(c.kind==='u'){stock++;food+=(c.a+c.h)/2}
 food=stock?food/stock:0
 const meals=b.reduce((n,c)=>n+units[c.id].rules.reduce((x,e)=>x+(e.op==='eat'&&e.when!=='play'&&e.when!=='sell'?(e.n||1):0),0),0)
 const actors=b.concat(p.powers)
 let reserve=0,hold=0
 for(const c of actors)for(const e of def(c).rules){
  if(e.count!=='hand'&&e.if!=='hand'&&e.if!=='twoHand')continue
  const amount=e.if==='twoHand'?2:e.cap||1
  reserve=max(reserve,amount)
  if(p.hand.length>amount)continue
  if(e.if==='twoHand'&&p.hand.length<2&&!p.gold&&!p.free)continue
  const rest=e.op==='eat'?food:e.op==='copyStats'?bestCopy(c,p)*.4:e.op==='spell'?1.7:0
  hold+=rest+(c.gold?2:1)*((e.h||0)+(e.a||0)+(e.op==='blast'?e.n:0))*.5*(e.to==='t3'?types[3]:1)*(e.permanent||e.when==='end'?1.5:1)
 }
 const s={p,d,b,r,t,H,meals,style,reserve,hold,v,health,enemy,peak,cleave,force,best,types,copies,pairs,has,shield,reborn,spawn,taunts,
   different,danger,future,coin,stock,food,cry,finish,open,death,traits,cast:0,roll:0,buy:0,ally:0,battlecry:0,sold:0,ate:0,
   read,small:0,wound:0,hunters:0,current:0,sink:0,souls:0,grafts:0,topTier:0,
   zero:0,one:0,ice:0,wave:0,slips:0,eggs:0,nursery:0,cheers:0,greets:0,diverse:0,
   sidePlay:false,sideCast:false,byTribe:null,dice:{rng:p.aiState}}
 prepare(s,actors)
 for(const c of actors){
  const list=def(c).rules
  for(let j=0;j<list.length;j++){
   const e=list[j]
   if(e.mark||!['cast','roll','sold','battlecry','ally','buy','ate'].includes(e.when))continue
   const meter=p.meters[c.uid*8+j]||0
   if(e.limit&&meter>=e.limit*(e.every||1))continue
   const n=(c.gold?2:1)/(e.every&&((meter+1)%e.every)?e.every:1)
   if(e.to==='sides'&&(e.when==='ally'||e.when==='battlecry'))s.sidePlay=true
   if(e.to==='sides'&&e.when==='cast')s.sideCast=true
   const score=n*impact(s,e,c)
   if(e.tribe!=null){
    const rewards=s.byTribe??={}
    const group=rewards[e.tribe]??={buy:0,ally:0,sold:0}
    group[e.when]+=score
   }else s[e.when]+=score
  }
 }
 return s
}
export const fuzz=(s,v)=>v*(1+(rand(s.dice)-.5)*[1.15,.34,.09][s.d])
export const cryValue=(c,p)=>{
 if(!hasRule(c,'play')||[111,201].includes(c.id))return 0
 const k=units[c.id].tier
 return (c.gold?2:1)*({38:9,104:3,108:5,117:30,128:8,135:9,137:23,164:18,206:(c.h+c.a)/2,237:12,239:11}[c.id]||k+1)
}
export const endValue=(c,p)=>hasRule(c,'end')&&![208,214,116,213].includes(c.id)?
 (c.gold?2:1)*({112:6,140:10,141:15,143:14,189:9,235:8,238:12}[c.id]||units[c.id].tier):0
export const openValue=(c,p)=>hasRule(c,'open')&&![89,200,212].includes(c.id)?
 (c.gold?2:1)*({44:18,69:13,84:2*p.board.length,88:12,92:10,95:15,191:min(12,p.casts)*p.board.length,205:9}[c.id]||units[c.id].tier):0

function keyValue(s,key,c){
 if(!key||!c||c.k.includes(key))return 0
 switch(key){
 case 'S':return .72*c.a+1
 case 'R':return .7*units[c.id].a+1+(hasRule(c,'death')?4:0)+s.has.has(70)*7
 case 'D':return c.a*(c.k.includes('X')?.65:.16)
 case 'T':return hasRule(c,'death')||c.k.includes('S')||s.H.has(49)?1:0
 case 'V':return max(1,(s.read.focus||s.peak)*.85-c.a)
 }
 return 0
}
export function targetScore(s,e,c){
 const {p,b,copies}=s
 const stats=body(c,p.army),tier=units[c.id].tier
 switch(e.op){
 case 'transform':return e.to==='stock'?2*tier-stats-20*(copies.get(c.id)||0):
  c.gold||copies.has(c.id)&&copies.get(c.id)>1?-100:tier+1.5-stats
 case 'transfer':return max(0,...b.map(o=>o===c?0:o.a))*.13*(c.k.includes('S')?1.6:1)
 case 'repeatPlay':case 'bounce':return cryValue(c,p)+s.battlecry+(e.op==='bounce'?s.ally:0)
 case 'repeatEnd':{
  let v=0
  for(const rule of units[c.id].rules){
   if(rule.when!=='end'||!allowed(rule,p)||rule.op.startsWith('repeat'))continue
   if(rule.op==='graft'){
    const gain=turnGains(p,c,rule)[0]
    if(gain)v+=(gain.a+gain.h)*.5
   }else v+=impact(s,rule,c)*(c.gold?2:1)
  }
  return v
 }
 case 'copy':return (copies.get(c.id)>1?10*s.coin:0)+tier+cryValue(c,p)
 case 'kin':return s.types[tribe(c)]+tier*.4
 case 'equalize':return Math.abs(c.a-c.h)/2
 }
 const a=e.a||0,h=e.h||0
 const mult=c.k.includes('X')?1.9:c.k.includes('S')?1.6:c.k.includes('D')?1.16:1
 return keyValue(s,e.key,c)+mult*(1+.2*(a-h)*(c.h-c.a)/(1+a+h)/(c.a+c.h+1))+.4*stats/(s.best+1)+.06*tier
}
export function aim(s,c){
 const opts=targets(s.p,c)
 if(!opts.length)return
 const e=def(c).rules.find(x=>['pick','otherPick','stock','sidesOfPick'].includes(x.to))
 let top=-Infinity,target
 for(const o of opts){
  const i=s.b.indexOf(o)
  const v=e.to==='sidesOfPick'?(i>0&&i<s.b.length-1?5:0):targetScore(s,e,o)
  if(v>top){top=v;target=o}
 }
 return target
}
export function impact(s,e,c,target){
 const {p,b,t,stock,food,coin}=s
 const n=e.n||1,l=b.length,a=e.a||0,h=e.h||0
 let count=1
 switch(e.to){
 case 'all':count=l;break
 case 'others':count=l-(b.includes(c)?1:0);break
 case 'sides':count=min(2,l-Number(b.includes(c)));break
 case 'sidesOfPick':case 'ends':case 'random2':count=min(2,l);break
 case 'different':count=s.different;break
 case 'taunts':count=s.taunts;break
 case 'shielded':count=s.shield;break
 case 'other':case 'left':case 'right':count=Number(l>Number(b.includes(c)));break
 case 'pick':case 'rear':case 'front':count=+!!l;break
 default:if(e.to?.[0]==='t'){
   const type=parseInt(e.to.slice(1),10)
   if(type>=0){
    count=s.types[type]
    if(!b.includes(c)&&tribe(c)===type&&!e.to.endsWith('other'))count++
   }
  }
 }
 switch(e.op){
 case 'buff':case 'grant':
  return count*((a+h)*.5+keyValue(s,e.key,target))*(e.count?scale(e,p,null):1)
 case 'eat':case 'absorb':
  if(s.d&&e.when==='play'&&p.shop.includes(c)){
   // A recruit cannot eat itself. Only its neighbors remain for a
   // Battlecry, and each subsequent meal consumes a different offer.
   if(stock<2)return 0
   const remaining=(stock*food-(c.a+c.h)*.5)/(stock-1)
   return min(stock-1,n*count)*(remaining+s.ate)
  }
  return min(stock,n*count)*(food+s.ate)
 case 'mealShare':return food
 case 'bank':return n*coin*(s.danger?.22:1.05)
 case 'money':return coin*n*1.25
 case 'coupon':return min(n,p.upgrade)*coin*(s.danger?.2:1.1)
 case 'refresh':return n*(s.roll+coin*.67)
 case 'freeBuy':return coin*3.4*n
 case 'shop':return (a+h)*.5*(e.lasting?s.future*2.2:.9)*(s.has.has(127)||s.has.has(141)?1.75:1)
 case 'unit':case 'findCry':case 'kin':return n*coin*(l<7?2.35:1.2)
 case 'scroll':return (1.75*coin+s.cast)*n
 case 'spell':return ((e.id===72?coin:1.35)+s.cast)*n
 case 'discover':return coin*(3.25+(e.higher||0)-(e.lower||0)*.55)
 case 'pairCopy':return s.pairs?coin*6:0
 case 'echoSpell':return p.lastCast!=null?s.cast+coin*2.1:0
 case 'randomStock':return min(n,stock)*(food+coin*.85)
 case 'blast':return n*(e.count?scale(e,p,null):1)*(e.to==='allFoes'||e.to==='enemies'?min(6,p.round):e.to==='randomFoes'?1.5:1)*.58
 case 'copy':case 'equalize':case 'transfer':case 'bounce':case 'repeatEnd':case 'repeatPlay':
   return target?targetScore(s,e,target):0
 case 'transform':return e.to==='stock'?1.4+(e.higher||0)*2:target?targetScore(s,e,target):0
 case 'shiftStats':return (c.a+c.h)*.5
 default:return 0
 }
}
export function magic(s,c){
 const info=def(c),target=aim(s,c)
 let v=c.kind==='s'?s.cast:0
 for(const e of info.rules){
   if(['pick','stock','sidesOfPick'].includes(e.to)&&!target)return -Infinity
   if(e.op==='coupon'&&s.t>=6)return -Infinity
   if(s.d===2&&e.op==='blast'&&e.to==='allFoes'&&s.read.armor&&!s.has.has(88)&&!s.H.has(35)&&
     !s.p.ahead.some(o=>o.action.to==='allFoes'))v+=min(3*s.coin,s.read.armor*s.coin*.85)
   if(e.op==='pairCopy'&&!s.pairs||e.op==='echoSpell'&&s.p.lastCast==null)return -Infinity
   if(e.op==='transform'){
     if(e.to==='pick'&&(targetScore(s,e,target)<=0||unit(s,target,true)>units[target.id].tier+1.6))return -Infinity
     if(e.to==='stock'&&(s.copies.get(target.id)>=2||s.p.gold<info.cost+3))return -Infinity
   }
   if(e.op==='bounce'&&!cryValue(target,s.p)&&!s.ally&&!s.cast&&info.rules.length===1)return -Infinity
   v+=impact(s,e,c,target)*(e.when==='next'&&!s.danger?.65:1)
 }
 return v
}
// The purchase bonus is spent on entry to the hand. Keep it separate
// so a sale decision can compare bodies without counting it twice.
function pairValue(s){
 return s.coin*(s.v===5||s.H.has(19)||s.H.has(62)?3:1.74)*s.style[3]
}
export function purchaseBonus(s,c){
 const n=s.copies.get(c.id)
 const pair=n===1||!n&&s.p.shop.some(o=>o!==c&&o.kind==='u'&&o.id===c.id)
 return s.buy+(s.byTribe?.[tribe(c)]?.buy||0)+(pair?pairValue(s):0)
}
// Recurring production and combat effects are distinct from the value
// already spent by a Battlecry. A keeper is rescored after each action.
export function unit(s,c,owned=false,projectPlay=false){
 const {b,t,p,future,has,coin,types,H}=s
 const id=c.id,u=units[id],l=b.length,m=c.gold?2:1
 const tribe=u.tribe
 let value=body(c,p.army),bonus=0
 for(const e of u.rules){
  if(e.mark){bonus+=markValue(s,c,e,owned);continue}
  const fx=impact(s,e,c)
  switch(e.when){
   case 'play':
    if(!owned)bonus+=e.op==='repeatPlay'?s.cry:e.op==='grant'?fx+max(0,...b.map(o=>keyValue(s,e.key,o))):fx
    break
   case 'sell':bonus+=fx*(owned?-.42:.5);break
   case 'end':
    if(e.if==='fourTypes'&&s.different+(tribe!==9&&!types[tribe])<4||e.if==='alone'&&l>+owned)break
    bonus+=future*(e.op==='repeatPlay'?s.cry*1.25:e.op==='repeatEnd'?s.finish:
      e.count==='hand'||e.if==='hand'||e.if==='twoHand'?max(fx,e.to==='t3'?max(1,types[3])*(e.a+e.h):1.2):e.op==='eat'?max(fx,2):fx)
    break
   case 'death':
    bonus+=e.op==='summon'?min(e.n,1.8)*(body(units[e.id])+(H.has(44)?2:0)+(has.has(18)?4:0)):
      e.op==='echoDeath'?s.death:e.op==='haunt'?3:e.op==='echoFallen'?e.n*3:
      e.op==='grant'?min(s.best*.35,coin*3):fx*.76
    break
   case 'open':
    bonus+=e.op==='copyStats'?bestCopy(c,p)*.85/m:e.op==='mirrorStats'?s.best*.78:
      e.op==='repeatOpen'?s.open*(e.to==='sides'?1.35:1):
      e.op==='copyKey'?s.traits.size*1.6:e.op==='grant'?fx+3:
      (e.count==='hand'?max(fx,(e.a+e.h||e.n||1)*.85):fx)*(e.permanent?future:1)
    break
   case 'cast':bonus+=fx*future*(.95+min(1.4,p.casts/s.r)+.7*(has.has(182)||has.has(189)||H.has(6)));break
   case 'roll':bonus+=fx*future*min(e.limit||4,s.r<5?.8:2.3);break
   case 'ally':case 'buy':case 'sold':case 'battlecry':
    bonus+=fx*future*(e.tribe!=null?.38+.22*types[e.tribe]:e.when==='battlecry'?.8:e.when==='sold'?1.2:1.65)/(e.every||1)
    break
   case 'ate':bonus+=fx*future*(.16+min(2,types[5]*.4));break
   case 'alliedDeath':bonus+=(e.op==='army'?types[2]*e.n*1.5:e.op==='inherit'?s.best*.4:fx)*min(e.limit||6,l*.5/(e.every||1))*(e.permanent?future:1);break
   case 'spawn':{
    // A living listener is needed for each trigger. A queued egg can
    // survive its parent but cannot trigger a defeated parent.
    const supply=s.spawn+(!owned&&u.mark?.op==='hatch'?min(l,u.mark.n):0)
    const triggers=min(e.limit||5,supply*.66,l*.68)
    // Later waves include tokens that cannot carry a permanent buff
    // into the next shop. Repeated effects also compete for vacancies.
    const lasting=e.permanent?(e.to==='self'?future:1+(future-1)*.55):1
    const crowd=e.to==='all'||e.to==='others'?1-min(.4,supply*.065):1
    bonus+=fx*(.18+triggers)*lasting*crowd
    break
   }
   case 'reborn':case 'shield':
    bonus+=fx*(.24+min(e.limit||5,(e.when==='shield'?s.shield:s.reborn)*.78))*(e.permanent?future:1)
    break
   case 'level':bonus+=t<6?fx*(s.danger?.15:.74):0;break
   case 'allyAttack':bonus+=e.op==='grant'?s.best*.72:fx*min(e.limit||4,(l-Number(owned))*.52)*(e.permanent?future:1);break
   case 'hurtAlly':bonus+=fx*min(e.limit||4,l*.42)*(e.permanent?future:1);break
   case 'hurt':bonus+=e.op==='summon'?2:fx*.65;break
   case 'attack':bonus+=fx*(u.k.includes('D')?1.7:1);break
   case 'kill':bonus+=fx*.63*future;break
  }
 }
 // Value extra triggers only when the board can actually supply them.
 // Body and baseline effects already include most of the card's value.
 if(s.d===2){
  const shield=c.k.includes('S')
  if(shield)value+=c.a*.25+.2
  if(c.k.includes('X'))value+=c.a*.4+1+min(5,s.read.swarm*.86)
  if(s.read.swarm>=3&&u.rules.some(e=>e.when==='open'&&e.op==='blast'&&e.to==='enemies'))value+=coin
  if(c.k.includes('R'))value+=u.a*.3
  if(c.k.includes('V'))value+=max(0,s.peak-c.a)*.5
  if(c.k.includes('D')&&c.k.includes('X'))value+=c.a*.6
  for(const e of u.rules){
   if(e.mark)continue
   if(e.op==='copyStats'&&e.if==='hand'&&!p.hand.some(o=>o!==c))bonus*=.55
   if(e.op==='mirrorStats'){
    // Stat transfers never copy the donor's keywords. A mirror can't
    // borrow from itself. The death trigger also needs a survivor.
    // Cap the premium at two Gold's worth. A huge donor can be killed
    // before the transfer, and the bonus vanishes after combat.
    let donor=0
    for(const ally of b)if(ally!==c)donor=max(donor,sqrt(ally.a*ally.h))
    if(e.when==='alliedDeath'){
     if(l-Number(owned)>=2)bonus+=min(donor*(shield?.35:.2),coin*2)
    }else if(e.when==='allyAttack')bonus+=min(donor*.33,coin*2)
   }
   if(e.op==='grant'&&e.key==='S'&&e.when==='death')bonus+=min(coin*3,s.best*.30)
   if(e.when==='shield'&&e.key==='S')bonus+=s.best*.1
   if(e.when==='ate')bonus+=future*min(2.6,s.meals)*impact(s,e,c)*.18
   if(e.op==='eat'&&e.when==='end')bonus+=future*min(6,(e.n||1)*(2+t*.48))*(s.meals<3?.25:.09)
   if(e.op==='shop'&&e.lasting)bonus+=future*(1+s.meals*.4)*(e.a+e.h)*.25
   if(e.when==='cast')bonus+=future*impact(s,e,c)*(.12+.08*types[7])
   if(e.when==='level'&&t<6)bonus+=(6-t)*coin*.15
   if(e.when==='end'&&['spell','scroll','echoSpell'].includes(e.op))bonus+=future*(.18+coin*.125)
   if(e.when==='roll')bonus+=min(8,impact(s,e,c))*.2
  }
  if(tribe===7&&has.has(184))bonus+=future*max(1,p.casts/s.r)*.25
  if(tribe===5&&has.has(132))bonus+=future*s.meals*.25
 }
 const n=s.copies.get(id)||0
 if(!owned){
  const group=s.byTribe?.[tribe]
  value+=s.ally+(group?.ally||0)+(hasRule(c,'play')?s.battlecry:0)
  if(!projectPlay&&p.shop.includes(c))value+=s.buy+(group?.buy||0)
  value+=support(s,c)
  if(c.gold&&!c.claimed||!c.gold&&n>=2&&!p.hand.includes(c))value+=coin*(6+2*(s.v===5)+3*(has.has(233)||H.has(62)))
  else if(!projectPlay&&((!c.gold&&n===1&&!p.hand.includes(c))||p.shop.some(o=>o!==c&&o.kind==='u'&&o.id===id)))
    value+=pairValue(s)
  if(tribe===3&&has.has(90))value+=min(3,p.hand.length+1)*units[90].rules[0].a*future
  if(tribe===3&&has.has(92))value+=2.5*future
  if(tribe===2&&has.has(63))value+=min(3,l)*future
  if(hasRule(c,'play')&&(has.has(116)||has.has(213)))value+=cryValue(c,p)*.92
  const arrivals=+c.k.includes('R')+u.rules.reduce((n,e)=>n+(e.op==='summon'?min(2,e.n):0),0)
  if(arrivals&&(has.has(18)||has.has(20)||has.has(8)||H.has(44)))value+=arrivals*(2+4*has.has(18)+7*has.has(20))
  if(c.k.includes('R')&&has.has(62))value+=l*.5*future
 }else if(n===2&&!c.gold){
  value+=coin*(s.danger?.68:1.6)
  if(p.shop.some(o=>o.kind==='u'&&o.id===id))value+=1000
 }
 if(owned&&s.byTribe?.[tribe])value-=min(.45*value,s.byTribe[tribe].sold*.48)
 if(tribe!==9){
  if(s.style[0].includes(tribe))value+=coin*.58
  if(types[tribe]>=2)value+=min(1.2,types[tribe]*.25)
  else if(!types[tribe]&&(has.has(235)||has.has(238)||has.has(323)||has.has(318)||has.has(317)||has.has(321)||H.has(5)))value+=2.7
 }
 if(c.k.includes('S')&&(has.has(41)||H.has(39)))value+=3
 if(c.k.includes('T')&&H.has(49))value+=2.4
 if(c.k.includes('R')&&(has.has(70)||H.has(46)))value+=5
 if(c.k.includes('X')&&s.d>=1)value+=2
 return value+m*bonus
}
