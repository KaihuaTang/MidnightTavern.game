// Guests demonstrate real tavern and combat effects on the ticket press.
import {artKey,portrait} from '../assets.js'
import {heroes,def,spellCard} from '../logic/common.js'
import {drill} from '../logic/drills.js'
import {describe} from '../data/text.js'
import {tribes,words} from '../data/glossary.js'
import {focal} from '../data/focal.js'
import {exercises} from '../ui/drillCopy.js'
import {btn,call,esc,$,$$,zero} from '../ui/dom.js'
import {icon} from '../ui/icons.js'
import {hue,iconMark} from '../scene/symbols.js'
import {ritual} from '../scene/rituals.js'
import {face} from '../scene/prints.js'

// Which control corresponds to the initial order? Only drill() scores a hand.
const asDealt=[0,1,0,null,null,null,null,null,0,null,1,0]
const moveable=i=>asDealt[i]!=null
const handCard=i=>i===4||i===7
const topics={
 3:['金币也算手牌','A Coin counts as a card'],
 4:['拖动弓手插入阵容','Drag the Archer into place'],
 5:['还剩 1 金','1 Gold remaining'],
 6:['右边是酒馆随从','The right card is for sale'],
 7:['拖动水母，水泡自动指定幼鱼','Place the Jelly. Bubble will target the Fry.'],
 12:['售票员是本轮首位人类','Ticket Clerk was the first Human this turn']
}
export function position(row,i,k){
 if(k==null)return row
 if(moveable(i))return asDealt[i]===k?row:[row[1],row[0]]
 if(handCard(i)){
   const a=row.slice(0,-1)
   a.splice(i===4?k+1:k,0,{...row.at(-1),hand:false})
   return a
 }
 if(i===3&&k===0)return row.slice(0,2)
 return row
}
function dummy(c,first){
 return `<span class="past-dummy${c.h<=0?' removed':''}">${c.k.includes('T')?iconMark('T',21):''}${first?icon('arrow',15):''}
 <b>${icon('battle',18)}${c.a}</b><b>${icon('heart',18)}${Math.max(0,c.h)}</b></span>`
}
function changes(a,b,l){
 if(!a)return b.id===324?(l?'Hatched':'孵化'):''
 const delta=(v,w)=>v===w?'':(w>v?'+':'−')+Math.abs(w-v)
 const x=delta(a.a,b.a),y=delta(a.h,b.h)
 return (x?icon('battle',19)+x:'')+(y?icon('heart',19)+y:'')
}
export class StoryHand{
 constructor(scene){
   this.scene=scene
   this.a=scene.a
   this.clear()
 }
 get t(){return this.a.tr.bind(this.a)}
 clear(){this.report=null;this.hints=false;this.choice=null;this.errors=0;this.drag=null;this.inspect=null}
 get id(){return this.scene.trip.guest.tribe}
 identifiers(){
    const i=this.id,q=drill(i)
    return [...q.before.map(c=>artKey(c.kind,c.id)),...(i===3?[artKey('s',72)]:i===10?[artKey('u',324)]:[])]
 }
 build(){
   const {scene,a,id:i,t}=this
   const {guest:g,n}=scene.trip,l=a.l,report=this.report
   const q=report||drill(i),base=q.before.slice()
   if(i===3)base.push({...spellCard(72,-712),hand:true})
   this.row=report?q.after:position(base,i,this.choice)
   const ex=exercises[i],goal=ex[0][l],answer=this.choice
   const title=words[q.op][l],tribe=tribes[i][l],hero=heroes[g.hero]
   const pick=j=>{
     const label=ex[j+1][l],sel=j===answer
     const ic=i===5&&j===0?'roller':i===6&&j===0?'freeze':i===3&&j===0?'drop':i===12&&j===0?'time':null
     return btn('st-pick','<kbd>'+String(j+1)+'</kbd>'+(ic?icon(ic,22):'')+esc(label)+(sel?icon('check',21):''),'st-option'+(sel?' on':''),j,'aria-pressed="'+sel+'"')
   }
   const pieces=this.row.map((c,j)=>{
      const art=def(c),special=art.mark?.op
      const delta=report?changes(base.find(b=>b.uid===c.uid),c,l):''
      const status=c.hand?t('手牌','Hand'):i===6&&c.id===146?t('酒馆','In shop'):t('站位 ','Slot ')+(j+1)
      const ability=special?words[special][l]:c.k?words[c.k[0]]?.[l]:null
      const cls='st-card'+(c.hand?' dealing':'')+(q.focus===c.uid&&report?.correct?' signed':'')+(c.h<=0?' spent':'')+(i===6&&c.id===146&&answer===0?' frosted':'')
      const gain=delta
      return '<article class="'+cls+'" data-chess="'+c.uid+'" style="--ticket-order:'+j+'">'+
        '<div class="st-num">'+status+'</div>'+
        btn('st-slot','<canvas class="st-paper"></canvas><i class="st-lustre"></i>','st-face',j,
            'aria-label="'+esc(art.name[l]+' '+describe(art,l).replaceAll('\n',' '))+'"')+
        (gain?'<strong class="st-gain">'+gain+'</strong>':'')+
        btn('st-read-card',(special?iconMark(special,21):'')+esc(ability||art.name[l])+icon('info',18),'st-read',j)+
        '</article>'
   }).join('')
   const impact=report&&q.metric?'<strong class="st-out">'+t(q.op==='trail'?'灼烧 ':'首击 ',q.op==='trail'?'Burn ':'First hit ')+esc(q.metric.replace('−',''))+'</strong>':''
   const target=def(this.row[this.inspect])
   const task=report?ex[q.correct?4:5][l]:this.hints?ex[3][l]:goal
   let ctl,notes
   if(report){
      ctl=call(q.correct?'st-next':'st-retry',q.correct?t('发车','Send the train'):t('再试一次','Try again'),'st-submit')
      notes=q.correct?btn('st-repeat',icon('replay',22)+t('再看一次','Replay effect'),'st-help'):''
   }else{
      const cap=i===12?t('打出报童','Play Paperboy'):i===7?t('施放水泡','Cast Bubble'):[4,5,6].includes(i)?t('结束招募','End recruiting'):t('开战','Battle')
      ctl=call('st-play',cap,'st-submit',null,answer==null?'disabled':'')
      notes=btn('st-hint',icon('help',23)+(this.hints?t('看目标','Objective'):t('看提示','Hint')),'st-help')
   }
   const explain=moveable(i)?i===0?t('从左向右攻击。拖动或点牌换位，也能直接选谁先上。','Attack left to right. Drag or tap to swap, or choose who leads.'):t('拖动或点牌换位，也能直接选择顺序。','Drag or tap to swap, or choose an order below.'):topics[i][l]
   return `<section class="st-hand" style="--route:${hue[q.op]}">
     <aside>
       <div class="st-portrait"><img src="${portrait('h',g.hero)}" style="object-position:50% ${focal[g.hero]}%" alt="">
         <div><small>${icon('people',20)}${esc(tribe)}</small><strong>${esc(hero.name[l])}</strong></div>
       </div>
       <div class="st-request">
         <div class="st-request-num">${zero(n+1)} / 12 <i></i> ${g.title[l]}</div>
         <h2>${iconMark(q.op,40)}${esc(title)}</h2>
         <small class="${report?(q.correct?'positive':'negative'):''}">${report?q.correct?t('路已接通','Route set'):t('还没认出路线','Route not found'):this.hints?t('提示','Hint'):t('乘客的心愿','Objective')}</small>
         <p role="status">${esc(task)}</p>
       </div>
     </aside>
     <div class="st-apparatus">
       <div class="st-opposition">${q.dummies.length?t('对手','Opponent')+q.dummies.map((c,j)=>dummy(c,!report&&i===8&&!j)).join('')+impact:i===1?icon('battle',20)+t('开战前','Before the fight'):icon('time',20)+t('招募阶段','Recruit phase')}</div>
       <div class="st-rack size${this.row.length}">${pieces}</div>
       ${target?'<div class="st-inspect"><div><b>'+esc(target.name[l])+'</b><p>'+esc(describe(target,l))+'</p></div>'+btn('st-read-card',icon('close',24),'tool',-1,'aria-label="'+t('关闭','Close')+'"')+'</div>':''}
       <div class="st-instruct">${report?esc(ex[answer+1][l]):esc(explain)}</div>
       <div class="st-actions">
         <div class="st-pair">${report?'':pick(0)+pick(1)}</div>
         <div class="st-go">${notes}${!report&&this.errors>=2?btn('st-auto',icon('eye',21)+t('示范','Show me'),'st-help'):''}<i></i>${ctl}</div>
       </div>
       <canvas class="st-burst"></canvas>
     </div>
    </section>`
 }


