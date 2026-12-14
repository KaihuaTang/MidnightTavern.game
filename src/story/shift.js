import './screen.css'
import './hand.css'
import {Itinerary} from './itinerary.js'
import {StoryHand} from './hand.js'
import {people,stops,milestones,chooseWhere,chooseWith} from './script.js'
import {art,artKey,portrait,preload} from '../assets.js'
import {heroes} from '../logic/common.js'
import {focal} from '../data/focal.js'
import {tribes,words} from '../data/glossary.js'
import {bands} from '../data/marks.js'
import {iconMark,hue} from '../scene/symbols.js'
import {btn,call,hint,$,$$,zero,esc} from '../ui/dom.js'
import {icon} from '../ui/icons.js'
import {stationCrest} from '../ui/landing.js'
import {ephemera,relay,Scenery} from './reels.js'

const cutaways=['intro','lunch','package','reveal']
const role = i=>bands[stops[i].tribe]
const stage=i=>[0,1,3,2,4,5,1,0,3,4,2,5][i]
const indexOf=page=>({intro:0,lunch:1,food:1,package:2,reveal:3,escort:3,ride:3,final:3})[page]
const cut=page=>indexOf(page)!=null
const plateName=({page,n})=>page==='serve'||page==='wish'?'vista-'+stage(n):''
const request=(name,z,e)=>[name,[z,e]]
const stampNames=[
 request('fan','摊开时刻表','Spread the tickets'),request('peel','拆开信封','Open the letter'),
 request('catch','签字','Sign here'),request('pull','拉出纸带','Pull the strip'),
 request('reverse','翻牌','Turn the sign')
]
const amount=x=>x.toString(2).split('1').length-1
function booklet(trip,l,sel=trip.mark){
 return `<div class="st-memories">${Array.from({length:4},(_,i)=>{
      const on=trip.data.endings&(1<<i)
      const title=chooseWhere[i>>1][0][l]+' · '+chooseWith[i%2][0][l]
      return btn('st-outcome',icon(i%2?'people':'cat',22)+
         (i>>1?['日出','Sunrise']:['寿面','Noodles'])[l]+icon(on?'check':'plus',19),
          'st-ending'+(on?' done':'')+(sel===i?' selected':''),i,hint(title))
   }).join('')}</div>`
}
function itinerary(a,trip){
 const {l}=a,t=(z,e)=>a.tr(z,e)
 const {n,page}=trip.at
 const items=stops.map((s,i)=>{
    const ok=i<trip.stamp,next=i===trip.stamp&&!cut(page)
    const op=role(i),name=tribes[s.tribe][l],caption=words[op][l],label=s.title[l]
    return btn(ok?'st-replay':'st-return',`<img alt="" draggable="false" class="st-gate" src="${ok?art('tales/'+s.key):portrait('h',s.hero)}">
       <small>${zero(i+1)}</small>
       <i>${icon(ok?'check':next?'play':'lock',19)}</i>
       <div><b>${label}</b><p>${iconMark(op,21)}${name} <span>/</span> ${caption}</p></div>`,
       'st-stop'+(ok?' served':next?' here':''),i,
       `style="--k:${i};--colour:${hue[op]};--horizon:${focal[s.hero]}%"${ok||next?'':' disabled'}`)
 }).join('')
 const acts=cutaways.map((k,i)=>{
    const ok=[1,trip.stamp>=4,trip.stamp>=8,trip.complete][i]
    const on=i===indexOf(page)&&page!=='final'
    return btn(on?'st-return':'st-replay',icon(on?'play':ok?'replay':'lock',17)+
       '<b>'+t(['序','幕间 1','幕间 2','终'][i],['Prologue','Break I','Break II','Epilogue'][i])+'</b> '+(ok||on?milestones[i][l]:'…'),'st-interlude'+(on?' here':''),k,ok||on?'':' disabled')
 }).join('')
 const label=trip.complete?t('查看结局','View ending'):trip.fresh?t('读序幕','Prologue'):t('继续','Continue')
 return `<article class="st-map">
   <div class="st-map-head">
    <div><strong>${t('第 79 站','STATION 79')}</strong>
      <p>${t('送十二位客人回家。集齐票根，听完白姨的故事。','See twelve guests home. Keep the stubs to hear Bai’s story.')}</p></div>
    <div class="st-odometer"><small>${t('已到站','Arrivals')}</small><b>${zero(trip.stamp)}</b><i></i>12</div>
   </div>
   <div class="st-routing">${items}</div>
   <div class="st-acts">${acts}</div>
   <footer>${trip.complete?booklet(trip,l):'<span>'+icon('check',22)+t('自动保存　重温已到站的章节会保留当前进度','Auto-saved. Replaying a stop keeps your place.')+'</span>'}
    <div class="st-map-actions">${btn('st-restart',icon('replay',22)+t('再起前程','Restart story'),'st-restart ghost',null,hint(t('从序幕重新开始','Start over at the prologue')))}
     ${call('st-return',label,'st-continue')}</div></footer>
  </article>`
}

