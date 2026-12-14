import {preload} from '../assets.js'
import {performKinu} from './kinu.js'

export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
export const mix=(x,y,t)=>x+(y-x)*t
export const smooth=(t,a=0,b=1)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
export const pulse=(u,a,b)=>smooth(u,a,a+(b-a)*.35)*(1-smooth(u,a+(b-a)*.4,b))
const {sin,cos,PI}=Math
export const residentAssets=['kinu','kinu-lids','marmalade','marmalade-lids','waistcoat','gullet','mantle'].map(k=>'foyer/'+k)
export const loadResidents=()=>preload(residentAssets)
export const house={
 host:{key:'kinu',x:1407,y:93,h:615,w:410,z:-118,root:[521,1468],head:[459,792],eyes:[[310,548],[520,509]]},
 cat:{key:'marmalade',x:1336,y:554,h:192,w:192,z:444,root:[627,1142],head:[627,636],eyes:[[425,620],[838,620]]}
}

function performCat(t,look,focus,age,quiet){
 // Head goes up on a click. The two ears rotate on different beats, the
 // bell moves against the chest, and the swinging foreleg catches up last.
 const m=quiet?0:1
 t*=m
 const rift=look.rift??0,pressure=m*(look.strain??0),guard=m*(look.guard??0)
 const pet=m*pulse(age.cat,0,1.04),twitch=m*pulse(age.ear,.015,.67)
 const ear=m*(.48*pulse(t%8.4,.1,.53)+.32*pulse(t%8.4,.47,.83)+.32*pulse(t%8.4,5.8,6.4))
 const notice=m*Math.max(look.cat||0,pulse(age.head,.27,2.01))
 const tension=smooth(rift,.03,.29)
 const split=smooth(rift,.115,.49),open=smooth(rift,.155,.49),flinch=m*sin(PI*split)
 const brace=smooth(rift,.33,.86)
 const breath=m*(sin(t*1.94)*.77+.23*sin(t*3.88+.92))
 const stalk=m*pulse(t%18.7,9.75,11.1)*(1-tension)
 const dx=m*(look.cx??look.x??0),dy=m*(look.cy??look.y??0)
 const hx=m*(look.chx??look.hx??0),hy=m*(look.chy??look.hy??0)
 const dart=(sin(2.47*t)+.5*sin(5.21*t+.36))*.025
 const blinkAt=(u,at)=>smooth(u,at,at+.107)*(1-smooth(u,at+.18,at+.395))
 const blink=Math.max(...[1.86,5.57,5.93,12.72].map(at=>blinkAt(t%15.4,at)),blinkAt(age.cat,.047))*m
 const gaze=(1-.8*split)
 const glance=[22*clamp(dx+dart-.75*stalk,-1,1)*gaze,11.6*clamp(dy+.036*sin(t*1.67)+.23*stalk,-1,1)*gaze]
 const tilt=(.09*hx-.06*pet-.081*notice+.013*sin(t*1.45)-.052*stalk)*gaze+.021*pressure
 const yaw=.205*(hx-.64*stalk)*gaze-.034*brace
 const pitch=.121*hy*gaze+.063*flinch
 const nod=-9.7*pet-3.1*notice-3.9*tension-7.7*split+1.8*breath-4.2*flinch+pressure*2.3-1.6*guard
 return {
   time:t,rift,open,split,tension,brace,grip:look.grip||0,pressure,guard,
   x:house.cat.x+hx*6*gaze-6*split+1.1*sin(t*1.57)-1.2*pressure,
   y:house.cat.y+nod,tilt,yaw,pitch,breath,nod,glance,
   ear:ear+.89*pet+.73*twitch+.44*flinch,
   otherEar:.35*twitch+.3*pet+.56*flinch+m*pulse(t%9.5,3.1,3.67),
   blink:Math.max(blink,smooth(rift,.089,.229)*(1-.91*smooth(rift,.35,.51))),
   pupil:1+.26*notice+.24*tension-.42*brace+.06*breath,
   tail:m*(.34*sin(t*1.59)+.19*cos(t*2.72)+.65*notice+.73*(dx-hx)+.66*flinch)+.54*brace,
   step:m*(.55*pulse(age.hand,.16,1.22)+.23*pet+.62*pulse(age.cat,.34,1.08)+.59*pressure+.42*guard+.62*flinch+.36*stalk),
   bell:m*(.3*sin(t*2.38)+.39*hx+.49*(hx-dx)+sin(age.cat*11.1)*pulse(age.cat,.1,1.43)+1.12*pressure),
   fx:look.fx||0,fy:look.fy||0,px:look.px??919,py:look.py??410
 }
}
export function acting(t,look,focus,age,quiet=false){
 return {host:performKinu(t,look,focus,age,quiet),cat:performCat(t,look,focus,age,quiet)}
}

