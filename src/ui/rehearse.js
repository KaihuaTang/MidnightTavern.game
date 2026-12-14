import {room,rail,label,pressed} from './reference.js'
import {print,mountPrints} from './referencePrint.js'
import './rehearse.css'
import {drill,drills} from '../logic/drills.js'
import {pendingPractice,resumePractice} from '../progress.js'
import {units} from '../logic/common.js'
import {words,tribes} from '../data/glossary.js'
import {bands} from '../data/marks.js'
import {iconMark,hue} from '../scene/symbols.js'
import {ritual} from '../scene/rituals.js'
import {exercises} from './drillCopy.js'
import {btn,esc,$,$$,zero,call} from './dom.js'
import {icon} from './icons.js'

const stor='mt.practiced.2'
const scenes=[2,1,3,5,4,5,4,1,3,0,2,5,0]
export class Rehearse{
 constructor(a){
   this.a=a
   try{this.cleared=new Set(JSON.parse(localStorage.getItem(stor)||'[]').filter(i=>drills.includes(i)))}catch{this.cleared=new Set()}
   this.pending=pendingPractice(a,this.cleared)
 }
 get root(){return $('#modals')}
 open(id){
   this.id=drills.includes(+id)?+id:0
   this.hints=false
   this.before=false
   this.returnCard=null
   this.run=null
   resumePractice(this)
   this.render()
 }
 close(){cancelAnimationFrame(this.frame);this.frame=0;this.run=null}
 t=(zh,en)=>this.a.l?en:zh
 key(e){
   const key=e.key.length===1?e.key.toLowerCase():e.key
   if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return
   if(key==='Tab'){
     const items=$$('button:not(:disabled)',this.root)
     const i=items.indexOf(e.target)
     if(i<0||(!e.shiftKey&&i===items.length-1)||(e.shiftKey&&i===0)){
       e.preventDefault();items[e.shiftKey?items.length-1:0]?.focus()
     }
     return
   }
   if(e.repeat)return
   const hit={'1':['pick',0],'2':['pick',1],h:['hint'],r:['reset'],c:['compare',+this.before],ArrowLeft:['prev'],ArrowRight:['next'],Escape:['close']}[key]
   if(hit){e.preventDefault();this.a.act('try-'+hit[0],hit[1])}
 }
 action(type,id){
   if(type==='close'){
     this.a.closeModal()
     $('.fg-try')?.focus({preventScroll:true})
     return
   }
   if(type==='card'){
     this.returnCard=Number(id)
     return this.a.openLibrary('u',this.returnCard,false)
   }
   if(type==='pick'){
     if(![0,1].includes(+id))return
     const start=this.positions()
     this.hints=this.before=false
     this.run=drill(this.id,+id)
     if(this.run.correct){
       this.cleared.add(this.id)
       if(!this.a.sessionOnly)try{localStorage.setItem(stor,JSON.stringify([...this.cleared]))}catch{}
     }
     this.render('pick')
     this.moveCards(start)
     this.a.sound.sound(this.run.correct?this.run.op:'swap',.69,0,1,.034)
     this.paint(this.run,true)
     return
   }
   if(['prev','next','select'].includes(type)){
      const k=drills.indexOf(this.id)
      const i=type==='select'?+id:drills[(k+(type==='prev'?-1:1)+drills.length)%drills.length]
      this.open(i)
      return
   }
   if(type==='reset'){this.open(this.id);return}
   if(type==='hint'){this.hints=!this.hints;this.render('hint');return}
   if(type==='compare'&&this.run){
     this.before=+id===0
     this.render('compare')
   }
 }
 positions(){
   const positions=new Map()
   if(!this.a.prefs.quiet)for(const node of $$('.try-piece',this.root)){
     positions.set(node.dataset.testCard,node.getBoundingClientRect().x)
   }
   return positions
 }
 moveCards(start){
   if(!start.size)return
   const now=this.positions()
   for(const node of $$('.try-piece',this.root)){
     const id=node.dataset.testCard
     const dx=((start.get(id)??now.get(id))-now.get(id))/this.a.v.s
     if(Math.abs(dx)<25)continue
     const lift=dx>0
     node.animate([
       {translate:dx+'px 0'},
       {translate:dx/2+'px '+(lift?'-29px':'14px'),scale:lift?1.06:.95,zIndex:lift?2:0},
       {translate:'0 0',scale:1}
     ],{duration:405,easing:'cubic-bezier(.22,.65,.35,1)'})
   }
 }
 card(c,q){
   const {t}=this,l=this.a.l,d=units[c.id],name=d.name[l]
   const before=q.before.find(o=>o.uid===c.uid)
   const extra=c.hand?t('手牌','Hand'):q.index===6&&c.id===146?t('酒馆','Offer'):''
   const chosen=q.focus===c.uid
   const classes=['try-piece',q.correct&&chosen?'winner':'',c.h<=0?'defeated':''].join(' ')
   const gain=before?['a','h'].map(k=>c[k]>before[k]?'<b>'+icon(k==='a'?'battle':'heart',19,k==='h'?'try-health':'')+'+'+(c[k]-before[k])+'</b>':'').join(''):''
   const badge=extra||gain
   const stats=(extra?extra+' · ':'')+name+' · '+t('攻击 ','Attack ')+c.a+' · '+t('生命 ','Health ')+Math.max(0,c.h)
   const art=print(c.id)+(badge?'<span class="try-badge '+(gain?'gain':'')+'">'+badge+'</span>':'')
   return btn('try-card',art,classes,c.id,'data-test-card="'+c.uid+'" '+label(stats+' · '+t('查看原卡','View base card')))
 }
 dummies(q){
   const {t}=this
   if(!q.dummies.length)return '<div class="try-foe">'+icon('time',23)+t('招募阶段','Recruit phase')+'</div>'
   const row=q.dummies.map(c=>'<b class="'+(c.h<=0?'fallen':'')+'">'+(c.k.includes('T')?iconMark('T',23):'')+icon('battle',21)+c.a+icon('heart',19)+Math.max(0,c.h)+'</b>').join('')
   const title=t('对手','Rival')
   const damage=q.metric?'<span>'+t(q.op==='trail'?'灼烧 ':'伤害 ',q.op==='trail'?'Burn ':'Damage ')+q.metric.replace('−','')+'</span>':''
   return '<div class="try-foe">'+title+row+damage+'</div>'
 }
 bar(){
   const {t,id,cleared}=this,l=this.a.l
   const progress=drills.map((i,j)=>{
     const name=tribes[i][l]+' · '+words[bands[i]][l]
     const done=cleared.has(i)
     return btn('try-select',zero(j+1)+(done?icon('check',17):''),done?'done':'',i,
       label(name+(done?t(' · 已完成',' · Solved'):''))+' '+pressed(i===id))
   }).join('')
   const counter=zero(drills.indexOf(id)+1)+' / '+drills.length
   return rail(l,'try-close',t('试一手','Try it'),counter,progress)
 }
 stage(q){
   const {t}=this
   const visible=this.before?drill(this.id):q
   const compare=this.run?[t('起始站位','Start'),t('结果','Result')].map((name,i)=>
     btn('try-compare',name,'',i,pressed(this.before===(i===0))+' aria-keyshortcuts="C"')).join(''):
     '<span>'+t('起始站位','Starting position')+'</span>'
   return '<div class="try-stage">'+this.dummies(visible)+
     '<div class="try-row">'+(visible.after||visible.before).map(c=>this.card(c,visible)).join('')+'</div>'+
     '<div class="try-rail">'+compare+'</div><canvas class="try-effect"></canvas></div>'
 }
 notes(q){
   const {id,t}=this,l=this.a.l,ex=exercises[id]
   const pick=i=>btn('try-pick','<i>'+String(i+1)+'</i><b>'+esc(ex[i+1][l])+'</b>'+
    icon(q.choice===i?(q.correct?'check':'replay'):'arrow',25),
    q.choice===i?q.correct?'right':'again':'',i,pressed(q.choice===i)+' aria-keyshortcuts="'+(i+1)+'"')
   const text=this.hints?ex[3][l]:q.after?ex[q.correct?4:5][l]:t('点牌查看原卡。选一种做法，再对比起始站位和结果。','Tap a card to inspect it. Choose a move, then compare the start and the result.')
   const note=this.hints?t('提示','Hint'):q.after?q.correct?t('达成','Solved'):t('再想一步','Try again'):t('操作','How to play')
   const state=this.hints?'hinted':q.after?q.correct?'solved':'again':''
   return '<div class="try-notes"><h2>'+iconMark(q.op,39)+'<b>'+words[q.op][l]+'</b><span>'+tribes[id][l]+'</span></h2>'+
     '<h3>'+esc(ex[0][l])+'</h3><div class="try-choices">'+pick(0)+pick(1)+'</div>'+
     '<p role="status" class="'+state+'"><strong>'+note+'</strong>'+esc(text)+'</p></div>'
 }
 footer(q){
   const {t,cleared}=this,all=cleared.size===drills.length
   const next=q.correct&&!this.hints?call('try-next',all&&this.id===drills.at(-1)?t('再练一轮','Go again'):t('下一题','Next'),'compact'):
    btn('try-hint',icon('eye',23)+t(this.hints?'收起提示':'提示',this.hints?'Hide hint':'Hint'),'ghost',null,pressed(this.hints)+' aria-keyshortcuts="H"')
   return '<footer><span>'+icon('check',24)+t('已完成 ','Solved ')+cleared.size+' / '+drills.length+'</span>'+
     btn('try-reset',icon('replay',23)+t('重置','Reset'),'ghost',null,'aria-keyshortcuts="R"')+next+'</footer>'
 }
 render(reason){
   cancelAnimationFrame(this.frame)
   const {id,a,t,root}=this
   const q=this.run||drill(id)
   const prior=document.activeElement?.dataset
   root.innerHTML=room('try-room',t('试一手','Try it'),this.bar()+
     '<div class="try-deck">'+this.stage(q)+this.notes(q)+'</div>'+this.footer(q),'vista-'+scenes[id],'--stripe:'+hue[q.op])
   mountPrints(root,a.l,this.before?q.before:q.after||q.before)
   const keep=reason==='compare'?'[data-act="try-compare"][aria-pressed=true]':reason==='hint'?'[data-act="try-hint"]':null
   const focus=keep?$(keep,root):!reason&&prior?.act==='language'?$('.lang',root):null
   const primary=q.correct?$('[data-act="try-next"]',root):$('.try-choices [aria-pressed=true]',root)
   const back=this.returnCard!=null?$('[data-act=try-card][data-id="'+this.returnCard+'"]',root):null
   this.returnCard=null
   const target=back||focus||primary||$('.try-choices button',root)
   target.focus({preventScroll:true})
 }
 paint(q,play){
   const canvas=$('.try-effect',this.root)
   if(!canvas||!q.correct||!play||this.a.prefs.quiet)return
   const c=canvas.getContext('2d')
   const w=canvas.clientWidth,h=canvas.clientHeight,z=1.46
   canvas.width=Math.round(w*z);canvas.height=Math.round(h*z)
   c.scale(z,z)
   const point=id=>{
     const node=$('[data-test-card="'+id+'"]',this.root)
     if(!node)return {x:w/2,y:h/2}
     const row=node.parentElement
     return {x:row.offsetLeft+node.offsetLeft+node.offsetWidth/2,y:row.offsetTop+node.offsetTop+node.offsetHeight*.414}
   }
   const start=point(q.from),end=point(q.focus)
   if(q.op==='trail'){start.x-=84;end.x+=98}
   const time=performance.now()+175
   const tick=now=>{
     if(!canvas.isConnected)return
     const u=Math.min(1,(now-time)/1070)
     c.clearRect(0,0,w,h)
     if(u>=1)return
     if(u>0)ritual(c,start,end,q.op,u,1.33)
     this.frame=requestAnimationFrame(tick)
   }
   this.frame=requestAnimationFrame(tick)
 }
}
