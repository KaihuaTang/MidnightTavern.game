import {arc,ease,mix,smooth} from '../layout.js'
import {sat,fill,gradient,shine,ribbon,line,shard,tau,seed} from './ink.js'
import {moved} from './motion.js'

import {pressure} from './pressure.js'

function jets(c,k,col,hot,key,count,guard){
 for(let j=0;j<count;j++){
   const h=seed(j,key),r=seed(j+14,key)
   const t=sat((k-.12*h)*1.25)
   if(t>=1)continue
   const theta=(j%2?1:-1)*(.34+2.48*h)
   const dist=(71+163*r)*ease(t)
   const length=(65+146*r)*(1-t)**1.45
   const w=(4+9*h)*(1-t)
   const head=dist+length*.67,tail=dist-length*.33
   c.save();c.rotate(theta);c.globalAlpha*=1-t
   const tint=gradient(c,{x:tail,y:0},{x:head,y:0},[[0,col+'00'],[.79,j%3?col:hot],[1,'#fff']])
   c.beginPath();c.moveTo(tail,0);c.lineTo(dist,-w);c.lineTo(head,0);c.lineTo(dist,w*.39);c.closePath();fill(c,tint)
   if(guard&&j%3===1)shard(c,head,0,w*1.66,theta+3*t,hot)
   c.restore()
 }
}

export function impact(c,q,v,u,project,zoom){
 const {axis,color,hot,force,guard}=q
 const b=q.hud?moved(q,axis,50):project(moved(q,axis,50))
 const angle=Math.atan2(b.y-v.y,b.x-v.x)
 const scale=(q.hud?1:zoom)*q.factor
 c.translate(v.x,v.y);c.rotate(angle);c.scale(scale,scale)
 c.globalCompositeOperation='source-over'
 const heat=1-smooth(u,.017,.427)
 const r=(.69+.31*force)*(q.minor?.69:1)
 c.scale(r,r)
 shine(c,0,0,146,214,color,.46*(1-u))
 c.save()
 c.globalAlpha*=.92
 if(q.hud){
   // The dial bursts radially, unlike contact between two upright cards.
   const k=ease(u*1.36),r=61+k*168
   c.save();c.globalAlpha*=1-smooth(u,.18,.76)
   for(let i=0;i<12;i++){
     c.rotate(tau/12)
     const a=tau/24*(1-u)
     c.beginPath();c.arc(0,0,r,-a,a)
     line(c,color,8*(1-u));line(c,hot,3*(1-u))
     c.beginPath();c.moveTo(r,0);c.lineTo(r*(i%3?.93:.86),0)
     line(c,'#ffe076',i%3?3:6)
   }
   c.restore()
 }else if(!q.hunt||q.guard)pressure(c,q,u)
 c.restore()
 jets(c,u,color,hot,q.seed,q.minor?4:force>1?15:10,guard)
 const radius=48*(1-smooth(u,0,.38))**1.24
 // Force runs mainly perpendicular to the incoming edge. The incandescent
 // center lasts two frames, the afterglow lasts through the hit stop.
 shine(c,0,0,469*heat,6,color,.82*heat,Math.PI*.5+.084)
 shine(c,0,0,71,197,hot,.48*heat)
 shine(c,0,0,radius*1.55,radius*1.55,'#fff9de',heat)
 if(radius<.1)return
 // A ragged fold in the hot center breaks up the smooth outer shock front.
 c.save();c.scale(radius*.88,radius)
 c.rotate(.23)
 c.beginPath();c.moveTo(-1.3,-.47)
 c.lineTo(-.39,-.4);c.lineTo(-.32,-1.35);c.lineTo(.03,-.51)
 c.lineTo(.28,-2.15);c.lineTo(.39,-.36);c.lineTo(1.05,-.72)
 c.lineTo(.49,.03);c.lineTo(1.36,.24);c.lineTo(.33,.29)
 c.lineTo(.51,1.31);c.lineTo(.11,.56);c.lineTo(-.11,1.86)
 c.lineTo(-.23,.43);c.lineTo(-.91,.78);c.lineTo(-.56,.16)
 c.lineTo(-1.87,.1);c.lineTo(-.48,-.1);c.closePath()
 fill(c,'#fffdf1')
 c.restore()
}

// A cleave travels between the actual outermost affected cards, independent
// of which direction the attacking piece came from or the camera's orbit.
export function cleave(c,q,v,u,project,z){
 const end=project(q.to)
 const d=Math.hypot(end.x-v.x,end.y-v.y)
 const x=Math.atan2(end.y-v.y,end.x-v.x)
 c.translate(v.x,v.y);c.rotate(x);c.globalCompositeOperation='source-over'
 const k=ease(u*2.76),a=ease((u-.22)*1.27)
 const at=t=>{
   const f=mix(a,k,t)
   return {x:(d+155*z)*f-75*z,y:Math.sin(Math.PI*f)*46*z*q.side,width:25*z*arc(t)**.7*(1-a)}
 }
 if(a>=k)return
 const g=gradient(c,at(0),at(1),[[0,'#ee342300'],[.6,'#ff5032d0'],[1,'#ffd572']])
 ribbon(c,25,at,g)
 ribbon(c,25,t=>({...at(t),offset:at(t).width*.65,width:at(t).width*.18}),'#fff7bd')
 const p=at(1)
 shine(c,p.x,p.y,138*z,29*z,'#ff763a',1-a)
}

// A directional crack spreads across a refractive dome before the shell
// gives way. Faceted pieces are drawn by the 3D renderer, with the curved
// seams here supplying an instantaneous failure line in both renderers.
export function breach(c,u,col,angle=0,physical=false){
 if(physical){
   // The shell itself is already tessellated and lit by the stage. Show
   // only the caustic travelling across the polished edge on this layer.
   const fade=1-smooth(u,.21,.53)
   c.save();c.rotate(angle)
   const x=-64+ease(u*1.6)*135
   shine(c,x,0,23,79,col,fade*.74)
   shine(c,x,0,3,104,'#e8ffff',fade*.93)
   c.restore()
   return
 }
 const fade=1-smooth(u,.21,.63)
 const r=1+.49*ease(u)
 c.save();c.scale(.89*r,1.14*r);c.rotate(angle)
 c.globalAlpha*=fade
 const g=c.createRadialGradient(-39,0,4,0,0,90)
 g.addColorStop(0,'#f4ffff99');g.addColorStop(.66,'#3882ff08');g.addColorStop(.89,'#6beaff22');g.addColorStop(1,'#c5ffff9e')
 c.beginPath();c.arc(0,0,88,0,tau);fill(c,g)
 c.save();c.clip()
 for(let i=-4;i<=4;i++){
   const angle=i*.474
   const dist=(i===0?162:129)*(1+seed(i,4)*.52)*ease(u*4.2)
   const start=-67+46*ease(u*2.26)
   c.save();c.translate(start,0);c.rotate(angle)
   c.beginPath();c.moveTo(0,0)
   const n=7
   for(let j=1;j<=n;j++)c.lineTo(dist*j/n,(seed(i*9+j,7)-.5)*26)
   line(c,'#18559bc1',4);line(c,'#edffff',1.73)
   c.restore()
 }
 c.restore()
 for(let i=0;i<5;i++){
   const a=i*tau/5+u*.43
   c.beginPath();c.arc(0,0,88,a,a+1.12*(1-u));line(c,'#bffeff',3.4*(1-u))
   const x=88*Math.cos(a),y=88*Math.sin(a)
   shine(c,x,y,34,34,col,.68)
   shard(c,x,y,13,angle,'#f0ffff')
 }
 c.restore()
}
