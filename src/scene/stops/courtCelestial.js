import {tau,sin,cos,min,add,ring,samples,tone,group,ramp,pulse,dust} from './oceanCourtKit.js'
const bronze=0x844632,gold=0xdf9958,honey=0xf8c274,whiteGold=0xffe7a7,pearl=0xfffbe6,
 night=0x3e2969,blue=0x5676ee,teal=0x24cdcf,mint=0x85ffd7,green=0x16a99c

// Each spoke is four sloping facets with a ridge from the heart to the tip.
function north(b,o,r,inner,depth,colors,f,angle=0){
 const shades=colors.length
 for(let j=0;j<8;j++){
   const a=angle+j*tau/8
   const tip=add(o,ring(a,r*(j%2?.53:1)))
   const left=add(o,ring(a-tau/16,inner)),right=add(o,ring(a+tau/16,inner))
   for(let s of [1,-1]){
     const p=add(o,[0,0,s*depth])
     b.face(tip,p,left,colors[(j*2)%shades],f)
     b.face(tip,right,p,colors[(j*2+1)%shades],f)
   }
 }
}
// Bands of open-work leaves, pin heads and toothed graduation scales.
function meridian(b,r){
 b.loop([0,0,0],r+5,2.61,gold,.91,88,8)
 b.loop([0,0,0],r+6.6,.73,whiteGold,.76,88,5)
 b.loop([0,0,0],r-7,1.57,honey,.89,80,6)
 b.tube(samples(108,t=>ring(t*tau,r+2.5,2.1*cos(t*tau*18))),.8,whiteGold,.79,5)
 for(let i=0;i<18;i++){
   const a=tau*i/18
   for(let s of [-1,1]){
     b.tube(samples(9,t=>ring(a+.17*s*t,r-1.4+5*sin(t*Math.PI),1.1)),t=>.61+sin(Math.PI*t)*.74,whiteGold,.83,5)
     b.tube(samples(6,t=>ring(a+.17*s*t,r-1.4-4.7*sin(t*Math.PI),.3)),t=>.43+sin(Math.PI*t)*.87,gold,.93,5)
   }
   const o=ring(a,r-1,1.9)
   b.gem(o,4.36,4.36,4.2,bronze,.93)
   b.gem(add(o,[0,0,2.2]),2.91,2.91,2.44,i%3?pearl:mint,i%3?.42:-.16)
   if(i%3===0){
     const p=ring(a,r+6,0)
     b.orb(p,5.5,honey,.85,10,6)
     north(b,add(p,[0,0,4.3]),13.8,3.1,3.61,[honey,whiteGold,bronze,pearl],.85,a)
     b.gem(add(p,[0,0,7]),2.8,2.8,3,0x67dedf,-.27)
   }
 }
}
function latitude(b,r){
 const sections=[[-4.5,-1.9],[-4.5,1.9],[-3,2.3],[-2,1.9],[2,1.9],[3,2.3],[4.5,1.9],[4.5,-1.9],[-4.5,-1.9]]
 b.patch(84,sections.length-1,(u,v,i,j)=>ring(u*tau,r+sections[j][0],sections[j][1]),(u,v,i,j)=>[gold,whiteGold,gold,bronze,night,gold,honey,bronze,bronze][j],.83,true)
 for(let j=0;j<80;j++){
   let a=j*tau/80
   b.rod(ring(a,r-2.64,2.14),ring(a,r+(j%5?.5:3.5),2.14),j%5?.44:.78,whiteGold,.82,4)
   if(j%10===0){
     b.orb(ring(a,r,2),4.4,honey,.91,8,5)
     b.gem(ring(a,r,5.4),3.72,3.72,3.65,0x9cbaf7,-.27)
   }
 }
 b.loop([0,0,0],r-8,.85,whiteGold,.8,76,5)
}
function ecliptic(b,r){
 b.loop([0,0,0],r,1.97,gold,.92,74,7)
 for(let side of [-1,1]){
   b.tube(samples(120,t=>ring(t*tau,r+side*3.5*sin(6*tau*t),2.4*cos(tau*6*t)*side)),1.05,whiteGold,.96,5)
 }
 for(let i=0;i<12;i++){
   let a=tau*i/12
   b.gem(ring(a,r),3.5,3.5,5.4,whiteGold,.82,8)
 }
}
function finial(b,s){
 const P=(x,y,z=0)=>[x,y*s,z]
 b.rod(P(0,71),P(0,168),t=>1.9-t,whiteGold,.88)
 b.orb(P(0,111),[7,8,7],gold,.96)
 b.orb(P(0,131),[4.8,7,4.8],honey,.92)
 for(const d of [-1,1]){
   b.curve([P(0,148),P(5*d,126),P(17*d,114),P(20*d,120),P(14*d,123)],t=>1.88-.9*t,honey,.87,14)
   b.curve([P(0,128),P(10*d,112),P(23*d,104),P(33*d,105)],t=>2*(1-t),whiteGold,.89,11)
   b.curve([P(0,106),P(6*d,95),P(0,81)],1.03,gold,.94,11)
 }
 b.gem(P(0,93),3.9,7.5,3.8,mint,-.21)
 b.gem(P(0,152),4.9,20,4.9,whiteGold,.93)
 north(b,P(0,130,4.2),19,4.83,4.65,[gold,pearl,bronze,whiteGold],.81)
 b.orb(P(0,130,8.34),2.6,mint,-.27)
}
export function armillary(ctx,kit){
 const {k,l,peg,major,glow,rnd,relay}=ctx,{batch}=kit
 const anchor=peg(major,107*k,l.narrow?0:-15*k),rock=group(anchor),body=group(rock)
 const cradle=batch(body,'Solstice')
 for(const s of [-1,1])finial(cradle,s)
 cradle.make()
 // Suspended flywheel pins. Each pair follows its parent rather than
 // rotating independently, so the pivots remain connected through a flip.
 let host=body
 const wheels=[meridian,latitude,ecliptic].map((fn,i)=>{
   const pivot=group(host),axle=group(pivot),b=batch(axle,['Meridian','Latitude','Ecliptic'][i])
   fn(b,[100,84,67][i])
   if(i<2)for(let s of [-1,1]){
     const p=r=>i===0?[s*r,0,0]:[0,s*r,0]
     b.rod(p(i===0?84:67),p(i===0?99:84),1.52,honey,.86,8)
     b.orb(p(i===0?88:74),3.61,honey,.88,9,5)
     b.orb(p(i===0?95:81),2.72,pearl,.57,9,5)
   }
   host=axle
   b.make()
   return {pivot,axle}
 })
 const orbit=group(wheels[2].axle),moon=group(orbit,[67,0,0]),sat=batch(moon,'Little moon')
 sat.orb([0,0,0],10,(u,v)=>tone(0x7564cd,0xffcd91,.45+.58*cos(v*.79*tau+.43*sin(u*tau))**3),.45,22,12)
 sat.loop([0,0,0],13,1.37,whiteGold,.87,24,6,[1,0,0],[0,.58,.81])
 sat.make()
 const ellipse=group(wheels[1].axle),sol=group(ellipse,[-84,0,0]),sun=batch(sol,'Sunstone')
 sun.orb([0,0,0],7,0xffb846,-.52,16,9)
 sun.loop([0,0,0],10.4,1.7,gold,.72,26)
 north(sun,[0,0,1],18.3,4,3.2,[whiteGold,honey],.76)
 sun.make()
 const star=group(body),crystal=batch(star,'The wish')
 north(crystal,[0,0,0],58,15,13,[green,0xbeffe5,0x19d6c7,0x7155dc,0xa3efde,0x48afd5,night,0x79ebfa],-.26)
 north(crystal,[0,0,9],41,12,13,[mint,pearl,0x60ffce,teal],-.46)
 north(crystal,[0,0,15],25,7,11,[pearl,mint],-.71,tau/16)
 for(let i=0;i<8;i++){
   let a=tau*i/8
   crystal.rod(ring(a,13,13),ring(a,i%2?34:59,0),i%2?.54:.86,pearl,-.68,5)
   crystal.gem(ring(a+tau/16,25,7),2.21,2.21,2.21,pearl,-.36)
 }
 crystal.gem([0,0,24],8,8,7,0xf6ffdf,-.96,8)
 crystal.make()
 relay(star,45,45,45,mint,2)
 relay(moon,12,12,12,0xa794fa,1.3)
 relay(sol,14,14,14,0xffbc46,2.8)
 const sash=group(body,[0,0,0],.868)
 const ribbon=batch(sash,'Triangulum')
 ribbon.loop([0,0,0],117,.68,whiteGold,.78,102,5)
 for(let i=0;i<3;i++){
   let a=tau*i/3
   ribbon.tube(samples(37,t=>ring(a-.93*(1-t),117,2.7*sin(t*4))),t=>.34+t**3*1.5,(u,v)=>tone(0x8594af,mint,v),-.21,6)
   const p=ring(a,117,0)
   north(ribbon,p,15,3.65,4.62,[honey,whiteGold,pearl],-.12,a)
   ribbon.gem(p,5,5,6,pearl,-.32)
   glow(sash,...p,53,53,mint,.41)
 }
 ribbon.make()
 const veil=glow(body,0,0,-107,397,398,0x071537,.94,false)
 const aura=glow(body,0,0,-16,205,205,0x11eddf,.53)
 const halo=glow(star,0,0,29,108,108,0x67fdcf,.36)
 const shine=glow(star,0,0,31,339,10,0x8effdd,.45)
 glow(sol,0,0,9,74,74,0xffaf3d,.6)
 glow(moon,0,0,10,58,59,0x7b89ff,.52)
 const dusting=dust(body,123,()=>[ring(tau*rnd(),53+rnd()*63,rnd()*103-42),rnd()*13+3,rnd()>.4?mint:whiteGold,rnd(),rnd()*.31+.22],3)
 const flash=dust(body,182,()=>[ring(tau*rnd(),145+rnd()*172,rnd()*221-83),rnd()*24+6,rnd()>.5?mint:pearl,.02,.34+rnd()*.23],4)
 return (t,a,e)=>{
   const burst=pulse(a,2.82),wind=ramp(a,2.82),level=e.name==='level'||e.name==='golden'?pulse(e.age,2.3):0
   const awake=e.name==='arrival'?pulse(e.age,2.7):0
   rock.position.set(1+cos(t*.79)*4-2*burst,sin(t*1.06)*9+burst*11,7*sin(t*1.11)+42*burst)
   rock.scale.setScalar((l.narrow?.84:.904)+.033*burst)
   body.rotation.set(.46+.074*cos(t*.92),-.4+.092*sin(t*.63),.13+.132*sin(t*.52),'ZYX')
   wheels[0].pivot.rotation.y=.48+.37*sin(.56*t)+wind*tau
   wheels[1].pivot.rotation.x=-1.19+.27*sin(.76*t)-wind*tau
   wheels[2].pivot.rotation.y=.94+.61*sin(.72*t)+wind*tau
   orbit.rotation.z=.68*t+wind*tau
   ellipse.rotation.z=.41*t-wind*tau
   sash.rotation.set(1.04+.11*cos(.83*t),.18*cos(.71*t),-.56+.28*sin(.71*t)-wind*tau,'ZYX')
   sash.rotateZ(.56*t+wind*tau)
   star.rotation.set(.14*sin(t),.19*cos(t*.83)+wind*tau,.073*sin(t*1.2)+.18+wind*tau)
   star.scale.setScalar(1+.097*sin(2*t)+burst*.22+.16*level)
   shine.rotation.z=.14*sin(t)
   shine.material.opacity=.16+.077*cos(2.5*t)+.43*burst
   halo.material.opacity=.3+.11*cos(t*1.81)+.48*burst+.35*level
   aura.material.opacity=.5+.38*burst+.19*awake
   veil.material.opacity=.88-.37*burst
   dusting(t,.83+.6*burst)
   flash(min(1.91,a),burst*1.41)
 }
}
