import {def,hasRule,tribe} from '../common.js'
import {canBuy,cost} from '../tavern.js'
import {unit} from './evaluate.js'

// Reorder eligible cards only. When there is just one vacancy the better
// keeper wins, even if the weaker recruit would enable an extra trigger.
export function deployment(s,c,score){
 const {p,b}=s
 if(!s.d||p.hand.length<2||b.length>5)return score
 let follow=false
 for(const o of p.hand){
  if(o===c||o.kind!=='u')continue
  for(const e of def(c).rules){
   if(e.tribe!=null&&e.tribe!==tribe(o))continue
   if(e.when==='ally'||e.when==='battlecry'&&hasRule(o,'play'))return score+40
   if(e.when!=='play')continue
   if(e.to==='others'||e.to==='different'&&!s.types[tribe(o)]&&tribe(o)!==9||
     e.op==='repeatPlay'&&hasRule(o,'play')||
     e.to==='pick'&&(!b.length||e.key==='S'&&!o.k.includes('S')&&o.k.includes('X')))follow=true
  }
 }
 return follow?score*.15:score
}

// A simple held spell can wait for an affordable spell listener. Check
// the best alternative body too. Never spend the price of a planned level
// or model any potential roll. The hand is rescored after the purchase.
export function beforeCast(s,c){
 const {p,b}=s
 if(b.length>=7||p.hand.length>=8||!s.stock||p.gold<3&&!p.gift&&!p.discount)return -1
 const e=def(c).rules[0]
 if(!['buff','grant','money','blast'].includes(e.op))return -1
 if(!p.shop.some(o=>o.kind==='u'&&hasRule(o,'cast')))return -1
 let at=-1,best=0,other=0
 for(let i=0;i<p.shop.length;i++){
  const o=p.shop[i]
  if(o.kind!=='u'||!canBuy(p,i))continue
  const score=unit(s,o)
  if(hasRule(o,'cast')){
   if(score>best&&score>=s.coin*cost(p,o)){at=i;best=score}
  }else other=Math.max(other,score)
 }
 return best+s.coin>=other?at:-1
}

export function afterLevel(c){
 return def(c).rules.some(e=>e.op==='discover'&&!e.tier&&['play','use'].includes(e.when))
}

// A combat-only keyword can be assigned after the last trade. Its target
// may otherwise be sold or transformed before the combat ever begins.
export function latePower(c){
 const e=def(c).rules[0]
 return !def(c).cost&&e.when==='next'&&e.to==='pick'
}
