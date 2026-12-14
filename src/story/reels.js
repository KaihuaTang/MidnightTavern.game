// Mechanical inserts use folded paper and plates in 3D space. The
// silhouette is readable without motion or sound.
import {art} from '../assets.js'
import {stationCrest} from '../ui/landing.js'
import {zero} from '../ui/dom.js'
import {iconMark,hue} from '../scene/symbols.js'
import {bands} from '../data/marks.js'
import {stops} from './script.js'

function ticket(i,print,l){
 return `<div class="carbon-slip" style="--leaf:${i};--angle:${(i-5.5)*6}deg">
  <b>79</b><span>00:00</span><small>${print?'79－'+zero(i+1):'MT • 79'}</small>
  <i>${print?iconMark(bands[stops[i].tribe],23):''}</i>
  <div class="coffee-ring"></div>
 </div>`
}
export function ephemera(prop,scene){
 const {a,t,trip}=scene,l=a.l,i=trip.n,stop=trip.guest
 let obj=''
 if(prop==='fan'||prop==='copies')obj=`<div class="carbon-pile${prop==='copies'?' opened':''}">
   ${stops.map((_,x)=>ticket(x,false,l)).join('')}</div>`
 if(prop==='reader')obj=`<div class="rail-lights">
    <b>79</b><i></i><span>00:00</span></div>`
 if(prop==='passage'||prop==='stub'){
   const op=bands[stop.tribe]
   obj=`<div class="st-stub ${prop}" style="--ink:${hue[op]}">
    <div>${stationCrest(54)}<b>${zero(i+1)}</b><div>
      <small>79　/　${t('到站','ARRIVAL')}</small><strong>${stop.title[l]}</strong>
      </div>
    </div><aside>${iconMark(op,46)}</aside></div>`
 }
 if(prop==='peel'||prop==='leave')obj=`<div class="paper-missive ${prop}">
    <div class="mail-back"></div>
    <div class="leave-form"><b>${t('事假单','Day leave')}</b>
     <div><i></i><i></i><i></i><i></i></div><small>${t('代班人','Cover')}</small>
     <strong>${t('退回','RETURNED')}</strong>
    </div><div class="mail-front"></div><div class="mail-lid"></div>
   </div>`
 if(prop==='lid'||prop==='reverse'||prop==='return')obj=`<div class="st-plaque">
   ${stationCrest(45)}<b>${prop==='lid'?t('明天还','Back tomorrow'):prop==='reverse'?t('一人也开桌','One’s enough'):t('白姨休假','Bai’s day off')}</b>
  </div>`
 if(prop==='pull'||prop==='rota')obj=`<div class="st-roll ${prop}">
    <b>${t('天台代班表','Shift register')}</b>
    <div>${stops.map((s,j)=>`<span style="--j:${j}">${zero(j+1)}${iconMark(bands[s.tribe],31)}</span>`).join('')}</div>
    <small>NIGHT LINE / 79</small></div>`
 if(prop==='paw')obj=`<div class="st-bluepass">${ticket(0,false,l)}
     <span>${stationCrest(83)}</span></div>`
 if(!obj)return ''
 return `<div class="st-exhibit ex-${prop}" aria-hidden="true">${obj}</div>`
}

export function relay(root,op,scene){
 const prop=document.createElement('div')
 prop.className='st-passing'
 prop.setAttribute('aria-hidden','true')
 prop.innerHTML='<div class="st-carriage" style="--glow:'+hue[op]+'">'+
    '<img class="st-shell" alt="" src="'+art('foyer/carriage')+'">'+
    [0,1,2].map(j=>'<div class="st-glass" style="--i:'+j+'"><img alt="" src="'+art('tales/'+scene)+'"></div>').join('')+
    '<b>'+iconMark(op,50)+'</b><i></i><i></i></div>'
 root.append(prop)
 prop.addEventListener('animationend',e=>{if(e.target===prop.firstChild&&e.animationName==='st-thunder')prop.remove()})
}


