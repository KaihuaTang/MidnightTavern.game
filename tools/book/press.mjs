import {icon} from '../../src/ui/icons.js'
import {units,heroes,spells,venues,tribes,words} from '../../src/logic/game.js'
import {describe} from '../../src/data/text.js'
export {icon,units,heroes,spells,venues,tribes,words,describe}
export const number=(n,p=2)=>String(n).padStart(p,'0')
export const pages=[]
export function page(zh,en,family,html,cls='',sub=false){
   const n=pages.length+1
   pages.push({n,id:'p'+n,title:zh+'  /  '+en,zh,en,family,html,cls,sub})
}
export const jump=(to,label,cls='')=>'<a class="'+cls+'" href="https://midnight.invalid/#p'+to+'">'+label+'</a>'
export const big=(z,e)=>'<h2>'+z+'<small>'+e+'</small></h2>'
export const pair=(z,e,cls='')=>'<div class="copy '+cls+'"><p lang="zh">'+z+'</p><p lang="en">'+e+'</p></div>'
export const slash='<span class="slash"></span>'
export const mark='<span class="emblem">'+'<svg aria-hidden="true" class="station-mark" width="34" height="34" viewBox="0 0 72 72" fill="none">'+
 '<path stroke="currentColor" stroke-width="3.5" d="M36 6a30 30 0 0 1 24.5 47.3L66 62H6l5.5-8.7A30 30 0 0 1 36 6Z"/>'+
 '<path fill="currentColor" fill-rule="evenodd" d="M31 3h10v10H31zM11 33v6H3v-6zm58 0v6h-8v-6zM31 27l10 0 9-9-1 16q5 9-3 15l10 10h-7l-9-7h-8l-9 7h-7l10-10q-8-6-3-15l-1-16zm-5 9q1 7 8 6-2-5-8-6zm20 0q-1 7-8 6 2-5 8-6zM34 15v7h4v-7zM17 51l-3 4-3-4 3-4zm44 0l-3 4-3-4 3-4z"/>'+
 '<path d="M26 59h20v6H26z" fill="currentColor"/></svg>'+'</span>'
export const lead=(z,e)=>pair(z,e,'lead')
export const code=n=>n.kind.toUpperCase()+'-'+number(n.id+1,3)
export const art=(key,cls='',style='')=>'<img src="art/'+key+'.jpg" class="'+cls+'" style="'+style+'" alt="">'
export const port=(d,cls='')=>art(({s:'spells',u:'units',h:'heroes'})[d.kind]+'/'+number(d.id,3),cls)
export const punch=(head,detail,text='',label='')=>'<div class="punch"><strong>'+head+'</strong><b>'+detail+'</b><span>'+text+'</span><small>'+label+'</small></div>'
export const panel=(...rows)=>'<div class="panels">'+rows.join('')+'</div>'
export const shot=(key,zh='',en='',extra='',cls='')=>'<figure class="capture '+cls+'"><div class="image"><img alt="" src="stills/'+key+'.jpg">'+extra+'</div>'+((zh||en)?'<figcaption><b>'+zh+'</b><span>'+en+'</span></figcaption>':'')+'</figure>'
export const rule='<div class="rule"></div>'
export const note=(z,e,sym='spark',link=0)=>'<aside>'+icon(sym,32)+pair(z,e)+(link?jump(link,'P. '+number(link)+' '+icon('arrow',20),'cross'):'')+'</aside>'
export const rows=(data,cls='')=>'<div class="rows '+cls+'">'+data.map(([zh,en,z,e,tag],i)=>'<section class="row"><div class="digit">'+(tag??number(i+1))+'</div><div>'+big(zh,en)+pair(z,e)+'</div></section>').join('')+'</div>'
export const duo=(a,b)=>'<div class="duo">'+a+b+'</div>'
export const label=(zh,en)=>'<p class="bar"><b>'+zh+'</b><small>'+en+'</small></p>'
export const mast=(n,id)=>'<div class="callsign">'+number(n,3)+'<i></i>'+id+'</div>'
export const gallery=(list,cls='')=>'<div class="portraits '+cls+'">'+list.map(d=>'<div>'+port(d)+'<small>'+code(d)+'</small></div>').join('')+'</div>'
export const picture=(key,caption='',detail='',cls='')=>'<figure class="pic '+cls+'">'+art(key)+(caption||detail?'<figcaption>'+caption+'<span>'+detail+'</span></figcaption>':'')+'</figure>'
export const face=(d,z,e)=>'<section class="face"><div>'+port(d)+'<div class="serial">'+code(d)+'</div></div><div><div class="foliotag">'+(d.kind==='u'?tribes[d.tribe][0]+'  /  '+tribes[d.tribe][1].toUpperCase()+'   ·   '+d.a+' / '+d.h:d.kind==='s'?d.tier?'TIER 0'+d.tier+'   /   '+d.price+' G':'FOXFIRE FAIR   /   2 G':'30 HP   /   '+d.armor+' ARMOR  ·  '+(d.cost<0?'PASSIVE':d.cost+' G'))+'</div>'+big(...d.name)+(d.title?'<div class="ability">'+art('powers/'+number(d.id,3))+'<b>'+d.title[0]+'</b><em>'+d.title[1]+'</em></div>':'')+pair(describe(d,0,false,false).replaceAll('\n',''),describe(d,1,false,false).replaceAll('\n',' '),'exact')+(z?pair(z,e,'tactic'):'')+'</div></section>'
export const table=(data,cls='')=>'<table class="'+cls+'"><tbody>'+data.map(line=>'<tr>'+line.map((item,i)=>i===0?'<th>'+item+'</th>':'<td>'+item+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
export const scales=(...list)=>'<div class="scale-row">'+list.map(([n,z,e])=>'<div><b>'+n+'</b><div><strong>'+z+'</strong><small>'+e+'</small></div></div>').join('')+'</div>'
export function render(o){
 const {n,zh,en,family,html,cls}=o
 if(cls==='cover'||cls==='after')return '<div class="page dark '+cls+'">'+html+'</div>'
 const front='<header>'+mark+'<b>MIDNIGHT TAVERN</b><small>MT   /   79</small><span></span><small>'+family+'   /   '+number(n)+'</small></header>'
 const title='<div class="pagetitle"><h1>'+zh+'</h1><h3>'+en+'</h3></div>'
 const foot='<footer>'+jump(1,slash+'<b>零时酒馆</b>&nbsp; MIDNIGHT TAVERN')+jump(2,'目录 &nbsp;/&nbsp; INDEX')+jump(n+1,number(n)+' &nbsp; / &nbsp; '+number(pages.length)+icon('arrow',16))+'</footer>'
 return '<div class="page '+cls+'">'+front+title+'<article>'+html+'</article>'+foot+'</div>'
}


