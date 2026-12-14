import {icon} from './icons.js'
import {art} from '../assets.js'
import {tribes} from '../data/glossary.js'
export const $=(s,parent=document)=>parent.querySelector(s)
export const $$=(s,parent=document)=>[...parent.querySelectorAll(s)]
export const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[c])
export const attr=(act,id)=>'data-act="'+act+'"'+(id!=null?' data-id="'+esc(id)+'"':'')
export function btn(act,label,cls='',id,extra=''){
 return '<button type="button" class="'+cls+'" '+attr(act,id)+' '+extra+'>'+label+'</button>'
}
export const hint=label=>'aria-label="'+esc(label)+'" data-hint="'+esc(label)+'"'
export const keyBtn=(act,ic,text,cls='')=>btn(act,icon(ic,23),'tool '+cls,null,hint(text))
export const line=(a,b,s)=>'<span class="kicker">'+(a||'')+'</span><b>'+b+'</b>'+(s?'<small>'+s+'</small>':'')
export const call=(act,label,cls='',id,extra='')=>btn(act,'<i></i><span>'+label+'</span>'+icon('arrow',31),'call '+cls,id,extra)
export const put=(x,y,w,h)=>'left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;'
export const center=(x,y,w,h)=>put(x-w/2,y-h/2,w,h)
export const rect=(v,e)=>({x:e.clientX/v.s,y:e.clientY/v.s})
export const preview=(key,cls='')=>'<img class="'+cls+'" draggable="false" alt="" src="'+art(key)+'">'
export const zero=(n,k=2)=>String(n).padStart(k,'0')
export const namesOf=(o,l)=>o.map(t=>t[l]).join(l?', ':'、')
export const rgba=(hex,opacity)=>'rgba('+parseInt(hex.slice(0,2),16)+','+parseInt(hex.slice(2,4),16)+','+parseInt(hex.slice(4),16)+','+opacity+')'
export const safeKind=(val,options,d)=>options.includes(val)?val:d
export function tribeRow(a,active,tip='',small=''){
 return '<div class="tribe-row '+small+'">'+(tip?'<span>'+tip+'</span>':'')+active.map(t=>btn('tribe','<i></i>'+tribes[t][a.l],'tribe-tag',t,'style="--tribe:#'+tribes[t][2]+'" '+hint(tribes[t][3+a.l]))).join('')+'</div>'
}
export function locationOf(el){
 const w=el.offsetWidth,h=el.offsetHeight
 let x=0,y=0
 while(el&&el.id!=='stage'){x+=el.offsetLeft;y+=el.offsetTop;el=el.offsetParent}
 return {x:x+w/2,y:y+h/2,w,h}
}
