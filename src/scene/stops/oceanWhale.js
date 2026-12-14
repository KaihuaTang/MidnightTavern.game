// The cathedral singer. Dorsal line, paired flukes and throat grooves share
// the same longitudinal wave; the two long pectorals pivot independently.
import {tau,sin,cos,abs,pow,sqrt,max,min,add,mix,sat,samples,tone,group,ramp,pulse,dust} from './oceanCourtKit.js'

const deep=0x062749,skin=0x044e77,blue=0x0c799c,ice=0x92ecf1,light=0xe2fffb
const profile=[
 // nose-to-tail longitudinal sections [x, dorsal height, keel, half width]
 [-151,4,-7,5],[-142,9,-9,6],[-122,10,-13,8],[-96,12,-19,11],[-78,19,-21,15],[-64,23,-24,17],[-46,27,-29,23],[-23,34,-34,32],[0,38,-39,38],[26,42,-47,43],[57,44,-50,44],[89,43,-46,44],[113,38,-37,42],[136,31,-25,36],[151,25,-17,29],[162,18,-8,20],[167,12,0,11],[169,7,5,.3]
]
function hermite(t,P){
 const q=sat(t)*(P.length-1),i=min(P.length-2,Math.floor(q)),x=q-i
 return P[i].map((b,k)=>{
   const a=P[max(0,i-1)][k],c=P[i+1][k],d=P[min(i+2,P.length-1)][k]
   return b+.5*x*(c-a+x*(2*a-5*b+4*c-d+x*(3*(b-c)+d-a)))
 })
}
function mouth(t){
 return 1.68-.17*sin((t-.58)*10)+.15*sat((t-.9)/.1)
}
function hull(t,a,h=0){
 const [x,y,l,w]=hermite(t,profile)
 const turn=-1.24*pow(1-sat(t/.54),1.16),c=cos(turn),s=sin(turn)
 const keel=(y+l)*.5
 const bump=t>.55?1.2*sat(10*(t-.55))*sin(a*19+t*3)*sin(t*100):0
 const pleat=abs(a)>mouth(t)&&t>.39?.68*sin((abs(a)-mouth(t))/(Math.PI-mouth(t))*tau*13):0
 const Y=cos(a)*((y-l)*.5+h+pleat+bump*.4)
 const Z=sin(a)*(w+h+bump+pleat)
 return [x,keel+Y*c-Z*s,Y*s+Z*c]
}
function paint(u,v){
 const a=abs((u-.5)*tau),q=a-mouth(v)
 let albedo=tone(deep,skin,(a+.2)*.58)
 if(q>0&&v>.26)albedo=tone(albedo,tone(blue,0xc6eeeb,.25+q*.63),sat((v-.26)*6)*sat(q*10))
 if(q<-.01)albedo=tone(albedo,0x25b5c3,.34*sat(.5+.5*sin(a*6-v*9)))
 return albedo
}
export function whale(ctx,kit){
 const {peg,major,rnd,glow,relay,k,l}=ctx,{batch}=kit
 const anchor=peg(major,l.narrow?29*k:98*k,l.narrow?6:-22*k),pivot=group(anchor),skiff=group(pivot)
 const h=batch(skiff,'Rorqual',1)
 h.patch(80,68,(u,v)=>hull(v,(u-.5)*tau),paint,.22,true)
 for(const side of [-1,1]){
   // Broad, slightly twisted flukes; a nick at the middle of the trailing edge.
   h.patch(12,18,(u,v)=>{
     const t=u*tau,r=sin(v*Math.PI),z=(-.4+v*72)*side
     const y0=sin(t)*(5*sqrt(r)+4)*(1-v*.75)+v*v*4
     const x=-148-v*v*62+cos(t)*(16*sqrt(r)+41-11*v)
     return [x,y0*.45+z*.894,z*.45-y0*.894]
   },(u,v)=>tone(sin(u*tau)>0?skin:0x085979,ice,pow(v,3)*.62),.17,true)
   for(let j=0;j<18;j++){
     const v=.07+rnd()*.8,z=v*72*side,x=-148-v*19-v*v*40+(rnd()-.5)*23*sin(v*Math.PI)
     const y=(6*sqrt(sin(v*Math.PI))+4)*(1-v*.75)+v*v*4
     h.gem([x,-y*.45+z*.894,z*.45+y*.894],rnd()*2.5,1.1,1.1,ice,-.17,4)
   }
   for(let j=0;j<12;j++){
     const p=j/12
     h.tube(samples(39,u=>{
       const t=mix(.3+.13*p,.987-.01*p,u)
       return hull(t,side*mix(mouth(t)+.046,Math.PI,p),.62)
     }),t=>(.36+.52*sin(t*Math.PI)),(u,v)=>tone(0x156888,0x538fa6,sin(v*Math.PI)),0,5)
   }
   const jaw=samples(33,u=>{
     const t=mix(.62,1,u)
     return hull(t,side*mouth(t),.53)
   })
   h.tube(jaw,t=>1.72*(1-t*.42),0x01182e,.06)
   h.tube(jaw.map(p=>add(p,[0,-1.66,side*.15])),t=>1.08*(1-t*.55),0x99ccd1,.1)
   h.tube(samples(25,u=>hull(.6+u*.397,side*(mouth(.6+u*.397)-.12),.24)),u=>.45+sin(u*Math.PI)*.57,skin,.14,5)
   // Eye socket and cornea. Angular lower lid, tear streaks and a catchlight.
   const eye=hull(.622,side*1.35,1.34)
   h.orb(eye,[10.4,6,3.2],deep,.24,18,9)
   h.orb(add(eye,[0,0,side*1.44]),[7.5,4.8,2.4],0xbddbdd,.4)
   h.orb(add(eye,[.5,0,side*2.7]),[6.4,4.4,2.8],0x001125,.7)
   h.orb(add(eye,[2.1,.55,side*4.1]),[3.93,3.42,1.6],0xffac43,-.46)
   h.orb(add(eye,[2.6,.66,side*5]),[2.3,2.55,1.26],0x09131e,.18)
   h.orb(add(eye,[1.8,1.64,side*6.3]),1.14,light,-1)
   for(let j=0;j<3;j++){
     h.curve([[-23,1],[-12,3],[-4,7],[5,6],[13,2]].map(([x,y])=>add(eye,[x,y+j*2.5-2,side*(.7-j*.85)])),u=>sin(Math.PI*u)*1.5,j===0?deep:blue,.24)
   }
   // Pearl-coloured tubercles on the upper jaw.
   for(let j=0;j<3;j++)for(let i=0;i<9;i++){
     let t=.689+i*.032+rnd()*.01,a=.25+j*.39+rnd()*.09
     let q=hull(t,a*side,.28),r=1.3+rnd()*1.43
     h.orb(q,r,0x177695,.34,6,4)
     h.orb(hull(t,a*side,r*.91),r*.47,ice,-.22,5,3)
   }
   for(let j=0;j<140;j++){
     let t=.05+rnd()*.72,a=.09+rnd()*1.32
     let p=hull(t,side*a,1.1)
     let white=rnd()>.49
     h.gem(p,.55+rnd()*1.4,.47+rnd()*.52,.83,white?ice:deep,white?-.1:.12,4)
   }
 }
 // Concave dorsal.
 h.patch(10,12,(u,v)=>[-64-v*18+cos(u*tau)*22*(1-v),16+v*25,sin(u*tau)*8*(1-v)],(u,v)=>tone(deep,blue,v),.28,true)
 h.make()
 const fins=[]
 for(const side of [-1,1]){
   const pivot=group(skiff,[41,-10,side*34])
   fins.push(pivot)
   const fin=batch(pivot,'Pectoral',7)
   const edge=(t,u)=>{
     const w=sin(t*Math.PI)**.7*17+9*(1-t)
     const dent=cos(54*t)*sat((u+.2)*1.2)*sin(t*Math.PI)*2
     const x=-112*t**1.45+(w+dent)*u
     const y=-76*t+t*t*14+sin(t*tau)*2-(w*.46+dent)*u
     return [x,y,side*(7+89*t-29*t*t+6*u*t)]
   }
   fin.patch(16,38,(u,v)=>add(edge(v,cos(u*tau)),[0,0,sin(u*tau)*side*(8*(1-v)+sin(v*Math.PI)*3)]),
     (u,v)=>tone(sin(u*tau)>.05?0x074a74:0x8ac4d5,ice,pow(abs(cos(tau*u)),5)+v**3*.9),.16,true)
   fin.tube(samples(32,t=>edge(t,1)),t=>1.7*(1-.73*t),0xbdfcfe,-.27)
   for(let j=0;j<33;j++){
     const t=rnd()*.84+.06,r=rnd()*2
     fin.gem(add(edge(t,.66+rnd()*.36),[0,0,side*(1+4*(1-t))]),r*1.5,r,r,ice,-.25,4)
   }
   fin.make()
 }
 relay(skiff,53,114,47,0x188aa5)
 const plume=dust(pivot,155,()=>[[-26+rnd()*54,-66+rnd()*25,8+rnd()*32],2+rnd()*16,rnd()>.4?ice:0x8cdaee,rnd(),rnd()*.3+.38],1)
 const aura=glow(anchor,0,3,-61,311,450,0x03d9ff,.24)
 const signal=glow(anchor,0,0,68,256,330,0x12e8fd,.16)
 const wake=dust(anchor,132,()=>[[rnd()*288-144,rnd()*412-206,(rnd()-.5)*196],3+rnd()*19,light,0,.46+rnd()*.13],4)
 return (t,age,e)=>{
   const surge=pulse(age,2.52),spin=ramp(age,2.52),jump=e.name==='arrival'?pulse(e.age,2.4):0
   kit.surge.value=surge
   const wave=sin(t*1.42),beat=cos(t*2.28)
   const portrait=l.narrow
   pivot.position.set(-9+wave*4+surge*5,11*sin(t*.88)+surge*21,16*wave+surge*53)
   skiff.rotation.set(-.35+.142*sin(t*.92)+tau*spin,-.04+.12*sin(t*.64)+surge*.19,1.695+.058*wave+surge*.105,'ZYX')
   pivot.scale.setScalar((portrait?.84:.914)*(1+.03*wave+.087*surge+.04*jump))
   fins.forEach((o,i)=>{
     const s=i?1:-1
     o.rotation.set(s*.23*beat-.058-.36*surge,s*.21*sin(t*1.5),-.07+.16*wave-surge*.32)
   })
   plume(t,.47+surge*1.27)
   wake(min(1.66,age),surge*1.4)
   aura.material.opacity=.22+.14*jump+.26*surge
   signal.material.opacity=.025+.087*surge
 }
}
