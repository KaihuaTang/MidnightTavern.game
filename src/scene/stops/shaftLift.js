import {joint,V,polar,tau,steel,paint,chrome,light,pilot,chase,arc,ramp} from './roofMill.js'
const rust=0x663a2b,iron=0x594a44,black=0x090707,lead=0x211d1c,gray=0x897f73,aged=0x514844
const scarlet=0xf82312,brick=0xbd2d1c,amber=0xff9744,white=0xffdbac

function safetyBand(b,y,z,side){
 for(let k=-4;k<4;k++){
   const a=k*14.5
   const p=(x,h)=>V(x,y+side*.14,h+z)
   b.quad(p(a+1,-5),p(a+8,-5),p(a+14,5),p(a+7,5),brick,paint)
 }
}

function beamwork(b){
 b.bevel(0,0,-57,142,111,15,3,lead)
 b.bevel(0,0,-49,139,102,5,1.6,gray)
 b.box(0,0,-46.5,131,97,2,black)
 for(let j=-9;j<=9;j++)b.box(6.8*j,0,-45,3.1,94,2.4,iron)
 for(let j=-5;j<=5;j++)b.box(0,j*8.7,-44,128,1.2,1.1,aged)
 for(const y of [-1,1]){
   b.box(0,y*54,-56,141,5,13,black)
   b.box(0,y*53,-63,139,6,2.3,iron)
   b.box(0,y*53,-49,139,7,2.3,aged)
   safetyBand(b,y*56.5,-56,y)
   for(const x of [-1,1]){
     const p=V(x*64,y*46,0)
     b.box(p.x,p.y,0,9,9,113,lead)
     b.box(p.x,p.y,-42,13,13,15,iron)
     b.box(p.x,p.y,44,13,14,14,iron)
     b.box(p.x+x*4,p.y,3,1.3,10,86,gray)
     b.box(p.x,p.y+y*4,3,10,1.3,81,aged)
     b.beam(V(p.x,p.y,18),V(p.x,y*17,55),5,5,aged)
     b.beam(V(p.x,p.y,-25),V(p.x,y*23,-47),5,5,iron)
     b.rod(V(p.x,p.y,52),V(p.x,p.y,60),5.8,black,steel,10)
     b.disc(p.x,p.y,61,4.6,8,scarlet,pilot,12)
     b.disc(p.x,p.y,66,3,2,white,light,10)
     b.glow(V(p.x,p.y,69),59,57,scarlet,.77)
     b.glow(V(p.x,p.y,69),24,20,0xff9921,.93)
     for(const h of [-41,43]){
       b.rod(V(p.x,p.y+y*5,h),V(p.x,p.y+y*9,h),2,gray,chrome,6)
     }
   }
 }
 // No roof plate. The overhead view looks straight into the cargo well.
 for(const s of [-1,1]){
   b.box(64*s,0,54,12,109,8,aged)
   b.box(64*s,0,59,7,99,3,lead)
   b.box(60*s,0,52,3,102,11,black)
   b.box(57*s,0,53,1,84,3,scarlet,chase)
   b.box(65*s,0,4,4,100,3,iron)
   b.box(65*s,0,-9,4,99,3,aged)
   for(let j=-4;j<5;j++){
     b.rod(V(65*s,j*9,-44),V(65*s,j*9,5),1.02,gray)
   }
   for(let i=0;i<2;i++){
     const y=i?36:-36
     b.rod(V(65*s,y,-8),V(65*s,-y,48),1.32,iron)
   }
   for(const y of [-29,29]){
     b.box(s*65,y,58,16,7,9,aged)
     b.disc(s*65,y,64,2.4,3,gray,chrome,6)
   }
   b.rod(V(s*59,-23,51),V(s*59,-23,-44),2,brick,chrome)
   b.disc(s*59,-23,-14,3,55,lead,chrome,12)
   b.disc(s*59,-23,13,4,5,gray,steel,12)
 }
 b.box(0,46,56,139,10,11,lead)
 b.box(0,46,62,139,10,1.8,gray)
 b.box(0,46,63,129,7,1,black)
 for(let i=0;i<12;i++){
   const x=-58+i*10
   b.quad(V(x,43,64),V(x+5,43,64),V(x+10,49,64),V(x+5,49,64),brick,paint)
 }
 b.box(0,45,22,118,3,47,iron)
 b.box(0,41,23,111,4,41,black)
 b.sign(V(0,38.8,24),V(36),V(0,0,36),0xffddaf,light,0)
 for(const s of [-1,1]){
   b.box(43*s,38,20,6,1,27,scarlet,arc)
   b.flare(V(44*s,36,20),V(38),V(0,0,52),scarlet,.46)
 }
 b.box(0,46,-9,121,3,4,gray)
 for(let i=-6;i<=6;i++)b.rod(V(i*9,46,-43),V(i*9,46,0),.95,aged)
}

