import './peek.css'
import {focal} from '../data/focal.js'
import {portrait} from '../assets.js'
import {isFight} from '../data/rules.js'
import {progress,clamp,words,tribes,def,cost,owned,canBuy,canPower,rivals,heroes} from '../logic/game.js'
import {describe,lexicon} from '../data/text.js'
import {icon,coin} from './icons.js'
import {btn,esc,$,locationOf} from './dom.js'
import {starTier,health,av} from './arena.js'

const t=(l,zh,en)=>l?en:zh
export function rulesText(d,l,gold=false,include=true){
 let lines=describe(d,l,gold,include).split('\n')
 return lines.map(row=>{
  const parts=row.split(' · ')
  if(parts.length===1)return '<p>'+esc(row)+'</p>'
  if(!row.match(/[。.]$/))return '<p><strong>'+esc(row)+'</strong></p>'
  return '<p><strong>'+esc(parts.shift())+'</strong> · '+esc(parts.join(' · '))+'</p>'
 }).join('')
}
const stat=(a,h,l)=>'<span class="peek-stat"><b aria-label="'+t(l,'攻击','Attack')+' '+a+'">'+icon('battle',20)+Math.max(0,a)+'</b><b aria-label="'+t(l,'生命','Health')+' '+h+'">'+icon('heart',20)+Math.max(0,h)+'</b></span>'
export function caption(c,l,amount,showBonus=true){
 const d=def(c),kind=d.kind,group=kind==='s'?t(l,'法术','Spell'):kind==='u'?tribes[d.tribe][l]:t(l,'英雄技能','Hero power')
 const title=(kind==='h'?'<img alt="" class="sigil" src="'+portrait('p',c.id)+'">':'')+esc((d.title||d.name)[l])
 const color=c.gold?'ffd372':kind==='s'?'c9a0ff':kind==='h'?'ffb460':tribes[d.tribe][2]
 const cost=amount!=null?coin(amount):kind==='h'?d.cost<0?'<small>'+t(l,'被动','Passive')+'</small>':coin(d.cost):''
 const stats=c.kind==='u'?stat(c.a??d.a,c.h??d.h,l):''
 const crop=kind==='h'?' style="object-position:50% '+focal[c.id]+'%"':''
 const img='<div class="peek-art type-'+kind+'"><img alt=""'+crop+' src="'+portrait(kind,c.id)+'"><div class="peek-top">'+(d.tier?starTier(d.tier):'<span></span>')+cost+'</div><div class="peek-tags"><span>'+(c.gold?icon('star',18)+' ':'')+esc(group)+'</span>'+stats+'</div></div>'
 const trim='<i class="peek-edging"></i>'
 const extra=showBonus&&kind==='u'&&c.a!=null?buffs(c,d,l):''
 const k=d.kind==='u'&&c.k!=null?c.k:d.k
 const text=rulesText({...d,k},l,c.gold)
 return '<div class="peek-frame '+(c.gold?'gilded':'')+'" style="--tone:#'+color+'">'+img+trim+
 '<div class="peek-copy"><b>'+title+'</b>'+text+extra+'</div></div>'
}
function buffs(c,d,l){
 const u=c.gold?2:1,ea=c.a-u*d.a,eh=c.h-u*d.h
 if(!ea&&!eh)return ''
 const signed=n=>n>=0?'+'+n:n
 return '<div class="peek-gains">'+t(l,'比基础数值','From base stats')+' <b>'+signed(ea)+' / '+signed(eh)+'</b></div>'
}
// While learning, an unrelated card is still inspectable but its usual
// action would be rejected by Lesson.allow.
function otherGoal(a,slot){
 const guide=a.lesson
 if(!guide?.on||slot.zone==='battle')return ''
 if(slot.zone==='board'&&guide.expected==='move'||slot.zone==='power'&&guide.expected==='battle')return ''
 if(guide.keycard===slot.c)return ''
 return t(a.l,'本步目标 · ','Current goal · ')+esc(guide.task[2+a.l])
}
function command(a,slot){
 const p=a.g.players[0],d=def(slot.c),l=a.l
 if(a.table?.target)return t(l,'选择高亮的目标','Select a highlighted target')
 if(a.table?.offerPeek)return t(l,'点「返回选择」继续','Choose Back to choice to continue')
 if(a.table?.moving)return t(l,'选择另一个随从换位','Choose a different minion to move here')
 const goal=otherGoal(a,slot)
 if(goal)return goal
 if(slot.zone==='shop'&&!canBuy(p,slot.i)){
   const need=cost(p,slot.c)-p.gold
   return need>0?t(l,'还差 '+need+' 金币','Need '+need+' more Gold'):t(l,'手牌已满','Hand full')
 }
 const extras=t(l,'右键看详情','Right-click for details')
 if(slot.zone==='battle')return t(l,'再点一次查看详情','Select again for details')
 if(slot.zone==='power')return d.cost<0?t(l,'自动触发','Triggers automatically'):p.used.includes(slot.i)?t(l,'本回合已用','Used this turn'):canPower(p,slot.i)?t(l,'点击使用英雄技能','Click to use hero power'):t(l,'本回合暂时无法使用','Unavailable right now')
 if(slot.zone==='board')return t(l,'拖动换位 · 点按出售或查看','Drag to move · Click to sell or inspect')
 if(slot.zone==='shop')return t(l,'点击购买 · ','Click to buy · ')+extras
 return t(l,d.kind==='s'?'点按施法 · ':'点按上阵 · ',d.kind==='s'?'Click to cast · ':'Click to play · ')+extras
}
function actionLine(a,slot){
 const l=a.l,p=a.g.players[0],c=slot.c
 const move=a.lesson?.on&&a.lesson.expected==='move'
 const detail=btn('inspect',icon('book',24),'pop-act',c.uid,'aria-label="'+t(l,'查看图鉴','Collection')+'"')
 const dismiss=btn('unpick',icon('close',23),'pop-act',null,'aria-label="'+t(l,'关闭','Close')+'"')
 let action=''
 switch(slot.zone){
  case 'shop':action=btn('take',t(l,'购买','Buy')+coin(cost(p,c)),'pop-main',c.uid);break
  case 'hand':action=btn('take',c.kind==='u'?t(l,'上阵','Play'):t(l,'施放','Cast'),'pop-main',c.uid);break
  case 'power':if(def(c).cost>=0)action=btn('take',t(l,'使用','Use')+coin(def(c).cost),'pop-main',c.uid);break
  case 'board':{
    const sell=btn('sell',icon('sell',20)+t(l,'出售','Sell')+' '+coin('+1'),move?'pop-act':'pop-main',c.uid)
    const shift=btn('position',icon('flip',23)+t(l,'换位','Move'),move?'pop-main':'pop-act',c.uid)
    action=sell+shift
    break
  }
 }
 const other=otherGoal(a,slot)
 const hint=other?'<div class="peek-key">'+other+'</div>':''
 return hint+'<div class="pop-actions">'+(other?'':action)+detail+dismiss+'</div>'
}
function activations(p,c,l){
 return def(c).rules.map((r,j)=>{
  if(isFight(r.when)||(!r.limit&&!r.every))return ''
  const m=progress(p.meters,r,c,j)
  const title=t(l,'本回合触发','Triggered this turn')
  const label=m.fired+(m.limit?' / '+m.limit:'')
  const next=m.done?t(l,'已达上限','Limit reached'):m.step>1?t(l,'下次触发 ','Next ')+m.partial+' / '+m.step:''
  return '<div class="peek-meter'+(m.done?' spent':'')+'"><span>'+title+' <b>'+label+'</b></span><b>'+next+'</b></div>'
 }).join('')
}
export function peekCard(a,slot,pin=false){
 const c=slot.c,p=a.g.players[0],l=a.l,d=def(c)
 const cost0=slot.zone==='shop'?cost(p,c):null
 const keys=lexicon({...d,k:c.k??d.k})
 if(slot.zone==='shop'&&c.kind==='u'&&owned(p,c.id).length===2)keys.push('triple')
 const creations=[...new Set(d.rules.filter(e=>e.op==='spell').map(e=>e.id))].map(id=>def({kind:'s',id}))
 const cards=creations.map(e=>'<div class="peek-created"><img src="'+portrait(e.kind,e.id)+'" alt=""><span><b>'+esc(e.name[l])+'</b><br>'+esc(describe(e,l))+'</span></div>').join('')
 const help=cards+keys.filter(k=>words[k]&&(!cards||k!=='spell')).slice(0,4-creations.length).map(k=>'<div><b>'+esc(words[k][l])+'</b> '+esc(words[k][2+l])+'</div>').join('')
 const note=pin?actionLine(a,slot):'<div class="peek-key">'+command(a,slot)+'</div>'
 const meters=['power','board'].includes(slot.zone)?activations(p,c,l):''
 const content='<section class="peek-card"'+(pin?' role="group" aria-label="'+esc((d.title||d.name)[l])+'"':'')+'>'+caption(c,l,cost0,slot.zone!=='battle')+meters+note+'</section>'
 const panel=content+(!help||pin&&a.v.narrow?'':'<aside>'+help+'</aside>')
 mount(a,slot,panel,pin)
}
export function peekGuest(a,el,i){
 const l=a.l,g=a.g,p=g.players[i],self=i===0,d=heroes[p.hero],v=g.scout[i]
 if(!p)return
 let line=p.powers.map(c=>'<div class="guest-brief"><h4><img alt="" class="sigil" src="'+portrait('p',c.id)+'">'+def(c).title[l]+'</h4>'+rulesText(def(c),l)+'</div>').join('')
 const base='<div class="guest-mini"><div>'+av(p.hero)+'<div><strong>'+esc(d.name[l])+'</strong><small>'+(self?t(l,'你','You'):rivals[p.nick][l])+'</small></div></div>'+health(p.hp,p.armor)+'</div>'
 const row=!self&&v?'<div class="guest-sample">'+v.board.map(c=>'<img alt="" src="'+portrait('u',c.id)+'">').join('')+'</div>':''
 const tip=t(l,'点按查看阵容与记录','Click for lineup and history')
 mount(a,locationOf(el),'<section class="peek-card guest-card">'+base+line+row+'<div class="peek-key">'+tip+'</div></section>',false)
}
function mount(a,slot,html,pin){
 const root=$('#hover'),{w,h,narrow}=a.v
 const cash=!narrow&&a.place==='shop'&&$('.cash')
 const rightBound=cash?cash.offsetLeft-12:w-15,leftBound=15
 const gap=Math.max(21,slot.w*.114)+slot.w/2
 const side=slot.x<(leftBound+rightBound)*.5?1:-1
 root.innerHTML='<div class="peek '+(side>0?'peek-right':'peek-left')+(pin?' pinned':'')+'">'+html+'</div>'
 const el=root.firstChild
 const room=side>0?rightBound-slot.x-gap:slot.x-gap-leftBound
 if(el.offsetWidth>room||narrow)el.classList.add('stack')
 if(!narrow&&el.offsetHeight>h-34)el.classList.remove('stack')
 // Let the pointer travel along the offers without a neighboring card or
 // the tavern controls disappearing behind its description.
 const guided=!pin&&!narrow&&$('.lesson-box')
 const shop=!guided&&!narrow&&slot.zone==='shop'
 if(guided)el.classList.add('short-peek')
 const below=slot.y+slot.h*.55+14
 if(shop){
    el.classList.remove('stack')
    if(el.offsetHeight>h-below-18)el.classList.add('short-peek')
 }
 // A touch preview sits over or under the tapped card. Shrink only the
 // illustration if the actions would otherwise overlap the source.
 if(narrow&&pin&&el.offsetHeight>Math.max(slot.y-38,h-slot.y-160)-slot.h/2)el.classList.add('short-peek')
 const width=el.offsetWidth,height=el.offsetHeight
 let x=clamp(side===1?slot.x+gap:slot.x-width-gap,leftBound,rightBound-width)
 let y=clamp(slot.y-height*.46,16,h-height-16)
 if(shop&&height<=h-below-10){
   y=below
   const card=el.querySelector('.peek-card').offsetWidth
   x=clamp(slot.x-card*.5-(side<0?width-card:0),Math.min(a.world.layout.cx-a.world.layout.field/2,rightBound-width),rightBound-width)
 }
 if(guided){
    const rect=guided.getBoundingClientRect()
    const above=rect.top/a.v.s-height-10,under=rect.bottom/a.v.s+10
    if(above>=10)y=Math.min(y,above)
    else if(under+height<=h-10)y=Math.max(y,under)
 }
 if(narrow&&slot.zone){
    const over=slot.y-slot.h*.5-height-22,under=slot.y+slot.h*.5+22
    const bottom=h-height-(pin?142:18)
    x=clamp(slot.x-width*.5,22,w-width-22)
    y=clamp(over>16&&(slot.y>h*.55||under>bottom)?over:under,16,bottom)
 }
 Object.assign(el.style,{left:x+'px',top:y+'px'})
 if(pin&&(a.lesson?.keyboard||document.activeElement.matches('.card-hit:focus-visible,.power:focus-visible'))){
   const preferred=a.lesson?.on?el.querySelector('.pop-actions .pop-main'):null
   ;(preferred||el.querySelector('.pop-actions button'))?.focus({preventScroll:true})
 }
}
export function powerSlot(a,i){
 const el=$('.my-powers button[data-id="'+i+'"]')
 if(!el)return null
 return {...locationOf(el),zone:'power',c:a.g.players[0].powers[i],i:+i}
}

