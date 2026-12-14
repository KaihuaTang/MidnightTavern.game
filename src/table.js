import {preload} from './assets.js'
import * as G from './logic/game.js'
import {MarketMotion,cardLayout} from './scene/market.js'
import {atPoint,dropIndex} from './scene/layout.js'
import {keysOf} from './scene/world.js'
import {offer,returnOffer} from './ui/pick.js'
import {btn,esc,$,$$,rect,locationOf,center} from './ui/dom.js'
import {peekCard,powerSlot,peekGuest} from './ui/peek.js'
import {showTarget} from './ui/arena.js'
import {icon} from './ui/icons.js'

export const actions=new Set(['slot','take','roll','freeze','level','power','sell','position','dealer','inspect','unpick','cancelTarget','choose','market','takeMarket','backOffer','viewOffer'])
const snap=s=>({...s,c:{...s.c}})
export class Table{
 constructor(a){
   this.a=a
   this.motion=new MarketMotion(a)
   this.bind()
 }
 get p(){return this.a.g?.players[0]}
 get l(){return this.a.world.layout}
 get active(){return this.a.place==='shop'&&this.a.g?.phase==='shop'&&!!this.a.slots}
 get open(){return this.active&&!this.a.dialog&&!this.a.busy}
 get canInspect(){return this.active||this.a.place==='battle'&&this.a.combat?.paused}
 slot(uid){
   if(uid<0&&this.active)return powerSlot(this.a,-Number(uid)-1)
   return this.a.slots?.find(q=>q.c.uid===+uid)
 }
 erase(){
   clearTimeout(this.timer);this.timer=null
   this.hover=null;this.pin=null
   this.a.hintEl=null;$('#hover').replaceChildren()
 }
 blur(){
   if(!this.pin)this.erase()
 }
 cancel(clear=true){
   this.erase()
   this.endDrag()
   this.target=null;this.moving=null
   if(clear&&this.active){this.labels();this.a.lesson?.draw()}
 }
 reset(){
   this.cancel(false)
   this.motion.clear()
   this.merging=0
   this.pendingAt=null;this.offerPeek=false
   this.point=null
 }
 labels(){
    const a=this.a
    const el=$('.slot-tools')
    if(!el||!this.active)return
    let body=showTarget(a)
    if(this.moving){
      const l=this.l
      body='<div class="choose-target" style="'+center(l.cx,l.lineY,l.narrow?693:575,58)+'">'+icon('flip',28)+
        '<strong>'+a.tr('选择要移动到的位置','Choose a destination')+'</strong>'+btn('unpick',icon('close',20),'cancel-cast')+'</div>'
    }
    if(this.drag){
      const d=this.drag,top=d.slot.zone==='board',bottom=d.slot.zone==='shop'
      const sell=top&&this.canSell(d)
      $('#stage').classList.toggle('would-sell',sell)
      if(top||bottom){
       const l=this.l
       body='<div class="drop-caption '+(top&&sell||bottom&&d.y>l.lineY?'drop-ok':'')+'" style="'+center(l.cx,l.lineY,l.narrow?455:381,52)+'">'+
         icon(top?'sell':'drop',23)+(top?a.tr('拖到酒馆，出售得 1 金币','Drop in tavern to sell for 1 Gold'):a.tr('向下拖到手牌，购买','Drag down to buy'))+'</div>'
      }
    }
    el.innerHTML=body
    if(this.target||this.moving){
      const nodes=$$('.card-hit',el.parentElement)
      for(const b of nodes)b.classList.toggle('eligible',this.target?this.target.allowed.includes(+b.dataset.id):b.dataset.zone==='board')
    }else for(const b of $$('.card-hit.eligible'))b.classList.remove('eligible')
    const pow=this.target?.source==='power'?this.target.i:-1
    $$('.my-powers .power').forEach((node,i)=>node.classList.toggle('casting',pow===i))
 }
 onReady(enter=false){
   const a=this.a
   this.waitForMovement=true
   const showing=this.offerPeek&&['market','discover'].includes(a.dialog)
   this.reset()
   this.offerPeek=showing
   a.fx.clear()
   a.slots=cardLayout(this.l,this.p)
   a.present();a.paintSlots()
   if(enter)this.motion.plan([],a.slots,[],true)
   this.tick()
   if(this.p.pending.length&&!a.dialog)this.pick()
   a.lesson?.draw()
 }
 tick(){
   const a=this.a
   if(!(this.active||this.closing)||!a.world?.key)return
   const merging=a.clock<this.merging
   $('#stage').classList.toggle('merging',merging)
   this.motion.draw(a.clock,a.slots,this)
   if(this.pendingAt!=null&&this.pendingAt<=a.clock&&!a.dialog&&!a.busy){
     this.pendingAt=null
     if(this.p.pending.length)this.pick()
   }
 }
 pick(market=false,silent=false){
   this.cancel()
   const a=this.a
   this.offerPeek=false;this.pendingAt=null
   if(!silent)a.sound.sound(market?'open':'discover',.98)
   a.dialog=market?'market':'discover'
   $('#modals').innerHTML=offer(a,market)
   a.lesson?.draw()
 }
 redisplay(){
    if(this.offerPeek)$('#modals').innerHTML=returnOffer(this.a)
    else $('#modals').innerHTML=offer(this.a,this.a.dialog==='market')
 }
 fail(zh,en){
   this.a.sound.sound('error',.52)
   this.a.toast(this.a.tr(zh,en))
   return false
 }
 blocked(c){
   const p=this.p,h=c?.kind==='h',d=G.def(c)
   if(!d)return false
   if(h&&d.cost<0){this.chooseSlot(this.slot(c.uid));return false}
   if(h&&p.used.includes(p.powers.indexOf(c)))return this.fail('本回合已经用过这个技能。','Power already used this turn.')
   if(h&&p.gold<d.cost)return this.noGold()
   if(d.kind==='u'&&p.board.length===7)return this.fail('场上已有 7 个随从。先卖出一个。','All 7 spots are full. Sell a minion first.')
   const ops=d.rules.map(e=>e.op)
   if(ops.includes('pairCopy'))return this.fail('需要两张同名普通随从。','You need a matching pair of regular minions.')
   if(ops.includes('echoSpell'))return this.fail('需要先施放一张法术。','Cast a spell first.')
   if(ops.includes('coupon'))return this.fail('当前没有可减免的升级费用。','No upgrade cost to reduce.')
   if(h&&p.hand.length>=10)return this.full()
   if(!p.board.length)return this.fail('需要先让随从上阵。','Play a minion first.')
   return this.fail('目前没有符合条件的目标。','No valid target at the moment.')
 }
 noGold(){return this.fail('金币不足。','Not enough Gold.')}
 full(){return this.fail('手牌已满。先打出一张牌。','Your hand is full. Play a card first.')}
 async trade(what,...args){
    const a=this.a,p=this.p,g=a.g
    if(!this.active||a.busy||a.dialog&&!['discover','market'].includes(a.dialog))return false
    if(p.pending.length&&what!=='choose'){this.pick();return false}
    if(!a.lesson?.allow(what,...args)&&a.lesson?.on)return false
    const prev=a.slots.map(snap)
    if(this.dropped){
      const {slot}=this.dropped
      const index=prev.findIndex(s=>s.c.uid===slot.c.uid)
      if(index>=0)prev[index]=snap(this.motion.held(this.dropped,a.clock))
      this.dropped=null
    }
    const success=G[what](g,p,...args)
    if(!success){
      if(what==='buy')return p.shop[args[0]]&&p.gold<G.cost(p,p.shop[args[0]])?this.noGold():this.full()
      if(what==='play'||what==='ability')return this.blocked(what==='play'?p.hand[args[0]]:p.powers[args[0]])
      if(what==='freeze')return this.fail('酒馆里没有卡牌可冻结。','No offers to freeze.')
      if(what==='level'&&p.tier===6)return this.fail('已达到最高的 6 级。','Already at Tier 6.')
      if(what==='move')return false
      if(what==='market'&&p.gold>=2)return this.full()
      return this.noGold()
    }
    a.busy=true
    try{
     this.cancel(false)
     if(a.dialog)a.closeModal()
     this.waitForMovement=true
     const notes=g.notes.map(n=>({...n}))
     a.lesson?.progress(what,...args)
     a.save?.()
     await preload(keysOf([...p.shop,...p.hand,...p.board,...p.pending.flatMap(q=>q.options),...p.market]))
     if(a.g!==g||a.place!=='shop')return false
     a.slots=cardLayout(this.l,p)
     a.present();a.paintSlots()
     const delay=this.motion.plan(prev,a.slots,notes)
     const cue=notes.some(n=>n.type==='triple')?'golden':what==='ability'?'power':what==='level'?'level':''
     if(cue&&!a.prefs.quiet)a.world.stage?.cue?.(cue,a.clock)
     if(notes.some(n=>n.type==='triple')&&!a.prefs.quiet)this.merging=a.clock+delay
     if(p.pending.length)this.pendingAt=a.clock+(a.prefs.quiet?0:Math.min(.65,delay+.048))
     this.tick()
     a.lesson?.draw()
    }finally{a.busy=false}
    return true
 }
 chooseSlot(slot){
   if(!slot)return
   const a=this.a
   if(this.pin?.c.uid===slot.c.uid){this.cancel();return}
   this.cancel()
   this.pin=slot
   peekCard(a,slot,true)
   a.sound.sound('focus',.54)
 }
 startTarget(slot,pos,options){
    this.erase()
    this.moving=null
    const source=slot.zone
    this.target={source,i:slot.i,pos,uid:slot.c.uid,allowed:options.map(c=>c.uid)}
    this.a.sound.sound('select',.61)
    this.labels()
    this.a.lesson?.draw()
    return true
 }
 async playOrCast(slot,pos=this.p.board.length,picked=null){
    if(!slot||!this.open)return
    const {c,i,zone}=slot,p=this.p,a=this.a
    if(zone==='shop')return this.trade('buy',i)
    if(a.lesson?.on&&['power','hand'].includes(zone)&&!a.lesson.allow(zone==='power'?'ability':'play',i))return false
    if(zone==='board'){this.chooseSlot(slot);return}
    const power=zone==='power'
    if(power?!G.canPower(p,i):!G.canPlay(p,i))return this.blocked(c)
    const list=G.targets(p,c)
    if(list.length&&!list.some(v=>v.uid===picked))return this.startTarget(slot,pos,list)
    return power?this.trade('ability',i,picked):this.trade('play',i,pos,picked)
 }
 async action(act,id,b){
    const a=this.a,p=this.p
    if(!this.active||a.busy)return
    if(act==='choose'&&a.dialog==='discover')return this.trade('choose',+id)
    if(act==='takeMarket'&&a.dialog==='market')return this.trade('market',+id)
    if(['viewOffer','backOffer'].includes(act)&&['discover','market'].includes(a.dialog)){
       this.erase()
       this.offerPeek=act==='viewOffer'
       if(!this.offerPeek)this.redisplay()
       else $('#modals').innerHTML=returnOffer(a)
       return
    }
    if(a.dialog){
     if(this.offerPeek&&act==='slot'){
      const el=this.slot(id)
      if(this.pin===el)this.erase()
      else if(el){this.erase();this.pin=el;peekCard(a,el,false)}
     }
     return
    }
    if(!this.open)return
    if(p.pending.length){this.pick();return}
    if(act==='cancelTarget'||act==='unpick')return this.cancel()
    if(act==='inspect'){
       const q=this.slot(id)
       if(q){this.cancel();a.openLibrary(q.c.kind,q.c.id,q.c.gold)}
       return
    }
    if(act==='position'){
       this.cancel()
       this.moving=this.slot(id);this.labels()
       return
    }
    if(act==='slot'||act==='power'){
      const s=act==='slot'?this.slot(id):powerSlot(a,+id)
      if(!s)return
      if(this.target){
        const to=this.target
        if(s.c.uid===to.uid){this.cancel();return}
        if(!to.allowed.includes(s.c.uid))return this.fail('请选择发光的随从。','Choose a highlighted minion.')
        return this.playOrCast(this.slot(to.uid),to.pos,s.c.uid)
      }
      if(this.moving){
       const from=this.moving.i
       this.cancel()
       if(s.zone==='board')return this.trade('move',from,s.i)
       return
      }
      if((this.touch||a.v.narrow)&&this.pin?.c.uid!==s.c.uid)return this.chooseSlot(s)
      return this.playOrCast(s)
    }
    if(act==='take')return this.playOrCast(this.slot(id))
    if(act==='sell'){
      const slot=this.slot(id);if(slot?.zone==='board')return this.trade('sell',slot.i)
      return
    }
    if(act==='dealer'&&this.pin?.zone==='board')return this.trade('sell',this.pin.i)
    this.cancel()
    if(act==='market'&&p.market.length)return this.pick(true)
    if(act==='dealer')return a.act('rules')
    if(['level','roll','freeze'].includes(act))return this.trade(act)
 }
 pointAt(e){
    return rect(this.a.v,e)
 }
 tip(e){
    if(this.waitForMovement)return false
    if(this.drag||this.pin||this.hold||this.target||!this.open||this.pendingAt!=null)return false
    const a=this.a,el=e.target.closest('[data-scout],.card-hit,.power')
    if(!el)return false
    this.erase()
    if(el.dataset.scout!=null){
      this.timer=setTimeout(()=>{
        if(!el.isConnected||!this.open)return
        a.hintEl=el;peekGuest(a,el,+el.dataset.scout)
      },224)
      return true
    }
    const s=el.matches('.power')?powerSlot(a,+el.dataset.id):this.slot(el.dataset.id)
    if(s){
      this.hover=s
      if(e.pointerType)this.point=this.pointAt(e)
      this.timer=setTimeout(()=>{
        if(this.hover!==s||this.drag||this.hold||this.pin||!this.open||!el.isConnected)return
        a.hintEl=el;peekCard(a,s)
      },134)
    }
    return true
 }
 canSell(d){return d.y<this.l.lineY-14&&Math.abs(d.x-this.l.cx)<this.l.field*.58}
 canDrop(d){return d.y>this.l.lineY+38}
 outside(){
   if(this.drag||this.hold)this.dropClick=true
   this.cancel()
   this.dropped=null
 }
 startDrag(el,e){
    const slot=this.slot(+el.dataset.id)
    if(!slot)return
    this.hold={slot,id:e.pointerId,start:this.pointAt(e),el}
    if(this.touch){
      this.long=setTimeout(()=>{
        if(!this.open||!this.hold||this.drag||this.moving||this.target)return
        this.dropClick=true
        this.chooseSlot(slot)
      },500)
    }
 }
 movePointer(e){
    this.point=this.pointAt(e)
    if(!this.hold||this.hold.id!==e.pointerId||!this.open)return
    const {start,slot,el}=this.hold,{x,y}=this.point
    if(!this.drag){
      const dist=Math.hypot(x-start.x,y-start.y)*this.a.v.s
      if(dist<7)return
      clearTimeout(this.long);this.long=null
      this.erase()
      try{el.setPointerCapture(e.pointerId)}catch{}
      this.drag={slot,at:-1,x:start.x,y:start.y,lean:0}
      this.a.sound.sound('pick',.71)
      $('#stage').classList.add('dragging')
      if(slot.zone==='board')$('#stage').classList.add('selling')
    }
    const d=this.drag
    d.lean=G.clamp((x-d.x)*.0034,-.18,.18)
    d.x=x;d.y=y
    d.at=dropIndex(this.l,this.p,slot,x,y)
    if(!this.a.frameEnabled)this.tick()
    this.labels()
 }
 endDrag(){
    clearTimeout(this.long);this.long=null
    if(this.hold){
      const {el,id}=this.hold
      try{if(el.hasPointerCapture(id))el.releasePointerCapture(id)}catch{}
    }
    this.hold=null;this.drag=null
    $('#stage').classList.remove('dragging','selling','would-sell')
 }
 async release(e){
    if(!this.hold||this.hold.id!==e.pointerId)return
    const d=this.drag
    this.endDrag()
    if(!d||!this.open)return
    this.labels()
    this.dropClick=true
    const s=d.slot
    this.dropped=d
    const target=atPoint(this.a.slots.filter(o=>o.c.uid!==s.c.uid),d.x,d.y)
    try{
     switch(s.zone){
      case 'shop':if(this.canDrop(d))return await this.playOrCast(s);break
      case 'hand':
        if(s.c.kind==='u'){
          if(d.at<0)return false
          return await this.playOrCast(s,d.at)
        }
        if(d.y<this.l.handY-this.l.handH*.57)return await this.playOrCast(s,this.p.board.length,target?.c.uid)
        break
      case 'board':
        if(this.canSell(d))return await this.trade('sell',s.i)
        if(d.at>=0)return await this.trade('move',s.i,d.at)
        break
     }
     this.a.sound.sound('back',.46)
     return false
    }finally{this.dropped=null}
 }
 hitStage(e){
    if(!this.a.world?.stage)return false
    const {x,y}=this.pointAt(e),a=this.a,stage=a.world.stage
    for(const [obj,major] of [[stage,true],[stage.props,false]]){
      if(!obj?.click)continue
      const pt=obj.click
      if(Math.hypot(pt.x-x,pt.y-y)>pt.r*1.16)continue
      obj.touch(a.clock)
      const clips=major?['train','whale','fox','eclipse','orbit','lion']:['dish','nautilus','lantern','lift','lily','cauldron']
      a.sound.sound(clips[a.g.venue],major?.75:.68,.17,1)
      a.fx.add('spark',a.clock,pt,{radius:125,count:19,color:'#ffcc62'})
      return true
    }
    return false
 }
 bind(){
   const a=this.a
   document.addEventListener('pointerdown',e=>{
     this.dropClick=false
     this.touch=e.pointerType==='touch'||e.pointerType==='pen'
     if(!this.open||e.button!==0||e.isPrimary===false||e.target.closest('#flash'))return
     this.point=this.pointAt(e)
     const el=e.target.closest('.card-hit')
     if(el&&!this.target&&!this.moving){this.startDrag(el,e);return}
     if(!e.target.closest('button,.pinned')){
        this.cancel()
        this.hitStage(e)
     }
   },true)
   document.addEventListener('pointermove',e=>{
     if(!this.active)return
     if(this.waitForMovement&&e.pointerType==='mouse'&&this.open){
       this.waitForMovement=false
       this.tip(e)
     }
     this.movePointer(e)
   },{passive:true})
   document.addEventListener('pointerup',e=>this.release(e).catch(e=>{console.error(e);a.toast(e.message)}),true)
   document.addEventListener('pointercancel',e=>{if(this.hold?.id===e.pointerId)this.outside()})
   document.addEventListener('click',e=>{
     if(this.dropClick){this.dropClick=false;e.stopImmediatePropagation();e.preventDefault()}
   },true)
   document.addEventListener('contextmenu',e=>{
     if(!this.active||a.dialog)return
     e.preventDefault()
     if(this.target||this.moving||this.drag){this.outside();return}
     const item=e.target.closest('.card-hit,.power')
     if(!item)return this.cancel()
     const slot=item.classList.contains('power')?powerSlot(a,+item.dataset.id):this.slot(item.dataset.id)
     if(slot){this.cancel();a.openLibrary(slot.c.kind,slot.c.id,slot.c.gold)}
   })
   window.addEventListener('blur',()=>{if(this.active)this.outside()})
 }
 keyboard(e){
    const a=this.a
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
    if(a.dialog==='discover'||a.dialog==='market'){
      if(e.key==='Escape'){
       if(this.offerPeek){this.erase();a.act('backOffer')}
       else if(a.dialog==='market')a.closeModal()
       else a.act('viewOffer')
      }
      if(!this.offerPeek&&['1','2','3'].includes(e.key))a.act(a.dialog==='market'?'takeMarket':'choose',+e.key-1)
      return
    }
    if(!this.open)return
    if(e.key==='Escape'){
       if(this.pin||this.target||this.moving||this.drag)this.outside()
       else a.act('settings')
       return
    }
    if(e.key===' '&&e.target.closest('button'))return
    const key=e.key.toLowerCase(),hot={r:'roll',f:'freeze',u:'level',' ':'battle',g:'guide',c:'library'}
    if(key==='q'||key==='w'){
       const index=key==='q'?0:1
       if(this.p.powers[index])a.act('power',index)
       e.preventDefault()
    }
    if(hot[key]){e.preventDefault();a.act(hot[key])}
    else if(/^\d$/.test(key)){
       const slot=this.p.hand[key==='0'?9:+key-1]
       if(slot){this.touch=false;e.preventDefault();a.act('take',slot.uid)}
    }
 }
}

