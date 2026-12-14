import './arena.css'
import {offers} from '../scene/layout.js'
import {focal} from '../data/focal.js'
import {art,portrait} from '../assets.js'
import {canPower,targets,cost,rollPrice,worth,order,rank,def,tribe,heroes,venues,words,tribes} from '../logic/game.js'
import {describe,lexicon} from '../data/text.js'
import {icon,coin} from './icons.js'
import {btn,esc,call,center,put,hint,keyBtn,zero} from './dom.js'

export const av=(id,cls='')=>'<img class="avatar '+cls+'" style="object-position:50% '+focal[id]+'%" src="'+portrait('h',id)+'" alt="" draggable="false">'
const at=(name,x,y,w,h,inside)=>'<div class="'+name+'" style="'+center(x,y,w,h)+'">'+inside+'</div>'
const tools=(a,k)=>{
 return keyBtn('library','cards',a.tr('卡牌图鉴','Collection'))+
 keyBtn('guide','book',a.tr('游戏指南','Guide'))+
 btn('language',a.l?'中':'EN','tool lang',null,hint(a.tr('切换语言','Switch language')))+
 keyBtn('audio',a.prefs.mute?'mute':'audio',a.tr('声音','Audio'))+
 keyBtn('settings','settings',a.tr('设置','Settings'))
}
export function health(hp,armor,extra=''){
 return '<span class="health '+extra+'"><b>'+icon('heart',21)+Math.max(0,hp)+'</b>'+(armor?'<b>'+icon('armor',20)+armor+'</b>':'')+'</span>'
}
export const titleOf=(id,l)=>heroes[id]?.name[l]||''
export const starTier=t=>'<span class="star-tier">'+icon('star',18)+t+'</span>'
export function standings(a,previous=false){
 const g=a.g,p=g.players[0],l=a.l
 const table=previous?a.showRank:order(g)
 let body=''
 for(let i=0;i<table.length;i++){
   const player=table[i],u=g.players[player.i],me=u.i===0,out=!!player.place&&player.place>1
   const rival=!out&&u.i===(previous?a.combat?.game?.opponent:p.opponent)
   const name=titleOf(u.hero,l)
   const cls='guest'+(me?' mine':'')+(g.marks?.includes(u.i)?' marked':'')+(rival?' rival':'')+(out?' fallen':'')
   body+=btn('scout','<span class="g-rank">'+(me?icon('shine',15):out?player.place:i+1)+'</span>'+
   '<span class="g-portrait">'+av(u.hero)+(rival?'<small>VS</small>':'')+'</span><span class="g-hp">'+
   (out?'<em>×</em>':icon('heart',15)+Math.max(0,worth(player)))+'</span>'+starTier(player.tier),cls,u.i,
    'aria-label="'+esc(name)+'" data-scout="'+u.i+'"')
 }
 return '<div class="guests">'+body+'</div>'
}
function dealer(a,p){
 const l=a.l,buying=a.table?.drag?.slot?.zone==='board'
 const t=l?'Tavern':'酒馆'
 return btn('dealer','<span class="dealer-banner"><b>'+t+'</b>'+starTier(p.tier)+'</span><span class="dealer-icon"><img src="'+art('bartender')+'" alt=""></span><span class="collect">'+icon('sell',19)+(l?'Sell':'出售')+' +1</span>','dealer',null,hint(a.tr('查看本局规则。把场上随从拖到店长处，出售得 1 金币。','View rules. Drag a minion here from your board to sell for 1 Gold.')))
}
function control(a,act,ic,label,n,off=false,extra=''){
 return btn(act,icon(ic,26)+'<span>'+label+'</span>'+(n!=null?coin(n):''),'metal '+act+(off?' unaffordable':'')+extra,null,'aria-label="'+label+'"')
}
function powerButton(a,p,i){
 const c=p.powers[i],d=def(c),spent=p.used.includes(i),enabled=canPower(p,i)
 const val=d.cost<0?'<em>'+a.tr('被动','Passive')+'</em>':spent?icon('check',23):coin(d.cost)
 return btn('power','<span class="power-shape"><img class="sigil" src="'+portrait('p',c.id)+'" alt=""></span>'+
  '<span class="power-txt"><b>'+d.title[a.l]+'</b><span>'+val+(d.cost<0||spent?'':a.tr('使用','Use'))+'</span></span>',
 'power'+(enabled?' glowing':'')+(spent?' spent':'')+(a.table?.target?.source==='power'&&a.table.target.i===i?' casting':''),i,
 'data-help="power" aria-label="'+esc(d.title[a.l])+'"')
}
function playerDock(a,lay,p){
 const {k,cx,narrow:n,heroY}=lay
 const hero=btn('scout',av(p.hero)+'<span class="hero-cap">'+esc(heroes[p.hero].name[a.l])+'</span>'+health(p.hp,p.armor),
   'my-portrait',0,'data-scout="0" aria-label="'+esc(heroes[p.hero].name[a.l])+'"')
 const powers=p.powers.map((_,i)=>powerButton(a,p,i)).join('')
 return at('my-hero',n?cx-280:lay.heroX,heroY,n?155:146,n?158:154,hero)+
    at('my-powers '+(p.powers.length===2?'doubles':''),n?cx+35:cx-523*k,heroY,n?440:194,n?151:154,powers)
}
function buyout(g,p,lay,l){
 const amount=p.gold,usual=Math.min(g.round+2,10)
 const coins=Array.from({length:10},(_,i)=>'<u class="'+(i<amount?'lit':i<usual?'':'dimmed')+'"></u>').join('')
 const gold='<div class="balance"><div>'+coin()+'<b>'+amount+'</b><small>/ '+usual+'</small></div><i>'+coins+'</i></div>'
 const empty=!g.tutorial&&g.round===1&&!p.board.length
 return gold+call('battle',l?'Battle':'开战','fight-button'+(empty?' empty-start':''))
}

