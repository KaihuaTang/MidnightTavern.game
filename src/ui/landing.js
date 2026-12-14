import {art,portrait} from '../assets.js'
import {btn,call,esc,keyBtn,tribeRow,hint,zero} from './dom.js'
import {icon,coin} from './icons.js'
import {heroes,venues} from '../logic/game.js'
import {describe} from '../data/text.js'
const label=(a,zh,en)=>a.l?en:zh
export function hud(a){
 const t=(z,e)=>label(a,z,e)
 const fs=!!document.fullscreenElement
 return '<div class="bar-right">'+
  btn('language',icon('language',22)+(a.l?'中文':'EN'),'lang tool',null,hint(t('切换到英文','Switch to Chinese')))+
  keyBtn('audio',a.prefs.mute?'mute':'audio',a.prefs.mute?t('开启声音','Enable sound'):t('静音','Mute'))+
  (!document.fullscreenEnabled?'':keyBtn('screen',fs?'restore':'fullscreen',fs?t('退出全屏','Exit full screen'):t('全屏','Full screen')))+
  keyBtn('settings','settings',t('设置','Settings'))+'</div>'
}
import {count} from '../foyer/deck.js'
export function stationCrest(size=56){
 return '<svg aria-hidden="true" class="station-mark" width="'+size+'" height="'+size+'" viewBox="0 0 72 72" fill="none">'+
 '<path stroke="currentColor" stroke-width="3.5" d="M36 6a30 30 0 0 1 24.5 47.3L66 62H6l5.5-8.7A30 30 0 0 1 36 6Z"/>'+
 '<path fill="currentColor" fill-rule="evenodd" d="M31 3h10v10H31zM11 33v6H3v-6zm58 0v6h-8v-6zM31 27l10 0 9-9-1 16q5 9-3 15l10 10h-7l-9-7h-8l-9 7h-7l10-10q-8-6-3-15l-1-16zm-5 9q1 7 8 6-2-5-8-6zm20 0q-1 7-8 6 2-5 8-6zM34 15v7h4v-7zM17 51l-3 4-3-4 3-4zm44 0l-3 4-3-4 3-4z"/>'+
 '<path d="M26 59h20v6H26z" fill="currentColor"/></svg>'
}
export function logotype(l=0){
 return '<h1 class="terminal-title">'+(l?
   '<em>MIDNIGHT</em><em>TAVERN</em><small>零 时 酒 馆<i></i></small>':
   '<em>零时</em><em>酒馆</em><small>MIDNIGHT TAVERN<i></i></small>')+'</h1>'
}
const sub=(act,ico,t)=>btn(act,icon(ico,22)+t,'ticket-link')