function pulley(b,x){
 const p=u=>V(x+u,15,78)
 b.rod(p(-8),p(8),14,black,steel,24)
 for(const s of [-1,1]){
   b.rod(p(5*s),p(8*s),16,aged,chrome,24)
   b.rod(p(8*s),p(9*s),12,lead,steel,20)
   b.rod(p(9*s),p(13*s),6,iron,steel,12)
   b.rod(p(13*s),p(15*s),2.8,gray,chrome,6)
   b.beam(V(x+10*s,-8,54),p(10*s),6,5,iron)
   b.beam(V(x+10*s,32,54),p(10*s),6,5,iron)
   // Each vertical has a steel core and two fine external strands. These
   // stay fixed on the pulley tangent when the platform changes height.
   const y=15+14*s
   b.disc(x,y,1378,2.33,2600,lead,chrome,8)
   b.disc(x-1.5,y-1.4,1378,.66,2600,gray,chrome,6)
   b.disc(x+1.6,y-1.4,1378,.61,2600,rust,steel,6)
   for(let i=0;i<4;i++)b.disc(x,y,113+i*10,3.55,5,iron,steel,8)
 }
}

function gate(mill,platform,s){
 const hinge=joint(platform,V(s*60,-47,-44))
 const b=mill.batch(hinge)
 b.box(-s*29,0,0,60,5,6,lead)
 b.box(-s*29,0,38,60,4,5,aged)
 b.box(-s*58,0,21,4,5,39,iron)
 b.box(-s*28,0,16,57,4,10,black)
 b.box(-s*28,-2.2,16,51,.86,3,brick,paint)
 for(let i=1;i<=6;i++)b.rod(V(-s*i*8.5,0,2),V(-s*i*8.5,0,37),.89,aged)
 b.box(-s*55,-3,24,5,4,12,gray)
 b.box(-s*55,-3,27,2,6,6,amber,light)
 b.disc(0,0,24,3.2,29,lead,chrome,12)
 return hinge
}

