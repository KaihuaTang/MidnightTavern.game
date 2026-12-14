import {V,up,joint,site,steel,chrome,paint,light,chase,stone,pilot} from './roofMill.js'

const charcoal=0x1c1718,black=0x0a0809,rust=0x653629,iron=0x504748,edge=0x948679
const cement=0x504d4a,signal=0xe12c15,crimson=0x9b1b11,hot=0xff2c13,white=0xffd6a1

// All fittings are placed relative to actual world-space endpoints. This
// keeps the wire mesh and plating continuous along the tapered platform.
function line(a,z){
 const f=z.clone().sub(a),length=f.length()
 f.normalize()
 const n=up.clone().cross(f)
 function p(x,y=0,h=0){return a.clone().addScaledVector(f,x).addScaledVector(n,y).addScaledVector(up,h)}
 return {f,n,length,p}
}
function hazard(b,a,z,width,rise=0,count=8,lit=false){
 const {p,length}=line(a,z)
 const d=length/count
 b.beam(a,z,width,1,black)
 for(let i=0;i<count;i++){
   const x=i*d
   b.quad(p(x,-width/2,.61),p(x+d*.53,-width/2,.61),p(x+d,width/2,.61+rise),p(x+d*.47,width/2,.61+rise),lit?signal:crimson,lit?chase:paint)
 }
}

function guard(b,a,z,outward=1){
 const {length,p}=line(a,z)
 const n=Math.ceil(length/49)
 for(let i=0;i<=n;i++){
   const u=i*length/n
   b.rod(p(u,0,-3),p(u,0,25),1.57,iron,steel,7)
   b.rod(p(u,0,-3),p(u,0,3),3.2,black,steel,6)
   b.rod(p(u,0,22),p(u,0,27),2.38,iron,chrome,7)
   if(!i||i===n)continue
   if(i%3===1){
     const q=p(u,0,28)
     b.rod(q,p(u,0,34),3.5,hot,pilot,10)
     b.rod(p(u,0,34),p(u,0,35.3),2.9,white,light,8)
     b.glow(p(u,0,38),39,39,hot,.61)
   }
 }
 b.rod(p(0,0,25),p(length,0,25),1.6,edge,chrome,8)
 b.rod(p(0,0,10),p(length,0,10),1.13,rust,steel,6)
 if(n>2){
   const w=length/n
   for(let i=0;i<n;i+=3){
     const x=i*w
     const mark=(u,h)=>p(x+u,2.2*outward,h)
     b.quad(mark(1,6),mark(w-1,6),mark(w-1,21),mark(1,21),black)
     const d=(w-4)/4
     for(let j=0;j<4;j++){
       const u=j*d+1
       const v=(s,h)=>p(x+s,2.7*outward,h)
       b.quad(v(u,7),v(u+.58*d,7),v(u+d,20),v(u+.42*d,20),crimson,paint)
     }
   }
 }
}

function galleries(b,a,z,width){
 const {length,p}=line(a,z)
 const n=Math.ceil(length/44)
 b.beam(p(0,width,-4),p(length,width,-4),6,12,iron)
 b.beam(p(0,3,-4),p(length,3,-4),7,13,iron)
 b.beam(p(0,width*.5,-7),p(length,width*.5,-7),width-8,2,black)
 for(let i=0;i<=n;i++){
   const x=length*i/n
   b.beam(p(x,1,-48),p(x,width,-6),5,6,rust)
   b.beam(p(x,1,-3),p(x,width,-3),5,7,iron)
   if(i===n)continue
   for(let j=1;j<8;j++){
     const s=x+length*j/(n*8)
     b.beam(p(s,2,-2),p(s,width-1,-2),1.58,3.2,iron)
   }
 }
 b.beam(p(0,width*.45,-1),p(length,width*.45,-1),1.51,2.1,edge)
 guard(b,p(0,width,1),p(length,width,1))
}

