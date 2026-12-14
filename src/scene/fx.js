import {ritual} from './rituals.js'
import {wake} from './action/wake.js'
import {impact,cleave} from './action/impact.js'
import {castRay} from './action/magic.js'
import {damage} from './action/numbers.js'
import {moved} from './action/motion.js'
import {tribute,finale} from './action/finale.js'
import {mix,ease,smooth,arc} from './layout.js'
import {clamp} from '../logic/common.js'

const tau=Math.PI*2
export const sat=x=>clamp(x,0,1)
export const spin=(i,s=1)=>{const f=Math.sin(i*427.392+s*34.8215)*41234.7821;return f-Math.floor(f)}
export function tween(a,b,u){
 const s=u<.47?a:b,o={...s}
 for(const key of ['x','y','w','h','z','size','rot','tilt','flip']){
   const d=key==='size'?1:0
   o[key]=mix(a[key]??d,b[key]??d,u)
 }
 return o
}
const base='#ff9329'
const aHex=(x,a)=>x+Math.round(sat(a)*255).toString(16).padStart(2,'0')
const rgb=(col,alpha)=>col.length===7?aHex(col,alpha):col
function line(c,x,y,a,b,width,col){
 c.lineWidth=width;c.strokeStyle=col
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function radial(c,x,y,w,h,tint,alpha=1,hot=false){
 if(w<.05||h<.05)return
 c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=sat(alpha)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,hot?'#fffefa':tint)
 g.addColorStop(.15,rgb(tint,.85))
 g.addColorStop(.5,rgb(tint,.27))
 g.addColorStop(1,rgb(tint,0))
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function star(c,x,y,r,fill,thin=.13,spin=0){
 c.save();c.translate(x,y);c.rotate(spin)
 c.beginPath()
 for(let i=0;i<4;i++){
    c.lineTo(r,0);c.quadraticCurveTo(r*thin,r*thin,0,r);c.rotate(Math.PI*.5)
 }
 c.closePath();c.fillStyle=fill;c.fill();c.restore()
}
function burst(c,x,y,r,fill,seed,jag=1){
 c.fillStyle=fill;c.beginPath()
 const n=38
 for(let i=0;i<n;i++){
  const angle=tau*(i+spin(i+9,seed)*.44)/n
  const dist=r*((i%2===0?.82:.34)+spin(i+5,seed)*.39*jag)
  c.lineTo(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist)
 }
 c.closePath();c.fill()
}
function flare(c,x,y,r,col,f){
 radial(c,x,y,r*2.2,r*.055,col,f*.85,true)
 radial(c,x,y,r*1.3,r*.11,col,f*.9)
 radial(c,x,y,r*.22,r*.22,col,f,true)
}
function hoop(c,x,y,w,h,col,weight,start=0,extent=tau,rot=0){
 c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),rot,start,start+extent)
 c.strokeStyle=col;c.lineWidth=weight;c.stroke()
}
function flashText(c,q,v,u,f,quiet=false){
 const {x,y}=v,value=q.text||'',size=q.size||1,col=q.color
 const punch=q.type==='damage'
 const rise=quiet?0:punch?Math.min(1,u*4)*15+u*u*60:36*u
 const scale=quiet?size:(.56+.5*ease(sat(u*12))+.16*arc(u*6))*(1-.15*u)*size
 const n=String(value).includes(' ')||/[\u3400-\u9fff]/.test(value)
 c.save();c.translate(Math.round(x+(q.dx||0)),Math.round(y-rise+(q.dy||0)));c.scale(scale,scale)
 c.globalAlpha=f
 const small=n?29:punch?61:38
 c.font=n?'900 '+small+'px Inter,Noto,sans-serif':'400 '+small+'px Anton,Noto,sans-serif'
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 if(!n&&punch)c.transform(1,0,-.15,1,0,0)
 const w=c.measureText(value).width
 if(n){
    c.shadowColor='#000b';c.shadowBlur=15;c.shadowOffsetY=4
    c.fillStyle='#0e1420e8';c.beginPath();c.roundRect(-w/2-18,-27,w+36,54,7);c.fill()
    c.shadowColor='transparent'
    c.fillStyle=col;c.fillRect(-w/2-15,24,w+30,2)
 }
 if(punch&&!n){
   c.shadowColor=col;c.shadowBlur=16
   burst(c,0,0,55,rgb(col,.82),q.seed,.5)
   c.shadowColor='transparent'
   c.lineWidth=11;c.strokeStyle='#250d17';c.strokeText(value,2,3)
 }
 c.lineWidth=n?3:7;c.strokeStyle='#170e1c';c.strokeText(value,0,0)
 if(!n){c.lineWidth=3;c.strokeStyle=rgb(col,.92);c.strokeText(value,0,0)}
 const grad=c.createLinearGradient(0,-16,0,30)
 grad.addColorStop(0,'#ffffff');grad.addColorStop(1,punch?'#ffe69e':col)
 c.fillStyle=n?col:grad;c.fillText(value,0,0)
 c.restore()
}
function streaks(c,v,q,u,zoom){
 const {x,y}=v,count=q.count||34,seed=q.seed,color=q.color,r=(q.radius||160)*zoom
 const outward=!q.inward
 const f=outward?u:1-u
 for(let i=0;i<count;i++){
    const angle=spin(i+44,seed)
    const a=q.impact==='strike'?Math.atan2(q.axis.y,q.axis.x)+(i%2?-1:1)*(.37+angle*1.67):(i+angle)*tau/count
    const delay=spin(i+22,seed)*.23
    const k=sat((f-delay)/(1-delay)),s=spin(i+14,seed),h=(1-k)**1.7
    const dx=Math.cos(a),dy=Math.sin(a)
    const l=(.32+s*.86)*r,dist=l*(.05+.95*ease(k))
    const tail=dist-(.12+spin(i+91,seed)*.32)*l*h
    const y1=(q.gravity??52)*k*k
    if(k<=0||k>.96)continue
    c.globalAlpha=h
    const target=i%3===1?'#fff8da':color
    const px=x+dx*dist,py=y+dy*dist+y1
    if(i%5===0)star(c,px,py,3.5+8*Math.sin(k*Math.PI)*s,target,.23,a)
    else{
     c.fillStyle=target;c.beginPath();c.moveTo(px,py)
     const w=(1.3+s*2.8)*h*zoom
     c.lineTo(x+dx*tail+dy*w,y+dy*tail+y1-dx*w)
     c.lineTo(x+dx*tail-dy*w,y+dy*tail+y1+dx*w)
     c.closePath();c.fill()
    }
 }
}
function thrown(c,b,q,u,zoom){
 const {x,y}=b,R=(q.radius||132)*zoom,pr=q.type==='coins',seed=q.seed,shard=q.type==='glass'
 const n=q.count||(pr?7:25)
 c.globalCompositeOperation='source-over'
 if(shard)c.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){
    const h=spin(i*23+44,seed),a=spin(i*3+22,seed),r=spin(i,seed),j=spin(i+9,seed)
    const t=sat((u-h*.22)/(.75+j*.25))
    if(t<=0||t>=1)continue
    const next=q.dest&&pr
    const x0=next?mix(x,q.dest.x,smooth(t))+(r-.5)*R*1.4*arc(t):x+Math.cos(a*tau)*ease(t)*R*(.33+.8*r)
    const y0=next?mix(y,q.dest.y,smooth(t))-arc(t)*R*(.5+h*.55):y+Math.sin(a*tau)*ease(t)*R*.8-(t-.2)*R*h+t*t*R
    const size=(pr?17:6+r*13)*zoom
    c.save();c.translate(x0,y0);c.rotate(j*4+t*(7-r*13))
    c.scale(Math.cos((r*2+2*t)*tau)*(next?.65+.45*arc(t):1),next?.67+.42*arc(t):1)
    c.globalAlpha=smooth(t,0,.06)*(1-smooth(t,pr?.87:.44,1))
    c.shadowColor='#180e1aa3';c.shadowBlur=4;c.shadowOffsetY=2
    if(pr){
     c.beginPath();c.arc(0,0,size,0,tau)
     const g=c.createLinearGradient(0,-size,3,size)
     for(const [k,col] of [[0,'#fff8ac'],[.42,'#ffdf4f'],[.57,'#ffb62b'],[1,'#cf4e13']])g.addColorStop(k,col)
     c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle='#e38112';c.stroke();c.shadowBlur=0;c.shadowOffsetY=0
     hoop(c,0,0,size*.81,size*.81,'#fff386',1.8)
     star(c,0,0,size*.58,'#c36010',.31)
    }else{
     c.beginPath();c.moveTo(size*.84,-size*.25);c.lineTo(-size*.42,-size*(.45+r*.74));c.lineTo(-size*.72,size*(1+h));c.closePath()
     c.fillStyle=shard?rgb(q.color,.54):i%4===0?'#474157':i%4===1?'#473444':i%4===2?'#1a1922':'#9b6754'
     c.fill();c.lineWidth=1.5;c.strokeStyle=i%3===2?'#fff':q.color;c.stroke()
    }
    c.restore()
 }
}
function pathArc(c,v,to,q,u){
 const dx=to.x-v.x,dy=to.y-v.y,len=Math.hypot(dx,dy)
 const lightning=q.type==='bolt'
 const col=q.color,start=lightning?0:ease(sat((u-.35)/.65)),end=lightning?1:ease(u*1.22)
 let px=v.x,py=v.y
 c.beginPath()
 const count=lightning?Math.max(8,Math.floor(len/22)):29
 for(let i=0;i<=count;i++){
    const k=mix(start,end,i/count),amp=lightning?(spin(i*5+Math.floor(u*9),q.seed)-.5)*45:q.bend??88
    const h=amp*arc(k),s=Math.atan2(dy,dx)
    px=v.x+dx*k+h*Math.sin(s);py=v.y+dy*k-h*Math.cos(s)
    c.lineTo(px,py)
 }
 c.lineCap='round'
 for(const [width,alpha] of [[30,.06],[14,.12],[7,.55],[3.2,.95]]){
   c.lineWidth=width*(q.size||1);c.strokeStyle=rgb(width<=4?'#fffec9':col,alpha);c.stroke()
 }
 radial(c,px,py,69,69,col,.98,true)
 star(c,px,py,39*(q.size||1),'#fff',.21,u*4)
}
function rune(c,v,q,u,z){
 const R=(q.radius||138)*z*ease(Math.min(1,u*3))
 const x=v.x,y=v.y,h=q.flatten||.63
 const col=q.color
 c.save();c.translate(x,y);c.scale(1,h);c.rotate(q.seed*.75+u*.89)
 radial(c,0,0,R*1.32,R*1.32,col,.56)
 hoop(c,0,0,R*.93,R*.93,col,3)
 hoop(c,0,0,R*.88,R*.88,col,1)
 hoop(c,0,0,R*.74,R*.74,rgb('#fff6e1',.55),1.5)
 for(let i=0;i<12;i++){
  c.save();c.rotate(i*tau/12)
  if(i%2===0)star(c,R*.84,0,R*.11,i%3?col:'#fff2c5',.22)
  else hoop(c,0,0,R*.98,R*.98,col,5,-.34,.68)
  const v=Math.sqrt(3)*.5*R*.76
  line(c,R*.76,0,-.38*R,v,1.6,rgb(col,.48))
  for(let j=0;j<4;j++){c.rotate(tau/48);line(c,R*.78,0,R*(j===2?.86:.82),0,2,col)}
  c.restore()
 }
 c.restore()
}
function halo(c,v,q,u,z){
 const x=v.x,y=v.y,R=z*(q.radius||159),r=ease(u)*R
 const col=q.color,h=q.flatten||.72
 radial(c,x,y,r*1.2,r*h*1.2,col,.45)
 hoop(c,x,y,r,r*h,col,1+(1-u)*4.5)
 for(let i=0;i<7;i++){
  const angle=tau*(i+spin(i+1,q.seed))/7+u
  hoop(c,x,y,r*(.75+i%3*.15),r*(.75+i%3*.15)*h,col,1+(1-u)*7,angle,spin(i+14,q.seed)*.95)
 }
}
function aura(c,v,q,u,z){
 const x=v.x,y=v.y,R=z*(q.radius||164),col=q.color
 for(let i=0;i<16;i++){
  const h=spin(i+19,q.seed),t=sat((u-h*.37)*1.42)
  const f=arc(t),px=x+(spin(i+20,q.seed)-.5)*R,py=y+R*(.63-1.4*t)
  const w=z*mix(3,14,h)
  if(f<.02)continue
  radial(c,px,py,3*w*f,5*w*f,col,.57*f)
  line(c,px,py,px,py+w*5,w*.39*f,rgb(col,.45))
  star(c,px,py,w*f,col,.24,0)
 }
 radial(c,x,y+35,R*.88,R*.37,col,.54*arc(u))
}
function clash(c,v,q,u,z){
 const x=v.x,y=v.y,R=z*(q.radius||178)
 const col=q.color,k=arc(Math.min(1,u*1.68))*.44+ease(u)*.71
 radial(c,x,y,R*1.68,R*1.68,col,(1-u)*.63,true)
 c.save();c.translate(x,y);c.rotate(q.rot||0)
 const j=Math.min(1,u*1.38)
 c.globalAlpha*=(1-j)**1.5
 burst(c,0,0,R*k*.82,col,q.seed,1.18)
 burst(c,0,0,R*.44*k,'#fff2bb',q.seed,.99)
 flare(c,0,0,R*1.34,col,.91)
 c.restore()
 c.save();c.globalAlpha*=.6*(1-u)
 hoop(c,x,y,R*ease(u),R*ease(u)*.73,col,6*(1-u),0,tau,q.rot||0)
 c.restore()
}
function swipe(c,v,q,u,z){
 const x=v.x,y=v.y,R=z*(q.radius||220)
 c.save();c.translate(x,y);c.rotate(q.rot||-.37)
 for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(-R,0)
    c.quadraticCurveTo(0,-R*(.4-i*.055)*(1-u),R,-R*.26)
    c.quadraticCurveTo(R*.33,-R*(.42-i*.055)*(1-u),-R,0)
    c.fillStyle=i===1?'#fff8de':rgb(q.color,.75);c.fill()
    c.rotate(.048)
 }
 c.restore()
}
const durations={emblem:.74,motif:.78,damage:.81,label:.9,coins:.7,impact:.42,spark:.52,glass:.78,chips:.86,bolt:.3,arc:.46,rune:.64,ring:.49,glow:.54,aura:.84,swipe:.4,shine:.65}
export class Effects{
 constructor(a,canvas){
   this.a=a;this.canvas=canvas;this.c=canvas.getContext('2d')
   this.events=[];this.clock=0;this.num=0
 }
 clear(){
    this.c.setTransform(1,0,0,1,0,0);this.c.clearRect(0,0,this.canvas.width,this.canvas.height)
    this.events=[];this.num=0
 }
 add(type,t,source,options={}){
   if(!source)return
   const event={type,t,duration:durations[type],color:base,seed:++this.num,x:source.x,y:source.y,z:source.z||0,...options}
   this.events.push(event)
   return event
 }
 paint(t,events=this.events,auto=true){
   this.clock=t
   if(!events.length&&!this.dirty)return
   const c=this.c,v=this.a.v
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.canvas.width,this.canvas.height)
   c.setTransform(this.canvas.width/v.w,0,0,this.canvas.height/v.h,0,0)
   c.lineCap=c.lineJoin='round'
   const scale=this.a.world?.cameraState?.zoom||1
   const projected=p=>!p||p.hud?p:this.a.world?.screen(p.x,p.y,p.z||0)||p
   const nums=[]
   this.dirty=false
   for(let q of events){
     if(t<q.t||t>=q.t+q.duration||(q.type==='motif'||q.liteOnly)&&this.a.world?.real)continue
     const u=(t-q.t)/q.duration
     const quiet=this.a.prefs.quiet
     const v=projected(q),type=q.type
     const text=type==='damage'||type==='label'
     if(text){if(this.a.combat?.photo?.text!==false)nums.push([q,v,u,(1-smooth(u,.62,1))]);continue}
     if(quiet&&type!=='emblem'&&type!=='wake'&&(!auto||!['arc','ring','bolt','glow'].includes(type)))continue
     this.dirty=true
     c.save();c.globalCompositeOperation='lighter'
     const alpha=(q.alpha??1)*(quiet?.45:1)
     c.globalAlpha=(1-smooth(u,.26,1))*alpha
     const z=q.hud?1:(.65+.35*scale)
     switch(type){
      case 'wake':
        c.globalAlpha=alpha;wake(c,q.motion,u,projected,scale,q.seed,quiet)
        break
      case 'sweep':
        cleave(c,q,v,u,projected,scale)
        break
      case 'contact':
        impact(c,q,v,u,projected,scale)
        break
      case 'tribute':
        tribute(c,v,projected(q.to),u,z,q.color)
        break
      case 'finale':
        finale(c,q,u)
        break
      case 'cast':
        c.globalAlpha=alpha;castRay(c,q,v,projected(q.to),u,scale)
        break
      case 'emblem':{
        c.globalAlpha=q.alpha??1
        const ref=q.axis&&projected(moved(q,q.axis,56))
        const angle=ref?Math.atan2(ref.y-v.y,ref.x-v.x):0
        ritual(c,v,projected(q.to)||v,q.op,u,scale*(q.factor||1),quiet,q.minor,
          {angle,physical:!!this.a.world?.real,travel:q.travel})
        break
      }
      case 'coins':case 'glass':case 'chips':thrown(c,v,q.to?{...q,dest:projected(q.to)}:q,u,z);break
      case 'motif':
        if(q.group===13&&q.impact==='shield'){
          thrown(c,v,{...q,type:'glass',color:'#a4faff'},u,z)
          break
        }
        streaks(c,v,{...q,color:['#ffbd71','#79e5ff','#d1baff','#ff6931','#9afd81','#ff367c','#9dceff','#75f6ed','#ff8862','#ffe785','#e49aff','#c8e448','#ffbd78','#82efff'][q.group]},u,z);break
      case 'impact':clash(c,v,q,u,z);break
      case 'spark':streaks(c,v,q,u,z);break
      case 'swipe':swipe(c,v,q,u,z);break
      case 'ring':halo(c,v,q,u,z);break
      case 'rune':rune(c,v,q,u,z);break
      case 'arc':case 'bolt':if(q.to)pathArc(c,v,projected(q.to),q,u);break
      case 'aura':aura(c,v,q,u,z);break
      case 'glow':radial(c,v.x,v.y,(q.radius||180)*z,(q.radius||180)*z*(q.flatten||1),q.color,1-u,!!q.hot);break
      case 'shine':{
       const r=(q.radius||92)*z
       flare(c,v.x,v.y,r,q.color,arc(u))
       star(c,v.x,v.y,r*.335*arc(u),'#fffbd3',.033,u*2)
       break
      }
     }
     c.restore()
   }
   const placed=[]
   const still=!auto&&this.a.prefs.quiet
   for(const [q,p,u,alpha] of nums){
      if(q.type==='damage'&&q.rest)damage(c,q,u,projected,scale,still,placed,v.w)
      else if(q.recipient!=null){
        // Consecutive triggers can land on one print before the earlier
        // numbers have risen. Slide older labels up, clear them on damage.
        let shift=0,opacity=alpha
        for(const [other] of nums){
          if(other.t<=q.t)continue
          const advance=still?1:smooth(t-other.t,0,.063)
          if(other.recipient===q.recipient)shift+=advance*41
          if(other.rest?.c?.uid===q.recipient)opacity*=1-advance
        }
        flashText(c,q,{x:p.x,y:p.y-shift},u,opacity,still)
      }else flashText(c,q,p,u,alpha,still)
      this.dirty=true
   }
   if(auto)this.events=events.filter(e=>e.t+e.duration>t)
 }
 aim(from,to,valid,free=false){
   const c=this.c,v=this.a.v
   if(!from||!to)return
   this.dirty=true
   c.save()
   c.setTransform(this.canvas.width/v.w,0,0,this.canvas.height/v.h,0,0)
   c.lineCap='round'
   const col=valid?'#8bffee':'#ffb540',r=free?43:52
   const x=to.x,y=to.y,mid={x:mix(from.x,x,.55),y:mix(from.y,y,.5)-Math.min(128,Math.abs(x-from.x)*.21)}
   for(const w of [11,5]){
    c.beginPath();c.moveTo(from.x,from.y)
    c.quadraticCurveTo(mid.x,mid.y,x,y)
    c.strokeStyle=w===11?'#091221':col;c.lineWidth=w
    c.setLineDash([17,12]);c.lineDashOffset=-this.a.clock*84;c.stroke()
   }
   c.setLineDash([])
   for(let i=0;i<4;i++)hoop(c,x,y,r,r,col,5,i*Math.PI/2+this.a.clock*2,.95)
   hoop(c,x,y,r*.75,r*.75,col,1)
   star(c,x,y,24,col,.17,this.a.clock)
   c.restore()
 }
}

