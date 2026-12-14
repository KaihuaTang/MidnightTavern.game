import {units,spells,heroes,def,heroCard,spellCard,blankMinion,rand,shuffle,pick,extreme,clamp,incr,plus,rank,tribe,hasRule,select,allowed,gate,scale,effectOptions} from './common.js'
import {prices,shopSize,copies,types} from '../data/glossary.js'
import {arrival,turnGains} from './specialties.js'
import {isTarget} from '../data/rules.js'

// Markets draw from a common finite pool. held tracks physical copies, so
// selling a magically created copy cannot manufacture extra stock.
export function makePool(tribes){
 return units.map(u=>!u.token&&(u.tribe===9||tribes.includes(u.tribe))?copies[u.tier]:0)
}
export function seat(i,hero,rng,nick=0,style=0){
 return {i,hero,nick,style,rng,serial:i*1000000+1,powers:[heroCard(hero)],used:[],
   armor:heroes[hero].armor,hp:30,tier:1,upgrade:prices[1],round:0,
   gold:0,bank:0,free:0,discount:0,gift:0,shop:[],frozen:false,hand:[],board:[],
   pending:[],market:[],meters:{},ahead:[],shopA:0,shopH:0,army:0,
   outcome:null,casts:0,turnCasts:0,greeted:0,lastCast:null,place:0,stats:{bought:0,sold:0,rolled:0,leveled:0,played:0,triple:0,spells:0,powers:0,discover:0,meals:0,wins:0,ties:0,losses:0,damage:0,peak:0},
   history:[],after:[],recent:[],aiState:rng^0x3fc76df1}
}
export const worth=p=>p.hp+p.armor
export function release(g,card){
 if(card?.held>0&&card.kind==='u'&&!units[card.id].token){
  g.pool[card.id]+=card.held
  card.held=0
 }
}
export function releaseAll(g,p){
 for(const list of [p.hand,p.board,p.shop,...p.pending.map(o=>o.options)])for(const c of list)release(g,c)
}
const take=(g,p,id)=>{
 if(!(g.pool[id]>0))return null
 g.pool[id]--
 return blankMinion(id,p.serial++,false,1)
}
const weights=[[],[100],[46,54],[25,35,40],[16,23,30,31],[12,17,21,25,25],[9,12,16,19,22,22]]
const tiers=Array.from({length:7},(_,t)=>units.filter(o=>!o.token&&o.tier===t).map(o=>o.id))
function pickTier(p,max){
 let n=rand(p)*100
 for(let j=0;j<max;j++)if((n-=weights[max][j])<0)return j+1
 return max
}
function offer(g,p,tier,test){
 const list=tiers[tier]
 if(!list)return null
 let total=0
 for(const id of list)if(g.pool[id]&&(!test||test(id)))total+=g.pool[id]
 if(!total)return null
 let n=rand(p)*total
 for(const id of list){
  if(g.pool[id]&&(!test||test(id))&&(n-=g.pool[id])<0)return take(g,p,id)
 }
 return null
}
function randomCard(g,p,limit=p.tier,test){
 const t=pickTier(p,limit)
 let c=offer(g,p,t,test)
 if(!c){
   for(let i=limit;i>=1&&!c;i--)if(i!==t)c=offer(g,p,i,test)
 }
 return c
}
const stockCard=(g,p)=>{
 const c=randomCard(g,p)
 if(c)incr(c,p.shopA,p.shopH)
 return c
}
export const randomSpell=(p,tier=pickTier(p,p.tier))=>spellCard(10*(tier-1)+Math.floor(rand(p)*10),p.serial++)
function refill(g,p,keep=false){
 if(!keep){
  for(const c of p.shop)release(g,c)
  p.shop=[]
 }
 const cards=p.shop.filter(c=>c.kind==='u')
 const magic=p.shop.find(o=>o.kind==='s')
 const n=shopSize[p.tier]-cards.length
 for(let j=0;j<n;j++){
   const c=stockCard(g,p)
   if(c)cards.push(c)
 }
 p.shop=[...cards,magic||randomSpell(p)]
 p.frozen=false
}
export function setShop(g,p,ids,spell){
 for(const c of p.shop)release(g,c)
 p.shop=ids.map(id=>take(g,p,id)).filter(Boolean)
 if(spell!=null)p.shop.push(spellCard(spell,p.serial++))
}
export function owned(p,id){
 return p.hand.concat(p.board).filter(c=>c.kind==='u'&&c.id===id&&!c.gold)
}
const canFit=(p,c)=>p.hand.length<10||(c?.kind==='u'&&!c.gold&&p.hand.some(o=>o.kind==='u'&&o.id===c.id&&!o.gold)&&owned(p,c.id).length>=2)
const live=p=>p&&!p.place&&!p.pending.length
export const cost=(p,c)=>c?.kind==='s'?spells[c.id].price:p.gift?0:Math.max(0,3-p.discount)
export const rollPrice=p=>p.free?0:1
export const canBuy=(p,i)=>!!(live(p)&&p.shop[i]&&p.gold>=cost(p,p.shop[i])&&canFit(p,p.shop[i]))
export const targets=(p,card)=>{
 const rule=def(card)?.rules.find(e=>isTarget(e)&&['play','use','next'].includes(e.when))
 return rule?effectOptions(rule,p):[]
}
const stock=p=>p.shop.filter(o=>o.kind==='u')
const pairs=p=>{
 const seen=new Map()
 for(const o of p.board.concat(p.hand)){
   if(o.kind!=='u'||o.gold)continue
   if(seen.has(o.id))seen.set(o.id,o)
   else seen.set(o.id,null)
 }
 return [...seen.values()].filter(Boolean)
}
function validUse(p,c,afterSpend=0){
 for(const e of def(c).rules){
  if(isTarget(e)&&!effectOptions(e,p).length)return false
  if(['eat','absorb','randomStock'].includes(e.op)&&!stock(p).length)return false
  if(e.op==='pairCopy'&&!pairs(p).length)return false
  if(e.op==='echoSpell'&&p.lastCast==null)return false
  if(e.op==='coupon'&&(p.tier>=6||!p.upgrade))return false
  if(['unit','copy','kin','echoSpell','scroll','discover','randomStock','pairCopy','bounce'].includes(e.op)&&p.hand.length-afterSpend>=10)return false
  if(e.op==='transfer'&&p.board.length<2)return false
 }
 return true
}
export const canPower=(p,i=0)=>{
 const h=p.powers[i],info=def(h)
 return !!(live(p)&&h&&!p.used.includes(i)&&info.cost>=0&&p.gold>=info.cost&&validUse(p,h))
}
export const canPlay=(p,i)=>{
 const c=p.hand[i]
 return !!(live(p)&&c&&(c.kind==='u'?p.board.length<7:validUse(p,c,1)))
}
export const canMarket=(p,i)=>!!(live(p)&&p.market[i]&&p.gold>=2&&p.hand.length<10)
const notify=(g,p,type,card,extra)=>{
 if(g.notes&&p.i===0)g.notes.push({type,uid:card?.uid,id:card?.id,kind:card?.kind,...extra})
}
function begin(g,p){if(g.notes&&p.i===0)g.notes.length=0}
const unique=(p,identity)=>p.board.concat(p.shop).find(c=>c.uid===identity)
function plusCard(g,p,c,a,h,e){
 const changes=incr(c,a,h)
 if(e?.key)plus(c,e.key)
 notify(g,p,'buff',c,{a:changes[0],h:changes[1],k:e?.key||''})
}
function merge(g,p,id,depth){
 const all=owned(p,id)
 if(all.length<3)return
 const three=all.slice(0,3)
 const u=units[id],gold=blankMinion(id,p.serial++,true,0)
 const consumed=[]
 for(const c of three){
   consumed.push(c.uid)
   p.hand=p.hand.filter(o=>o!==c)
   p.board=p.board.filter(o=>o!==c)
   incr(gold,Math.max(0,c.a-u.a),Math.max(0,c.h-u.h))
   for(const k of c.k)plus(gold,k)
   gold.held+=c.held
   // Carry effects such as a temporary Shield into the merged minion.
   for(const b of p.ahead)if(b.uid===c.uid)b.uid=gold.uid
 }
 p.hand.push(gold)
 p.stats.triple++
 if(g.venue===5)p.gold+=2
 notify(g,p,'triple',gold,{used:consumed,card:{...gold}})
 trigger(g,p,'triple',gold,depth+1)
}
export function receive(g,p,c,depth=0){
 if(!c)return false
 if(!canFit(p,c)){
   notify(g,p,'full',c)
   release(g,c)
   return false
 }
 p.hand.push(c)
 notify(g,p,'draw',c)
 if(c.kind==='u'&&!c.gold)merge(g,p,c.id,depth)
 return true
}
export function discover(g,p,tier,filters){
 const limit=clamp(tier,1,6)
 const options=[]
 for(let i=0;i<3;i++){
  const card=offer(g,p,limit,id=>!options.some(x=>x.id===id)&&(!filters||filters(id)))
  if(card)options.push(card)
 }
 if(options.length){p.pending.push({kind:'discover',tier:limit,options});notify(g,p,'discover',null,{tier:limit})}
}
function useMeal(g,p,to,n,depth){
 for(const target of to){
  for(let j=0;j<n;j++){
   const c=pick(p,stock(p))
   if(!c)return
   p.shop.splice(p.shop.indexOf(c),1)
   release(g,c)
   p.stats.meals++
   notify(g,p,'eat',target,{from:c.uid})
   plusCard(g,p,target,c.a,c.h)
   trigger(g,p,'ate',target,depth+1,{meal:c})
  }
 }
}
// A repeated effect never repeats another repeater. This also keeps two
// adjacent mirror cards finite without changing any ordinary Battlecry.
const repeats=new Set(['repeatEnd','repeatPlay'])
function invoke(g,p,c,when,depth,info={}){
 if(depth>12)return
 const rules=def(c).rules
 for(let j=0;j<rules.length;j++){
   const e=rules[j]
   if(e.when!==when||!allowed(e,p,info.source)||!gate(p.meters,e,c,j))continue
   if(info.repeated&&repeats.has(e.op))continue
   apply(g,p,c,e,depth,info)
 }
}
function trigger(g,p,when,source,depth=0,extra){
 if(depth>12)return
 const actors=p.powers.concat(p.board)
 for(const c of actors){
   if(c===source&&(when==='ally'||when==='welcome'))continue
   if(c.kind==='u'&&!p.board.includes(c))continue
   if(c===source&&when==='battlecry')continue
   invoke(g,p,c,when,depth,{source,...extra})
 }
}
function apply(g,p,c,e,depth,info){
 const m=scale(e,p,c)
 if(!m)return
 const amount=(e.n||1)*m
 const chosen=(info.picked&&unique(p,info.picked.uid))||(isTarget(e)?pick(p,effectOptions(e,p).filter(t=>t!==c)):null)
 const to=select(p,e.to,p.board,c,info.source,chosen,info.pos??0)
 const first=to[0]
 const give=card=>receive(g,p,card,depth+1)
 const mult=fn=>{for(let j=0;j<amount;j++)fn(j)}
 if(e.when==='next'){
  p.ahead.push({action:{...e},uid:chosen?.uid,source:{kind:c.kind,id:c.id,uid:c.uid}})
  notify(g,p,'ahead',c,{target:chosen?.uid})
  return
 }
 switch(e.op){
   case 'dues':case 'crystal':case 'graft':case 'tide':
     for(const {card,a,h,donor} of turnGains(p,c,e,p.board,info.closing)){
       plusCard(g,p,card,a,h)
       notify(g,p,'signature',c,{op:e.op,to:card.uid,a,h,donor:donor?.uid})
     }
     break
   case 'welcome':
     for(const t of to)if(p.board.includes(t)){
       plusCard(g,p,t,e.a*m,e.h*m)
       notify(g,p,'signature',c,{op:e.op,to:t.uid,a:e.a*m,h:e.h*m})
     }
     break
   case 'grant':case 'buff':
     for(const t of to)plusCard(g,p,t,(e.a||0)*m,(e.h||0)*m,e)
     break
   case 'money':p.gold+=amount;notify(g,p,'coin',c,{n:amount});break
   case 'bank':p.bank+=amount;break
   case 'refresh':p.free+=amount;break
   case 'discount':p.discount+=amount;break
   case 'freeBuy':p.gift+=amount;break
   case 'coupon':p.upgrade=Math.max(0,p.upgrade-amount);break
   case 'spell':mult(()=>give(spellCard(e.id,p.serial++)));break
   case 'scroll':mult(()=>give(randomSpell(p,e.low?pickTier(p,Math.min(p.tier,e.low)):undefined)));break
   case 'echoSpell':if(p.lastCast!=null)mult(()=>give(spellCard(p.lastCast,p.serial++)));break
   case 'unit':{
     const test=e.type>=0?id=>units[id].tribe===e.type:null
     mult(()=>give(e.tier?offer(g,p,e.tier,test):randomCard(g,p,Math.max(1,p.tier-(e.below?1:0)),test)))
     break
   }
   case 'shop':
     for(const o of stock(p))plusCard(g,p,o,e.a*m,e.h*m)
     if(e.lasting){p.shopA+=e.a*m;p.shopH+=e.h*m}
     break
   case 'eat':useMeal(g,p,to,amount,depth);break
   case 'mealShare':if(first&&first!==info.source&&info.meal)plusCard(g,p,first,info.meal.a*m,info.meal.h*m);break
   case 'absorb':if(first)mult(()=>{const o=pick(p,stock(p));if(o)plusCard(g,p,first,o.a,o.h)});break
   case 'repeatEnd':case 'repeatPlay':
     for(const t of to){
       if(t===c)continue
       const timing=e.op==='repeatEnd'?'end':'play'
       if(!hasRule(t,timing))continue
       mult(()=>{
         if(!p.board.includes(t))return
         notify(g,p,'repeat',t)
         invoke(g,p,t,timing,depth+1,{repeated:true})
         if(timing==='play')trigger(g,p,'battlecry',t,depth+1)
       })
     }
     break
   case 'findCry':
     mult(()=>give(randomCard(g,p,p.tier,id=>units[id].rules.some(k=>k.when==='play'))))
     break
   case 'discover':
     mult(()=>discover(g,p,e.tier||p.tier+(e.higher||0)-(e.lower||0)))
     break
   case 'pairCopy':{
     mult(()=>{const pair=pick(p,pairs(p));if(pair)give(blankMinion(pair.id,p.serial++))})
     break
   }
   case 'kin':if(first)mult(()=>give(randomCard(g,p,p.tier,id=>units[id].tribe===tribe(first))));break
   case 'copy':if(first)mult(()=>give(blankMinion(first.id,p.serial++)));break
   case 'shiftStats':
     if(first)plusCard(g,p,first,c.a*m,c.h*m)
     break
   case 'equalize':
     if(first){const top=Math.max(first.a,first.h);plusCard(g,p,first,top-first.a,top-first.h)}
     break
   case 'transfer':{
     if(!first)break
     const friend=extreme(p.board.filter(o=>o!==first),o=>o.a)
     if(friend)plusCard(g,p,first,Math.ceil(friend.a/4),0)
     break
   }
   case 'randomStock':
     for(const o of shuffle(p,stock(p)).slice(0,amount)){
       p.shop.splice(p.shop.indexOf(o),1);give(o)
     }
     break
   case 'bounce':if(first&&p.board.includes(first)&&p.hand.length<10){
      p.board.splice(p.board.indexOf(first),1)
      give(first)
    }
    break
   case 'transform':{
     if(!first)break
     const tier=clamp(rank(first)+(e.higher||0),1,6)
     // A board transform can complete a triple without freeing a hand slot.
     // Keep legal replacements available, including pairs held partly in hand.
     const blocked=new Set()
     if(p.hand.length>=10&&p.board.includes(first)){
       const seen=new Set()
       for(const o of p.board)if(!o.gold){
         if(seen.has(o.id))blocked.add(o.id)
         seen.add(o.id)
       }
     }
     const next=offer(g,p,tier,id=>id!==first.id&&!blocked.has(id))
     if(!next)break
     release(g,first)
     if(p.shop.includes(first))incr(next,p.shopA,p.shopH)
     const arr=p.shop.includes(first)?p.shop:p.board
     arr[arr.indexOf(first)]=next
     notify(g,p,'transform',next,{from:first.uid})
     if(arr===p.board)merge(g,p,next.id,depth+1)
     break
   }
   case 'seer':discover(g,p,p.tier+1);break
   default:throw Error('Unknown tavern effect '+e.op)
 }
}