// Two concrete leaves meet at the grated expansion trench. Red guides
// under the grate are visible when the elevator's contactors switch.
function trench(b,a,z){
 const {length,p}=line(a,z)
 const count=Math.ceil(length/53)
 b.beam(p(0,0,-13),p(length,0,-13),32,9,black)
 b.beam(p(0,0,-6),p(length,0,-6),8,2,0x701208,chase)
 for(const s of [-1,1]){
   b.beam(p(0,s*7,-2),p(length,s*7,-2),4,5,charcoal)
   b.beam(p(0,s*8,.3),p(length,s*8,.3),1,1,iron,chrome)
 }
 for(let i=0;i<count;i++){
   const x=i*length/count,w=length/count
   b.beam(p(x,-9,.6),p(x,9,.6),4,1.3,iron)
   for(let j=1;j<=8;j++){
     const y=x+j*w/9
     b.beam(p(y-1,-6,-.55),p(y+1,6,-.55),2.61,1.85,charcoal)
   }
   if(i%4===0){
     b.beam(p(x+8,0,-3),p(x+w-7,0,-3),3,1.1,hot,chase)
     b.glow(p(x+.5*w,0,1),w*1.81,23,hot,.22)
   }
 }
}

function facing(b,points){
 for(let i=0;i<points.length;i++){
   const a=points[i],z=points[(i+1)%points.length]
   const {length,p}=line(a,z)
   const n=Math.max(1,Math.round(length/93))
   // Three bevel courses are cut directly into each concrete edge.
   b.quad(a,z,p(length,3,-4),p(0,3,-4),0x777068,stone)
   b.quad(p(0,3,-4),p(length,3,-4),p(length,3,-52),p(0,3,-52),cement,stone)
   b.quad(p(0,3,-52),p(length,3,-52),p(length,0,-56),p(0,0,-56),0x444240,stone)
   b.beam(p(0,-5,-62),p(length,-5,-62),14,17,charcoal)
   b.beam(p(0,-2,-71),p(length,-2,-71),26,5,iron)
   if(length<63)continue
   for(let j=0;j<n;j++){
     const u=(j+.5)*length/n
     b.beam(p(u,4,-5),p(u,4,-50),1.2,2,charcoal)
     for(const s of [-1,1])b.rod(p(u+s*7,3,-20),p(u+s*7,5,-20),2,black,steel,6)
   }
 }
}

function corner(ctx,mill,origin,s,big){
 const node=joint(mill.stage,origin),b=mill.batch(node)
 const w=big?36:24
 b.bevel(0,0,-16,w*2.1,w*2.3,32,3.8,iron)
 b.bevel(0,0,1,w*1.96,w*2.19,6,2,black)
 b.bevel(0,0,5,w*1.76,w*1.9,5,1.8,rust)
 for(const x of [-1,1])for(const y of [-1,1]){
   b.disc(w*.69*x,w*.71*y,9,3.8,5,grayBolt,chrome,6)
   b.disc(w*.69*x,w*.71*y,12,1.7,2,leadBolt,steel,6)
 }
 b.disc(0,0,11,w*.72,8,leadBolt,steel,12)
 b.disc(0,0,21,w*.56,18,iron,steel,12,w*.49)
 b.disc(0,0,32,w*.52,5,black,steel,12)
 b.disc(0,0,35,w*.51,4,signal,paint,12)
 b.disc(0,0,41,w*.49,8,iron,steel,12,w*.33)
 const slope=big&&s>0?1.37:0
 const rope=(h,y=0,x=0)=>V(x+Math.max(0,h-43)*slope,y,h)
 for(const side of [-1,1]){
   const y=side*w*.146
   b.rod(rope(43,y),rope(3043,y),w*.116,black,steel,8)
   b.rod(rope(43,y-w*.069,-w*.078),rope(3043,y-w*.069,-w*.078),w*.028,edge,chrome,5)
 }
 for(const h of [54,75,86,158,283,389]){
   b.rod(rope(h-4),rope(h+4),w*.309,iron,steel,8)
   b.rod(rope(h+2),rope(h+4),w*.32,charcoal,steel,8)
 }
 b.bevel(-w*.74*s,0,19,9,15,18,1.6,black)
 b.disc(-w*.74*s,0,31,4.7,11,hot,pilot,10)
 b.disc(-w*.74*s,0,36,3.6,3,white,light,10)
 b.glow(V(-w*.74*s,0,39),73,63,hot,.61)
 ctx.relay(joint(node,V(0,0,28)),w*.62,w*.62,36,0x362624)
}
const grayBolt=0x8f8275,leadBolt=0x221d1f

