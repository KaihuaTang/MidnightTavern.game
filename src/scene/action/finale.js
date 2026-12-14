import {mix,smooth,arc} from '../layout.js'
import {tau,sat,fill,gradient,shine,ribbon,line} from './ink.js'

// The survivors wind the house clock. The two hands meet at midnight on
// precisely the same sample as the hero loses armour or health.
export function dialPosition(a,b,u){
 const k=sat((u-.282)/.238)
 const drive=k*k*(1.66-.66*k)
 const hand=a.y<b.y?1:-1
 return {x:mix(a.x,b.x,drive)+Math.sin(Math.PI*drive)*52*hand,y:mix(a.y,b.y,drive)}
}
function dial(c,p,s,k,bank){
 if(s<.01)return
 c.save();c.translate(p.x,p.y);c.scale(s,s)
 const rim=gradient(c,{x:-41,y:-63},{x:51,y:45},[[0,'#fff2a4'],[.16,'#c76207'],[.37,'#fff9b3'],[.58,'#ee9722'],[.89,'#ffed8a'],[1,'#b94f09']])
 const ring=(r,ink,edge,w)=>{
   c.beginPath();c.arc(0,0,r,0,tau)
   if(ink)fill(c,ink)
   line(c,edge,w)
 }
 // The crown catches a glint before the dial turns face-on.
 c.save();c.rotate(.24*bank)
 c.beginPath();c.arc(0,-76,13,0,tau)
 line(c,'#3d190d',9);line(c,rim,6)
 c.beginPath();c.roundRect(-11,-73,22,18,4)
 fill(c,rim,'#5e270c',2)
 for(let i=-8;i<=8;i+=4){
   c.beginPath();c.moveTo(i,-72);c.lineTo(i,-61);line(c,'#80360b',1.4)
 }
 c.restore()
 c.save();c.translate(7*bank,6)
 ring(62,'#79320d','#34160e',3)
 c.restore()
 c.scale(1-.146*bank,1)
 ring(61,'#591e10','#441707',3)
 ring(57,'#321920',rim,9)
 const shadow=c.createRadialGradient(4,-4,5,0,0,51)
 shadow.addColorStop(0,'#752d14');shadow.addColorStop(.74,'#381420');shadow.addColorStop(1,'#180e18')
 ring(49,shadow,'#ffe899',1.6)
 ring(54,null,'#79380f',1.8)
 ring(30,null,'#ed8d4173',1.4)
 c.save()
 for(let i=0;i<48;i++){
   c.rotate(tau/48)
   c.beginPath();c.moveTo(0,-59);c.lineTo(0,-56);line(c,'#72240888',1.7)
 }
 for(let i=0;i<24;i++){
   c.rotate(tau/24)
   const h=i%6===0?12:i%2===0?9:3
   const w=h>10?2.7:1.45
   c.beginPath();c.moveTo(-w,-45);c.lineTo(w,-45);c.lineTo(0,-45+h);c.closePath()
   fill(c,'#fff3bb')
 }
 c.restore()
 c.beginPath();c.moveTo(0,0);c.lineTo(0,-26);line(c,'#ffb02f',8)
 c.save();c.rotate(tau*k)
 c.beginPath();c.moveTo(0,12);c.lineTo(0,-37)
 line(c,'#ffb542',5);line(c,'#fffde7',2)
 c.restore()
 ring(5,rim,'#ffed89',1.8)
 c.beginPath();c.arc(0,0,47,0,tau);c.clip()
 const center=-106+212*k
 const glass=gradient(c,{x:center-22,y:0},{x:center+30,y:18},[[0,'#fff9e500'],[.44,'#fff9e544'],[1,'#fff9e500']])
 c.fillStyle=glass;c.fillRect(-48,-48,96,96)
 c.beginPath();c.arc(0,0,47,3.36,4.7);line(c,'#fff4c1aa',3.5)
 c.restore()
}
export function tribute(c,p,b,u,z,col){
 const sign=b.y>p.y?1:-1
 const at=t=>({x:mix(p.x,b.x,t)+36*arc(t)*Math.sign(b.x-p.x),y:mix(p.y,b.y,t)-sign*arc(t)*101*z})
 const k=smooth(u,.04,.98),a=Math.max(0,k-.72),head=at(k)
 c.globalCompositeOperation='source-over'
 c.globalAlpha=arc(u)**.43
 const dye=gradient(c,at(a),head,[[0,col+'00'],[.74,col],[1,'#ffe26a']])
 const path=t=>({...at(mix(a,k,t)),width:11*z*t**.79})
 ribbon(c,18,path,dye)
 ribbon(c,18,t=>({...path(t),width:t*3*z}),'#fffbc9')
 shine(c,head.x,head.y,42*z,42*z,'#ffbc23',.79)
 c.beginPath();c.arc(head.x,head.y,7*z,0,tau);fill(c,'#fffed1')
}
export function finale(c,q,t){
 const a=q,b=q.to
 const p=dialPosition(a,b,t)
 const charge=smooth(t,.036,.284),flare=arc(sat((t-.14)/.38))
 const k=sat((t-.282)/.238),fade=1-smooth(t,.519,.569)
 if(!charge||!fade)return
 c.globalCompositeOperation='source-over'
 c.globalAlpha=fade
 const size=q.factor*(.47+.392*charge+.14*flare)
 if(k>0){
   const tail=mix(.282,.52,sat((t-.392)/.173))
   const dye=gradient(c,dialPosition(a,b,tail),p,[[0,'#ff4a0e00'],[.45,'#ff692842'],[1,'#ffeb68ee']])
   for(const side of [-1,1]){
     const path=f=>{
       const at=dialPosition(a,b,mix(tail,Math.min(.52,t),f))
       const r=f**.67*size
       return {...at,offset:side*(44+11*Math.sin(t*52-f*6))*r,width:28*r}
     }
     ribbon(c,26,path,dye)
     ribbon(c,26,f=>({...path(f),width:4*size*f}),'#fff2a8')
   }
 }
 shine(c,p.x,p.y,157*size,164*size,'#ffb72f',.87)
 shine(c,p.x,p.y,325*size,9*size,'#ffe883',.67)
 dial(c,p,size*charge*(1+.22*arc(k)),smooth(t,.04,.52),arc(k))
 shine(c,p.x,p.y,87*size,78*size,'#ffb332',.29*flare)
}
