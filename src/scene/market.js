import {preview} from './routes.js'
import {hue} from './symbols.js'
import {clamp,tribes,tribe,targets,cost,owned,canPlay,canPower,canBuy} from '../logic/game.js'
import {arc,ease,mix,smooth,roster} from './layout.js'
import {sat,tween} from './fx.js'
import {$,locationOf} from '../ui/dom.js'
const tone=card=>card?.gold?'#ffe273':card?.kind==='u'?'#'+tribes[tribe(card)][2]:'#beafff'
const instruments=['beast','mech','undead','dragon','elf','demon','elemental','deep','anomaly','deploy','hatch','rally','welcome']
export function cardLayout(l,p,ghost=null){
 const slots=roster(l,p,ghost)
 for(const slot of slots){
   slot.price=slot.zone==='shop'?cost(p,slot.c):null
   slot.frozen=slot.zone==='shop'&&p.frozen
   if(slot.zone==='shop'&&slot.c.kind==='u'&&!slot.c.gold)slot.matches=owned(p,slot.c.id).length
 }
 return slots
}
const pos=(q,other)=>({...q,...other})
const elt=(selector,fallback)=>$(selector)?{...locationOf($(selector)),hud:true}:fallback
const up=(el,y)=>({...el,y:el.y-y})
export class MarketMotion{
 constructor(a){this.a=a;this.clear()}
 clear(){
   this.moves=new Map();this.oldies=[];this.pulses=new Map();this.hot=new Map();this.bursts=[]
 }
 plan(prev,slots,notes=[],enter=false){
    const a=this.a,p=a.g.players[0],l=a.world.layout,t=a.clock,fx=a.fx
    this.clear()
    const from=uid=>prev.find(s=>s.c.uid===uid),next=uid=>slots.find(s=>s.c.uid===uid)
    const dealer=elt('.dealer-icon',{x:l.cx,y:75})
    const counter=elt('.balance',l.cash)
    const level=elt('.metal.level',dealer)
    const end={x:l.cx,y:l.cy-13,z:125}
    const activator=elt('.power.glowing,.my-powers',counter)
    const moved=new Set()
    const velocity=(name,v,at,delay=0,pitch=1)=>a.sound.sound(name,v,clamp(((at?.x??l.cx)-l.cx)/(l.w*.63),-.86,.86),pitch,delay)
    const emit=(name,delay,at,opt)=>fx.add(name,t+delay,at,opt)
    const mover=(uid,dur,custom,wait=0)=>{if(!next(uid))return;this.moves.set(uid,{at:t+wait,dur,custom})}
    const old=(start,dur,custom,wait=0)=>{if(!start)return;moved.add(start.c.uid);this.oldies.push({at:t+wait,dur,start,custom})}
    const burst=(at,delay=0,value=1,color='#ffbc51')=>this.bursts.push({...at,t:t+delay,value,color})
    const pull=(start,dest,u,h=86,twist=.135)=>{
      const k=smooth(u),s=tween(start,dest,k),f=arc(u)
      s.z+=h*f;s.size*=1+.17*f;s.rot+=twist*f;s.tilt+=.23*f
      return s
    }
    const received=notes.find(n=>n.type==='choose'||n.type==='special')
    const refresh=notes.some(n=>n.type==='roll')
    const merges=notes.filter(n=>n.type==='triple')
    if(enter||refresh){
      velocity(enter?'shop':'shuffle',enter?.69:.64,dealer)
      for(const v of slots){
       if(v.zone!=='shop')continue
       const delay=.028*v.i
       mover(v.c.uid,.32,(e,f)=>{
        const k=ease(f)
        return {...e,y:e.y-120*(1-k),x:mix(l.cx,e.x,k),z:e.z+58*arc(f)+43*(1-k),rot:(1-k)*.2,flip:(1-k)*Math.PI,size:.34+.66*k}
       },delay)
       velocity('deal',.22,v,delay+.043,.94+v.i*.04)
      }
      if(refresh)for(const v of prev){
        if(v.zone==='shop')old(v,.175,(q,u)=>({...q,y:q.y-u*u*112,x:q.x-(q.x-l.cx)*u*.34,flip:Math.PI*u,size:1-u}))
      }
    }
    const voices=new Set()
    const links=notes.filter(n=>n.type==='signature')
    const closing=links.some(n=>['graft','dues','crystal'].includes(n.op))
    for(const n of notes){
      const q=next(n.uid),b=from(n.uid)
      switch(n.type){
       case 'buy':{
         velocity('buy',.9,b)
         if(b){
           emit('coins',0,counter,{hud:true,to:dealer,count:Math.min(5,b.price||1),radius:149,duration:.62})
           emit('shine',.02,b,{color:'#ffbe52',radius:105})
         }
         break
       }
       case 'sell':
         if(!b)break
         velocity('sell',.8,b)
         old(b,.31,(q,u)=>({...pull(q,pos(q,dealer),u,70),size:1-smooth(u,.25,.94),rot:-u*.25}))
         emit('coins',.19,dealer,{hud:true,to:counter,count:3})
         emit('label',.22,up(dealer,-65),{text:'+1',color:'#ffdb7b',size:1.1})
         break
       case 'draw':
         if(q&&q.zone==='hand'){
           const origin=b||pos(q,received?{...end,flip:.08,size:1.4}:{...dealer,flip:Math.PI,size:.23,z:119})
           mover(q.c.uid,.345,(dest,u)=>pull(origin,dest,u,102,-.19))
           if(!b)velocity('draw',.5,q,.06)
           emit('ring',.22,q,{radius:86,color:tone(q.c)})
         }
         break
       case 'play':
         if(!q||!b)break
         mover(q.c.uid,.415,(dest,u)=>{
            const k=smooth(u,0,.67)
            const v=pull(b,dest,k,149,.115)
            const f=arc(u*1.5)
            const bounce=arc(sat((u-.67)/.33))
            v.size+=f*.14-bounce*.068;v.z+=bounce*17;v.tilt-=.16*bounce
            return v
         })
         velocity('rush2',.44,b)
         velocity(instruments[tribe(q.c)],.73,q,.195)
         velocity(q.c.gold?'slam':'deploy',.9,q,.248)
         emit('motif',.225,q,{group:tribe(q.c),count:q.c.gold?32:18,radius:q.c.gold?172:138,gold:q.c.gold,duration:.87})
         emit('ring',.236,q,{radius:q.c.gold?193:138,color:tone(q.c)})
         emit('spark',.266,q,{radius:q.c.gold?211:156,color:tone(q.c)})
         if(q.c.gold)emit('rune',.2,q,{color:'#ffee74',radius:159})
         if(q.c.k.includes('S'))velocity('shield',.55,q,.29)
         burst(q,.268,q.c.gold?1.4:.7,tone(q.c))
         break
       case 'move':
         velocity('swap',.6,q)
         if(b&&q)mover(q.c.uid,.23,(dest,u)=>pull(b,dest,u,68,-.08))
         break
       case 'level':
         velocity('upgrade',.9,level)
         emit('spark',.07,level,{hud:true,count:26,radius:165,color:'#ffdf79'})
         emit('ring',0,level,{hud:true,radius:114,color:'#ffc053'})
         emit('label',.1,{x:l.cx,y:l.lineY,hud:true},{text:a.tr('酒馆升级','Tavern Tier')+'  '+n.n,color:'#ffe29d',duration:1})
         break
       case 'freeze':case 'thaw':{
         const freezing=n.type==='freeze'
         velocity(n.type,.89,dealer)
         for(const to of slots.filter(s=>s.zone==='shop')){
           const delay=(slots.length-to.i)%7*.035
           emit(freezing?'aura':'glass',delay,to,{color:'#75dfff',radius:115,count:14})
           if(freezing)emit('glow',delay,to,{color:'#3aabff',radius:125})
           this.pulses.set(to.c.uid,t+delay)
         }
         break
       }
       case 'triple':{
         const prior=n.used.map(from).filter(Boolean)
         const size=l.narrow?2.1:1.66
         const merged=q||{...n.card,x:l.cx,y:l.cy,z:45,w:l.handW,h:l.handH,c:n.card,zone:'hand'}
         const meet=pos(merged,{...end,rot:0,tilt:.25,size})
         for(const oldSlot of prior){
           old(oldSlot,.422,(o,u)=>{
             const v=pull(o,meet,u,80,(o.x-l.cx)*.0006)
             v.flash=smooth(u,.4,.94)*1.07;v.size*=1-smooth(u,.62,.98)
             return v
           })
           emit('arc',0,oldSlot,{to:meet,duration:.404,color:'#ffcb4f'})
         }
         mover(n.uid,1.37,(dest,u)=>{
           if(u<.26)return {...dest,size:0}
           const k=smooth(u,.265,.44)
           const v=pull(meet,dest,smooth(u,.69,1),86,.25)
           v.size*=k+.19*arc(sat((u-.26)/.205));v.flip=(1-k)*Math.PI
           v.flash=(1-k)*.94;v.focus=1;v.polish=smooth(u,.36,.77)
           return v
         })
         for(const type of ['rune','ring','spark','impact'])emit(type,.345,meet,{color:'#ffbe30',radius:type==='spark'?334:226,count:48,duration:type==='impact'?.48:.85})
         emit('label',.49,up(meet,-182),{text:a.tr('金色三连','Golden Triple'),size:1.28,color:'#ffe375',duration:.87})
         velocity('triple',1,meet);velocity('gold',.85,meet,.34);burst(meet,.37,1.9)
         break
       }
       case 'signature':{
         const to=next(n.to)||from(n.to)
         if(!to)break
         const source=next(n.donor)||q||b||activator
         const delay=(closing?0:n.op==='tide'?.083:.216)+.034*(to.i||0)
         const quiet=voices.has(n.op)
         emit('emblem',delay,source,{op:n.op,to,hud:!!source.hud,color:hue[n.op],factor:to.w/157,duration:closing?.65:.8,minor:quiet})
         if(!quiet)velocity(n.op,n.op==='graft'?.65:.58,source,delay+.012)
         voices.add(n.op)
         this.pulses.set(to.c.uid,t+delay+.193)
         break
       }
       case 'buff':{
         if(!q||(!n.a&&!n.h&&!n.k))break
         const delay=.198+q.i*.024
         if(!links.some(k=>k.to===n.uid)&&!this.pulses.has(n.uid)){
            velocity(n.k==='S'?'shield':'buff',.33,q,delay,1.1+.024*q.i)
            emit('aura',delay,q,{color:'#82e97d',radius:162})
            this.pulses.set(n.uid,t+delay)
         }
         const parts=notes.filter(k=>k.type==='buff'&&n.uid===k.uid)
         if(parts.at(-1)===n){
           const sum=key=>parts.reduce((v,m)=>v+(m[key]||0),0)
           if(sum('a')||sum('h'))emit('label',delay,up(q,32),{text:'+'+sum('a')+'/+'+sum('h'),color:'#80ff9e',duration:.92})
         }
         break
       }
       case 'spell':case 'skill':{
         const skill=n.type==='skill'
         const source=b||(skill?elt('.my-powers [data-id="'+(-n.uid-1)+'"] .power-shape',activator):activator),goal=next(n.target)||from(n.target)||end
         velocity(b?'spell':'ability',.96,source)
         if(skill){
           const mark=$('.my-powers [data-id="'+(-n.uid-1)+'"] .power-shape')
           if(mark&&!a.prefs.quiet)mark.animate([{scale:1},{scale:1.38,filter:'brightness(2.3)'},{scale:.94},{scale:1}],{duration:580,easing:'ease-out'})
           emit('motif',.195,goal,{group:9,count:21,radius:150,size:.87,splash:true,duration:.72})
         }
         if(b)old(b,.38,(q,u)=>({...pull(q,{...q,...end},u),size:(1+.28*arc(u))*(1-smooth(u,.47,1)),flash:u*.72}))
         emit('rune',0,goal,{color:'#85e1ff',radius:148})
         emit('arc',0,source,{to:goal,color:'#b98afe',size:1.15})
         emit('spark',.21,goal,{color:'#dda0ff'})
         burst(goal,.23,1.28,'#c087ff')
         break
       }
       case 'eat':
         if(from(n.from)&&q){
          velocity('devour',.7,q,.12)
          old(from(n.from),.475,(s,u)=>({...pull(s,q,u,80,-.325),size:1-smooth(u,.26,1),flip:u*1.29}))
          emit('arc',.1,from(n.from),{color:'#d83786',to:q})
          emit('ring',.32,q,{color:'#ff4792'})
         }
         break
       case 'transform':
         if(q&&from(n.from)){
           const b=from(n.from)
           mover(n.uid,.52,(dest,u)=>({...tween(b,dest,u),flip:u*Math.PI*2,z:dest.z+86*arc(u),flash:arc(u)*.92}))
           emit('spark',.19,q,{color:'#e9b0ff'});velocity('portal',.58,q)
         }
         break
       case 'coin':
         emit('coins',0,q||dealer,{to:counter,count:3})
         velocity('coin',.56,counter);break
       case 'power':case 'special':case 'choose':velocity('select',.8,activator);break
       case 'repeat':velocity('combo',.46,q);if(q)emit('ring',0,q,{color:'#8ee9ff'});break
       case 'full':a.toast(a.tr('手牌已满，拿不到这张牌。','Your hand is full. No room for this card.'));break
      }
    }
    for(const dest of slots){
      const start=from(dest.c.uid)
      if(!start||this.moves.has(dest.c.uid)||moved.has(dest.c.uid))continue
      if(start.x===dest.x&&start.y===dest.y&&start.zone===dest.zone)continue
      mover(dest.c.uid,.25,(v,u)=>tween(start,v,ease(u)),refresh?0:.045)
    }
    return merges.length?1.35:.35
 }
 draw(now,slots,controller){
   const a=this.a,l=a.world.layout,p=a.g.players[0],dr=controller.drag
   const over=controller.hover?.c?.uid
   const target=controller.target,aim=target||dr?.slot.zone==='hand'&&dr.slot.c.kind==='s'&&dr.slot
   const eligible=aim?(aim.allowed||targets(p,aim.c).map(c=>c.uid)):[]
   const safe=a.prefs.quiet
   let array=slots
   if(dr?.at>=0&&dr.slot.zone!=='shop'&&dr.slot.c.kind!=='s'){
    array=cardLayout(l,p,{...dr.slot,at:dr.at})
   }
   const out=[]
   let hover=null
   for(const dest of array){
     const uid=dest.c.uid
     if(dr?.slot.c.uid===uid)continue
     const anim=this.moves.get(uid),pulse=this.pulses.get(uid)
     let q={...dest}
     if(anim&&!safe){
       const u=(now-anim.at)/anim.dur
       if(u>=1)this.moves.delete(uid)
       else q={...q,...anim.custom(q,sat(u)),matches:dest.matches}
     }
     if(pulse&&!safe&&now>pulse&&now<pulse+.35){
       const k=arc((now-pulse)/.35)
       q.size=(q.size||1)+k*.065;q.flash=k*.26
     }
     const desired=over===uid&&!dr&&!a.dialog&&(!aim||eligible.includes(uid))||controller.pin?.c?.uid===uid
     let state=this.hot.get(uid)
     if(!state)this.hot.set(uid,state={at:now,k:0,on:false})
     if(state.on!==desired){state.at=now;state.on=desired}
     const f=safe?0:sat((now-state.at)*7.8)
     const factor=state.k=desired?mix(state.k,1,f):mix(state.k,0,f)
     if(factor>.002){
       const bottom=q.zone==='hand'
       const x=clamp(((controller.point?.x??q.x)-q.x)/q.w,-.5,.5)
       q.size=(q.size??1)*(1+(bottom?.24:.105)*factor);q.z+=factor*(bottom?96:61)
       q.tilt+=.145*factor;q.rot*=(1-factor);q.y-=factor*(bottom?52:10)
       q.flip=(q.flip||0)+x*.36*factor;q.sheen=x+.69;q.focus=factor
     }
     q.hot=desired;q.selected=target?.uid===uid||controller.moving?.c.uid===uid
     q.ready=eligible.includes(uid)||!!(controller.moving&&q.zone==='board')
     if(aim&&q.ready&&controller.point&&Math.abs(controller.point.x-q.x)<q.w*.55&&Math.abs(controller.point.y-q.y)<q.h*.56)hover=q
     out.push(q)
   }
   if(!safe)for(const {at,dur,start,custom} of this.oldies){
     const k=(now-at)/dur
     if(k>=1)continue
     const v=custom(start,sat(k))
     out.push({...v,matches:0,renderKey:'before'+start.c.uid})
   }
   if(dr){
     const q=this.held(dr,now)
     if(!aim||!eligible.length)out.push(q)
     else out.push({...dr.slot,selected:true,z:247,y:dr.slot.y-25})
   }
   let shake=0,light
   for(const b of this.bursts){
     if(safe)continue
     const age=now-b.t
     if(age>=0&&age<.3){
       const q=b.value*(1-age/.3)**2
       shake=q*3.1*Math.cos(age*77)*([0,.24,.86][a.prefs.shake]??0)
       light={x:b.x,y:b.y,value:q,color:b.color}
     }
   }
   const camera={x:shake*.6,y:-shake,zoom:1+Math.abs(shake)*.0017,...a.rig}
   if(safe)for(const q of out)q.still=true
   a.world.render(now,out,a.l,camera,light,safe?null:a.fx.events)
   a.fx.paint(now)
   if(!aim)preview(a,controller,out,now)
   if(aim&&eligible.length&&controller.point){
     const source=controller.slot(aim.uid)||aim
     if(source?.x)a.fx.aim(source,hover||controller.point,!!hover)
   }
   this.shown=out
 }
 held(d,now){
    return {...d.slot,x:d.x,y:d.y,z:241,rot:d.lean||0,tilt:.35,size:1.19,flip:(d.lean||0)*1.68,hot:true,focus:1,sheen:.82+Math.sin(now*4)*.62}
 }
}

