import {preload} from '../assets.js'
import {loadResidents,acting,clamp,mix,smooth} from './actors.js'
import {LobbySound} from './foley.js'
import {Deck,stockShelf,count} from './deck.js'
import {$,zero} from '../ui/dom.js'
const point=(x,y)=>({x,y})
const signed=t=>clamp(t,-1,1)
// One camera frustum in the center of the room. The portrait version
// keeps the clock, cat, owner and the same physical spread in frame.
export function seat(v){
 const {w,h,narrow}=v
 if(narrow){
    const s=Math.min(w/1069,(h-672)/772,1.37)
    return {x:w/2-1073*s,y:h/2-423*s-43,s}
 }
 const s=1
 return {x:w/2-800,y:h/2-450,s}
}
const places=['head','cat','hand']
const captions=[
 ['我是绢羽，欢迎换乘。','Kinu here. Welcome aboard.'],
 ['装甲就绪。列车准点。','Suit locked. Train on time.'],
 ['店长有八只手，正好一桌。','Eight arms. Eight seats.'],
 ['时空重合。下一站，明天。','Next stop, tomorrow.']
]
export class Hall{
 constructor(a){
   this.a=a;this.stage=$('#stage');this.node=$('#foyer')
   this.foley=new LobbySound(a);this.deck=new Deck(this.node,a)
   this.vista=$('#vista')
   this.last={head:-10,hand:-10,cat:-10,ear:-10,guard:-10,strain:-10}
   this.look={x:0,y:0,hx:0,hy:0,dx:0,dy:0,over:0,cat:0,px:919,py:408,armor:0,rift:0,fx:0,fy:0,grip:0,guard:0,strain:0,cx:0,cy:0,chx:0,chy:0,touch:0,code:0}
   this.pointer=null;this.press=null;this.focus='';this.tap=0
   this.since={armor:-5,rift:-5}
   this.until=0;this.deter=false;this.blocked=false;this.touch=false
   this.listen()
 }
 load(){return Promise.all([preload(['foyer/concourse']),loadResidents(),stockShelf(this.deck.pack)])}
 setup(){
   const a=this.a
   this.node.hidden=a.place!=='home'
   if(this.node.hidden){
     this.release();this.dismiss(true);this.deck.reset();this.foley.stop()
     this.vista.style.transform=''
     return
   }
   const r=this.r=seat(a.v)
   this.release()
   const world=(x,y)=>point(r.x+r.s*x,r.y+r.s*y)
   this.aim={head:world(1381,304),cat:world(1336,556),hand:world(920,703)}
   this.node.style.removeProperty('transform')
   this.cover=$('.terminal-title');this.line=$('.station-caption')
   this.title=$('.station-menu')
   this.deck.fit(a.v,r)
   this.draw(true)
   this.updatePage()
 }
 updatePage(){
   const p=$('.spread-pos'),k=this.deck.pack
   if(!p)return
   p.textContent=zero(k+1)
   const bar=$('.spread-progress')
   bar.style.setProperty('--index',(k/(count-1)*100)+'%')
 }
 active(){return this.a.place==='home'&&!this.a.dialog&&this.a.ready&&!this.a.curtain?.busy}
 card(i){return /^card[0-2]$/.test(i)?+i[4]:-1}
 hover(key=''){
    if(this.focus===key)return
    this.focus=key
    const a=this.a,i=this.card(key)
    this.deck.hover(i,a.clock)
    this.stage.style.cursor=i!==-1?(i===2&&this.deck.bound?'help':'grab'):key?'pointer':''
    if(i>-1&&!(i===2&&this.deck.bound))a.sound.sound('rail',.32,(i-1)*.22,.91+.076*i)
    if(key==='cat')this.last.ear=a.clock
    if(key==='head')a.sound.sound('hover',.19)
    if(key==='hand')this.foley.cue('tick',.75,.07)
 }
 release(){
    this.press=this.pointer=null;this.touch=this.blocked=false;this.hover()
    this.stage.style.cursor=''
    this.deck.release()
 }
 loc(x,y){return point((x-this.r.x)/this.r.s,(y-this.r.y)/this.r.s)}
 hit(x,y){
   const p=this.loc(x,y)
   const inside=(x,y,w,h)=>((p.x-x)/w)**2+((p.y-y)/h)**2<1
   if(inside(920,702,139,35))return 'hand'
   if(inside(1335,553,99,97)||inside(1410,653,190,79))return 'cat'
   const i=this.deck.hit(p.x,p.y)
   if(i!==-1)return 'card'+i
   if(inside(1375,283,159,172)||inside(1415,452,137,119))return 'head'
   if(Math.abs(Math.hypot(p.x-920,p.y-383)-326)<24)return 'hand'
   return ''
 }
 move(e){
   this.activeTo=performance.now()+1600
   const v=this.a.v
   const blocked=e.target?.closest?.('button, input, a, [data-act],#modals')
   const x=e.clientX/v.s,y=e.clientY/v.s
   const p=this.pointer=this.loc(x,y)
   this.leave=null;this.touch=e.pointerType==='touch';this.blocked=!!blocked
   if(this.press?.caught){this.stage.style.cursor='grabbing'}
   else if(this.deck.drag){
     this.deck.pull(p)
     if(this.deck.drag.moved)this.stage.style.cursor='grabbing'
   }else this.hover(blocked?'':this.hit(x,y))
   return p
 }
 dismiss(now=false){
   this.until=0;this.deter=true
   if(now){
      Object.assign(this.look,{armor:0,rift:0,grip:0,guard:0,strain:0,code:0})
      this.deck.bound=false
      for(const key of Object.keys(this.last))this.last[key]=-10
   }
 }
 rescue(tug=false){
   const t=this.a.clock
   if(t-this.last.guard<.68)return
   if(tug){
      this.last.strain=t
      this.foley.cue('strain',.99,.18)
   }
   this.last.guard=t+(tug?.155:0)
   this.foley.cue('guard',.78,.39)
   this.dismiss()
   this.activeTo=performance.now()+2300
 }
 async trigger(key,step=1){
    const a=this.a,i=this.card(key)
    if(!this.active())return
    this.activeTo=performance.now()+3150
    if(i===2&&this.deck.bound){this.rescue(true);this.draw(true);return}
    if(i>=0){this.deck.pin(i);a.sound.sound('pick',.55);this.draw(true);return}
    if(!places.includes(key))return
    const t=a.clock
    if(t-this.last[key]<(key==='hand'?.28:.55))return
    this.last[key]=t;this.effect=key
    if(key==='head'){
      if(this.look.rift>.45)this.rescue()
      this.stamp=this.tap++%captions.length
      a.sound.sound('keeper',.55,.24,1.02)
    }
    if(key==='cat'){
       if(this.look.rift>.745)this.dismiss()
       else{
          this.deter=false;this.until=t+5
          this.foley.cue('purr',.84,.33)
       }
    }
    if(key==='hand'){
       if(this.look.grip>.02)this.rescue()
       else this.dismiss()
       a.sound.sound('shuffle',.68)
       a.sound.sound('focus',.47,-.08,1.07,.19)
       await this.deck.change(step)
    }
    this.draw(true)
 }
 listen(){
   const listen=(type,fn)=>document.addEventListener(type,e=>{
     if(!this.active())return
     if(this.press!=null&&e.pointerId!=null&&e.pointerId!==this.press.id)return
     fn(e)
   })
   listen('pointerdown',e=>{
     if(e.button!==0||e.target.closest('button,input,a,#modals'))return
     const p=this.move(e),key=this.focus
     if(!key)return
     this.press={key,x:p.x,y:p.y,id:e.pointerId}
     if(key==='card2'&&this.deck.bound){
        this.press.caught=true;this.rescue(true)
        this.stage.style.cursor='grabbing'
     }else if(this.card(key)!==-1)this.deck.grab(this.card(key),p,e.pointerType)
     try{e.target.setPointerCapture(e.pointerId)}catch{}
   })
   listen('pointermove',e=>{this.move(e)})
   listen('pointerup',e=>{
     if(!this.press)return
     const p=this.move(e),start=this.press
     this.press=null
     const released=this.deck.release()
     if(start.caught)this.stage.style.cursor=this.deck.bound?'help':'grab'
     else if(this.card(start.key)!==-1){
        if(released>=0)this.trigger(start.key)
        else this.a.sound.sound('rail',.45)
        this.stage.style.cursor='grab'
        if(this.a.prefs.quiet)this.draw(true)
     }else if(Math.hypot(start.x-p.x,start.y-p.y)<44)this.trigger(start.key)
     if(e.pointerType==='touch'){this.leave=this.a.clock+.81;this.hover()}
     else this.move(e)
   })
   listen('pointercancel',()=>this.release())
   listen('pointerout',e=>{if(!e.relatedTarget&&!this.press)this.release()})
   listen('keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
     const k=e.key.toLowerCase()
     const key=({'1':'card0','2':'card1','3':'card2','h':'hand','arrowleft':'hand','arrowright':'hand','b':'cat','n':'head'})[k]
     if(key){e.preventDefault();this.trigger(key,k==='arrowleft'?-1:1)}
     if(k==='escape'){this.deck.reset();this.dismiss(true);this.release();this.draw(true)}
   })
   window.addEventListener('blur',()=>this.release())
 }
 draw(force=false){
    const {a,deck,look}=this
    if(!deck.mode||a.place!=='home')return
    if(!force&&!this.active()){
       if(this.focus||this.press||this.pointer)this.release()
       if(this.foley.last.size)this.foley.stop()
       return
    }
    const quiet=a.prefs.quiet,t=a.clock
    if(quiet&&!force&&!this.press&&this.lastQuiet&&t-Math.max(...Object.values(this.last))>2.6&&!look.rift)return
    this.lastQuiet=quiet
    const dt=Math.min(.22,Math.max(.0002,t-(this.prev??t)))
    this.prev=t
    if(this.leave&&t>this.leave){this.leave=null;this.pointer=null}
    const b=this.pointer
    const damp=(key,x,r)=>look[key]=mix(look[key],quiet?0:x,1-Math.exp(-r*dt))
    const dx=damp('dx',b?signed((b.x-800)/781):0,8)
    const dy=damp('dy',b?signed((b.y-450)/422):0,8)
    const lx=damp('x',b?Math.tanh((b.x-1352)/335):0,18)
    const ly=damp('y',b?Math.tanh((b.y-305)/298):0,16)
    damp('hx',lx,5.35);damp('hy',ly,5.05)
    const cx=damp('cx',b?Math.tanh((b.x-1336)/248):0,21)
    const cy=damp('cy',b?Math.tanh((b.y-556)/220):0,18)
    damp('chx',cx,4.86);damp('chy',cy,4.66)
    damp('over',+(this.focus==='head'),6);damp('cat',+(this.focus==='cat'),7)
    look.px=b?.x??919;look.py=b?.y??410
    const age={}
    for(const [k,n] of Object.entries(this.last))age[k]=t-n
    // First look, then a slow approach. A fly-by or pass over the media
    // controls cannot suddenly bring the eight arms down on the table.
    const can=b&&!this.blocked&&!this.touch&&!deck.drag&&!this.press?.caught&&!quiet
    const clear=can&&this.card(this.focus)===-1
    const face=clear?Math.hypot(b.x-1336,b.y-555):1e5
    const body=clear?Math.hypot((b.x-1416)*.56,(b.y-657)*1.25):1e5
    const catNear=Math.min(face,body+22)
    const headNear=clear?Math.hypot((b.x-1384)*.99,(b.y-301)*.9):1e5
    if(this.deter&&catNear>208&&age.guard>1.1)this.deter=false
    const curiosity=Math.max(smooth(catNear,202,61),this.focus==='cat'&&clear?.97:0)
    const touch=Math.max(smooth(headNear,274,75),this.focus==='head'&&clear?.83:0)
    const interested=this.deter?0:curiosity
    if(interested>.84&&look.rift>.63)this.until=Math.max(this.until,t+1.57)
    // Let a player run along the coils after a slow approach. The hold
    // expires naturally in open space. Kinu and the ticket can interrupt it.
    if(can&&!this.deter&&look.rift>.84&&this.until>=t&&this.focus!=='head'){
       const arms=deck.mode.cat?.arms?.arms??deck.mode.arms
       if(arms?.some(arm=>arm.live&&arm.path.some((p,i)=>i%3===0&&
          (p.x-b.x)**2+(p.y-b.y)**2<(p.r+21)**2))){
          this.until=Math.max(this.until,t+.82)
       }
    }
    const rift=this.deter?0:Math.max(interested,+(this.until>t))
    const prevA=look.armor,prevR=look.rift,prevG=look.grip
    look.guard=quiet?0:smooth(age.guard,0,.16)*(1-smooth(age.guard,.412,1.072))
    look.strain=quiet?0:smooth(age.strain,0,.084)*(1-smooth(age.strain,.145,.568))
    const visor=Math.max(+(age.head<1.68),touch*(1-.67*curiosity),look.guard)
    const advance=(key,to,rAt,fAt,rate)=>{
       const e=to-look[key],u=dt*(e>0?rAt:fAt)
       look[key]=quiet||Math.abs(e)<.00008?to:look[key]+clamp(e*(1-Math.exp(-dt*rate)),-u,u)
    }
    advance('armor',visor,1.58,1.97,9.81)
    const recovering=age.guard>0&&age.guard<1.36
    if(!(this.deter&&age.guard<.155&&look.rift>.69&&!quiet))
       advance('rift',rift,.548,recovering?1.025:.734,13.1)
    look.grip=smooth(look.rift,.46,.71)
    const caught=look.rift>.48
    if(caught!==deck.bound){
       deck.bound=caught
       if(this.focus==='card2')this.stage.style.cursor=caught?'help':'grab'
    }
    if(prevA<.28&&look.armor>=.28&&t-this.since.armor>1.5){
       this.since.armor=t;a.sound.sound('wings',.67,.36)
    }
    if(prevR<.047&&look.rift>=.047&&t-this.since.rift>1.64&&age.cat>.28){
       this.since.rift=t;this.foley.cue('purr',.56,.32)
    }
    if(prevR<.163&&look.rift>=.163)this.foley.cue('part',.76,.29)
    if(prevR<.395&&look.rift>=.395)this.foley.cue('unfurl',.88,.23)
    if(prevG<.84&&look.grip>=.84)this.foley.cue('snare',.95,.13)
    if(prevR>.463&&look.rift<=.463)this.foley.cue('fold',.7,.28)
    const hand=can?Math.hypot((b.x-920)*.56,b.y-702):1e5
    damp('code',smooth(hand,132,48),9)
    deck.near(can?b:null,t,quiet)
    damp('fx',b?signed((b.x-1340)/88):0,8.1)
    damp('fy',b?signed((568-b.y)/85):0,7.7)
    const pose=this.pose=acting(t,look,this.focus,age,quiet)
    deck.frame(t,dt,pose,look,quiet)
    const bg=this.vista.style
    bg.transform='translate3d('+(-5.4*dx)+'px,'+(-4*dy)+'px,0) scale(1.022)'
    if(this.cover)this.cover.style.transform='perspective(960px) rotateY('+dx*1.26+'deg) rotateX('+(-dy*1.4)+'deg) translate3d('+dx*4.6+'px,'+dy*3+'px,0)'
    if(this.line){
       const visible=this.effect==='head'&&age.head<2.34
       if(visible)this.line.textContent=captions[this.stamp][a.l]
       this.line.classList.toggle('live',visible)
    }
 }
}

