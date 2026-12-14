import {sat,tau,seed,shine,fill,line} from './ink.js'
import {arc,smooth,ease} from '../layout.js'

// Side-lit silk wings, a segmented body, bent legs and bright eyes. Bank
// changes the projected wingspan independently on the two sides of a beat.
function insect(c,x,y,s,heading,phase,bank,hue){
 if(s<.043)return
 c.save();c.translate(x,y);c.rotate(heading);c.scale(s,s)
 const flap=Math.sin(phase),wings=.22+.78*Math.abs(flap)
 const bright=hue?'#ffbeff':'#abfff3',shadow=hue?'#9142bf':'#217fb2'
 const detail=s>.76
 for(const side of [-1,1]){
   c.save();c.scale(1,side)
   c.beginPath()
   c.moveTo(5,3);c.lineTo(8,8);c.lineTo(14,10)
   c.moveTo(0,4);c.lineTo(-7,10);c.lineTo(-12,9)
   c.moveTo(10,1);c.quadraticCurveTo(14,6,19,4)
   line(c,'#210f36',2.5)
   c.scale(1,wings*(1+side*bank))
   c.rotate(.26*flap)
   if(detail){
     c.beginPath();c.moveTo(1,3);c.bezierCurveTo(-9,24,-32,10,-18,7);c.closePath()
     fill(c,shadow+'df','#401b58',1.3)
     c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(-16,6,-19,10)
     line(c,bright,1.3)
   }
   c.beginPath();c.moveTo(3,3)
   c.bezierCurveTo(-3,28,-24,29,-17,16)
   c.quadraticCurveTo(-13,8,3,3)
   fill(c,bright+'e1','#401b58',1.6)
   if(detail){
     c.beginPath();c.moveTo(1,5);c.quadraticCurveTo(-8,6,-17,19)
     c.quadraticCurveTo(-8,11,1,5)
     fill(c,shadow+'b8')
     c.beginPath();c.moveTo(-3,10);c.lineTo(-14,13);c.moveTo(-6,16);c.lineTo(-17,18)
     line(c,shadow+'ab',.9)
   }
   c.beginPath();c.moveTo(1,4);c.quadraticCurveTo(-3,17,-14,22)
   line(c,'#fff5ff',2.1)
   c.restore()
 }
 c.beginPath();c.moveTo(-16,0);c.quadraticCurveTo(-5,-12,6,-4);c.quadraticCurveTo(20,0,6,4);c.quadraticCurveTo(-5,12,-16,0)
 fill(c,'#331448','#10051e',2.4)
 if(detail){
   c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(-7,-9,3,-4)
   c.quadraticCurveTo(6,-2,-6,-1);c.closePath();fill(c,shadow)
   c.beginPath();c.ellipse(4,0,6,5,0,0,tau);fill(c,'#321044','#130927',.8)
   c.beginPath();c.ellipse(3,-2,2.6,1.4,-.45,0,tau);fill(c,bright)
 }
 c.beginPath();c.moveTo(-7,-3);c.quadraticCurveTo(-10,0,-7,3);c.moveTo(-2,-4);c.quadraticCurveTo(-5,0,-2,4)
 line(c,hue?'#ffc15c':'#80f5cc',2.4)
 for(const sign of [-1,1]){
   c.beginPath();c.ellipse(8,sign*2.7,2.6,2.3,0,0,tau);fill(c,'#fcff95')
 }
 c.restore()
}

// Lift in a helix, follow the rush, then fan out beyond contact. Analytic
// velocities avoid stateful heading smoothing during frame-by-frame playback.
export function swarm(c,from,to,age,arrival,scale,seedKey,hatch=false){
 const n=hatch?8:15
 const dx=to.x-from.x,dy=to.y-from.y
 const d=Math.max(1,Math.hypot(dx,dy))
 const a=hatch?-Math.PI/2:Math.atan2(dy,dx)
 const x=Math.cos(a),y=Math.sin(a)
 const flock=[]
 for(let i=0;i<n;i++){
   const jitter=seed(i,seedKey),side=i%2?1:-1
   const lane=seed(i+50,seedKey),delay=jitter*.115
   const end=arrival+delay*.79
   const t=age-delay,life=hatch?.37:.4
   if(t<0||age>end+life)continue
   const phase=i*2.47+lane*1.83
   // The near pair flank the brass rim. The smaller insects stream
   // behind, leaving the middle of the attacker visible during the dash.
   const near=!hatch&&i<2
   const apex=scale*(hatch?66+lane*73:near?166:88+lane*99)
   const path=time=>{
     const k=sat((time-delay)/(end-delay)),wave=phase+time*16
     const launch=smooth(k,.23,1)
     const approach=hatch?0:launch*d
     const past=ease((time-end)/life)
     const drift=.25*Math.sin(wave)+.21*arc(k)
     const r=apex*(hatch?(.66+drift)*(1-.39*launch):(.76+drift)*(1-.18*launch))
     const along=approach+(hatch?0:Math.cos(phase)*84*scale*(1-.6*launch))
       +r*Math.sin(wave)*.53+past*(hatch?apex*Math.sin(phase):apex*(.48+.76*lane))
     const out=side*(r+past*apex*(.54+jitter))
     return {x:from.x+x*along-y*out,y:from.y+y*along+x*out-42*past*past*scale,depth:Math.sin(wave+1.15)}
   }
   const p=path(age),next=path(age+.003),tail=path(Math.max(age-.031,delay))
   const s=scale*(near?1.39+.23*p.depth:(.57+.43*lane+.246*p.depth)*(hatch?.92:1.11))
   const fade=smooth(t,0,.071)*(1-smooth(age-end,life*.33,life))
   flock.push({i,p,s,fade,tail,heading:Math.atan2(next.y-p.y,next.x-p.x),phase})
 }
 flock.sort((a,b)=>a.p.depth-b.p.depth)
 c.save();c.globalCompositeOperation='source-over'
 if(!hatch)for(const {i,p,s,fade,tail} of flock){
   if(Math.hypot(p.x-tail.x,p.y-tail.y)<16*s)continue
   c.save();c.globalAlpha*=.45*fade
   c.beginPath();c.moveTo(p.x,p.y);c.lineTo(tail.x,tail.y)
   line(c,i%3?'#f8c9ff':'#b2fff3',2.1*s)
   c.restore()
 }
 for(const {i,p,s,fade,phase,heading} of flock){
   c.save();c.globalAlpha*=fade
   shine(c,p.x,p.y,34*s,28*s,i%3?'#dd90ff':'#82ffea',.67)
   insect(c,p.x,p.y,s,heading,age*73+phase,Math.sin(phase+age*8)*.28,i%3)
   c.restore()
 }
 c.restore()
}
