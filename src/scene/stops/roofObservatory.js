import {joint,V,polar,tau,steel,paint,chrome,glass,light,pilot,chase,shade,ramp} from './roofMill.js'

const black=0x060c19,blue=0x102d4f,edge=0x658099,steelwork=0x364963,foil=0xb0cce2
const orange=0xff4f23,signal=0xff1629,warm=0xffae60,ice=0x8beaff

function gantry(b){
 // The observatory bridges the railway. The underside is deliberately open.
 for(const s of [-1,1]){
   const x=s*121
   b.box(x,41,-1200,15,56,2360,blue)
   b.box(x,40,-56,24,124,23,steelwork)
   b.beam(V(x,17,-166),V(x,-38,-54),12,14,edge)
   b.beam(V(x,60,-166),V(x,93,-54),11,14,edge)
   b.box(x,12,-261,7,7,398,0x63788e)
   for(let i=0;i<8;i++){
     const z=-66-54*i
     b.box(x,37,z,20,62,6,steelwork)
     b.box(x,5,z,11,2,5,signal,pilot)
   }
 }
 b.bevel(0,28,-42,263,152,15,5,blue)
 b.bevel(0,24,-35,260,157,7,3,steelwork)
 b.box(0,-56,-39,252,5,11,black)
 b.box(0,-59,-38,212,1.6,2,warm,light)
 b.glow(V(0,-62,-37),295,35,orange,.47)
 b.disc(0,0,-29,88,8,blue,steel,12)
 b.disc(0,0,-24,85,5,steelwork,steel,12)
 b.disc(0,0,-21.4,76,1.4,black,paint,32)
 b.ring(V(0,0,-20),74,1,edge,chrome,48)
 for(let i=0;i<16;i++){
   const a=i*tau/16
   const p=polar(79,a,-19)
   b.rod(p,p.clone().add(V(0,0,9)),1.2,steelwork)
   b.disc(p.x,p.y,-20,2.5,3,black,steel,6)
   if(!(i%4)){
     b.disc(p.x,p.y,-9,2.9,4,orange,light,8)
     b.glow(V(p.x,p.y,-6),38,44,signal,.83)
   }
   b.beam(polar(53,a,-20),polar(73,a,-20),3,2,i%4?edge:orange)
 }
 b.ring(V(0,0,-10),79,1,edge,chrome,48)
 b.ring(V(0,0,-15),79,.67,steelwork,steel,48)
 for(const s of [-1,1]){
   b.bevel(101*s,-29,-25,36,35,14,2,blue)
   b.box(101*s,-29,-17,30,31,2,black)
   for(let j=-4;j<5;j++)b.box(101*s,-29+j*3,-15.4,28,1.7,2,edge,steel)
   b.box(99*s,29,-24,31,69,18,blue)
   for(let j=0;j<12;j++)b.box(99*s,j*5,-14,28,1.5,2.2,steelwork)
   // Ladder and small amber work lights on the maintenance landing.
   b.rod(V(124*s,-31,-29),V(124*s,81,-29),1.66,edge,chrome)
   for(let j=0;j<5;j++){
     b.box(124*s,j*24-22,-22,3,3,16,blue)
     b.box(124*s,j*24-22,-12,3.4,3.4,6.1,warm,light)
   }
   b.box(124*s,26,-15,2,102,1.8,edge,chrome)
 }
 // One tall aviation mast and its short partner on the lower pier.
 for(const [x,y,h] of [[93,52,125],[-112,42,55],[116,76,84]]){
   b.disc(x,y,-6,9,32,blue,steel,8,5)
   b.disc(x,y,h*.5,3,h,edge,chrome,10,1.14)
   b.disc(x,y,h+1,2.5,6,signal,pilot,10)
   b.glow(V(x,y,h+5),48,52,signal,.61)
   for(const dx of [-1,1]){
     b.rod(V(x+dx*11,y,-23),V(x,y,h*.58),.88,steelwork)
     b.rod(V(x,y,h*.5),V(x+dx*9,y,h*.5),1,blue)
     b.rod(V(x+dx*9,y,h*.5-6),V(x+dx*9,y,h*.5+9),1,edge)
   }
 }
 b.sign(V(-91,84,-24),V(31),V(0,18),ice,light,1)
}

function yoke(b){
 b.disc(0,0,-17,51,9,steelwork,steel,24,43)
 b.disc(0,0,-10,42,8,black,steel,32)
 b.ring(V(0,0,-7),40,1.5,ice,chase,36)
 b.disc(0,0,1,35,23,blue,steel,16,23)
 b.rod(V(-53,0,0),V(53,0,0),10,edge,chrome,24)
 for(const s of [-1,1]){
   b.beam(V(s*23,-23,-13),V(s*43,0,3),10,9,edge)
   b.beam(V(s*23,23,-13),V(s*43,0,3),10,9,edge)
   b.rod(V(36*s,0,0),V(48*s,0,0),13,blue,steel,20)
   b.rod(V(48*s,0,0),V(52*s,0,0),8.4,orange,paint,16)
   b.rod(V(52*s,0,0),V(54*s,0,0),5,black,steel,12)
   b.cable([V(45*s,0,0),V(55*s,-14,-4),V(41*s,-21,-13),V(19*s,-14,2)],2.3,black)
 }
}

