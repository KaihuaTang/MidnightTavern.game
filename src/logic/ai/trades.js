import {def,progress,units} from '../common.js'
import {ability,buy,canBuy,canPower,cost,play,sell} from '../tavern.js'
import {aim,context,unit} from './evaluate.js'
import {setRecipients} from './specialties.js'

// The first purchase puts the missing pair in hand. On the next decision
// the ordinary third-copy check runs, even if the hand just reached ten.
// A gift is consumed before a discount, and only one discount is available.
function match(s){
 const {p,b,copies}=s
 if(!copies.size||p.hand.length>=10||p.gold<6&&!p.gift&&!p.discount)return -1
 const second=p.gift>1?0:p.gift?Math.max(0,3-p.discount):3
 for(let i=0;i<p.shop.length-1;i++){
  const c=p.shop[i]
  if(c.kind!=='u'||copies.get(c.id)!==1||cost(p,c)+second>p.gold)continue
  if(b.length===7&&!s.has.has(c.id))continue
  for(let j=i+1;j<p.shop.length;j++){
   const o=p.shop[j]
   if(o.kind==='u'&&o.id===c.id&&canBuy(p,i))return i
  }
 }
 return -1
}

const onSale=units.map(u=>u.rules.find(e=>e.when==='sell'))
// Only count certain proceeds. No speculative rolls, draws or meals.
// A sale that eats the desired recruit, fills the hand, or breaks a
// visible pair cannot finance a reliable line.
export function funding(s,weak,floor,third=false){
 const {b,p}=s
 if(!b.length||!s.stock||p.gold>=3||p.gift||p.hand.length>=8)return
 const price=Math.max(0,3-p.discount)
 if(p.gold>=price)return
 let refund=1
 // Ordinary trades price passive sale rewards in the bid. Commit
 // that refund as cash only when it finishes a guaranteed triple.
 if(third)for(const h of p.powers){
  const e=def(h).rules[0]
  if(e.when==='sold'&&e.op==='money'&&!progress(p.meters,e,h,0).done)refund+=e.n
 }
 let best
 for(let i=0;i<b.length;i++){
  const c=b[i]
  const effect=onSale[c.id]
  if(effect?.op==='eat'||!c.gold&&s.copies.get(c.id)===2)continue
  const amount=(effect?.n||1)*(c.gold?2:1)
  const direct=refund+(effect?.op==='money'?amount:0)
  const coins=effect?.op==='spell'&&effect.id===72?amount:0
  if(p.gold+direct+coins<price)continue
  const loss=i===weak?floor:unit(s,c,true)
  if(loss>=s.coin*4&&!s.pairs&&b.length<7)continue
  if(!best||loss<best.loss)best={i,loss,needed:Math.max(0,price-p.gold-direct)}
  if(i===weak)break
 }
 return best
}
export function trade(g,s,line,c){
 const {p}=s
 if(!sell(g,p,line.i))return false
 for(let n=0;n<line.needed&&p.gold<cost(p,c);n++){
  const i=p.hand.findIndex(o=>o.kind==='s'&&o.id===72)
  if(i<0)return true
  setRecipients(g,context(g,p,s.d,s.read),p.hand[i])
  if(!play(g,p,i))return true
 }
 const i=p.shop.indexOf(c)
 if(canBuy(p,i))buy(g,p,i)
 return true
}


// Secure a visible completion before a level, refresh or random meal.
// With a full hand, the first third copy on display may not fit, so
// inspect each offer before falling back to a power or sale.
export function secureTriple(g,s,weak,floor){
 const {p}=s
 if(s.pairs){
  let third
  for(let i=0;i<p.shop.length;i++){
   const c=p.shop[i]
   if(c.kind!=='u'||s.copies.get(c.id)!==2)continue
   if(canBuy(p,i))return buy(g,p,i)
   third??=c
  }
  for(let i=0;i<p.powers.length;i++){
   const power=p.powers[i],op=def(power).rules[0].op
   if(op==='pairCopy'&&canPower(p,i))return ability(g,p,i)
   if(op==='copy'&&canPower(p,i)){
    const target=aim(s,power)
    if(target&&s.copies.get(target.id)===2)return ability(g,p,i,target.uid)
   }
  }
  if(third&&p.gold<cost(p,third)){
   // Spend a held voucher or enough Coins before selling a teammate.
   let i=p.hand.findIndex(o=>o.kind==='s'&&o.id===17)
   if(i<0&&p.gold+p.hand.filter(o=>o.kind==='s'&&o.id===72).length>=cost(p,third))
    i=p.hand.findIndex(o=>o.kind==='s'&&o.id===72)
   if(i>=0){
    setRecipients(g,s,p.hand[i])
    return play(g,p,i)
   }
   const voucher=p.shop.findIndex((o,j)=>o.kind==='s'&&o.id===17&&canBuy(p,j))
   if(voucher>=0)return buy(g,p,voucher)
   const sale=funding(s,weak,floor,true)
   if(sale&&sale.loss<s.coin*4)return trade(g,s,sale,third)
  }
 }
 const pair=match(s)
 return pair>=0&&buy(g,p,pair)
}