// Each plate keeps its own air and weather. Points are deterministic in
// scene time so film captures and manual controls can scrub a shot.
const tau=Math.PI*2
const part=x=>x-Math.floor(x)
const rnd=x=>part(Math.sin((x+.23)*984.217)*9271.1379)
const clamp=x=>Math.max(0,Math.min(1,x))
const foci={
 'station-01':60,'station-02':39,'station-03':65,'station-04':45,
 'station-05':50,'station-06':54,'station-07':68,'station-08':59,
 'station-09':45,'station-10':53,'station-11':39,'station-12':72,
 welcome:59,signal:59,shift:51,read:47,pass:54,board:56,depart:74,
 ramen:49,sunrise:33,cover:57,'noodles-two':75,'noodles-cat':71,'bridge-two':74,'bridge-cat':75
}
function star(c,x,y,r,t){
 c.beginPath()
 c.moveTo(x-r*2,y);c.quadraticCurveTo(x,y,x,y-r*2.5)
 c.quadraticCurveTo(x,y,x+2*r,y);c.quadraticCurveTo(x,y,x,y+r*2.5)
 c.quadraticCurveTo(x,y,x-r*2,y)
 c.fill()
}
function ball(c,x,y,r){
 c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function beam(c,x,y,r,color,bright=false){
 const g=c.createRadialGradient(x,y,1,x,y,r)
 g.addColorStop(0,color+(bright?'c8':'83'))
 g.addColorStop(.23,color+'46');g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function sprig(c,x,y,r,d,t,shade){
 c.save()
 c.translate(x,y);c.rotate(d+t*.77)
 const h=r*(.2+.8*Math.abs(Math.sin(t*1.1+d)))
 c.scale(h,r)
 c.beginPath();c.moveTo(0,-1.3)
 c.bezierCurveTo(1.2,-.17,.8,.6,0,1.2)
 c.bezierCurveTo(-.89,.61,-1.1,-.53,0,-1.3)
 c.fillStyle=shade;c.fill()
 c.restore()
}
function rain(c,w,h,t,n,b){
 c.lineCap='round'
 for(let j=0;j<n;j++){
    const seed=j*6,a=rnd(seed+2),z=.13+.88*rnd(seed+3)
    let y=part(a+t*(.41+.81*z))
    const x=part(rnd(seed)-y*.093)*w
    const r=17+39*z*z
    y=y*(h+r)-r
    c.strokeStyle=b?'#a9d7ea':'#e4e7eb'
    c.lineWidth=.83*z+.39;c.globalAlpha=.08+.18*z
    c.beginPath();c.moveTo(x,y);c.lineTo(x-r*.12,y+r);c.stroke()
 }
}
function steam(c,x,y,scale,t){
 c.save();c.translate(x,y);c.scale(scale,scale)
 for(let i=0;i<9;i++){
   const start=rnd(i)*26-13
   const offset=(i%3)-1
   const cycle=part(t*.25+i/9)
   c.lineWidth=2+cycle*2
   const g=c.createLinearGradient(0,0,0,-149)
   g.addColorStop(0,'#fbdea018');g.addColorStop(.3,'#fffed1c8');g.addColorStop(.72,'#ecedec77');g.addColorStop(1,'#ffffff00')
   c.strokeStyle=g
   c.globalAlpha=Math.sin(cycle*Math.PI)*.19
   c.beginPath()
   for(let i=0;i<=25;i++){
     const a=i/25
     const u=start+Math.sin(8*a-3*t+offset*.83)*(3+15*a)+a*offset*11
     c.lineTo(u,-150*a)
   }
   c.stroke()
 }
 c.restore()
}
// Light motes, bridge mist and petals occupy different depth bands.
// The quoted paper work is composited in front and remains optically sharp.
function air(c,w,h,t,frame,scene){
 const n=frame.startsWith('station-')?+frame.slice(-2):0
 const wet=[9].includes(n)||['junction','welcome','signal','board'].includes(frame)
 const dawn=frame.startsWith('bridge')||frame==='sunrise'
 const meal=frame.startsWith('noodles')||frame==='ramen'
 const cool=[3,7,8].includes(n)
 const leaf=[1,4,5].includes(n)||dawn||meal
 const speed=frame==='depart'?1.7:1
 const track=frame==='depart'||n===11
 if(scene==='serve'||scene==='map'||scene==='wish')return
 c.save()
 if(wet)rain(c,w,h,t,176,n===9)
 if(n===3||n===8||dawn||frame==='depart'){
    c.globalCompositeOperation='screen'
    c.save();c.scale(1,.22);c.globalAlpha=.12
    for(let i=0;i<7;i++){
      const x=part(i/7+t*.029)*(w+1000)-500,y=(.53+.17*rnd(i))*h/.22
      beam(c,x,y,220+180*rnd(i+12),'#ccedfc')
    }
    c.restore()
 }
 c.globalCompositeOperation='source-over'
 let count=n===10?66:wet?42:n===8?100:68
 const tone=n===7?'#d8f8ff':n===10?'#ffb550':cool?'#c4f4ee':n===11?'#f2ff58':'#ffbf72'
 for(let j=0;j<count;j++){
    const k=j*7
    const z=.25+rnd(k+3)*.92,a=rnd(k+4),b=rnd(k+5)
    const s=part(t*((.05+.07*z)*speed)+a)
    const age=Math.sin(s*Math.PI)
    const bias=track?t*.23*speed*z:.06*Math.sin(t*.81+9*b)*z
    let x=part(rnd(k)+bias)*(w+64)-32
    const y=(leaf&&j%4===0?s:1-s)*h+12*Math.cos(t*1.4+5*z)
    const r=(.7+z*z*2.3)*(1+.34*Math.sin(t*3.1+11*b))
    c.globalAlpha=age*(.23+.6*b)
    if(leaf&&j%4===0){
      sprig(c,x,y,2+r*1.6,k,t,n===1?'#eea044':n===5?'#d7e8a1':dawn?'#ffccad':'#ff704b')
    }else if(n===8&&j%3===1){
      c.beginPath();c.arc(x,y,r*3.5,0,tau);c.strokeStyle='#b9f1e6cd';c.lineWidth=.7;c.stroke()
      c.beginPath();c.arc(x,y,r*3.1,3.7,4.8);c.lineWidth=1.5;c.strokeStyle='#d5fff9';c.stroke()
    }else if(track&&j%3===1){
       c.strokeStyle=tone;c.lineWidth=1.5*z
       c.beginPath();c.moveTo(x,y);c.lineTo(x+26+38*z,y-3);c.stroke()
    }else{
       if(j%6===0||n===10||n===3)beam(c,x,y,5+8*r,tone,n===10)
       c.fillStyle=tone
       if(n===2||n===7||n===5)star(c,x,y,r,t)
       else ball(c,x,y,r*.78)
    }
 }
 c.globalCompositeOperation='screen'
 c.globalAlpha=1
 if(n===9){
    for(let j=0;j<17;j++){
       const s=(t-.83-j*.098)
       if(s<0)break
       c.globalAlpha=clamp(s*4)*.72
       const x=(.06+.055*j)*w,y=(.61-.12*Math.sin(j*.19))*h
       beam(c,x,y,15+9*Math.sin(j*.36),'#ffaf55')
    }
 }
 if(n===12||frame==='depart'||dawn){
    c.globalAlpha=.42+.14*Math.cos(t*1.62)
    const x=dawn?w*.88:n===12?.29*w:w*.83
    const y=h*(dawn?.323:.302)
    c.save();c.translate(x,y);c.scale(1,.12);beam(c,0,0,317,'#ffad67');c.restore()
    beam(c,x,y,62,'#ffc176')
 }
 if(frame==='cover')steam(c,w*.76,h*.66,w/1200,t)
 if(frame==='shift')steam(c,w*.73,h*.42,w/1550,t)
 if(frame==='read')steam(c,w*.146,h*.69,w/1530,t)
 if(frame==='ramen')steam(c,w*.52,h*.694,w/1000,t)
 if(frame==='pass')steam(c,w*.074,h*.44,w/1200,t)
 c.restore()
}

export class Scenery{
 constructor(a){this.a=a}
 setup(canvas,key){
   const {v}=this.a
   const r=Math.max(.38,Math.min(v.s*devicePixelRatio,1.26))
   this.ctx=canvas.getContext('2d')
   canvas.width=v.w*r;canvas.height=v.h*r
   this.ctx.setTransform(r,0,0,r,0,0)
   this.key=key||''
   this.origin=this.a.clock
   this.last=-1
   this.img=canvas.parentElement.querySelector('.st-plate')
   this.img.style.setProperty('--frame',(foci[this.key]||50)+'%')
 }
 step(clock,force){
   if(!this.key)return
   const a=this.a,c=this.ctx
   if(!force&&(a.prefs.quiet||a.dialog||clock-this.last<1/33))return
   this.last=clock
   const {w,h,narrow}=a.v
   c.clearRect(0,0,w,h)
   if(a.prefs.quiet)return
   const t=clock-this.origin
   const width=this.img.offsetWidth,height=this.img.offsetHeight
   const res=Math.max(width/1672,height/941),u=1672*res,v=941*res
   const x=(width-u)*(narrow?foci[this.key]||50:50)/100
   const y=this.img.offsetTop+(height-v)*.5
   c.save()
   c.translate(x,y)
   air(c,u,v,t,this.key,this.scene)
   c.restore()
 }
}



