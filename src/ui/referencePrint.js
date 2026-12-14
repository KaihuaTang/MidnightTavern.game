// Use the same stock, fittings, glyphs and stat colours as the live board.
// Page images stay local so browsing a long guide cannot evict a live match.
import {portrait} from '../assets.js'
import {blankMinion} from '../logic/common.js'
import {face} from '../scene/prints.js'
import {$$} from './dom.js'

export function print(id,gold=false){
 return '<span aria-hidden="true" class="ref-print" data-unit="'+id+'" '+(gold?'data-gold':'')+
  '><img alt="" draggable="false" src="'+portrait('u',id)+'"></span>'
}
export function mountPrints(root,l,cards=[]){
 $$('.ref-print',root).forEach((node,i)=>{
   const c=cards[i]??blankMinion(+node.dataset.unit,i,'gold' in node.dataset)
   const img=node.firstElementChild
   function mount(){
     if(!node.isConnected)return
     node.append(face({c,zone:'show',damaged:c.h<=0},l,1.25,img))
     img.hidden=true
   }
   if(img.complete&&img.naturalWidth)mount()
   else img.onload=mount
 })
}
