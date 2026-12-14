import './pick.css'
import {icon,coin} from './icons.js'
import {caption} from './peek.js'
import {canMarket,owned} from '../logic/game.js'
import {$,$$,btn,call,esc} from './dom.js'
import {starTier} from './arena.js'

export function offer(a,market=false){
 const p=a.g.players[0],l=a.l,t=(x,y)=>a.tr(x,y)
 const d=p.pending[0],extra=!market&&d?.kind==='power'
 const options=market?p.market:d?.options||[]
 const heading=market?t('夜市特卖','Night Market'):extra?t('第二英雄技能','Second hero power'):t('发现随从','Discover a minion')
 const full=p.hand.length>=10
 const lesson=a.lesson?.on&&a.lesson.expected==='choose'&&!market
 // Rebuild the guidance with the offers so View board and language changes
 // always return to the same instruction.
 const subtitle=lesson?a.lesson.task[4+l]:
   market?full?t('手牌已满。先打出一张牌，再回来购买。','Your hand is full. Play a card before buying.'):
     p.gold<2?t('还需要 '+(2-p.gold)+' 金。先卖出随从，或使用金币法术。','You need '+(2-p.gold)+' more Gold. Sell a minion or play a Gold Coin.'):
     t('本回合限定。花 2 金买一张法术。','Buy one spell for 2 Gold before the turn ends.'):
   extra?t('选一项额外技能，本局一直有效。','Choose an extra power for the rest of the game.'):
   full?t('手牌已满。只有能腾出手牌空位的三连才会保留，否则选中的随从会被丢弃。','Your hand is full. Your pick will be discarded unless a Triple frees a hand slot.'):
   t('选一只随从，免费加入手牌。','Choose one minion to add to your hand for free.')
 const close=market?btn('close',icon('close',25),'tool market-close',null,'aria-label="'+t('关闭','Close')+'"'):''
 const cards=options.map((c,i)=>{
   const n=c.kind==='u'?owned(p,c.id).length:0
   const burns=!extra&&!market&&full&&!(n===2&&p.hand.some(v=>v.kind==='u'&&!v.gold&&v.id===c.id))
   const txt=burns?t('丢弃','Discard'):extra?t('选择技能','Take power'):n===2?t('合成金卡','Make a Triple'):n===1?t('组成对子','Make a pair'):market?t('购买','Buy'):t('选择','Take')
   const cmd=market?'takeMarket':'choose'
   const off=market&&!canMarket(p,i)
   const num='<kbd aria-hidden="true">'+(i+1)+'</kbd>'
   const action=(n===2&&!burns?icon('star',22):'')+txt+(market?coin(2):icon('arrow',24))
   return btn(cmd,caption(c,l,null,false)+'<div class="pick-footer">'+num+'<span>'+action+'</span></div>',
     'reward'+(burns?' burns':'')+(off?' unavailable':'')+(n===2&&!burns?' triple':''),i,'aria-keyshortcuts="'+(i+1)+'" style="--index:'+i+'"')
 }).join('')
 const view=btn('viewOffer',icon('eye',26)+t('看棋盘','View board'),'ghost')
 const balance=market?'<b>'+coin(p.gold)+t('可用','available')+'</b>':extra?'':'<b>'+icon('cards',22)+t('手牌','Hand')+' '+p.hand.length+' / 10</b>'
 return '<div class="pick-modal" role="dialog" aria-modal="true" aria-labelledby="pick-title" aria-describedby="pick-tip"><div class="pick-box">'+
   '<div class="pick-head"><h2 id="pick-title">'+heading+(market||extra?'':starTier(d.tier))+'</h2><p id="pick-tip">'+esc(subtitle)+'</p></div>'+
   '<div class="pick-cards">'+cards+'</div><div class="pick-bottom">'+balance+view+'</div>'+close+'</div></div>'
}
export function returnOffer(a){
 return '<div class="back-offer">'+call('backOffer',a.tr('返回选择','Back to choice'),'compact',null,'aria-keyshortcuts="Escape"')+'</div>'
}

// Number shortcuts and Escape are handled by Table. Keep focus inside the
// active choice dialog when the board behind it is temporarily unavailable.
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return
 const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,Tab:e.shiftKey?-1:1}[e.key]
 if(!dir)return
 const panel=$('#modals .pick-modal')
 if(!panel)return
 const buttons=$$(e.key==='Tab'?'button':'.reward',panel)
 const i=buttons.indexOf(document.activeElement),n=buttons.length
 e.preventDefault()
 buttons[i<0?dir<0?n-1:0:(i+dir+n)%n]?.focus({preventScroll:true})
})