// Two mechanical pictograms for the projection and reading desks. Their
// moving parts share the button's hover, focus and press states.
const spool=`<g class="spool">
  <circle r="10" fill="#eee8d7" stroke="#100f0e" stroke-width="1.6"/>
  <path d="M0-6V6M-6 0H6" stroke="#212327" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 11.9"/>
  <circle r="1.7" fill="#b02d20"/>
</g>`
const projector=`<svg aria-hidden="true" viewBox="0 0 60 56">
  <defs><linearGradient id="projector-ray"><stop stop-color="#fff6b0"/><stop offset="1" stop-color="#ffb764" stop-opacity="0"/></linearGradient></defs>
  <path d="M12 12h23l2 16H10Z" fill="#b8aa90"/>
  <g transform="translate(13 13)">${spool}</g><g transform="translate(35 13)">${spool}</g>
  <path d="M12 45h23l4 7H9Z" fill="#ae9d84"/>
  <path d="M7 23h31l3 3v17l-3 3H7l-3-3V26Z" fill="#ef3926" stroke="#191514" stroke-width="1.6"/>
  <path d="M7 25h31M9 43h27" stroke="#ffae80"/>
  <path d="M18 27.5v14l12-7Z" fill="#fff6dd"/>
  <path d="M41 30h4l8-5h2v19h-2l-8-5h-4Z" fill="#e6d8be"/>
  <path d="M45 30v9M53 26v17" stroke="#8d795b" stroke-width="2"/>
  <path class="projector-light" d="M55 26l56-25v60L55 43Z" fill="url(#projector-ray)"/>
</svg>`
const handbook=`<svg aria-hidden="true" viewBox="0 0 60 56">
  <g transform="translate(15 5)">
    <path d="M3 0h30v44H2q-6 0-6-6V6Q-4 0 3 0Z" fill="#ac291d"/>
    <path d="M1 3h30v39H1a3 3 0 0 1 0-6Z" fill="#e6d7b8"/>
    <path d="M0 39h30" stroke="#a08b67"/>
    <path d="M20 38h7v11l-3.5-3-3.5 3Z" fill="#ff4c31"/>
    <path d="M1 2h30v34H1Z" fill="#fff2d8"/>
    <path d="M6 10h19" stroke="#cf3424" stroke-width="4"/>
    <path d="M6 17h19M6 22h19M6 27h12" stroke="#685345" stroke-width="2"/>
    <g class="book-cover">
      <path d="M0 0h33v36H0Z" fill="#f53d2c"/>
      <path d="M1 1h31v34H1" fill="none" stroke="#ff9970"/>
      <path d="M4 0v36" stroke="#af2318" stroke-width="2"/>
      <g transform="translate(8 7) scale(.86)" color="#fff4dd">${icon('cat')}</g>
    </g>
  </g>
</svg>`
export function home(a){
 const t=(z,e)=>label(a,z,e),saved=a.canReturn()
 const resume=saved?a.ar.active():null
 const passenger=resume&&heroes[resume.players[0].hero]?.name?.[a.l]
 const boarding=passenger?'<small class="resume-run">'+t('第 '+resume.round+' 回合','Turn '+resume.round)+' · '+esc(passenger)+'</small>':''
 const bar=btn('spread',icon('left',21),'prev',-1,hint(t('上一组','Previous spread')))+
 '<b class="spread-pos">01</b><div class="spread-progress" aria-hidden="true"></div><span>'+zero(count)+'</span>'+
 btn('spread',icon('chevron',21),'next',1,hint(t('下一组','Next spread')))
 return '<div class="station-sign">'+stationCrest()+'<div>NIGHT LINE<small>TICKET OFFICE &nbsp;//&nbsp; 79</small></div></div>'+
   '<div class="station-menu'+(saved?' continuing':'')+'">'+
   '<div class="shift-tag"><i></i>STATION 79 <b>/</b> '+t('末班列车','LAST TRAIN')+'</div>'+logotype(a.l)+
   '<div class="start-grid">'+
   call(saved?'resume':'new',saved?t('继续对局','Resume game')+boarding:t('开始对局','Play'),'big')+
   btn('story','<span>'+icon('book',23)+t('剧情模式','Story mode')+'</span>'+(a.story?.trip.stamp?'<small class="trip-total">'+zero(a.story.trip.stamp)+' / 12</small>':'')+icon('chevron',20),'station-story')+
   '<div class="station-links">'+sub('library','cards',t('图鉴','Cards'))+sub('learn','help',t('新手教学','Tutorial'))+sub('guide','info',t('玩法指南','Guide'))+
   (saved?btn('new',icon('plus',21)+t('新对局','New game'),'resume-alt'):'')+'</div></div></div>'+
   '<div class="cinema-links">'+btn('trailer',projector+t('宣传片','Trailer'),'',null,'aria-haspopup="dialog"')+
   btn('manual',handbook+t('说明书','Manual'),'',null,'aria-haspopup="dialog"')+'</div>'+
   '<div class="station-caption" aria-live="polite"></div><div class="spread-counter">'+bar+'</div>'+
   '<div class="station-footer"><div class="print-info"><i></i>MT–79&nbsp;&nbsp; // &nbsp;&nbsp;V.3.1</div>'+
   '<div>'+sub('records','history',t('战绩与回放','Match history'))+'<s></s>'+btn('credits',t('制作名单','Credits'),'ticket-link')+'</div></div>'
}
export const levels=[['休闲','Casual'],['标准','Standard'],['专家','Expert']]