function cargo(mill,platform){
 // A two-piece pressure seal uncovers the recovered shard.
 const b=mill.batch(platform)
 b.bevel(0,-3,-37,79,69,13,3,black)
 b.bevel(0,-3,-27,75,63,16,3,brick,paint)
 b.bevel(0,-3,-18,78,66,6,2,iron)
 b.bevel(0,-3,-15,69,58,4,1,black)
 b.disc(0,-3,-11,24,5,scarlet,arc,20)
 b.disc(0,-3,-8,20,3,black,steel,20)
 for(let i=0;i<12;i++){
   const a=tau*i/12
   b.beam(polar(7,a,-4).add(V(0,-3)),polar(16,a,-4).add(V(0,-3)),1.3,1.5,iron,chrome)
 }
 b.disc(0,-3,-4,7,2,scarlet,light,20)
 b.ring(V(0,-3,-2),5,.73,white,light,20)
 b.ring(V(0,-3,-5),17,1.5,amber,light,24)
 const lids=[]
 for(const s of [-1,1]){
   b.box(s*34,-3,-29,7,66,26,lead)
   b.box(s*34,-37,-28,4,3,17,amber,light)
   const hinge=joint(platform,V(s*39,-3,-12)),q=mill.batch(hinge)
   q.bevel(-s*18,0,1,36,65,8,2,brick,paint)
   q.box(-s*19,0,5.4,27,54,1.1,lead)
   q.box(-s*19,0,6.2,24,50,1,iron)
   q.box(-s*28,0,7,3,48,1,amber,light)
   for(let j=-3;j<=3;j++)q.box(-s*17,j*6.4,7,11,2.4,2,black)
   q.rod(V(0,-29,-1),V(0,29,-1),3,aged,steel,12)
   for(const y of [-29,29])q.disc(-s*6,y,6,1.6,3,gray,steel,6)
   lids.push(hinge)
 }
 const gem=joint(platform),rock=mill.batch(gem)
 for(let i=0;i<6;i++){
   const a=tau*i/6,v=tau*(i+1)/6
   const p=polar(11,a),q=polar(11,v)
   rock.tri(V(0,0,25),p,q,i%2?black:lead,.14)
   rock.tri(V(0,0,-19),p,q,i%2?lead:rust,.14)
   rock.rod(V(0,0,25),p,.63,ember,light,5)
 }
 rock.glow(V(0,0,26),81,78,scarlet,.71)
 const chips=joint(platform),orbit=mill.batch(chips)
 for(let i=0;i<17;i++){
   const a=tau*i/17,r=i%4+18
   const p=polar(r,a,i%3*5)
   const q=polar(r-2,a+.11,i%3*5-1)
   const v=polar(r-4,a+.041,i%3*5+1)
   const tip=polar(r+1,a+.13,5+i%3*5)
   orbit.tri(p,q,tip,lead,.14)
   orbit.tri(q,v,tip,iron,chrome)
   orbit.tri(v,p,tip,scarlet,arc)
 }
 for(let i=0;i<3;i++){
   const a=tau*i/3
   orbit.cable([polar(11,a,-28),polar(15,a+.15,-14),polar(12,a+.26,-9),polar(13,a+.5,-4),polar(17,a+.77,1)],.46,ember,light,9,4)
 }
 b.glow(V(0,0,-4),141,114,scarlet,.83)
 return (t,open)=>{
   for(let i=0;i<2;i++)lids[i].rotation.y=(i?1:-1)*(.25+1.48*open)
   gem.scale.setScalar(.12+open*1.14)
   chips.visible=open>.03
   chips.position.set(0,-3,-2+open*41)
   chips.rotation.z=-2.3*t
   chips.scale.setScalar(open)
   gem.position.set(0,-3,-5+open*(60+4*Math.sin(t*3.8)))
   gem.rotation.z=t*2.7+open*1.83
   gem.rotation.y=.34*Math.sin(t*2.1)
 }
}
const ember=0xff6325

export function lift(ctx,mill){
 const {peg,k,minor,l,relay}=ctx
 const anchor=peg(minor,35*k)
 anchor.position.x+=4*k
 const platform=joint(anchor)
 const b=mill.batch(platform)
 beamwork(b)
 for(const s of [-1,1])pulley(b,64*s)
 const gates=[gate(mill,platform,-1),gate(mill,platform,1)]
 const reveal=cargo(mill,platform)
 const lamp=joint(platform,V(-63,-46,55))
 relay(lamp,8,9,12,scarlet,3.3)
 relay(platform,54,48,57,iron,.9)
 const flash=ctx.glow(platform,0,0,18,153,126,scarlet,.26)
 return (t,b,event)=>{
   const age=event.name==='level'?Math.min(event.age,b):b
   const opening=ramp(age,.41,1.21)*(1-ramp(age,2.19,3.13))
   const lift=ramp(age,.0,.51)*(1-ramp(age,.55,1.34))
   const recoil=age<4?Math.sin(14*age)*Math.exp(-1.58*age):0
   platform.position.z=Math.sin(1.44*t)*11.2-65*lift+16*recoil
   platform.position.y=.5+2.4*Math.sin(1.3*t)
   platform.rotation.z=(l.narrow?-.14:-.28)+.063*Math.sin(t*1.07)+.15*recoil
   flash.material.opacity=.095+.31*opening
   for(let i=0;i<2;i++)gates[i].rotation.z=(i?1:-1)*opening*1.48
   reveal(t,opening)
   return {opening,platform}
 }
}