function frontMachinery(ctx,mill,b,front,half){
 const {l}=ctx
 const n=Math.floor(half/145)
 const span=half/n
 const {y}=front
 // I-beams, diagonal tension members and the exposed hydraulic run are
 // suspended under the floor. There is no plinth underneath the lift.
 for(const x of [-1,1]){
   const u=half*x
   b.box(u*.5,y+41,-98,half,25,64,charcoal)
   b.box(u*.5,y+41,-128,half,42,6,iron)
   for(let j=0;j<n;j++){
     const a=x*j*span,v=x*(j+1)*span
     b.box(v,y+39,-91,7,31,71,iron)
     b.beam(V(a,y+25,-58),V(v,y+25,-125),9,9,rust)
     b.beam(V(a,y+25,-125),V(v,y+25,-58),7,7,iron)
     for(const h of [-108,-79]){
       b.rod(V(v,y+25,h),V(v,y+21,h),3,edge,steel,6)
     }
   }
   for(const j of [0,1]){
     const k=y+13-j*12
     b.rod(V(0,k,-115),V(u,k,-115),4,j?charcoal:rust,chrome)
     for(let i=0;i<=n;i++)b.rod(V(i*span*x-3,k,-115),V(i*span*x+3,k,-115),5.7,iron,steel,8)
   }
 }
 const cat=V(0,y-25,-73)
 for(let i=-5;i<=5;i++){
   const x=i*half*.18
   b.beam(V(x,y+53,-75),V(x,y-64,-85),6,9,iron)
   b.beam(V(x,y+29,-122),V(x,y-58,-85),4,4,rust)
 }
 galleries(b,cat.clone().add(V(half)),cat.clone().add(V(-half)),38)
 for(let i=-2;i<=2;i++){
   const x=i*half*.419
   b.box(x,y-68,-77,91,6,13,black)
   b.box(x,y-73,-76,66,3,3.2,hot,chase)
   b.glow(V(x,y-76,-68),156,67,hot,.53)
 }
 for(const x of [-half*.77,half*.77]){
   for(const dx of [-13,13])b.rod(V(x+dx,y-69,-74),V(x+dx,y-69,-267),2,iron,chrome)
   for(let j=0;j<14;j++)b.rod(V(x-14,y-69,-76-j*14),V(x+14,y-69,-76-j*14),1.5,edge)
 }
 if(!l.narrow){
   const t=V(half*.72,y+7,-65)
   for(const i of [0,1]){
     const a=t.clone().add(V(i*19,-2,-14)),z=t.clone().add(V(-87+i*13,-12,4))
     b.cable([a,V(a.x+12,y-42,-155),V(z.x,y-32,-141),z],3,black,steel,19)
   }
 }
}

