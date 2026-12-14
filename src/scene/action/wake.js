import {mix,arc,ease,smooth} from '../layout.js'
import {sat,at,fill,gradient,shine,strip,ribbon,line} from './ink.js'
import {axisBetween,flight} from './motion.js'
import {swarm} from './swarm.js'

// Cool and warm edges keep thin strokes readable on both pale prints and
// dark felt. The same inks are used for the force striking the opposing rim.
export const inks=[
 ['#ff9739','#ffe896'],['#1abaff','#c1fffc'],['#87f78f','#e3ffc6'],
 ['#ff481e','#ffda53'],['#3ad395','#e8ff9b'],['#e92774','#ff9e83'],
 ['#528bff','#b9efff'],['#11cbba','#a8ffff'],['#ff2856','#ffedc9'],
 ['#ec9541','#ffe7ae'],['#c580ff','#ffedff'],['#acd933','#faff97'],['#ff793e','#ffdf92']
]
// A wire under tension connects the rims before the drive. It retracts
// *before* collision. It is never visible through the moving attacker.
function telegraph(c,p,q,m,u,s,col,hot){
 const n=axisBetween(p,q),a=Math.atan2(n.y,n.x),r=s*77
 const span=Math.hypot(q.x-p.x,q.y-p.y)
 const t=u/m.launch
 const alpha=smooth(t,0,.46)*(1-smooth(u,m.launch,m.bang*.914))
 if(alpha<.01||span<r*2)return
 c.save();c.globalAlpha*=alpha;c.translate(p.x,p.y);c.rotate(a)
 const x0=r*1.13,x1=span-r*.99,length=x1-x0
 const end=ease(t*1.42)
 const bend=m.bend*.46*s
 const pos=k=>({x:mix(x0,x1,k),y:bend*arc(k)})
 for(const [w,color] of [[6,'#100b20ad'],[3,col],[1.2,'#fff8df']]){
   ribbon(c,20,k=>({...pos(k*end),width:s*w*(.42+.52*k)}),color)
 }
 const head=pos(end)
 shine(c,head.x,head.y,47*s,31*s,col,.86)
 c.save();c.translate(head.x,head.y)
 c.beginPath();c.moveTo(7*s,0);c.lineTo(-13*s,-8*s);c.lineTo(-10*s,0);c.lineTo(-13*s,8*s);c.closePath()
 fill(c,hot,'#311422',s);c.restore()
 if(length>80*s){
   const t0=sat((t-.59)*1.3)*.8
   const p=pos(t0)
   shine(c,p.x,p.y,51*s,6*s,hot,.93)
 }
 c.restore()
}

