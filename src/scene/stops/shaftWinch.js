import {V,polar,tau,joint,site,shade,ramp,steel,chrome,paint,light,stone,pilot,chase} from './roofMill.js'

const black=0x090709,lead=0x211f21,iron=0x534b48,steelwork=0x82756c,rust=0x7b3721
const vermilion=0xba2d1a,signal=0xfb331f,bulb=0xffe3b1,amber=0xff7533

// Spur wheels are machined from an annular extrusion. The tooth roots,
// broad shoulders and chipped tips are visible when the camera is low.
function gear(b,z,r,teeth,d,spokes=8){
 const pitch=tau/teeth
 const low=z-d*.5,high=z+d*.5
 const outer=[],inner=[]
 const tooth=Math.min(6,r*.135)
 for(let i=0;i<teeth;i++){
   const az=i*pitch
   for(const [x,h] of [[-.5,0],[-.29,0],[-.18,1],[.18,1],[.29,0]]){
     outer.push(polar(r+h*tooth,az+x*pitch,low))
     inner.push(polar(r+h*tooth,az+x*pitch,high))
   }
 }
 b.join(outer,inner,shade(iron,1.22),chrome)
 for(const [loop,h] of [[outer,low],[inner,high]]){
   const rim=loop.map(p=>p.clone().setZ(0).setLength(r*.78).setZ(h))
   b.join(loop,rim,iron,steel)
 }
 b.strip(V(0,0,low),r*.78,r*.78,d,lead,steel,teeth*2)
 b.ring(V(0,0,high),r*.84,1.27,steelwork,chrome,teeth*2)
 b.disc(0,0,z,13,d+8,rust,steel,18)
 b.disc(0,0,high+4,9,7,lead,steel,12)
 b.disc(0,0,high+8,6.7,5,steelwork,chrome,6)
 for(let j=0;j<spokes;j++){
   const a=tau*j/spokes
   b.beam(polar(9,a,z),polar(r*.85,a,z),r*.185,d*.79,vermilion,paint)
   b.beam(polar(16,a,high),polar(r*.79,a,high),r*.062,1.7,rust,paint)
   const p=polar(r*.87,a,high)
   b.rod(p,p.clone().add(V(0,0,2)),1.9,black,steel,6)
   if(!(j%2))b.rod(p.clone().add(V(0,0,2)),p.clone().add(V(0,0,3.16)),1.39,amber,light,6)
 }
}

// Motor and drum share a tilted axle frame. The smaller pinion turns at
// twice the rate in the opposite direction, matching the tooth count.
function traction(mill,frame){
 const axle=joint(frame,V(0,8,25)),drum=joint(axle)
 axle.rotation.y=1.24
 const b=mill.batch(drum)
 b.disc(0,0,0,31,110,black,steel,40)
 const path=[]
 for(let i=0;i<=374;i++)path.push(polar(33,i*tau/22,-45+90*i/374))
 b.tube(path,2.75,0x70625c,chrome,7)
 for(const s of [-1,1]){
   b.disc(0,0,49*s,44,8,lead,steel,40)
   b.ring(V(0,0,s*49),44,2.4,rust,chrome,48)
   b.disc(0,0,s*55,39,4,iron,steel,36)
   b.ring(V(0,0,s*56),39,1.6,vermilion,paint,48)
   for(let j=0;j<12;j++){
     const a=tau*j/12,p=polar(36,a,57*s)
     b.rod(p,p.clone().add(V(0,0,3*s)),2.4,black,steel,6)
   }
 }
 gear(b,67,54,32,11)
 const c=joint(axle,V(0,-86,0)),drive=joint(c)
 const wheel=mill.batch(drive)
 gear(wheel,67,26.5,16,11,5)
 wheel.disc(0,0,16,22,87,iron,steel,24)
 for(let j=0;j<8;j++){
   wheel.disc(0,0,j*9-16,23.4,4,lead,steel,24)
 }
 const supports=mill.batch(axle)
 for(const s of [-1,1]){
   supports.disc(0,0,s*65,9,32,black,chrome,16)
   supports.disc(0,0,s*81,11,6,iron,chrome,18)
 }
 supports.disc(0,-86,77,7.4,9,iron,chrome,12)
 // The standing part rises out of the winding; the return part descends
 // through the slot in the service deck to a sliding counterweight.
 const ropes=mill.batch(frame)
 for(const [x,y,s] of [[29,41,1],[-27,-25,-1]]){
   const start=V(x,y,26)
   for(const [u,v,w] of [[0,0,3.8],[2.1,-1.86,1.8],[-1,-3,.6]]){
     const a=start.clone().add(V(u,v,0))
     ropes.rod(a,a.clone().add(V(0,0,s*4100)),w,u===-1?steelwork:black,steel,8)
   }
 }
 const mark=joint(frame,V(29,41,65)),stripe=mill.batch(mark)
 for(let i=0;i<9;i++){
   stripe.disc(0,0,i*56,4.9,8,iron,steel,8)
   stripe.disc(0,0,i*56+2,5.01,3,i%2?whiteMarker:vermilion,paint,8)
 }
 return phase=>{
   drum.rotation.z=phase
   drive.rotation.z=-phase*2+Math.PI/16
   mark.position.z=37+((phase*33)%112+112)%112
 }
}
const whiteMarker=0xbca792

