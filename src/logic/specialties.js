import {def,rank,tribe,prime} from './common.js'

// Pure queries are shared with drag previews and the rival planner.
// A neutral guest is useful at the end of a circuit but never counts as a type.
export const printed=c=>def(c)?.mark
export const school=c=>printed(c)?.op||''
export function receiver(b,from){
 let i=from+1
 while(i<b.length&&school(b[i])==='circuit')i++
 return b[i]
}
export function arrival(p,c){
 const t=tribe(c)
 return t>=0&&t!==9&&!(p.greeted&(1<<t))
}
export function crystalOffers(shop,edge){
 const offers=shop.filter(o=>o.kind==='u')
 if(edge==='all')return offers
 if(edge==='ends')return prime([offers[0],offers.at(-1)])
 return edge==='right'?offers.slice(-1):offers.slice(0,1)
}
export function turnGains(p,c,e,board=p.board,closing=p.gold,next=false){
 const m=c.gold?2:1,hero=c.kind==='h',i=board.indexOf(c)
 const right=hero?board.at(-1):board[i+1],left=hero?board[0]:board[i-1]
 const gain=(card,a,h,donor)=>card?[{card,a:a*m,h:h*m,donor}]:[]
 switch(e.op){
  case 'dues':
   return closing===0?gain(hero?board[0]:c,e.a,e.h):closing===1?gain(right,e.otherA,e.otherH):[]
  case 'graft':{
    if(!left||!right)return []
    const n=Math.min(e.cap,rank(left))
    return gain(right,e.axis==='h'?0:n,e.axis==='a'?0:n,left)
  }
  case 'crystal':return p.frozen?crystalOffers(p.shop,e.edge).map(card=>({card,a:m*e.n,h:m*e.n})):[]
  case 'tide':{
    const turn=p.turnCasts+Number(next)
    if(turn<1||turn>4)return []
    return turn%2?gain(board[0],e.a,0):gain(board.at(-1),0,e.h)
  }
  case 'circuit':return gain(receiver(board,i),e.a,e.h)
  case 'slip':return gain(board[i+1],e.a,e.h)
  default:return []
 }
}

