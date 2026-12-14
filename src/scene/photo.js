import '../ui/photo.css'
import {clamp} from '../logic/common.js'
import {$,btn,hint,rect} from '../ui/dom.js'
import {icon} from '../ui/icons.js'
import {loadArt} from '../assets.js'

// All adjustments are in camera space. The combat tape and the immutable
// director poses remain valid after any number of reframes and exports.
const fit=(x,n)=>clamp(x,-n,n)
const span=([a,b])=>Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))
const mid=([a,b])=>b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:a
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function labelTime(t){
 return Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
}
export class Photo{
 constructor(combat){
   this.c=combat;this.a=combat.a;this.root=$('#photo')
   this.points=new Map()
   this.active=false;this.text=true;this.pan=false
   this.bind()
 }
 get real(){return this.a.world.real}
 get r(){return this.rig||this.c.pose.cam}
 get a11y(){return this.a.l?'Snapshot':'定格拍摄'}
 open(){
   if(!this.c.active||this.a.dialog||this.c.done)return
   this.c.pause(true)
   this.a.tip(null);this.active=true
   this.pan=!this.real;this.rig=null;this.text=true
   this.a.sound.sound('open',.62)
   this.mount()
   this.render()
 }
 close(update=true){
   if(!this.active||this.saving)return
   this.active=false
   this.rig=null;this.text=true
   this.root.replaceChildren()
   this.points.clear()
   if(update){
     this.c.pause(true)
     this.c.redraw()
     this.a.sound.sound('back',.56)
   }
 }
 mount(){
   const a=this.a,t=(x,y)=>a.tr(x,y)
   const action=(key,k,zh,en,cls='')=>btn('photo-'+key,icon(k,22)+t(zh,en),'ghost '+cls)
   const tool=(key,k,zh,en)=>btn('photo-'+key,icon(k,24),'tool',null,hint(t(zh,en)))
   const mode=this.real?btn('photo-mode','<span></span>','ghost photo-mode'):''
   this.root.innerHTML='<div class="photo-touch"></div>'+
    '<header class="shot-head">'+action('close','back','返回战斗','Back')+
    '<div class="shot-tools">'+mode+action('reset','replay','复位','Reset')+action('text','pulse','数值','Numbers','photo-text')+
    action('save','download','保存 PNG','Save PNG','shot-save')+'</div></header>'+
    '<section class="shot-controls"><div class="shot-strip"><div class="shot-legend"></div>'+
    '<div class="shot-steps">'+tool('prev','left','后退一帧','Back one frame')+'<output></output>'+tool('next','chevron','前进一帧','Forward one frame')+'</div>'+
    '<div class="shot-steps">'+tool('minus','minus','缩小','Zoom out')+'<output></output>'+tool('plus','plus','放大','Zoom in')+'</div></div>'+
    '<input aria-label="'+t('拍摄时间','Photo time')+'" type="range" class="shot-progress scrub" step=".001" min="0" max="'+this.c.duration+'"></section>'
   this.copy()
 }
 copy(){
   const a=this.a,t=(x,y)=>a.tr(x,y),root=this.root
   const mode=$('.photo-mode',root)
   if(mode)mode.innerHTML=icon(this.pan?'hand':'camera',23)+t(this.pan?'平移':'旋转',this.pan?'Pan':'Orbit')
   $('.photo-text',root).setAttribute('aria-pressed',this.text)
   $('.photo-text',root).classList.toggle('on',this.text)
   $('.shot-legend',root).textContent=a.v.narrow?t('拖动调整 · 双指平移缩放','Drag to adjust · Pinch to zoom'):
    this.real?t(this.pan?'拖动平移 · 滚轮缩放 · 双击聚焦':'拖动旋转 · 右键平移 · 滚轮缩放 · 双击聚焦',
       this.pan?'Drag to pan · Scroll to zoom · Double-click to focus':'Drag to orbit · Right-drag to pan · Scroll to zoom · Double-click to focus'):
    t('拖动平移 · 滚轮缩放','Drag to pan · Scroll to zoom')
 }
 render(t=this.c.time){
   if(!this.active||this.saving)return
   this.c.draw(t)
   const slider=$('.shot-progress',this.root)
   slider.value=this.c.time;slider.style.setProperty('--played',(100*this.c.time/this.c.duration)+'%')
   const [time,zoom]=this.root.querySelectorAll('output')
   time.textContent=labelTime(this.c.time);zoom.textContent=this.r.zoom.toFixed(2)+'×'
 }
 paint(){
   if(this.raf)return
   this.raf=requestAnimationFrame(()=>{
     this.raf=0
     this.render(this.pending??this.c.time)
     this.pending=null
   })
 }
 adjust(r,dx=0,dy=0,scale=1,shift=false){
   const orbit=!this.real||shift?r.orbit:fit(r.orbit-dx*.0028,1.46)
   const top=1.21-this.a.world.proj.angle
   const pitch=!this.real||shift?r.pitch:clamp(r.pitch-dy*.0018,-this.a.world.proj.angle+.06,top)
   const zoom=clamp(r.zoom*scale,.84,this.real?3.6:2.2)
   let x=r.x,y=r.y
   if(shift){
     const phi=r.orbit,s=Math.sin(phi),c=Math.cos(phi),f=1/r.zoom
     const ay=dy/Math.max(.35,Math.cos(this.a.world.proj.angle+r.pitch))
     x-=f*(dx*c+ay*s);y-=f*(ay*c-dx*s)
   }
   const l=this.a.world.layout
   this.rig={...r,orbit,pitch,zoom,x:fit(x,l.field*.6),y:fit(y,l.stageH*.54)}
   this.paint()
 }
 begin(){
   const pts=[...this.points.values()]
   this.start=pts.length?{pt:mid(pts),gap:pts.length>1?span(pts):1,r:this.r}:null
 }
 bind(){
   const R=this.root,a=this.a
   R.addEventListener('pointerdown',e=>{
     if(!this.active||this.saving||!e.target.matches('.photo-touch'))return
     e.preventDefault();e.target.setPointerCapture(e.pointerId)
     this.points.set(e.pointerId,rect(a.v,e))
     this.shift=e.button!==0||e.shiftKey
     this.begin()
   })
   R.addEventListener('pointermove',e=>{
     if(!this.points.has(e.pointerId))return
     this.points.set(e.pointerId,rect(a.v,e))
     const pts=[...this.points.values()],p=mid(pts),s=this.start
     this.adjust(s.r,p.x-s.pt.x,p.y-s.pt.y,pts.length>1?span(pts)/s.gap:1,this.pan||pts.length>1||this.shift)
   })
   const release=e=>{if(this.points.delete(e.pointerId))this.begin()}
   for(const id of ['pointerup','pointercancel','lostpointercapture'])R.addEventListener(id,release)
   R.addEventListener('contextmenu',e=>e.preventDefault())
   R.addEventListener('wheel',e=>{
     e.preventDefault()
     if(!this.saving)this.adjust(this.r,0,0,Math.exp(-fit(e.deltaY,210)*.0014))
   },{passive:false})
   R.addEventListener('dblclick',e=>{
     if(!e.target.matches('.photo-touch'))return
     const p=rect(a.v,e),l=a.world.layout
     this.adjust(this.r,l.cx-p.x,l.cy-p.y,Math.max(1,1.83/this.r.zoom),true)
   })
   R.addEventListener('input',e=>{
    if(e.target.matches('.shot-progress')){
      this.pending=+e.target.value
      this.paint()
    }
   })
 }
 key(e){
   if(!this.active)return false
   if(e.altKey||e.ctrlKey||e.metaKey)return true
   const keys={Escape:'close',p:'close',r:'reset','0':'reset',m:'mode',ArrowRight:'next',ArrowLeft:'prev','+':'plus','=':'plus','-':'minus',d:'text'}
   const action=keys[e.key]
   if(action){e.preventDefault();this.action(action)}
   return true
 }
 action(action){
   if(action==='open')return this.open()
   if(!this.active||this.saving)return
   switch(action){
    case 'close':return this.close()
    case 'mode':if(this.real){this.pan=!this.pan;this.copy()}break
    case 'reset':this.rig=null;this.render();break
    case 'text':this.text=!this.text;this.copy();this.render();break
    case 'prev':case 'next':
      this.pending=clamp((this.pending??this.c.time)+(action==='next'?1:-1)/30,0,this.c.duration)
      this.paint();break
    case 'minus':case 'plus':this.adjust(this.r,0,0,action==='minus'?1/1.12:1.12);break
    case 'save':return this.save()
   }
 }
 async save(){
   const a=this.a,c=this.c,w=a.world,v=a.v
   const button=$('.shot-save',this.root)
   this.saving=true;button.disabled=true;this.points.clear()
   try{
     const sky=await loadArt('vista-'+a.g.venue)
     const photo=document.createElement('canvas')
     const px=Math.max(w.px,Math.min(2880/Math.max(v.w,v.h),2))
     const ratio=Math.min(px,4096/Math.max(v.w,v.h))
     const W=photo.width=Math.round(v.w*ratio),H=photo.height=Math.round(v.h*ratio)
     const ctx=photo.getContext('2d',{alpha:false})
     ctx.imageSmoothingQuality='high'
     const fit=Math.max(W/sky.width,H/sky.height),dw=sky.width*fit,dh=sky.height*fit
     ctx.drawImage(sky,(W-dw)/2,(H-dh)/2,dw,dh)
     const grad=ctx.createLinearGradient(0,0,0,H)
     grad.addColorStop(0,'#0a132722');grad.addColorStop(1,'#040b14b3')
     ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
     ctx.drawImage(a.weather.node,0,0,W,H)
     const cv=w.canvas,fx=a.fx.canvas,p=w.px,backup=[cv.width,cv.height,fx.width,fx.height]
     const size=(x,y,X,Y,n)=>{
       if(w.real)w.renderer.setSize(x,y,false)
       else{cv.width=x;cv.height=y}
       w.px=n;fx.width=X;fx.height=Y
     }
     try{
       size(W,H,W,H,ratio)
       c.draw(c.time)
       ctx.drawImage(cv,0,0,W,H)
       ctx.drawImage(fx,0,0,W,H)
     }finally{
       size(...backup,p);c.draw(c.time)
     }
     const blob=await new Promise(ok=>photo.toBlob(ok,'image/png'))
     if(!blob)throw Error('Could not encode PNG')
     const url=URL.createObjectURL(blob),link=document.createElement('a')
     link.download='MidnightTavern-T'+c.round+'-'+Math.round(c.time*1000)+'.png'
     link.href=url;link.click()
     setTimeout(()=>URL.revokeObjectURL(url),60000)
     a.sound.sound('pick',.8)
     a.toast(a.tr('画面已生成 · ','Snapshot · ')+W+' × '+H)
     await delay(180)
   }catch(e){
     console.warn('Photo export',e.message)
     a.toast(a.tr('浏览器未允许导出，请用屏幕截图。','Export blocked. Try a screenshot.'))
   }finally{
     this.saving=false;button.disabled=false
   }
 }
}