export function recruitStart(g,p){
 p.round=g.round
 p.meters={}
 p.turnCasts=0;p.greeted=0
 p.used=[]
 p.gold=Math.min(10,2+p.round)+p.bank
 p.bank=0;p.gift=0;p.discount=0
 p.free=(g.venue===5&&p.round>=7)?1:0
 if(p.round>1)p.upgrade=Math.max(0,p.upgrade-1)
 refill(g,p,p.frozen)
 p.market=[]
 // Combat drops are delivered with the next shop. They never change the
 // lineup whose battle is still being shown.
 for(const id of p.after)receive(g,p,spellCard(id,p.serial++))
 p.after=[]
 if(g.venue===1&&p.round===5&&p.powers.length===1){
   const options=shuffle(p,heroes.map(h=>h.id).filter(id=>id!==p.hero)).slice(0,3).map(id=>heroCard(id,1))
   p.pending.push({kind:'power',options})
 }
 if(g.venue===2&&[4,8,12].includes(p.round)){
   p.market=shuffle(p,spells.slice(60,72)).slice(0,3).map(s=>spellCard(s.id,p.serial++))
 }
 if(g.venue===3&&[3,6,9].includes(p.round))discover(g,p,p.tier)
 trigger(g,p,'start',null)
}
export function recruitEnd(g,p){
 if(p.place||p.pending.length)return false
 const closing=p.gold
 trigger(g,p,'end',null)
 trigger(g,p,'closing',null,0,{closing})
 return true
}
export function buy(g,p,i){
 if(!canBuy(p,i))return false
 begin(g,p)
 const c=p.shop[i]
 p.gold-=cost(p,c)
 p.shop.splice(i,1)
 if(c.kind==='u'){
   if(p.gift>0)p.gift--
   else p.discount=0
 }
 p.stats.bought++
 notify(g,p,'buy',c)
 if(c.kind==='u')trigger(g,p,'buy',c)
 receive(g,p,c)
 return true
}
export function roll(g,p){
 if(!live(p)||p.gold<rollPrice(p))return false
 begin(g,p)
 if(p.free>0)p.free--
 else p.gold--
 p.stats.rolled++
 refill(g,p)
 notify(g,p,'roll')
 trigger(g,p,'roll',null)
 return true
}
export function freeze(g,p){
 if(!live(p)||(!p.shop.length&&!p.frozen))return false
 begin(g,p)
 p.frozen=!p.frozen
 notify(g,p,p.frozen?'freeze':'thaw')
 if(p.frozen)trigger(g,p,'freeze',null)
 return true
}
export function level(g,p){
 if(!live(p)||p.tier>=6||p.gold<p.upgrade)return false
 begin(g,p)
 p.gold-=p.upgrade
 p.tier++
 p.upgrade=prices[p.tier]
 p.stats.leveled++
 notify(g,p,'level',null,{n:p.tier})
 if(g.venue===4)receive(g,p,randomSpell(p,p.tier))
 trigger(g,p,'level',null)
 return true
}
export function sell(g,p,i){
 if(!live(p)||!p.board[i])return false
 begin(g,p)
 const o=p.board.splice(i,1)[0]
 release(g,o)
 p.gold++
 p.stats.sold++
 notify(g,p,'sell',o)
 invoke(g,p,o,'sell',0,{pos:i})
 trigger(g,p,'sold',o)
 return true
}
export function move(g,p,from,to){
 if(!live(p)||!p.board[from]||!Number.isInteger(to)||to<0||to>=p.board.length||from===to)return false
 begin(g,p)
 const o=p.board.splice(from,1)[0]
 p.board.splice(to,0,o)
 notify(g,p,'move',o)
 return true
}
function getTarget(p,c,id){
 const valid=targets(p,c)
 if(!valid.length)return null
 return valid.find(o=>o.uid===id)||false
}
export function play(g,p,i,pos=p.board.length,targetUid=null){
 if(!canPlay(p,i)||!Number.isInteger(pos)||pos<0||pos>p.board.length)return false
 const c=p.hand[i]
 const picked=getTarget(p,c,targetUid)
 if(picked===false)return false
 begin(g,p)
 p.hand.splice(i,1)
 if(c.kind==='s'){
   p.stats.spells++;p.casts++;p.turnCasts++
   notify(g,p,'spell',c,{target:picked?.uid})
   invoke(g,p,c,'use',0,{picked})
   invoke(g,p,c,'next',0,{picked})
   p.lastCast=c.id
   trigger(g,p,'cast',c)
 }else{
   p.board.splice(pos,0,c)
   p.stats.played++
   notify(g,p,'play',c,{pos,target:picked?.uid})
   if(c.gold&&!c.claimed){
    c.claimed=true
    discover(g,p,p.tier+1)
   }
   if(hasRule(c,'play')){
     invoke(g,p,c,'play',0,{picked,pos})
     trigger(g,p,'battlecry',c)
   }
   trigger(g,p,'ally',c)
   if(arrival(p,c)){
      p.greeted|=1<<tribe(c)
      trigger(g,p,'welcome',c)
   }
 }
 return true
}
export function ability(g,p,slot=0,targetUid=null){
 if(!canPower(p,slot))return false
 const c=p.powers[slot],picked=getTarget(p,c,targetUid)
 if(picked===false)return false
 begin(g,p)
 p.used.push(slot)
 p.gold-=heroes[c.id].cost
 p.stats.powers++
 notify(g,p,'skill',c,{target:picked?.uid})
 invoke(g,p,c,'use',0,{picked})
 invoke(g,p,c,'next',0,{picked})
 return true
}
export function market(g,p,index){
 if(!canMarket(p,index))return false
 begin(g,p)
 const c=p.market[index];p.market=[]
 p.gold-=2
 notify(g,p,'special',c)
 receive(g,p,c)
 return true
}
export function choose(g,p,index){
 const decision=p.pending[0]
 const c=decision?.options[index]
 if(!c||p.place)return false
 begin(g,p)
 p.pending.shift()
 if(decision.kind==='power'){
   p.powers.push(c)
   // Start-of-turn powers join the current turn once. Existing powers do
   // not fire twice, and the chosen hero's starting armor is not inherited.
   notify(g,p,'power',c)
   invoke(g,p,c,'start',0)
 }else{
   for(const o of decision.options)if(o!==c)release(g,o)
   p.stats.discover++
   notify(g,p,'choose',c)
   receive(g,p,c)
 }
 return true
}

