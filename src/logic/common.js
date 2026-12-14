import {units} from '../data/units.js'
import {spells} from '../data/spells.js'
import {heroes} from '../data/heroes.js'
import {bonus,has} from '../data/rules.js'
export {units,spells,heroes}
export const catalog={u:units,s:spells,h:heroes}
export const def=card=>card?catalog[card.kind||'u']?.[card.id]:undefined
export const tribe=c=>c&&c.kind==='u'?units[c.id].tribe:-1
export const rank=c=>def(c)?.tier||0
export const sameType=(a,b)=>tribe(a)===tribe(b)
export const hasRule=(c,k)=>has(def(c),k)
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
export const caps=x=>clamp(x,0,9999)
export const plus=(o,k)=>{if(!o.k.includes(k))o.k+=k}
export const remove=(o,k)=>o.k=o.k.replace(k,'')
export const prime=(p,r)=>[...new Set(p)].filter(r||Boolean)
export function incr(o,a,h){
 const a0=o.a,h0=o.h
 o.a=caps(a0+a)
 o.h=caps(h0+h)
 return [o.a-a0,o.h-h0]
}
export function hash(value){
 const s=String(value)
 let h=0x811c9dc5
 for(let i=0;i<s.length;i++){
   h=Math.imul(h^s.charCodeAt(i),16777619)
 }
 h=Math.imul(h^h>>>16,0x21f0aaad)
 h=Math.imul(h^h>>>15,0x735a2d97)
 return (h^h>>>15)>>>0
}
export function rand(r){
 let t=r.rng=(r.rng+0x6d2b79f5)>>>0
 t=Math.imul(t^t>>>15,t|1)
 t^=t+Math.imul(t^t>>>7,t|61)
 return ((t^t>>>14)>>>0)/4294967296
}
export const pick=(r,a)=>a.length?a[Math.floor(rand(r)*a.length)]:undefined
export function shuffle(r,a){
 const out=a.slice()
 for(let i=out.length-1;i>0;i--){
   const j=Math.floor(rand(r)*(i+1))
   ;[out[i],out[j]]=[out[j],out[i]]
 }
 return out
}
export function extreme(a,weight){
 let best,top=-Infinity
 for(const v of a){
   const w=weight(v)
   if(w>top){top=w;best=v}
 }
 return best
}
export const blankMinion=(id,uid,gold=false,held=0)=>{
 const {a,h,k}=units[id],m=gold?2:1
 return {kind:'u',uid,id,a:a*m,h:h*m,k,gold,held}
}
export const spellCard=(id,uid)=>({kind:'s',id,uid})
export const heroCard=(id,slot=0)=>({kind:'h',id,uid:-(slot+1)})
export const countTypes=board=>new Set(board.map(tribe).filter(n=>n>=0&&n!==9)).size
export const power=(c)=>Math.sqrt((c.a+.5)*(c.h+.5))*(1+.38*c.k.includes('S')+.28*c.k.includes('D')+.48*c.k.includes('X'))+(c.k.includes('V')?11:0)
export function allowed(e,p,who){
 if(e.tribe!=null&&tribe(who)!==e.tribe)return false
 if(e.mod&&p.round%e.mod)return false
 switch(e.if){
   case 'lost':return p.outcome===-1
   case 'won':return p.outcome===1
   case 'emptyHand':return !p.hand.length
   case 'hand':return !!p.hand.length
   case 'twoHand':return p.hand.length>=2
   case 'alone':return p.board.length===1
   case 'room':return p.board.length<7
   case 'fourTypes':return countTypes(p.board)>=4
   default:return true
 }
}
// Count effects against a single recruit turn or combat. An "every N" effect
// counts event occurrences. The cap restricts resolutions, not occurrences.
const meterKey=(c,j)=>c.uid*8+j
export function progress(meters,e,c,j){
 const count=meters[meterKey(c,j)]||0,step=e.every||1,limit=e.limit||0
 const fired=Math.floor(count/step),done=!!limit&&fired>=limit
 return {done,fired:done?limit:fired,limit,step,partial:count%step}
}
export function gate(meters,e,c,j){
 if(!e.every&&!e.limit)return true
 const key=meterKey(c,j)
 const i=meters[key]=(meters[key]||0)+1
 return !(e.every&&i%e.every)&&(!e.limit||i/(e.every||1)<=e.limit)
}
export function scale(e,p,c){
 let n=1
 switch(e.count){
  case 't3':n=p.board.filter(o=>tribe(o)===3).length;break
  case 'hand':n=p.hand.length;break
  case 'spells':n=p.casts;break
  case 'round':n=p.round;break
  case 'different':n=countTypes(p.board);break
  case 'tier':n=p.tier;break
 }
 return bonus(e,c?.gold)*Math.min(n,e.cap||999)
}
export function select(r,to,board,c,source,picked,pos,foes=[]){
 const result=x=>x?[x]:[]
 const where=board.indexOf(c),i=where<0?pos:where
 const left=board[i-1],right=board[i+(where<0?0:1)]
 switch(to){
  case 'pick':case 'otherPick':case 'stock':return result(picked)
  case 'source':return result(source)
  case 'self':return result(c)
  case 'all':return board.slice()
  case 'sides':return [left,right].filter(Boolean)
  case 'left':return result(left)
  case 'right':return result(right)
  case 'front':return result(board[0])
  case 'rear':return result(board.at(-1))
  case 'ends':return prime([board[0],board.at(-1)])
  case 'weak':return result(extreme(board,o=>-o.a-o.h))
  case 'strong':return result(extreme(board.filter(o=>o!==c),o=>o.a+o.h))
  case 'sidesOfPick':{const k=board.indexOf(picked);return k<0?[]:[board[k-1],board[k+1]].filter(Boolean)}
  case 'other':return result(pick(r,board.filter(o=>o!==c)))
  case 'others':return board.filter(o=>o!==c)
  case 'taunts':return board.filter(o=>o.k.includes('T'))
  case 'shielded':return board.filter(o=>o.k.includes('S'))
  case 'random2':return shuffle(r,board).slice(0,2)
  case 'different':{
   const types=new Set()
   return shuffle(r,board).filter(o=>{
    const t=tribe(o)
    if(t===9||types.has(t))return false
    types.add(t);return true
   })
  }
  case 'weakEnemy':return result(extreme(foes,o=>-o.h))
  case 'threat':return result(extreme(foes,o=>o.a))
  case 'enemies':case 'allFoes':return foes.slice()
  case 'frontEnemy':return result(foes[0])
  case 'rearEnemy':return result(foes.at(-1))
  case 'randomFoes':return shuffle(r,foes).slice(0,2)
  case 'enemy':return result(pick(r,foes))
  default:return to&&/^t\d/.test(to)?board.filter(o=>tribe(o)===parseInt(to.slice(1),10)&&(!to.endsWith('other')||o!==c)):[]
 }
}
export function effectOptions(e,p){
 if(e.to==='stock')return p.shop.filter(o=>o.kind==='u')
 if(e.to==='sidesOfPick')return p.board.length>1?p.board.slice():[]
 if(e.to!=='pick'&&e.to!=='otherPick')return []
 return p.board.filter(o=>{
   if(e.upTo&&rank(o)>e.upTo)return false
   const k={repeatPlay:'play',repeatEnd:'end'}[e.op]
   if(k)return hasRule(o,k)
   if(e.op==='copy'&&o.gold)return false
   return true
 })
}
