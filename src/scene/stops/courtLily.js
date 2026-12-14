import {tau,sin,cos,abs,min,max,add,ring,samples,tone,group,pulse,ramp,dust} from './oceanCourtKit.js'
const rose=0xe39ef6,white=0xffedea,lavender=0x914fc2,violet=0x512387,
 amber=0xf3b454,warm=0xffdda1,mint=0x78ffdb,lemon=0xfff8ab
const pi=Math.PI
// The shallow concavity and the curled tip catch the light differently.
function petal(b,length,width,j){
 const P=(u,v)=>{
   const span=width*sin(v*pi)**.69*(.62+.62*v)
   return [v*length,u*span,(u*u*.74-.25)*span*.57+v**3*length*.25+2.15*sin(v*pi)*cos(u*7)]
 }
 b.patch(10,13,(u,v)=>P(u*2-1,v),(u,v)=>{
   const base=tone(violet,j?rose:lavender,v*1.47)
   return tone(base,white,v**2+.16*abs(cos(7*(u-.5)))+.06*j)
 },.073)
 for(const s of [-1,1]){
   b.tube(samples(12,t=>P(s,t)),.75,(u,v)=>tone(amber,warm,v),.75,4)
   b.tube(samples(12,t=>add(P(.49*s,t),[0,0,.5])),t=>.45*sin(pi*t),rose,-.11,4)
 }
 b.tube(samples(10,t=>add(P(0,t),[0,0,.42])),t=>.46*sin(pi*t),white,-.31,4)
 b.gem(P(0,1),2.11,2.11,2.81,warm,-.16)
}
// A small moth with leaf-shaped, stained glass wings.
function moth(b){
 const P=(t,v)=>[t*(v<0?20:29),3+t*(v<0?-19:14)+sin(t*pi)*v*(v<0?11:16),1+t*4+v*v]
 for(let s of [1,-1]){
   b.patch(6,8,(u,v)=>P(v,u*s),(u,v)=>tone(0x5a1aa8,s>0?0xa69eff:0x97edff,sin(v*pi*.77)),.26)
   for(let j=0;j<=2;j++)b.tube(samples(8,t=>P(t,s*j*.5)),j===2?.74:.37,warm,.68,4)
   b.gem(add(P(.67,s*.48),[0,0,.63]),2.15,2.15,.87,lemon,-.51)
 }
}
export function lily(ctx,kit){
 const {peg,minor,k,l,rnd,glow,relay}=ctx,{batch}=kit
 const anchor=peg(minor,72*k),pivot=group(anchor),flower=group(pivot)
 const bowl=batch(flower,'Heart of the moon')
 bowl.orb([0,0,-2],[19,19,15],0xc8584a,.37,20,10)
 bowl.orb([0,0,13],[18,18,16],0xffbf6d,-.37,23,10)
 bowl.orb([0,0,24],[13,13,11],lemon,-.41,16,12)
 for(let i=0;i<21;i++){
   const a=tau*i/21,h=16+rnd()*17
   const tip=ring(a,19+rnd()*8,h)
   bowl.curve([ring(a,12,4),ring(a,17,h*.71),tip],.73,amber,.87,6,5)
   bowl.gem(tip,2.4,2.4,4.6,lemon,-.33)
 }
 for(let i=0;i<8;i++){
   const a=i*tau/8
   bowl.curve([ring(a,0,-9),ring(a,38,-13),ring(a,51,3),ring(a+.23,61,23)],t=>1.78*sin(pi*t),warm,.85,16)
   bowl.orb(ring(a+.23,61,23),2.25,warm,-.29,7,4)
 }
 bowl.make()
 const petals=[]
 for(let j=0;j<3;j++){
   const n=[9,7,5][j]
   for(let i=0;i<n;i++){
     const a=tau*(i/n+.046*j)
     const hinge=group(flower,ring(a,8.1,4*j-3))
     const b=batch(hinge,'Opal petals')
     petal(b,[90,73,56][j],[26,24,20][j],j)
     b.make()
     petals.push({hinge,a,j})
   }
 }
 const center=glow(flower,0,0,32,136,136,0xffab3c,.72)
 const flare=glow(flower,0,0,39,99,99,0xffe59f,.59)
 const will=glow(flower,0,0,-17,251,251,0xba57ff,.5)
 relay(flower,78,78,31,0xe077ff)
 const moths=[]
 for(let i=0;i<3;i++){
   const insect=group(pivot,[0,0,90],i?.51:.88)
   const antennae=batch(insect,'Moon moth')
   antennae.orb([0,0,0],[2.1,13,2.4],0x431434,.46,8,5)
   const wings=[]
   for(let s of [1,-1]){
     antennae.curve([[0,7,0],[3*s,14,3],[8*s,18,2]],.69,amber,.78,6)
     const wing=group(insect)
     const layer=batch(wing,'Silk')
     moth(layer);layer.make()
     wing.scale.x=s
     wings.push(wing)
   }
   antennae.make()
   glow(insect,0,0,-7,88,74,0xb750ff,.49)
   moths.push({insect,wings})
 }
 const pollen=dust(pivot,114,()=>[ring(tau*rnd(),58*rnd(),rnd()*57),3+15*rnd(),rnd()>.5?white:lemon,rnd(),.44+.42*rnd()],3)
 const burst=dust(pivot,134,()=>[ring(tau*rnd(),164*rnd()+73,169*rnd()+57),rnd()*31+7,rnd()>.23?0xffd4fa:lemon,0,.55+rnd()*.27],4)
 return (t,age,e)=>{
   const fold=pulse(age,.76),open=pulse(age-.36,1.94),unwind=ramp(age,2.42)
   const echo=e.name==='power'||e.name==='golden'?pulse(e.age,1.91):0
   pivot.position.set(3*cos(.92*t)-8*open,5.1*sin(1.29*t),sin(1.27*t)*8+open*33)
   pivot.scale.setScalar((l.narrow?.84:.93)+open*.13)
   flower.rotation.set(.762+.068*sin(1.14*t),-.34+.083*cos(1.21*t),.114*t+unwind*tau,'YXZ')
   petals.forEach(({hinge,a,j})=>{
      const idle=.062*cos(1.71*t+.58*j)+.034*sin(2.06*t+a)
      hinge.rotation.set(.11,-(.12+.29*j+idle+fold*(.95-.24*j)-open*(.34+.12*j)),a,'ZYX')
   })
   moths.forEach(({insect,wings},i)=>{
     const a=t*(.77+.22*i)+i*tau/3+unwind*tau
     const r=72+11*cos(1.92*t+i)+open*(21+12*i)
     insect.position.set(cos(a)*r,sin(a)*r*.91+14,53+29*sin(a*1.62)+open*36)
     insect.rotation.set(.27,.12,a)
     wings[0].rotation.y=-(.54+.68*cos(t*12+i))
     wings[1].rotation.y=-wings[0].rotation.y
   })
   center.material.opacity=.57+.14*sin(t*1.7)+.19*open
   flare.material.opacity=.41+.2*cos(t*1.7)+.47*open+.24*echo
   will.material.opacity=.35+.42*open+.22*echo
   pollen(t,.88+open+.4*echo)
   burst(max(0,min(1.43,age-.61)),open*1.26)
 }
}