 bind(flip){
   const {a,row}=this,i=this.id
   const cover=$('.st-hand')
   if(!cover)return
   const all=$$('.st-card',cover)
   all.forEach((node,j)=>{
     const c=row[j],from=face({c,zone:'show'},a.l,1.61)
     from.className='st-paper'
     $('.st-paper',node).replaceWith(from)
     const x=flip?.get(c.uid)
     if(x!=null&&!a.prefs.quiet){
       const shift=(x-node.getBoundingClientRect().x)/a.v.s
       if(Math.abs(shift)>1)node.animate([{translate:shift+'px 0',transform:'rotateY(14deg)'},{translate:(.61*shift)+'px -28px',offset:.43},{translate:'0px 0'}],{duration:354,easing:'cubic-bezier(.17,.78,.25,1)'})
     }
     const surface=$('.st-face',node)
     if(this.report)return
     surface.onpointerdown=e=>{
       if(e.button||this.drag||a.dialog)return
       surface.setPointerCapture(e.pointerId)
       this.drag={j,id:e.pointerId,x:e.clientX,y:e.clientY}
     }
     surface.onpointermove=e=>{
       const d=this.drag
       if(!d||d.id!==e.pointerId)return
       const x=(e.clientX-d.x)/a.v.s,y=(e.clientY-d.y)/a.v.s
       if(!d.moving&&Math.hypot(x,y)<9)return
       d.moving=true
       surface.style.transform='translate3d('+x+'px,'+y+'px,80px) scale(1.075) rotate('+Math.max(-9,Math.min(9,x*.073))+'deg)'
       surface.style.transition='none'
       node.style.zIndex=9
     }
     surface.onpointercancel=()=>{this.drag=null;surface.style='';node.style.zIndex=''}
     surface.onpointerup=e=>{
       const d=this.drag;if(!d||d.id!==e.pointerId)return
       this.drag=null;surface.style='';node.style.zIndex=''
       if(!d.moving)return
       this.suppress=performance.now()+204
       const k=all.findIndex(other=>{
         const r=other.getBoundingClientRect()
         return e.clientX>=r.left-13&&e.clientX<r.right+13
       })
       if(moveable(i)){
         if(k>=0&&k!==j)this.switch()
         else if(k===j)this.pick(this.choice??asDealt[i])
       }else if(handCard(i)){
         const p=all[i===4?1:0].getBoundingClientRect()
         const near=(e.clientX-p.left)/p.width
         this.pick(near<.5?0:1)
       }else if(i===3&&c.kind==='s')this.pick(0)
       else if(i===12)this.pick(1)
     }
   })
   if(this.report?.correct&&!a.prefs.quiet)this.shimmer()
 }
 record(){return new Map($$('.st-card').map(b=>[+b.dataset.chess,b.getBoundingClientRect().x]))}
 switch(){this.pick(1-(this.choice??asDealt[this.id]))}
 pick(k){
   if(this.report||!(k===0||k===1))return
   this.choice=k;this.inspect=null
   this.a.sound.sound(this.id===6&&!k?'freeze':'pick',.65,k?.14:-.14,k?1.03:.96)
   this.scene.layout(this.record())
 }
 action(key,id){
    const i=this.id
    if(key==='read-card'||key==='slot'&&this.report){
       this.inspect=id<0||id===this.inspect?null:id
       this.scene.layout();return
    }
    if(key==='retry'||key==='repeat'){
       if(key==='retry'){
          if(this.report?.correct)return
          this.report=null;this.choice=null
       }else if(this.report?.correct)this.a.sound.sound(this.report.op,.72)
       this.inspect=null;this.scene.layout();return
    }
    if(this.report)return
    if(key==='slot'){
       if(performance.now()<this.suppress)return
       if(moveable(i))return this.switch()
       if(handCard(i))return this.pick(this.choice==null?(id===this.row.length-1?1:0):1-this.choice)
       if(i===6||i===3)return this.pick(id===this.row.length-1?0:1)
       return this.pick(1)
    }
    if(key==='hint'){this.hints=!this.hints;this.scene.layout();return}
    if(key==='pick')return this.pick(id)
    if(key==='auto'){this.hints=true;this.pick(+!drill(i,0).correct);return}
    if(key==='play'&&this.choice!=null){
        this.inspect=null
        const flip=this.record()
        this.report=this.scene.trip.attempt(this.choice)
        if(!this.report)return
        const right=this.report.correct
        this.a.sound.sound(right?this.report.op:'swap',.69)
        if(right){
           this.a.sound.sound('punch',.67,.13,1,.33)
           this.a.rehearse.cleared.add(i)
           if(!this.a.sessionOnly)try{localStorage.setItem('mt.practiced.2',JSON.stringify([...this.a.rehearse.cleared]))}catch{}
        }else this.errors++
        this.scene.layout(flip)
    }
 }
 shimmer(){
    const q=this.report,a=this.a,canvas=$('.st-burst')
    const base=canvas.getBoundingClientRect(),s=a.v.s,w=base.width/s,h=base.height/s
    if(w<=1||h<=1)return
    const c=canvas.getContext('2d')
    canvas.width=w*1.4;canvas.height=h*1.4;c.scale(1.4,1.4)
    const p=uid=>{
       const n=$('[data-chess="'+uid+'"] .st-paper')
       if(!n)return {x:w*.5,y:h*.4}
       const r=n.getBoundingClientRect()
       return {x:(r.left+r.width*.5-base.left)/s,y:(r.top+r.height*.5-base.top)/s}
    }
    const t0=performance.now()+180
    const step=t=>{
      if(!canvas.isConnected)return
      const u=Math.min(1,Math.max(0,(t-t0)/1290))
      c.clearRect(0,0,w,h)
      const start=p(q.from),end=p(q.focus)
      if(q.op==='trail'){start.x-=80;end.x+=95}
      if(u>0)ritual(c,start,end,q.op,u,1.52)
      if(u<1)requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
 }
}

