import './fight.css'
import {heroes,def,rivals,worth,clamp,words,spells,tribes} from '../logic/game.js'
import {icon,coin} from './icons.js'
import {av,starTier,titleOf,health} from './arena.js'
import {heroPoint,names,headline} from '../scene/director.js'
import {mix,ease,arc,smooth} from '../scene/layout.js'
import {focal} from '../data/focal.js'
import {venues} from '../data/glossary.js'
import {portrait,art} from '../assets.js'
import {$,$$,btn,call,esc,hint,keyBtn,center} from './dom.js'

const at=(cls,pt,w,h,body)=>'<div class="'+cls+'" style="'+center(pt.x,pt.y,w,h)+'">'+body+'</div>'
const t=(l,z,e)=>l?e:z
export const homeName=(a,p)=>p.i===0?a.tr('你','You'):rivals[p.nick][a.l]
export function timecode(value){return Math.floor(value/60)+':'+String(Math.floor(value)%60).padStart(2,'0')}
function actor(a,side){
 const combat=a.combat,q=combat.game.input.sides[side],l=a.l,layout=a.world.layout
 const point=heroPoint(layout,side)
 const ghost=side===1&&combat.game.input.ghost
 const nick=ghost?a.tr('幻影','Ghost'):homeName(a,q)
 const display='<div class="contender">'+
 '<div class="contender-left"><b>'+titleOf(q.hero,l)+'</b><span>'+nick+'</span></div>'+
 '<div class="duel-icon">'+av(q.hero)+'<div class="actor-tier">'+starTier(q.tier)+'</div></div>'+
 '<div class="contender-right"><div class="hero-vitals">'+health(q.hp,q.armor)+'</div><div class="duel-meter"><i style="width:'+clamp(worth(q)/(30+heroes[q.hero].armor)*100,0,100)+'%"></i></div></div></div>'
 return at('duelist duel-'+side+(ghost?' phantom':''),point,layout.narrow?561:564,layout.narrow?138:102,
   btn('combatHero',display,'duelbtn',side,'aria-label="'+esc(titleOf(q.hero,l))+'"'))
}
function titlePane(a){
 const l=a.l,c=a.combat,lay=a.world.layout,[self,rival]=c.game.input.sides
 const strip=(p,i)=>'<div class="vs-guest vs-guest-'+i+'"><img style="object-position:50% '+focal[p.hero]+'%" alt="" src="'+portrait('h',p.hero)+'">'+
    '<span><small>'+(i&&c.game.input.ghost?a.tr('幻影','Ghost'):homeName(a,p))+'</small><strong>'+esc(heroes[p.hero].name[l])+'</strong></span></div>'
 return at('vs-intro',{x:lay.cx,y:lay.mid},lay.narrow?896:1330,lay.narrow?530:421,
    '<div class="duel-location"><i></i>'+venues[a.g.venue][l]+'<em>//</em>'+a.tr('第 '+c.round+' 回合','Turn '+c.round)+'<i></i></div>'+
    strip(self,0)+strip(rival,1)+'<div class="versus"><i></i>VS</div><strong class="first-move"></strong>')
}
export function transport(a){
 const c=a.combat,l=a.l,k=(x,y)=>t(l,x,y),paused=c.paused||c.done,n=a.v.narrow
 const cam=Number(a.prefs.cam)||0
 const views=[k('固定','Fixed'),k('平稳','Steady'),k('特写','Close-up')]
 const action=k('跳过','Skip')
 const skip=btn('skipFight',action+icon('next',19),'skip-fight')
 const elapsed=timecode(c.time),dur=timecode(c.duration)
 const slider='<label class="fight-time"><span>'+elapsed+'</span><input class="scrub" type="range" min="0" max="1000" value="'+Math.floor(1000*c.time/c.duration)+'" step="0.5" aria-label="'+k('战斗进度','Combat time')+'"><span>'+dur+'</span></label>'
 const close=c.replay?btn('exitReplay',icon('back',18)+k('退出回放','Exit replay'),'exit-replay'):''
 const controls=btn('openLog',icon('list',22)+(n?'':k('战报','Log')),'battle-act')+
 btn('cam',icon('camera',24),'battle-act'+(cam?' active':''),null,hint(k('镜头 · ','Camera · ')+views[cam]+' → '+views[(cam+1)%3]+' · V')+' aria-keyshortcuts="V"')+
 btn('shake',icon('shake',22),'battle-act quake'+(a.prefs.shake?' active':''),null,hint(k(a.prefs.shake?'关闭震屏 · B':'轻微震屏 · B',a.prefs.shake?'Shake off · B':'Light shake · B'))+' aria-pressed="'+!!a.prefs.shake+'"')+
 btn('playSpeed',a.prefs.speed+'×','battle-act tempo',null,hint(k('播放速度','Speed')))+
 '<div class="bar-divider"></div>'+btn('stepBack',icon('next',19),'battle-act prev-f',null,hint(k('上一步','Previous effect')))+
 btn('playPause',icon(paused?'play':'pause',21),'play-pause',null,hint(k(paused?'播放':'暂停',paused?'Play':'Pause')))+
 btn('stepForward',icon('next',19),'battle-act step-f',null,hint(k('下一步','Next effect')))+
 '<div class="bar-divider"></div>'+skip
 return '<div class="transport">'+close+slider+'<div class="transport-btns">'+controls+'</div></div>'
}
export function combatHUD(a){
 const l=a.l,lay=a.world.layout,c=a.combat,n=lay.narrow,t=(x,y)=>a.tr(x,y)
 if(!c?.game)return ''
 const right=lay.cx+567*lay.k
 const active=at('live-cue',{x:n?lay.cx:right,y:n?lay.mid:heroPoint(lay,0).y},n?493:222,n?65:117,'')
 const photo=btn('photo-open',icon('camera',23)+a.tr('拍摄','Photo'),'ghost shot-launch',null,hint(a.tr('定格拍摄 · P','Photo mode · P')))
 return actor(a,1)+actor(a,0)+active+titlePane(a)+transport(a)+photo
}
const detail=(a,frame)=>{
  const {e,who,to}=frame,l=a.l,src=e.source
  if(e.type==='start'){
    const side=a.combat.game.input.sides[e.side]
    return [null,headline(frame,l),titleOf(side.hero,l)]
  }
  if(e.type==='end'||e.type==='fall')return []
  const value=e.type==='hit'?to.c:e.type==='reward'?spells[e.id]:e.type==='summon'||e.type==='reborn'?to.c:src
  const display=src||value
  if(!display)return []
  const sub=e.type==='hit'?names(value,l):names(display,l)
  return [display,headline(frame,l),sub]
}
function cue(a,frame){
 const [card,title,sub]=detail(a,frame)
 if(!title||!card)return ''
 const dst=frame.e.type==='hit'?frame.to.c:null
 const chip=c=>'<img alt="" src="'+portrait(c.kind,c.id)+'">'
 const show=dst?chip(card)+icon('arrow',17)+chip(dst):chip(card)
 return '<div class="event-brief"><div>'+show+'</div><span>'+esc(title)+'</span><b>'+esc(sub)+'</b></div>'
}
function playBase(a,el,playing){
 if(!el)return
 const text=playing?a.tr('暂停','Pause'):a.tr('播放','Play')
 if(el.dataset.hint===text)return
 el.dataset.hint=text
 el.setAttribute('aria-label',text)
 el.innerHTML=icon(playing?'pause':'play',21)
}
export function showFight(a,pose,force=false){
 const c=a.combat,frame=pose.f,F=frame.e,atStart=F.type==='start',end=F.type==='end'
 const shutter=$('.shot-launch')
 if(shutter)shutter.hidden=!c.paused||c.done
 const slider=$('.transport .scrub')
 if(!slider)return
 const change=force||c.hudId!==frame.i
 const u=pose.u,atEnd=end&&u>=frame.bang,code=timecode(pose.t)
 if(!c.seeking)slider.value=1000*pose.progress
 slider.style.setProperty('--played',(100*pose.progress).toFixed(3)+'%')
 if(code!==slider.previousSibling.textContent)slider.previousSibling.textContent=code
 playBase(a,$('.play-pause'),!(c.paused||c.done||c.seeking))
 const el=$('.vs-intro')
 if(change){
   c.hudId=frame.i
   const bar=$('.live-cue')
   bar.innerHTML=cue(a,frame)
   bar.classList.toggle('empty',!bar.firstChild)
 }
 el.hidden=!atStart
 if(atStart){
  const f=a.prefs.quiet?1:smooth(u,0,.216)*(1-smooth(u,.755,.999))
  el.style.opacity=Math.sqrt(f)
  el.style.setProperty('--clash-zoom',a.prefs.quiet?1:1.09-.09*u)
  el.style.setProperty('--glint',u*183+'%')
  $('.vs-guest-0',el).style.translate=((-1+f)*380)+'px 0'
  $('.vs-guest-1',el).style.translate=((1-f)*380)+'px 0'
  $('.versus',el).style.transform='skew(-11deg) scale('+(1.3-.3*f)+')'
  const text=titleOf(c.game.input.sides[F.first].hero,a.l)+a.tr(' 先攻',' goes first')
  if($('.first-move',el).textContent!==text)$('.first-move',el).textContent=text
 }
 for(const side of [0,1]){
   const el=$('.duel-'+side),r=c.game.input.sides[side]
   const ghost=side===1&&c.game.input.ghost
   const hit=atEnd&&F.side===1-side
   const lost=hit?F.dmg:0
   const power=hit?(1-smooth(u,frame.bang,.83)):0
   const over=atEnd?c.game.overtime||0:0
   const healthNow=Math.max(0,r.hp+Math.min(0,r.armor-lost-over)),armorNow=Math.max(0,r.armor-lost-over)
   const stats=$('.hero-vitals',el)
   const key=ghost?'ghost':healthNow+','+armorNow
   if(stats.dataset.pair!==key){
     stats.dataset.pair=key
     stats.innerHTML=ghost?'<span class="shade">'+a.tr('幻影','Ghost')+'</span>':health(healthNow,armorNow)
     $('.duel-meter i',el).style.width=ghost?'0%':clamp((healthNow+armorNow)/(30+heroes[r.hero].armor)*100,0,100)+'%'
   }
   el.style.translate=power&& !a.prefs.quiet?(Math.sin(u*195)*power*12)+'px '+(Math.cos(u*138)*power*23)+'px':''
   el.style.filter=power?'brightness('+(1+power*1.9)+') saturate(1.8)':''
 }
}
export function resultLabel(a,combat){
 const {winner}=combat.game.f
 if(winner===-1)return a.tr('平局','Draw')
 const team=combat.game.input.sides[winner]
 if(team.i===0)return a.tr('战斗胜利','Victory')
 if(combat.game.watch===0)return a.tr('战斗落败','Defeat')
 return a.tr(heroes[team.hero].name[0]+' 胜出',heroes[team.hero].name[1]+' wins')
}
export function outcomePanel(a){
 const g=a.g,c=a.combat,p=g.players[0],l=a.l,w=c.game.f.winner,t=(x,y)=>a.tr(x,y)
 const alive=g.players.filter(q=>!q.place||q.place===1)
 const hero=g.champion!==-1
 const dismissed=p.place>1
 const continuing=!dismissed&&!hero
 const compare=w===-1?'draw':w===0?'win':'lose'
 const recap=c.game.f
 const title=resultLabel(a,c)
 const loser=w===-1?null:c.game.input.sides[1-w]
 const absorb=loser?Math.min(loser.armor,recap.dmg):0
 const loss=recap.dmg-absorb
 const split=(absorb?'<em class="armor-loss">−'+absorb+'</em> '+icon('armor',23,'shield-loss'):'')+
  (loss?'<em>−'+loss+'</em> '+icon('heart',20):'')
 const text=w===-1?c.game.overtime?t('加时 · 双方受到 '+c.game.overtime+' 点伤害','Overtime · Both take '+c.game.overtime):t('双方都未受到英雄伤害','Neither hero took damage'):
  w===0&&c.game.input.ghost?t('幻影消散，不计英雄伤害。','Ghost defeated. No hero damage.'):'<b>'+esc(titleOf(loser.hero,l))+'</b> '+split+(recap.raw>recap.dmg?t(' 已达伤害上限',' Damage capped'):'')
 const crowned=!c.replay&&g.champion===0
 const extra=crowned?t('今夜冠军','CHAMPION'):c.replay?t('第 '+c.round+' 回合','Turn '+c.round):
   championInfo(a,alive.length)
 const main=c.replay?call('exitReplay',t('退出回放','Exit replay'),'compact'):
   call('nextTurn',continuing?t('下一回合','Next turn'):t('查看排名','Standings'),'compact')
 const replay=btn('rewatch',icon('replay',23)+t('重播','Replay'),'ghost')
 const spec=!c.replay&&!hero&&dismissed?btn('spectate',icon('eye',21)+t('继续观战','Spectate'),'ghost'):''
 const prize=crowned?'<div class="prize"><div class="prize-glow"></div><div class="prize-cup"><img alt="" src="'+art('cup')+'"></div>'+Array.from({length:52},(_,i)=>'<b style="--x:'+((i*171%53)/52*1200-600).toFixed(1)+'px;--i:'+i+';--span:'+(2.5+(i*17%27)*.085).toFixed(3)+'s;--wait:'+(i*7%19*.081).toFixed(3)+'s"></b>').join('')+'</div>':''
 const heroId=c.game.input.sides[w===-1?0:w].hero
 const face=crowned?'':'<div class="final-print" style="--portrait:url('+portrait('h',heroId)+');--focus:'+focal[heroId]+'%"><i></i></div>'
 const line=c.round,venue=venues[g.venue][l]
 const stop='<div class="stop-mark"><i></i>'+esc(venue)+'<b>//</b>'+t('第 '+line+' 回合','Turn '+line)+'</div>'
 return '<div class="result-cover'+(crowned?' crowned':'')+'">'+prize+
  '<div class="round-outcome '+compare+'">'+face+'<div class="ticket-report">'+stop+
  '<div class="outcome-head"><h2>'+esc(title)+'</h2><small>'+extra+'</small></div><p>'+text+'</p></div>'+
  '<div class="result-options">'+replay+spec+main+'</div></div></div>'
}
function championInfo(a,n){
 const g=a.g,p=g.players[0]
 return g.champion>=0?a.tr('冠军已决','Match complete'):
 p.place?a.tr('你的排名  #'+p.place,'Your placement  #'+p.place):a.tr('还剩 '+n+' 人',''+n+' players left')
}