export function headsUp(a){
 const lay=a.world.layout,g=a.g,l=a.l,p=g.players[0],n=lay.narrow,t=(z,e)=>a.tr(z,e)
 const {k,w,h,cx,cy,handX,handY}=lay
 const trading=a.place==='shop'
 const shownRound=trading?g.round:a.combat.round
 const living=g.players.filter(p=>p.place===0||p.place===1).length
 let core=at('round-mark',n?146:106,n?57:44,n?248:174,n?85:66,
  keyBtn('home','home',t('返回主菜单','Return to title'))+'<div><b>'+t('第 '+shownRound+' 回合','Turn '+shownRound)+'</b><small>'+t(trading?'招募':'战斗',trading?'Recruit':'Combat')+'</small></div>')+
  at('field-tools',n?w-235:w-156,n?57:44,n?436:278,n?78:53,tools(a,k))
 const right=cx+651*k
 if(trading){
   const offer=offers(lay,p)
   const hY=n?offer.y-offer.h/2-80:46
   const level=control(a,'level','up',p.tier===6?t('满级','Max'):t('升级','Upgrade'),p.tier===6?null:p.upgrade,p.tier===6||p.gold<p.upgrade)
   const roll=control(a,'roll','roller',t('刷新','Refresh'),rollPrice(p),p.gold<rollPrice(p))
   const freeze=control(a,'freeze','freeze',p.frozen?t('解冻','Thaw'):t('冻结','Freeze'),null,false,p.frozen?' frozen':'')
   if(n){
     core+=at('bar-trade',cx,hY,885,96,level+dealer(a,p)+roll+freeze)
   }else{
     core+=at('bar-trade',cx+8,hY,898,86,level+dealer(a,p)+roll+freeze)
   }
   core+=at('cash',n?cx:right,n?h-85:lay.heroY,n?841:241,n?112:157,buyout(g,p,lay,l))
   core+=playerDock(a,lay,p)
   if(!p.board.length&&(!p.hand.length||p.hand.some(q=>q.kind==='u'))){
    core+=at('play-help',cx,lay.fieldY,lay.field-75,96,
      icon(p.hand.length?'drop':'hand',31)+'<b>'+(p.hand.length?t('点手牌上阵，或拖到这里','Click a minion in hand or drag it here'):t('点击随从购买，或向下拖进手牌','Click to buy, or drag a minion down to your hand'))+'</b>'+
      '<small>'+t('上阵最多 7 个随从，按从左往右的顺序出手。','Play up to seven. They attack from left to right.')+'</small>')
   }
   if(!p.hand.length){
    const x=n?cx:handX
    core+=at('rest',x,n?handY+15:handY+12,n?489:363,n?115:98,icon('cards',31)+
     '<div><b>'+t('手牌','Hand')+' <span>0 / 10</span></b><small>'+t('拖到这里购买','Drag here to buy')+'</small></div>')
   }else{
     core+=at('hand-count',n?cx:cx+432*k,n?handY-123:handY-115,117,36,icon('cards',21)+' '+p.hand.length+' / 10')
   }
   if(p.market.length)core+=at('market-btn',cx,lay.lineY,n?326:263,n?66:48,
    btn('market',icon('bag',27)+t('夜市特卖','Night Market')+coin(2),'metal'))
   if(p.ahead.length)core+=at('ahead-btn',n?cx+278:cx-474*k,lay.lineY,152,45,
    btn('ahead',icon('spark',20)+t('待触发','Next')+' ×'+p.ahead.length,'ahead'))
   if(p.free>0)core+=at('free-counter',n?cx+123:cx+113,n?offer.y-offer.h/2-26:hY+43,194,31,t('免费刷新 ×','Free ×')+p.free)
   core+=at('venue-badge',n?cx-304:272,n?lay.lineY:44,n?258:165,n?49:50,
    btn('rules',icon('pin',20)+venues[g.venue][l]+icon('chevron',16),'venue-tip'))
   if(!n)core+=at('field-count',cx+503*k,lay.lineY,108,30,icon('people',18)+' '+p.board.length+' / 7')
 }
 const listY=n?177:cy-(trading?36:0)
 if(!n){
    const alive=trading?living:a.combat.card.count
    core+=at('alive',cx-719*k,listY-305,146,42,
      btn('tribes',icon('people',20)+alive+' / 8'+icon('chevron',17),'alive-count'))
 }
 core+=at('guest-list',n?cx:cx-719*k,listY,n?866:148,n?117:548,standings(a,!trading))
 return core
}
export function hits(a,slots){
 const lay=a.world.layout,g=a.g,p=g.players[0],l=a.l
 let result=''
 for(const slot of slots){
   const c=slot.c,zone=slot.zone,label=def(c).name[l]
   const w=slot.w,h=slot.h
   let inside='',status=''
   let cls='card-hit hit-'+zone
   if(!g.tutorial&&g.round===1&&!p.board.length&&c.kind==='u'&&a.place==='shop'&&
      (zone==='shop'&&!p.hand.some(o=>o.kind==='u')&&p.gold>=cost(p,c)||zone==='hand'))cls+=' opening-choice'
   if(slot.matches){
     const triple=slot.matches>=2
     status=triple?a.tr('可三连','Triple'):a.tr('对子','Pair')
     inside+='<span class="counter-pair '+(triple?'gold':'')+'">'+icon('cards',17)+status+'</span>'
   }
   if(c.gold)status=a.tr('金色','Golden')
   if(zone==='board'&&c.gold)inside+='<i class="gold-pin">'+icon('star',18)+'</i>'
   result+=btn('slot',inside,cls,c.uid,'data-zone="'+zone+'" data-i="'+slot.i+'" aria-label="'+esc(status?label+' · '+status:label)+'" style="'+center(slot.x,slot.y,w,h)+'z-index:'+Math.round(slot.z)+';transform:rotate('+(-slot.rot)+'rad)"')
 }
 return result
}
export function showTarget(a){
 const bar=a.table?.target,p=a.g.players[0]
 if(!bar)return ''
 const c=bar.source==='power'?p.powers[bar.i]:p.hand[bar.i]
 const d=def(c)
 const targetList=targets(p,c)
 const stock=targetList.some(o=>p.shop.includes(o))
 return at('choose-target',a.v.w*.5,a.world.layout.lineY,Math.min(a.v.w-260,650),58,
  '<strong>'+(d.title||d.name)[a.l]+'</strong><b>'+a.tr(stock?'选择酒馆随从':'选择一个目标',stock?'Choose from the tavern':'Choose a target')+'</b>'+btn('cancelTarget',icon('close',21),'cancel-cast'))
}