import {focal} from '../data/focal.js'
export function heroCard(a,id,i,chosen){
 const h=heroes[id],l=a.l,copy=describe(h,l,false,false).replaceAll('\n',' ')
 const name=h.name[l],skill=h.title[l],short=copy.length<(l?89:34)
 const long=l&&name.length>15,slim=l&&skill.length>15
 const cost=h.cost<0?'<span class="passive">'+(l?'Passive':'被动')+'</span>':coin(h.cost)
 return btn('select',`<div class="hero-art">
   <img draggable="false" alt="" src="${portrait('h',id)}"><div class="hero-gradient"></div>
   <div class="hero-n"><small>${icon('heart',19)}30</small><small>${icon('armor',18)}${h.armor}</small></div>
   <div class="hero-id">${zero(i+1)}</div>
   <b class="hero-name${long?' long':''}">${esc(name)}</b>
   <span class="select-count">${icon('check',22)}</span>
   </div><div class="hero-body${short?'':' compact'}">
   <strong${slim?' class="brief"':''}><img alt="" class="sigil" src="${portrait('p',id)}"><span>${esc(skill)}</span>${cost}</strong>
   <p>${esc(copy)}</p></div><i class="hero-gloss"></i>`,
   'hero-card'+(id===chosen?' selected':''),id,'aria-pressed="'+(id===chosen)+'" aria-keyshortcuts="'+(i+1)+'" style="--number:'+i+';--focal:'+focal[id]+'%"')
}
export function draft(a){
 const t=(z,e)=>label(a,z,e),g=a.g,l=a.l,venue=venues[g.venue]
 const home=btn('home',icon('back',24)+t('返回','Back'),'back')
 const dice=btn('code',icon('dice',24)+t('换一组','Redraw'),'draft-dice',null,hint(t('更换英雄和本局种族','Replace heroes and minion types')))
 const pick=btn('venue','<div class="venue-thumb"><img src="'+art('vista-'+g.venue)+'" alt=""></div>'+
   '<div class="platform-text"><div><b>'+venue[l]+'</b><small>'+(a.venuePick.manual?t('自选','Selected'):t('随机','Random'))+'</small></div>'+
   '<p>'+venue[l+4]+'</p></div><div class="platform-pick">'+icon('chevron',22)+'</div>','pick-venue',
   null,'aria-label="'+esc(t('更换场地','Change venue')+' · '+venue[l]+' '+venue[l+4])+'"')
 const diff='<div class="diff-choose"><span>'+t('对手难度','Rivals')+'</span><div>'+
    levels.map((x,i)=>btn('difficulty',x[l],i===g.difficulty?'on':'',i,'aria-pressed="'+(i===g.difficulty)+'"')).join('')+'</div></div>'
 return '<div class="bar-left">'+home+'</div><div class="draft-room">'+
   '<div class="draft-head"><h1>'+t('选择英雄','Choose your hero')+'</h1>'+
   '<div class="draft-types">'+tribeRow(a,g.tribes,t('本局种族','In play'))+'</div>'+dice+'</div>'+
   '<div class="hero-row">'+g.choices.map((id,i)=>heroCard(a,id,i,a.choice)).join('')+'</div>'+
   '<div class="draft-desk">'+pick+diff+call('confirm',t('进入酒馆','Enter tavern'),'draft-go',null,'aria-keyshortcuts="Enter" '+(a.choice==null?'disabled':''))+
   '</div></div>'
}

export function draftKeys(a,e){
 const i=Number(e.key)-1
 if(i>=0&&i<4){
   e.preventDefault()
   a.act('select',String(a.g.choices[i]))
   return true
 }
 if(e.key==='Enter'&&a.choice!=null&&(!e.target.closest('button')||e.target.closest('.hero-card.selected'))){
   e.preventDefault();a.act('confirm')
   return true
 }
}
export function wireDraft(a){
 let prev
 const reset=()=>{prev?.style.removeProperty('--px');prev?.style.removeProperty('--py');prev=null}
 document.addEventListener('pointermove',e=>{
   if(a.place!=='draft'||e.pointerType==='touch'||a.dialog||a.prefs.quiet){
      if(prev)reset()
      return
   }
   const el=e.target.closest('.hero-card')
   if(el!==prev)reset()
   if(!el)return
   const r=el.getBoundingClientRect()
   el.style.setProperty('--px',((e.clientX-r.left)/r.width-.5).toFixed(3))
   el.style.setProperty('--py',((e.clientY-r.top)/r.height-.5).toFixed(3))
   prev=el
 },{passive:true})
 document.addEventListener('pointerleave',reset)
}