export class Shift{
 constructor(a){
   this.a=a
   this.trip=new Itinerary()
   this.hand=new StoryHand(this)
   this.camera=new Scenery(a)
   this.map=false
 }
 get t(){return this.a.tr.bind(this.a)}
 get playing(){return !this.map&&(this.trip.page==='serve'||!!this.hand.report)}
 get scene(){return this.map?'map':this.playing?'serve':this.trip.page}
 get ending(){return this.scene==='final'||(this.scene==='ride'&&this.trip.at.line>=3)}
 async enter(){
   const {a,trip}=this
   a.closeModal(true)
   trip.reset()
   this.hand.clear()
   this.map=!trip.resume(this.hand)&&!trip.fresh
   this.lastId=''
   await this.load(true)
   a.change('story')
 }
 async load(entry=false){
   const a=this.a,trip=this.trip
   const scene=this.scene
   const key=trip.current()?.key
   const list=scene==='map'?['tales/junction']:this.playing||scene==='wish'?
      ['vista-'+stage(trip.n),artKey('h',trip.guest.hero),...(this.playing?this.hand.identifiers():[])]:
      ['tales/'+key]
   const id=[scene,trip.n,trip.at.line,!!trip.extra,trip.mark].join('/')
   a.busy=true
   try{
     await preload(list)
     if(!entry&&a.place!=='story')return
     const changed=id!==this.lastId
     this.lastId=id
     if(!entry)this.layout()
     if(changed)this.sound()
     // Decode one landing plate while the player makes their move.
     if(this.playing)preload(['tales/'+trip.guest.key,'foyer/carriage']).catch(()=>{})
     if(scene==='wish')preload(this.hand.identifiers()).catch(()=>{})
     if(scene==='intro'&&trip.at.line===0)preload(['tales/signal','tales/shift','tales/read']).catch(()=>{})
   }finally{a.busy=false}
 }
 sound(){
   const {a,trip,scene}=this,beat=trip.current(),s=a.sound
   s.playMusic(this.ending?'dawn':'story')
   if(scene==='map'||scene==='wish'){s.sound('splitflap',.47);return}
   if(scene==='serve'){s.sound('deal',.55);return}
   if(scene==='arrive'&&!trip.at.line){
     if(!a.prefs.quiet)s.sound('train',.39,-.12,1.06)
     s.sound('arrive',.58);s.atStop(trip.n);return
   }
   if(scene==='ride'&&trip.at.line===2&&s.ctx)s.load('dawn').catch(()=>{})
   if(beat?.cue)s.sound(beat.cue,.68)
 }
 header(){
   const {t,trip,map,scene,a}=this
   const {n,page}=trip.at
   const over=scene==='final',act=indexOf(page)
   const part=map?t('时刻表','Timetable'):over?t('到站','Arrived'):
     !this.playing&&cut(page)?milestones[act][a.l]:
     zero(n+1)+'　'+(a.v.narrow?tribes[trip.guest.tribe][a.l]:trip.guest.title[a.l])
   return `<div class="st-bar">
    ${btn(map?'home':'st-map',icon(map?'back':'grid',24)+(map?t('回首页','Title'):t('时刻表','Timetable')),'back')}
    <div class="st-locale"><i></i><small>${trip.extra?t('重温','REPLAY'):t('第 79 站','STATION 79')}</small><b>${part}</b></div>
   </div>`
 }
 storySlide(beat){
   const {a,t,trip,scene}=this,l=a.l
   const {who,line,key,prop}=beat
   const p=trip.at,g=trip.guest
   const name=who==='guest'?heroes[g.hero].name[l]:people[who][l]
   const invite=scene==='wish',arrived=scene==='arrive'
   const last=trip.at.line+1===trip.length(),now=trip.at.line+1
   const number=trip.length()>1?`<small class="st-page">${zero(now)}<i></i>${zero(trip.length())}</small>`:''
   const verb=stampNames.find(([id])=>prop===id)?.[1][l]
   const label=verb||(invite?t('摆牌','Deal cards'):last&&arrived?t('收下票根','Keep stub'):last&&scene==='ride'?t('签收','Sign for it'):t('继续','Next'))
   const skip=last||!cut(scene)?'':btn('st-skip',t('略过本段','Skip scene')+icon('fast',18),'st-skip')
   const intro=scene==='intro'&&p.line===0
   const op=role(p.n)
   let main=''
   if(invite)main=`<div class="st-guest" style="--g:${hue[op]}">
      <div class="st-window"><img alt="" src="${portrait('h',g.hero)}" style="object-position:50% ${focal[g.hero]}%"></div>
      <div class="st-destination">
       <small>${t('候车室','DEPARTURES')}　 /　 ${zero(p.n+1)}</small>
       <h1>${g.title[l]}</h1><span>${iconMark(op,30)}${tribes[g.tribe][l]}　/　${words[op][l]}</span>
      </div>
     </div>`
   if(intro)main=`<div class="st-titles"><small>${stationCrest(52)} NIGHT LINE</small>
      <h1>${t('第 79 站','STATION 79')}</h1>
      <p>${t('零 时 酒 馆　 /　 故 事 模 式','MIDNIGHT TAVERN　 /　 STORY MODE')}</p></div>`
   if(arrived)main=ephemera(prop,this)
   if(!main&&prop)main=ephemera(prop,this)
   const text=esc(line[l])
   return `<button type="button" class="st-tap" data-act="st-next" tabindex="-1" aria-label="${esc(label)}"></button>
    ${main}
    <div class="st-caption" role="group">
     <div class="st-words"><div class="st-bylines"><b>${name}</b>${number}</div><p aria-live="polite">${text}</p></div>
     <div class="st-controls">${skip}${call('st-next',label,'st-next compact',null,'aria-keyshortcuts="Enter"')}</div>
    </div>`
 }