function bowl(b){
 const dish=(r,a,z=0)=>polar(r,a,12+r*r*.0049+z)
 // Eighteen individually seamed petals with inset copper pickups.
 for(let i=0;i<18;i++){
   const a=i*tau/18,z=(i+1)*tau/18
   for(let j=0;j<4;j++){
     const r=11+15*j
     const c=(i===5||i===14)&&j===3?0xf55b29:shade(foil,.78+.12*Math.cos(i*1.7)+.035*j)
     b.skin((u,v)=>dish(r+.46+14.45*u,a+.005+(z-a-.01)*v),3,4,c,paint)
     b.skin((u,v)=>dish(r+15*u,a+(z-a)*v,-1.04),2,3,blue,paint)
   }
   const p=dish(71,a,-1)
   b.rod(p,dish(71,a,-6),1.55,edge,chrome,6)
   b.beam(V(0,0,6),dish(71,a,-6),2.3,3,steelwork)
   b.beam(dish(14,a,-2),dish(54,a,-8),2,2,blue)
   b.rod(dish(65,a+.012,.2),dish(65,a+.012,1.3),.84,black,steel,6)
   if(i%3===0){
     b.ring(V(0,0,32),71,1,ice,chase,5,a+.03,z-.03)
     b.disc(p.x,p.y,p.z+2,2.4,4,signal,pilot,10)
     b.glow(dish(71,a,6),34,34,signal,.61)
   }
 }
 for(const [r,h,d,c,m] of [[71,-4,2.25,blue,steel],[71,.25,1.2,edge,chrome],[26,0,.5,edge,steel],[56,0,.43,steelwork,steel]]){
   b.ring(V(0,0,dish(r,0,h).z),r,d,c,m,72)
 }
 b.disc(0,0,12,16,7,blue,chrome)
 b.disc(0,0,16,12,5,black,glass)
 b.ring(V(0,0,18),10,1.6,ice,light)
 b.glow(V(0,0,21),70,79,0x10b5ff,.63)
 for(let i=0;i<3;i++){
   const a=i*tau/3+.4
   // A-frame feed supports, offset tie rods, and the receiver carriage.
   for(const j of [-1,1]){
     const foot=dish(61,a+j*.218)
     b.rod(foot,polar(6,a+j*.32,76),1.55,blue,chrome)
     b.rod(foot,dish(61,a+j*.218,5),2.4,black,steel,6)
   }
   b.rod(dish(41,a),polar(7,a,62),.79,edge,chrome,6)
   b.beam(polar(9,a,72),polar(7,a,52),1.44,2.2,steelwork)
 }
 b.disc(0,0,57,14,13,edge,chrome,24,7)
 b.disc(0,0,70,8,18,blue,steel,20)
 b.disc(0,0,79,9,5,steelwork,chrome,20)
 b.disc(0,0,83,6.6,5,signal,pilot,14,4)
 b.disc(0,0,86,2.3,2,0xffede0,light,14)
 b.glow(V(0,0,89),57,60,signal,.73)
 b.glow(V(0,0,89),86,8,0xff905d,.67)
}

export function observatory(ctx,mill){
 const {minor,peg,relay,k,l}=ctx
 const frame=peg(minor,87*k,12*k)
 const bracket=joint(frame)
 bracket.scale.x=.81
 frame.position.x+=(l.narrow?3:10)*k
 const rotor=joint(frame),dish=joint(rotor,V(0,0,6)),feed=joint(dish,V(0,0,85))
 const {batch}=mill
 gantry(batch(bracket));yoke(batch(rotor));bowl(batch(dish))
 const rings=[]
 for(let j=0;j<3;j++){
   const echo=joint(dish),b=batch(echo)
   b.ring(V(),46,1.35,ice,light,48)
   for(let i=0;i<16;i++)b.glow(polar(46,i*tau/16),32,30,0x00abff,.42)
   rings.push(echo)
 }
 relay(dish,66,62,23,0x84aafa,1.37)
 relay(feed,8,8,10,signal,3)
 return (t,b,event)=>{
   const age=event.name==='level'?Math.min(event.age,b):b
   const turn=ramp(age,.04,2.24)
   const sweep=Math.sin(Math.PI*turn)
   const yaw=(l.narrow?-.27:-.56)+Math.sin(t*.49)*.52
   rotor.rotation.z=yaw-turn*tau
   dish.rotation.x=.59+.113*Math.sin(t*.85)-.39*sweep
   for(let i=0;i<rings.length;i++){
     const u=(age-.36-.31*i)/1.09
     const echo=rings[i]
     echo.visible=u>0&&u<1
     if(echo.visible){
       echo.position.z=62+106*u
       echo.scale.set(.11+u*1.62,.11+u*1.62,.91)
     }
   }
   return sweep
 }
}