function landing(mill,node){
 const b=mill.batch(node)
 b.bevel(-21,0,-2242,191,244,4346,7,0x4a443f,stone)
 b.bevel(-13,-7,-61,209,266,24,5,iron)
 b.box(-12,-7,-49,201,257,6,lead)
 for(let i=0;i<11;i++){
   const y=-124+i*23
   b.box(-12,y,-45,196,21.6,4,iron)
   b.box(76,y,-42,14,20,3,lead)
 }
 // Chequer apron with recessed hold-downs.
 for(const x of [-92,77]){
   for(let i=0;i<16;i++)b.disc(x,-121+i*15,-40,2.7,3,black,steel,6)
 }
 for(let i=-6;i<=5;i++){
   const u=14*i-7
   b.quad(V(u,-129,-41),V(u+8,-129,-41),V(u+14,-119,-41),V(u+6,-119,-41),i%2?vermilion:0xa68865,paint)
 }
 b.box(0,8,-40,124,101,4,black)
 for(const s of [-1,1]){
   const x=63*s
   b.bevel(x,9,-32,22,103,15,3,rust)
   b.beam(V(x,-31,-33),V(x,5,23),12,12,iron)
   b.beam(V(x,49,-33),V(x,5,23),12,12,steelwork)
   for(const y of [-32,41])b.disc(x,y,-23,5,5,lead,steel,6)
 }
 b.bevel(15,-77,-14,117,59,52,5,lead)
 b.bevel(-48,-77,-11,36,54,55,3,rust)
 for(let i=0;i<8;i++)b.box(-49,-93+i*4,17,27,2.2,4,black)
 b.box(23,-77,14,71,46,4,black)
 for(let j=0;j<19;j++)b.box(-7+j*3.45,-78,16,1.66,41,4,iron)
 b.box(72,-85,-11,6,61,12,vermilion)
 b.bevel(-11,85,-10,131,45,58,5,oxide)
 b.box(-11,85,20,110,36,3,black)
 b.sign(V(-38,84,22),V(43),V(0,28),0x341c15,stone,2)
 b.box(20,86,22,36,17,5,iron)
 for(let j=0;j<3;j++){
   b.disc(9+j*11,86,26,4.4,5,black,steel,8)
   b.disc(9+j*11,86,29,3.1,2,j===0?amber:signal,j===0?light:pilot,8)
 }
 b.rod(V(82,-122,-32),V(82,114,-32),1.7,iron,chrome)
 b.rod(V(82,-122,-13),V(82,114,-13),1.7,grayRail,chrome)
 for(let j=0;j<8;j++)b.disc(82,-118+33*j,-28,1.72,32,iron,steel,6)
 for(const s of [-1,1]){
   const p=V(82,106*s,-9)
   b.rod(p,p.clone().add(V(0,0,17)),5.9,black,steel,12)
   b.disc(82,106*s,10,4.55,10,signal,pilot,12)
   b.disc(82,106*s,15,3.6,1.5,bulb,light,12)
   b.glow(V(82,106*s,19),64,68,signal,.76)
 }
 // Oil hoses, jacketed power leads and their clips.
 for(let i=0;i<4;i++){
   const x=-80-i*7
   b.cable([V(-45,-109,-18),V(x,-114,-14),V(x-9,-79,-13),V(x-8,26,-17),V(x,74,-21),V(-73,86,-19+i*6)],3,i===2?oxide:black,steel,28,8)
 }
 for(const y of [-77,-48,1,28])b.box(-99,y,-10,28,6,5,iron)
}
const oxide=0x57291d,grayRail=0x8d7970

export function winch(ctx,mill){
 const {k,l,minor}=ctx
 const y=l.narrow?(minor.y-l.cy)/k+11:-81
 const x=l.narrow?-l.cx/k+138:-696
 const node=joint(mill.stage,site(ctx,x,y,-15))
 node.rotation.z=-.23
 if(l.narrow)node.scale.setScalar(Math.min(1,Math.max(.52,minor.r/72)))
 landing(mill,node)
 const drum=traction(mill,node)
 const sparks=joint(node,V(72,-50,43)),q=mill.batch(sparks)
 for(let i=0;i<61;i++){
   const v=V(ctx.rnd()-.45,-ctx.rnd()*1.7,ctx.rnd()-.22).normalize()
   const r=Math.pow(ctx.rnd(),1.66)*87
   q.beam(v.clone().multiplyScalar(r),v.clone().multiplyScalar(r+2+7*ctx.rnd()),.84,.82,i%2?amber:bulb,light)
 }
 q.glow(V(),65,69,amber,.78)
 return (t,b,event)=>{
   const age=event.name==='level'?Math.min(b,event.age):b
   const pull=ramp(age,0,.56)*(1-ramp(age,.57,1.46))
   const turn=t*.49+pull*1.97
   drum(turn)
   const u=age<1.33?age*.58:((t+.73)%6.2)*1.82
   sparks.visible=u>0&&u<1
   if(sparks.visible){
     sparks.rotation.x=.91*u-.59
     sparks.scale.setScalar(.11+.87*Math.sin(Math.PI*u))
   }
 }
}
