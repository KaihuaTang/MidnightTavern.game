import './turnstile.css'
import {icon} from './icons.js'
import {art,portrait,backKey} from '../assets.js'
import {stationCrest} from './landing.js'
import {heroes,venues} from '../logic/game.js'
import {focal} from '../data/focal.js'
import {$,zero,esc} from './dom.js'

const slogan=[
 ['十二条夜线在这里交会。八个人等一张返程票。','Twelve lines cross here. Eight players wait for one ticket home.'],
 ['鲸鱼唱到第五个音，邻座就会借你一技。','On the fifth note of the whale song, borrow a neighbour’s gift.'],
 ['狐火点亮灯笼，今晚的第一笔买卖就要开张。','Foxfire lights the lanterns. The night market unfolds.'],
 ['所有的钟都指向零点。这一手牌，决定列车往哪边走。','Every clock reads midnight. The next hand sets our course.'],
 ['星光落进每一只空杯。要升座了，记得许愿。','Starlight fills the cups. Make a wish each time the tavern rises.'],
 ['铸炉里有三团同样的火。合到一处，便是黄金。','Three fires burn in the forge. Together they turn to gold.']
]
function tickets(a){
 const g=a.g,l=a.l,v=g.venue
 return g.players.map(({hero},j)=>{
   const name=heroes[hero].name[l]
   const back=art(backKey(v))
   return `<div class="gate-holder${j===0?' player':''}" style="--row:${j};--tilt:${(3.5-j)*1.46}deg">
     <div>
       <div class="gate-back"><img alt="" src="${back}"></div>
       <div class="gate-face">
         <img alt="" src="${portrait('h',hero)}" style="object-position:50% ${focal[hero]}%">
         <small>${j===0?a.tr('你','YOU'):zero(j+1)}</small>
         <b class="${name.length>16?'long':''}">${esc(name)}</b>
       </div>
     </div>
   </div>`
 }).join('')
}
export function boarding(a){
 const l=a.l,v=a.g.venue
 const title=venues[v][l]
 return `<div class="hall-gate" style="--trace:#${venues[v][6]}">
  <div class="gate-backdrop"><img alt="" src="${art('vista-'+v)}"></div>
  <div class="gate-rails"><i></i><i></i></div>
  <div class="gate-passengers">
    <div class="gate-header">
       <small>${stationCrest(47)} 00:00 <i></i>${a.tr('八人入席','NOW BOARDING')}</small>
       <h1>${title}</h1>
       <p>${slogan[v][l]}</p>
    </div>
    <div class="gate-lineup">${tickets(a)}</div>
    <div class="gate-info"><b>${venues[v][l+2]}</b><em></em><span>${venues[v][l+4]}</span></div>
  </div>
  <div class="gate-tip">${a.tr('轻触跳过','Tap to skip')}${icon('fast',20)}</div>
 </div>`
}

// Start warming the table while the passengers step through the gate.
// No input or loading timers drive the underlying game.
export class Turnstile{
 constructor(a){
   this.a=a
   this.root=$('#flash')
   this.root.addEventListener('click',()=>this.skip())
   document.addEventListener('keydown',e=>{
     if(!this.pending||this.root.classList.contains('departed')||this.a.dialog||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
     e.stopImmediatePropagation();e.preventDefault()
     this.skip()
   },true)
 }
 skip(){
   if(!this.pending)return
   this.early=true
   if(this.pending.ready)this.clear()
   else this.root.classList.add('skip-gate')
 }
 clear(){
   clearTimeout(this.timer)
   this.pending=null
   this.root.className=''
   this.root.replaceChildren()
 }
 launch(){
   const {a,root}=this
   this.clear()
   if(!a.frameEnabled||a.prefs.quiet||a.g.tutorial)return
   const pending=this.pending={ready:false}
   const started=performance.now()
   this.early=false
   root.innerHTML=boarding(a)
   root.className='boarding'
   a.sound.sound('rail',.45,0,.91,.18)
   a.sound.sound('splitflap',.56,0,1,.48)
   // Release is invoked once both the renderer and table controls exist.
   return ()=>{
     if(this.pending!==pending)return
     pending.ready=true
     if(this.early||a.place!=='shop')return this.clear()
     const duration=Math.max(400,2590-(performance.now()-started))
     this.timer=setTimeout(()=>{
       root.classList.add('departed')
       a.sound.sound('shuffle',.42,0,1.21)
       this.timer=setTimeout(()=>this.clear(),415)
     },duration)
   }
 }
 ticket(){
   const {a,root}=this,p=a.g.players[0]
   this.clear()
   if(!a.frameEnabled||a.prefs.quiet)return
   // Two point sources at either side of the camera. Little scraps of
   // brass foil tumble in a ballistic arc under gravity in stage units.
   const good=p.place<=4,count=p.place===1?86:good?48:12
   const scale=900/a.v.h
   root.innerHTML='<div class="register-flare"></div>'
   const col=['#eec36b','#f2b655','#e27335','#fff3d5','#ff6042','#c99175']
   for(let i=0;i<count;i++){
     const chip=document.createElement('b')
     const rand=j=>{const f=Math.sin((i+1)*787+j*117.38)*71557.33;return f-Math.floor(f)}
     chip.className='punch-fragment'
     const left=i%2===0,dx=left?1:-1
     const angle=rand(1)*180,vx=dx*(112+rand(2)*620)
     const vy=-(390+671*rand(3)),z=80+rand(9)*240
     const yo=480+240*rand(4),xo=left?35:a.v.w-35
     chip.style.cssText='background:'+col[Math.floor(rand(7)*col.length)]+';left:'+xo+'px;top:'+yo/scale+'px;width:'+(7+8*rand(5))+'px;height:'+(10+21*rand(6))+'px'
     root.append(chip)
     const path=[]
     for(let j=0;j<=32;j++){
       const t=j/32*2.54
       path.push({
         transform:`perspective(1200px) translate3d(${vx*(1-Math.exp(-.95*t))}px,${(vy*t+472*t*t)/scale}px,${z*t*.25}px) rotateZ(${angle+t*345*dx}deg) rotateX(${angle+763*t}deg)`,
         opacity:Math.max(0,Math.min(.84*(good?1:.42),t*7.3,(1.99-t)*1.34))
       })
     }
     chip.animate(path,{duration:2540,delay:170+rand(8)*379,fill:'both'})
   }
   a.sound.sound('punch',.58,0,1,.23)
   a.sound.sound('splitflap',.41,.15,.91,.42)
   this.timer=setTimeout(()=>this.clear(),3200)
 }
}

