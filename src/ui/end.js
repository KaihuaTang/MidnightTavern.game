import './end.css'
import {heroes,venues,rivals,order,worth,def} from '../logic/game.js'
import {levels,stationCrest} from './landing.js'
import {av,starTier} from './arena.js'
import {art,portrait} from '../assets.js'
import {btn,call,esc,hint,zero,$} from './dom.js'
import {icon} from './icons.js'
import {focal} from '../data/focal.js'
import {stops,safePass} from '../story/script.js'

export const placeText=(l,n)=>l?n+(['','st','nd','rd'][n]||'th')+' place':'第 '+n+' 名'
export function finalBoard(p,min=7){
 let out=''
 for(const u of p.board)out+='<span class="rank-minion'+(u.gold?' gilded':'')+'"><img alt="" src="'+portrait('u',u.id)+'"></span>'
 for(let i=p.board.length;i<min;i++)out+='<span></span>'
 return '<div class="rank-row">'+out+'</div>'
}
// The largest group at your table writes back. Ties are settled in order
// of play. A novice can read the note without learning how the shift ends.
export function letter(p){
 const ballots=stops.map(s=>({stop:s,first:-1,n:0}))
 p.board.forEach((unit,i)=>{
   const candidate=ballots.find(s=>s.stop.tribe===def(unit)?.tribe)
   if(candidate){
     if(!candidate.n)candidate.first=i
     candidate.n++
   }
 })
 const winner=ballots.sort((a,b)=>b.n-a.n||a.first-b.first)[0]
 return winner.n?winner.stop:null
}
export function resultFlip(a){
 const el=$('.result-art')
 if(!el)return
 const flip=el.getAttribute('aria-pressed')!=='true'
 a.resultOpen=flip
 el.setAttribute('aria-pressed',String(flip))
 el.setAttribute('aria-label',flip?el.dataset.reply:el.dataset.open)
 a.sound.sound(flip?'sign':'swap',.69)
}
export function endcard(a){
 const g=a.g,l=a.l,p=g.players[0],s=p.stats,t=(z,en)=>l?en:z
 const hero=heroes[p.hero],top=p.place<=4,first=p.place===1
 const head=first?t('今夜冠军','Champion'):placeText(l,p.place)
 const title=icon(first?'trophy':'medal',42)+head
 const label=top?t('前四胜出','Top four'):t('比赛结束','Match over')
 let metrics=[
   [t('胜','Wins'),s.wins],[t('平','Ties'),s.ties],[t('负','Losses'),s.losses],
   [t('三连','Triples'),s.triple],[t('最高攻击','Peak ATK'),s.peak],[t('英雄伤害','Hero damage'),s.damage]
 ]
 const count=metrics.map(([key,value],i)=>'<div><b style="--t:'+i+'">'+value+'</b><span>'+key+'</span></div>').join('')
 const rounds=s.wins+s.ties+s.losses
 const info=venues[g.venue][l]+' · '+(g.tutorial?t('教学','Tutorial'):levels[g.difficulty][l])+' · '+t('参战 '+rounds+' 回合',rounds+' turns played')
 const trip=letter(p)
 const titleFrom=trip?trip.title[l]:t('零时酒馆','Midnight Tavern')
 const text=trip?trip.post[l]:safePass[Number(!top)][l]
 const open=t('读回信','Read mail'),reply=t('翻回战绩','Show result')
 const result=`<div class="last-result${first?' champion':top?' top':''}">
    <button type="button" data-act="postcard" class="result-art" aria-pressed="${!!a.resultOpen}" aria-label="${a.resultOpen?reply:open}" data-open="${open}" data-reply="${reply}">
     <div class="result-faces">
       <div class="result-front">
        <img draggable="false" alt="" src="${portrait('h',p.hero)}" style="object-position:50% ${focal[p.hero]}%">
        <div class="result-star"></div>
        <div class="result-stamp"><small>${label}</small><h2>${title}</h2><b>${esc(hero.name[l])}</b></div>
        <div class="end-profile">${esc(info)}</div>
        <div class="letter-open">${icon('flip',21)} ${open}</div>
       </div>
       <div class="result-post">
         <img draggable="false" alt="" src="${art(trip?'tales/'+trip.key:'tales/shift')}">
         <div><small>${stationCrest(32)}${titleFrom} <i></i><strong>${icon('flip',20)}${reply}</strong></small>
         <p>${esc(text)}</p></div>
       </div>
     </div>
    </button>
    <div class="result-metrics">${count}</div>
   </div>`
 const body=order(g).map(o=>{
   const mine=o.i===0,first=o.place===1
   return btn('scout','<span class="rank-index">'+(first?icon('trophy',29):zero(o.place))+'</span>'+av(o.hero)+
    '<div class="rank-name"><b>'+heroes[o.hero].name[l]+'</b><small>'+(mine?t('你','You'):rivals[o.nick][l])+'</small></div>'+
    starTier(o.tier)+finalBoard(o)+'<div class="rank-stage">'+(first?icon('heart',20)+' '+worth(o):t('回合 ','Turn ')+o.eliminated)+'</div>'+icon('chevron',18),
    'last-rank'+(mine?' self':'')+(first?' gold':''),o.i,'style="--i:'+o.place+';--crop:'+focal[o.hero]+'%"')
 }).join('')
 return '<div class="last-wrap"><div class="last-head"><div class="last-heading"><b>'+t('最终排名','Final standings')+'</b><strong class="last-rounds">'+t('全场 '+g.round+' 回合','Match length · '+g.round+' turns')+'</strong>'+
  '<span class="dim">'+t('选中一位玩家，查看最终阵容','Select a player for their final lineup')+'</span></div></div>'+
  '<div class="last-flex">'+result+'<div class="last-grid">'+body+'</div></div>'+
  '<div class="last-controls">'+btn('home',icon('home',24)+t('主菜单','Home'),'ghost')+
  btn('records',icon('replay',23)+t('回看比赛','Replay match'),'ghost',a.historyId)+
  btn('export',icon('download',23)+t('保存录像','Save replay'),'ghost')+
  call('new',t('再来一局','Play again'),'again')+'</div></div>'
}