export function carrier(ctx,mill){
 const {narrow,w,shopH}=ctx.l
 const {combat,k,band}=ctx
 const half=narrow?w/(2*k)+29:567
 const top=narrow?(combat?273+band*.4:196+band+shopH*.5)/k:(combat?281+.71*band/k:320+band/k)
 const seam=combat?0:narrow?(-82-band*.44)/k:-74
 const foot=narrow?(combat?281+band*.4:164)/k:(combat?286+.65*band/k:193)
 const b=mill.batch()
 const D=(x,y,z=0)=>site(ctx,x,y,z)
 const r=half
 const suffix=narrow?13:38
 const nose=foot+suffix
 const topEdge=[
   [-r,-top],[-r+98,-top],[-r+98,-top-24],[-r+188,-top-24],
   [-r+188,-top],[-93,-top],[-89,-top-9],[77,-top-9],[85,-top],
   [r-161,-top],[r-161,-top-17],[r-59,-top-17],[r-59,-top],[r,-top]
 ]
 const frontEdge=[
   [r,nose],[r-76,nose],[r-76,foot+11],[r-116,foot+11],[r-116,nose],
   [r-243,nose],[r-243,foot],[-r+209,foot],[-r+209,nose],[-r,nose]
 ]
 const sheets=[
   [...topEdge,[r,seam-5],[-r,seam-5]],
   [[-r,seam+5],[r,seam+5],...frontEdge]
 ]
 for(const sheet of sheets){
   const outline=sheet.map(([x,y])=>[narrow?x*k*900/w:x,y])
   ctx.slab(outline)
   facing(b,sheet.map(([x,y])=>D(x,y)))
 }
 trench(b,D(-r,seam),D(r,seam))
 // Red side strips are broken into anchor plates, leaving the edge visible.
 for(const s of [-1,1]){
   for(const [v,z] of [[-top+7,seam-17],[seam+14,nose-6]]){
     const {p,length}=line(D((r-3)*s,v),D((r-3)*s,z))
     b.beam(p(0,0,.53),p(length,0,.53),6,.92,iron)
     const n=Math.floor(length/38)
     for(let i=0;i<n;i++){
       const x=i*length/n+.93
       b.beam(p(x,0,1.3),p(x+length/n-2,0,1.3),4,.48,i%4===1?crimson:charcoal)
       b.rod(p(x+3,0,1.32),p(x+3,0,1.81),1.17,edge,steel,6)
     }
   }
 }
 const farHeight=D(0,-top).y
 const farWidth=D(r,-top).x
 galleries(b,V(-farWidth+27,farHeight,-11),V(farWidth-27,farHeight,-11),36)
 for(const s of [-1,1]){
   const x=s*(farWidth-67)
   corner(ctx,mill,V(x,farHeight+29,0),s,false)
   b.beam(V(x,farHeight,-72),V(x,farHeight+26,-21),19,17,rust)
   const u=farWidth*.36*s
   hazard(b,V(u-53,farHeight-7,.66),V(u+53,farHeight-7,.66),10,0,8)
 }
 if(!narrow){
     const y=D(0,foot).y
   const edgeA=D(-r,seam+4),edgeB=D(-r,nose)
   galleries(b,edgeB,edgeA,34)
   galleries(b,D(-r,seam-4),D(-r,-top+6),24)
   const center=D(0,foot)
   const outer=V(D(r,foot).x,y,0)
   const frontLeft=D(-627,nose,-7),frontRight=D(752,nose+82,-29)
   for(const [q,s] of [[frontLeft,-1],[frontRight,1]]){
     const base=V(outer.x*s,center.y,-34)
     b.beam(base,q,51,21,iron)
     const {p,length}=line(base,q)
     const n=Math.max(2,Math.floor(length/25))
     for(let i=0;i<n;i++){
       const x=length*i/n
       b.beam(p(x,-21,11),p(x,21,11),7,4,charcoal)
       for(const y of [-16,16])b.rod(p(x,y,13),p(x,y,16),2.5,edge,chrome,6)
     }
     b.beam(base.clone().add(V(0,0,-42)),q.clone().add(V(0,0,-24)),14,17,rust)
     b.beam(base.clone().add(V(0,118,-27)),q.clone().add(V(0,0,-14)),11,12,leadBolt)
     corner(ctx,mill,q,s,true)
   }
   hazard(b,D(-r+8,nose-11,1),D(-r+172,nose-11,1),16,0,12)
   hazard(b,D(r-231,nose-11,1),D(r-127,nose-11,1),16,0,8)
   for(const i of [-1,1])hazard(b,D(i*208-74,foot-6,1),D(i*208+74,foot-6,1),9,0,13)
   // A worn number on the protruding maintenance hatch.
   const q=D(-r+73,foot-9,.76)
   b.sign(q,V(48),V(0,41),0x362f2b,stone,0)
 }
 const front=D(0,nose)
 frontMachinery(ctx,mill,b,front,D(r-38,nose).x)
}
