// The game object is passed through to tavern commands. Evaluators only
// inspect this seat, the venue, the enabled tribes and last public scout.
import {rand,def,extreme,hasRule,tribe} from './common.js'
import {canPlay,canBuy,canPower,canMarket,play,choose,ability,level,roll,freeze,sell,buy,market,cost} from './tavern.js'
import {context,unit,magic,aim,heroScore,body,fuzz,cryValue,purchaseBonus} from './ai/evaluate.js'
import {setRecipients,bankIce,attackUse,healthUse} from './ai/specialties.js'
import {arrival,school} from './specialties.js'
import {deployment,beforeCast,afterLevel,latePower} from './ai/timing.js'
import {funding,secureTriple,trade} from './ai/trades.js'
import {formation} from './ai/formation.js'
const {min,max}=Math

export function draft(g,choices,level=1,style=0,seed=0){
 const dice={rng:seed}
 return extreme(choices,id=>heroScore(id,g.tribes,g.venue,style)+rand(dice)*[8,5,3.5][level])
}
function resolve(g,s){
 const p=s.p,q=p.pending[0]
 const selection=extreme(q.options,c=>{
  if(q.kind!=='power')return fuzz(s,unit(s,c))
  let score=heroScore(c.id,g.tribes,g.venue,p.style,true)
  if(s.d){
   switch(school(c)){
    case 'hunt':score+=Math.min(2,s.wound);break
    case 'circuit':score+=s.sink;break
    case 'soul':score+=Math.min(2,s.spawn*.55);break
    case 'trail':score+=Math.min(2,p.hand.length*.5+s.reserve*.3);break
    case 'graft':score+=s.topTier*.35;break
    case 'dues':score+=s.one?.8:.2;break
    case 'crystal':score+=s.meals?1.6:.45;break
    case 'tide':score+=Math.min(2,p.casts/s.r);break
    case 'slip':score+=s.taunts?.9:.1;break
    case 'hatch':score+=Math.min(2,s.nursery);break
    case 'rally':score+=s.small*.45;break
    case 'welcome':score+=s.different*.38;break
   }
  }
  return fuzz(s,score)
 })
 return choose(g,p,q.options.indexOf(selection))
}
function position(s,c){
 const {b,p}=s
 const e=def(c).rules.find(x=>x.when==='play')
 const local=e&&['left','right','sides'].includes(e.to)
 if(!local&&(!s.d||!s.sidePlay))return b.length
 const v=o=>!o?0:e?.op==='repeatPlay'?cryValue(o,p):1+body(o)*.05+o.k.includes('X')+o.k.includes('S')
 let top=-1,pos=0
 for(let i=0;i<=b.length;i++){
  let n=local?(e.to==='right'?0:v(b[i-1]))+(e.to==='left'?0:v(b[i])):0
  if(s.d&&s.sidePlay){
   // Price the actual post-insertion neighbors for each live host.
   const line=b.slice()
   line.splice(i,0,c)
   for(let j=0;j<line.length;j++){
    const host=line[j]
    if(host===c)continue
    const rules=def(host).rules
    for(let k=0;k<rules.length;k++){
     const r=rules[k]
     if(r.to!=='sides'||r.tribe!=null&&r.tribe!==tribe(c))continue
     if(r.when!=='ally'&&!(r.when==='battlecry'&&hasRule(c,'play'))&&!(r.when==='welcome'&&arrival(p,c)))continue
     if(r.limit&&p.meters[host.uid*8+k]>=r.limit)continue
     for(const o of [line[j-1],line[j+1]])if(o)n+=(r.a*attackUse(o)+r.h*healthUse(o))*(host.gold?1:.5)
    }
   }
  }
  if(n>top){top=n;pos=i}
 }
 return pos
}
function upgrade(s){
 const {p,r,t,v,danger,b,H}=s
 if(t>=6||p.gold<p.upgrade)return false
 if(!p.upgrade)return true
 if(t===1)return r>=2
 const deadline=[0,2,5,7,9,11][t]+(s.d===0?1:0)
 const strong=b.length>=min(7,r)&&s.force>=s.enemy
 const ahead=(strong&&s.style[2]>=1||v===4||v===3&&[2,5,8].includes(r)||H.has(41)||s.has.has(204))
 if(danger&&!strong&&p.upgrade>2&&!s.has.has(204))return false
 if(b.length<min(4,r-2)&&p.gold-p.upgrade<3)return false
 return r>=deadline-+ahead||p.upgrade<=2
}
// With the last slot at stake, a random minion can shut down trading.
// Spells that cycle out, targeted buffs and guaranteed triples still work.
function clogsHand(s,c){
 if(s.p.hand.length<8||s.b.length<7)return false
 for(const e of def(c).rules){
  if(e.op==='copy')return (s.copies.get(aim(s,c)?.id)||0)<2
  if(['unit','kin','randomStock','discover'].includes(e.op))return true
 }
 return false
}
function step(g,s,rolls){
 const {p,b,coin}=s
 if(p.pending.length)return resolve(g,s)
 if(s.H.has(42)&&!p.meters[-8*(p.powers.findIndex(c=>c.id===42)+1)]&&s.stock&&!p.frozen)return freeze(g,p)
 const full=b.length===7
 let weak=-1,floor=Infinity
 if(full||p.gold===2)for(let i=0;i<b.length;i++){
  const v=unit(s,b[i],true)
  if(v<floor){weak=i;floor=v}
 }
 if(s.d&&secureTriple(g,s,weak,floor))return true
 const up=upgrade(s)
 let winner=-Infinity,act
 const offer=(v,f)=>{if(v>winner){winner=v;act=f}}
 for(let i=0;i<p.hand.length;i++){
  const c=p.hand[i]
  if(s.d&&up&&afterLevel(c))continue
  if(c.kind==='u'){
   const score=unit(s,c)
   // A modest downgrade can restore a trading slot. Do not sacrifice a
   // major investment simply to dispose of a weak recruit.
   const slack=p.hand.length===10?min(coin*2,max(0,floor*.18)):0
   if(full&&score+slack<floor+.2&&!(c.gold&&!c.claimed))continue
   if(up&&c.gold&&!c.claimed)continue
   if(!c.gold&&p.hand.length<=s.reserve&&b.length>=5&&score<s.hold*1.45&&!s.has.has(131))continue
   const host=s.d&&school(c)==='welcome'&&p.hand.some(o=>o!==c&&arrival(p,o))
   offer(80+deployment(s,c,score)+(host?40:0),()=>full?sell(g,p,weak):play(g,p,i,position(s,c),aim(s,c)?.uid))
  }else if(canPlay(p,i)){
   const v=magic(s,c)
   if(!Number.isFinite(v)||v<=0&&p.hand.length<8)continue
   // A held spell may power several Dragons. A coin that closes a
   // purchase or an upgrade is usually worth spending immediately.
   const covers=c.id===72&&(p.gold===2||p.gold+1===p.upgrade)
   if(!covers&&p.hand.length<=s.reserve&&v<s.hold*1.6&&!s.has.has(131))continue
   // Spend simple spells before opening another delivery. A two-card
   // delivery into one slot can lose a card and leave the hand blocked.
   const delivery=clogsHand(s,c)
   // Save the better of several simple buffs for a turn-end echo.
   const echo=s.d&&(s.has.has(187)||s.has.has(210))&&def(c).rules[0].op==='buff'
   offer((delivery?1:53)+(echo?-v*.5:v),()=>{
    const setup=s.d&&!up?beforeCast(s,c):-1
    if(setup>=0)return buy(g,p,setup)
    setRecipients(g,s,c)
    return play(g,p,i,b.length,aim(s,c)?.uid)
   })
  }
 }
 if(act)return act()
 if(up){
  if(s.d&&p.upgrade>=2){
   const clock=p.powers.findIndex(c=>c.id===60)
   if(clock>=0&&canPower(p,clock))return ability(g,p,clock)
  }
  return level(g,p)
 }
 const tax=full?max(0,floor-coin-s.sold):0
 let keep=false,picks=0,tripleWait=false
 const expert=s.d===2
 const line=s.d&&funding(s,weak,floor)
 // Closing checks the final wallet only. A free refresh, a free power
 // and a purchase that preserves a single coin need no opportunity cost.
 const bank=s.d&&p.gold===1?max(0,s.one-s.zero):0
 // Reserve the first purchase before spending on refresh triggers.
 if(expert&&(p.free||p.gold>0&&b.length>0)&&s.roll>0)offer(s.roll*1.08-(p.free?0:bank),()=>roll(g,p))
 const hot=expert&&s.meals&&s.food>0
 // An early permanent shop buff also applies to each subsequent meal.
 // Bank a guaranteed third copy before any random removal or refresh.
 const boosts=expert&&s.H.has(48)?p.powers.findIndex(c=>c.id===48):-1
 if(boosts>=0&&p.gold>=4&&canPower(p,boosts)&&!s.danger)offer(10+s.meals,()=>ability(g,p,boosts))
 for(let i=0;i<p.shop.length;i++){
   const c=p.shop[i],u=c.kind==='u',price=cost(p,c)
   const compare=u&&s.d&&(line||full)
   const landing=compare||u&&full&&p.hand.length>=8?unit(s,c,false,true):0
   let v=u?(compare?landing+purchaseBonus(s,c):unit(s,c))-tax:magic(s,c)
   const triple=u&&s.copies.get(c.id)>=2
   if(triple&&p.gold<price)tripleWait=true
   // A pair premium and buy triggers can win the bid without ever
   // clearing the actual replacement threshold once the card is held.
   if(full&&p.hand.length>=8&&!triple){
    if(u?landing<floor+.2:clogsHand(s,c))continue
   }
   const pair=u&&s.copies.get(c.id)===1
   if(line&&u&&!triple){
    // Compare against the teammate actually sold. Ignore a pair premium
    // on a card that must immediately replace the lost body.
    const net=landing-line.loss+min(coin,s.sold*.5)
    const margin=full?(s.danger?1:1.9):1.4
    if(net>coin*margin)offer(net*.55,()=>trade(g,s,line,c))
   }
   if(s.d&&full&&u&&!triple&&!pair&&p.gold>=price&&p.hand.length<8&&
     p.hand.length>=s.reserve&&v>0&&landing<floor+.2&&s.buy<price*coin)continue
   if(pair&&full&&p.hand.length<=4&&!s.danger)v=max(v,coin*2.4*s.style[3])
   if(expert&&u&&full&&v<=coin-s.sold&&!triple&&!p.gift)continue
   if(expert&&!u&&s.cast)v+=s.cast*.35
   if(hot&&!u&&def(c).rules[0].op==='shop')v+=s.meals*2
   const merit=v/max(1,price)
   if(!b.length&&!u&&p.gold-price<3)continue
   if(triple||merit>coin*(u?2.4:2.2))keep=true
   if(u&&v>=coin*1.75)picks++
   if(!canBuy(p,i))continue
   const threshold=(u&&!full?(p.gold<=3?.12:.56):p.gold<=price&&s.roll<coin?.57:1)*(expert&&p.gold>=4?1.7:1)
   if(merit>=coin*threshold||triple||!price)offer(fuzz(s,merit+v*.13)+(triple?15:0)-(price?bank:0),()=>buy(g,p,i))
 }
 for(let i=0;i<p.market.length;i++){
   if(!canMarket(p,i)||clogsHand(s,p.market[i]))continue
   const v=magic(s,p.market[i])
   if(v>coin)offer(fuzz(s,v*.68),()=>market(g,p,i))
 }
 for(let i=0;i<p.powers.length;i++){
   if(s.d&&latePower(p.powers[i])||!canPower(p,i)||clogsHand(s,p.powers[i]))continue
   if(!b.length&&p.gold-def(p.powers[i]).cost<3)continue
   const c=p.powers[i],price=def(c).cost,v=magic(s,c)
   if(!price&&def(c).rules[0].to==='stock'&&v>0)return ability(g,p,i,aim(s,c)?.uid)
   if(expert&&p.gold===3&&price&&p.round<=6&&v<5&&winner>0)continue
   if(v>price*coin*(p.gold===price?.25:.78))offer(fuzz(s,v/max(1,price)+v*.1)-(price?bank:0),()=>{
     setRecipients(g,s,c)
     return ability(g,p,i,aim(s,c)?.uid)
   })
 }
 if(tripleWait&&s.d&&!(act&&winner>s.roll*1.08))return false
 if(bank>0&&winner<=0&&bank>s.roll+(s.meals>s.stock?coin:0))return p.free?roll(g,p):false
 if(act)return act()
 if(!s.d&&weak>=0&&p.gold===2&&picks&&p.hand.length<10&&((full&&floor<=coin*4)||p.round===3&&floor<4||keep&&floor<coin*3))return sell(g,p,weak)
 if(s.d&&s.ice&&p.gold<3&&!p.free&&!s.roll&&bankIce(s,full?floor:0))return false
 if(keep&&p.gold<3&&!s.roll&&!p.free&&!s.meals)return false
 if(hot&&p.gold<3&&s.stock>=s.meals&&s.food>s.t+1.65+(p.shopA+p.shopH)*.5)return false
 if(p.hand.length===10&&!s.roll){
  // With no draw space the only purchasable card must immediately
  // merge a pair that includes a held copy. Limit speculative searches.
  const canMerge=s.pairs&&p.hand.some(o=>o.kind==='u'&&!o.gold&&s.copies.get(o.id)===2)
  if(!canMerge||rolls>=2||p.gold<max(0,3-p.discount)+Number(!p.free)&&!p.gift)return false
 }
 if(p.free||p.gold)return roll(g,p)
 return false
}
export function recruit(g,p,level=g.difficulty){
 if(p.place)return
 const initialRolls=p.stats.rolled
 let read
 for(let i=0;i<96;i++){
   const s=context(g,p,level,read)
   read=s.read
   const done=!step(g,s,p.stats.rolled-initialRolls)
   p.aiState=s.dice.rng
   if(done)break
 }
 while(p.pending.length){
   const s=context(g,p,level,read)
   if(!resolve(g,s))break
   p.aiState=s.dice.rng
 }
 const s=context(g,p,level,read)
 const floor=s.b.length===7?min(...s.b.map(c=>unit(s,c,true))):0
 const keep=bankIce(s,floor)||p.shop.some(c=>{
   if(c.kind==='s')return !clogsHand(s,c)&&magic(s,c)>s.coin*cost(p,c)*2.8
   const n=s.copies.get(c.id)
   if(n===2)return true
   const pair=n===1||p.shop.some(o=>o!==c&&o.kind==='u'&&o.id===c.id)
   return unit(s,c)-floor>s.coin*(pair&&!s.danger&&(s.r>2||s.H.has(19)||s.v===5)?3.45:7)
 })
 if(p.frozen!==keep)freeze(g,p)
 if(s.d)for(let i=0;i<p.powers.length;i++){
  const c=p.powers[i]
  if(latePower(c)&&canPower(p,i))ability(g,p,i,aim(s,c)?.uid)
 }
 formation(g,s)
}