function leaves(c,path,s,t){
 for(let i=1;i<7;i++){
   const n=path[i*3],a=path[i*3-1],side=i%2?1:-1
   c.save();c.translate(n.x,n.y);c.rotate(Math.atan2(n.y-a.y,n.x-a.x))
   const g=s*(.4+.6*arc(i/7))
   c.scale(g,g*side);c.translate(0,11);c.rotate(Math.sin(i+t*14)*.17)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-31,-5,-43,24);c.quadraticCurveTo(-17,33,0,0)
   fill(c,'#5be97e','#0e5942',2)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-10,9,-38,21)
   line(c,'#faffb8',2.4);c.restore()
 }
}
function streams(c,path,group,s,t){
 const [col,hot]=inks[group],start=path[0],end=path.at(-1)
 const ink=(color,alpha='da')=>gradient(c,start,end,[[0,color+'00'],[.48,color+'53'],[1,color+alpha]])
 // Two haloes and a crisp cutting edge share the exact same spine.
 const track=(offset,width,color)=>{
   strip(c,path.map((p,i)=>{
      const k=i/(path.length-1)
      return {...p,offset:offset(k,i)*s,width:width(k,i)*s}
   }),color)
 }
 const wave=(k,f=1)=>Math.sin(13*k+f*t*25)
 const zero=()=>0
 track(zero,k=>54*Math.sqrt(k),ink(col,'52'))
 if(group===4)leaves(c,path,s,t)
 for(const side of [-1,1]){
   // Jet trails travel down the two sides of the frame. Steam and liquid
   // undulate, steel stays taut, a phase slip cuts out segments of the wake.
   const lane=(k,i)=>{
     let d=side*(31+19*k)
     switch(group){
       case 0:return side*32*k
       case 1:return side*40
       case 2:return side*(18+26*Math.sin(t*23+6*k))+12*wave(k)
       case 3:return d+17*wave(k,side)
       case 4:return d*.49+10*wave(k)
       case 5:return d*Math.sin(4*k+t*13)
       case 6:return d*.94
       case 7:return d+Math.cos(8*k-t*18)*23
       case 8:return d+Math.sin(i*12)*6
       case 10:return d*.81+10*wave(k)
       case 11:return d+side*(i%4===0?14:0)
       case 12:return d*.78+side*10*wave(k)
       default:return d*.7
     }
   }
   const energy=group===3||group===5||group===7
   const w=(k,i)=>k*(energy?18+11*wave(k,side):group===8&&i%5===0?0:group===6?16:9)
   const edge=side>0&&group===12?'#55e9ff':group===8&&side<0?'#3deaff':col
   track(lane,(k,i)=>w(k,i)*1.2,ink(edge))
   track((k,i)=>lane(k,i)+side*w(k,i)*.42,(k,i)=>.41*w(k,i),ink(hot))
   track((k,i)=>lane(k,i)+side*w(k,i)*.83,(k,i)=>.13*w(k,i),ink('#fffcf2'))
   if(group===1){
     track((k,i)=>side*(59+9*Math.sin(37*i+t*20)),k=>k*2.6,ink('#baf8ff'))
   }
   if(group===3||group===7||group===2){
     track(k=>side*(34+27*Math.sin(k*8+side*t*15)),k=>arc(k)*9,ink(hot))
   }
 }
 if(group===0||group===1||group===6||group===11){
   track(zero,k=>k*11,ink(col))
   track(zero,k=>k*5,ink('#fffcda'))
 }
 shine(c,end.x,end.y,s*63,s*47,col,.86)
}

export function wake(c,m,u,project,zoom,seed,quiet){
 const {group,bang,launch,from,to}=m
 const [col,hot]=inks[group]
 const target=project(to)
 const v=flight(m,u)
 const actor=project(quiet?from:v)
 const s=m.scale*zoom
 c.globalCompositeOperation='source-over'
 if(u<bang)telegraph(c,actor,target,m,quiet?launch:u,s,col,hot)
 if(quiet)return
 if(group===10){
   c.save()
   c.globalAlpha*=1-smooth(u,.81,.995)
   swarm(c,project(from),project(m.center),u*m.duration,bang*m.duration,s,seed)
   c.restore()
 }
 if(u<launch*.9||u>bang+.15)return
 // Sample the projected 3D dash, trimming its head to the back rim. This
 // also works for short vertical moves and freely rotated photo cameras.
 const velocity=smooth(u,launch*.93,mix(launch,bang,.68))
 const decay=1-smooth(u,bang,bang+.15)
 const opacity=velocity*decay
 if(opacity<.02)return
 const lead=Math.min(bang,u),start=mix(launch*.84,lead,sat((u-bang+.028)/.19))
 const p=project(flight(m,lead)),path=[]
 const tick=flight(m,lead)
 const r=73*s*tick.size
 for(let i=0;i<=22;i++){
   const f=flight(m,mix(start,lead,i/22))
   const q=project(f)
   const nx=axisBetween(q,p)
   const l=r*(.96+.25*Math.abs(nx.y))
   const dir=i<22?nx:axisBetween(project(flight(m,lead-.003)),p)
   path.push(at(q,dir,-l*(.72+.28*i/22)))
 }
 c.save();c.globalAlpha*=opacity
 streams(c,path,group,s,u*m.duration)
 c.restore()
}