 decision(){
   const {a,t,trip,scene}=this,l=a.l,food=scene==='food'
   const prompt=food?t('今晚，帮白姨带点什么？','What shall we pack for Bai?'):t('白姨该下班了。谁来接班？','It’s time for Bai to go. Who takes over?')
   const options=food?chooseWhere:chooseWith
   const other=food?'':btn('st-other',icon('flip',22)+chooseWhere[trip.home.food][1][l]+
      '<span>'+t('改签','Change stop')+'</span>','st-other')
   return `<article class="st-decision">
   <small>${food?t('行李架　/　留下你的选择','LUGGAGE　 /　 PICK ONE'):t('末班车　/　选一张票','LAST TRAIN　 /　 PICK ONE')}</small>
   <h1>${prompt}</h1>
   <div>${options.map((items,i)=>{
       const key=food?i?'sunrise':'ramen':i?'cover':'pass'
       return btn('st-select',`<img alt="" src="${art('tales/'+key)}"><div>
         <small>${zero(i+1)}</small><b>${items[0][l]}</b>
         <span>${items[1][l]}</span>${icon('arrow',29)}</div>`,'st-fare',i)
   }).join('')}</div>
   ${other}
   </article>`
 }
 resolution(){
   const {a,t,trip}=this,l=a.l,meal=trip.home.food,who=trip.home.escort
   const where=stops[meal?2:3].title[l]
   return `<article class="st-resolution">
      <h1>${t('有人接班','Shift Covered')}</h1>
      <b>${where} &nbsp; / &nbsp; ${chooseWith[who][1][l]}</b>
      <p>${t('十二位客人顺利到站。白姨三十年来，第一次在车窗里看见自己的酒馆。','All twelve guests made it home. For the first time in thirty years, Bai sees her tavern from the train.')}</p>
      <div class="st-scraps">${t('十二张回执','12 RECEIPTS')}
        <i></i>${t('结局','ENDINGS')} &nbsp; ${amount(trip.data.endings)} / 4
      </div>
      ${booklet(trip,l)}
      <div class="st-commence">
        ${call(a.canReturn()?'resume':'new',a.canReturn()?t('继续对局','Resume game'):t('开一桌八人局','Play an eight-seat game'),'st-real')}
        ${btn('home',icon('home',21)+t('回首页','Title'),'back')}
      </div>
   </article>`
 }
 layout(flip=null){
   const {trip,a,t,hand,scene,map}=this,l=a.l
   if(a.place!=='story')return
   this.hand.drag=null
   const slide=trip.current()||{}
   const nextFrame=map?'tales/junction':this.playing?'vista-'+stage(trip.n):plateName(trip.at)||'tales/'+slide.key
   const prop=slide.prop||''
   const content=map?itinerary(a,trip):this.playing?hand.build():scene==='final'?this.resolution():
      ['food','escort'].includes(scene)?this.decision():this.storySlide(slide)
   const root=$('#view')
   // Hold a shot across lines. Keep the camera drift and airborne particles
   // continuous until a true cut, independent of subtitle pacing.
   let shot=$('.st-scene',root)
   const change=shot?.dataset.plate!==nextFrame
   if(change){
     const old=$('.st-plate',root)
     root.innerHTML=`<div data-plate="${nextFrame}" class="st-scene">
       <img draggable="false" alt="" class="st-plate" src="${art(nextFrame)}">
       <canvas class="st-reel"></canvas><div class="st-mask"></div>
      </div><section class="st-script"></section>`
     shot=$('.st-scene',root)
     this.camera.setup($('.st-reel',root),slide.key)
     if(!a.prefs.quiet&&old&&scene!=='serve'&&scene!=='map'){
        old.className='st-plate st-last'
        shot.insertBefore(old,$('.st-reel',root))
        const wa=old.animate([{opacity:1},{opacity:0}],{duration:493,easing:'ease-out'})
        wa.onfinish=()=>old.remove()
     }
   }
   shot.dataset.shot=scene
   shot.dataset.prop=prop
   const script=$('.st-script',root)
   script.dataset.shot=scene
   script.innerHTML=this.header()+content
   if(this.playing)this.hand.bind(flip)
   if(change&&!a.prefs.quiet&&scene==='arrive')relay(root,role(trip.n),slide.key)
   this.camera.scene=scene
   this.camera.step(a.clock,true)
   a.tip(null)
 }
 step(){this.camera.step(this.a.clock,false)}
 key(e){
   if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return
   const k=e.key,h=this.hand
   let name,id
   if(k==='Escape'){
     if(this.playing&&h.inspect!=null){name='st-read-card';id='-1'}
     else name=this.map?'home':'st-map'
   }else if(['1','2'].includes(k)){
     id=String(+k-1)
     if(this.playing)name='st-pick'
     if(['food','escort'].includes(this.scene))name='st-select'
   }else if((k==='Enter'||k===' ')&&!e.target.closest('button')){
     if(this.map)name='st-return'
     else if(this.playing)name=!h.report?'st-play':h.report.correct?'st-next':'st-retry'
     else if(this.scene==='final')name='st-map'
     else if(!['food','escort'].includes(this.scene))name='st-next'
   }else if(k.toLowerCase()==='h'&&this.playing)name='st-hint'
   if(name){e.preventDefault();this.a.act(name,id)}
 }
 async action(key,id){
   const {a,trip,hand,scene}=this
   if(a.place!=='story')return
   if(key==='restart'){
     if(!this.map||a.dialog)return
     a.openDialog('restartStory')
     document.querySelector('.panel-restart-story .mt-go-back')?.focus({preventScroll:true})
     return
   }else if(key==='restart-ok'){
     if(!this.map||a.dialog!=='restartStory')return
     if(!trip.restart()){
        a.toast(a.tr('目前无法写入剧情存档，已保留原进度。','Cannot write the story save. Your previous journey is intact.'),4700)
        return
     }
     a.closeModal(true)
     hand.clear();this.map=false;this.lastId=''
     a.sound.sound('sign',.49)
   }else if(key==='map'){
     this.map=true;trip.reset();hand.clear()
   }else if(key==='return'){
     this.map=false
   }else if(key==='outcome'){
     if(!trip.complete||!trip.revisit('escort')||!Number.isInteger(+id)||+id<0||+id>3)return
     trip.extra.food=+id>>1
     trip.choice(+id%2)
     this.map=false;hand.clear()
   }else if(key==='replay'){
     if(!trip.revisit(cutaways.includes(id)?id:+id))return
     this.map=false;hand.clear()
   }else if(this.map)return
   else if(key==='select'){
     if(!['food','escort'].includes(scene))return
     this.map=trip.choice(+id)==='map'
     a.sound.sound('sign',.48)
   }else if(key==='other'){trip.meal()}
   else if(key==='next'||key==='skip'){
     if(this.playing){
       if(!hand.report?.correct)return
       hand.clear()
     }else this.map=trip.advance(key==='skip')==='map'
   }else if(this.playing)return hand.action(key,Number(id))
   else return
   return this.load()
 }
}

