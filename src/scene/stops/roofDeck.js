import {V,up,site,steel,chrome,light,chase,glass,paint,pilot} from './roofMill.js'

const enamel=0x1d3957,slate=0x27384d,dark=0x0b1520,rim=0x647d93,black=0x060a14
const frost=0xa8faff,amber=0xffa653,orange=0xff5f24,cherry=0xff2238

function warning(b,o,f){
 const n=f.clone().cross(up)
 const p=(x,y,z)=>o.clone().addScaledVector(f,x).addScaledVector(n,y).addScaledVector(up,z)
 b.beam(p(-32,0,1),p(32,0,1),10,2,black)
 for(let q=-28;q<=24;q+=11)b.quad(p(q,-4.6,2.13),p(q+6,-4.6,2.13),p(q+1,4.6,2.13),p(q-5,4.6,2.13),orange,paint)
}

// Bronze handrail, galvanized mesh and a covered drain share the same
// anchor line. Broken spans keep the silhouette from reading as a frame.
function lip(b,a,z,rule){
 const f=z.clone().sub(a)
 const len=f.length()
 f.normalize()
 const n=V().crossVectors(up,f)
 const p=(x,d,h)=>a.clone().addScaledVector(f,x).addScaledVector(n,d).addScaledVector(up,h)
 const span=(d,h,w,v,c,m=steel,x=0,y=len)=>b.beam(p(x,d,h),p(y,d,h),w,v,c,m)
 span(0,-22,16,40,dark)
 span(0,-5,13,9,slate)
 span(0,-6,10,2,black)
 span(5,-32,8,6,rim,chrome)
 span(-2,.36,6,.64,slate)
 span(-4,.84,.85,.39,rim,chrome)
 const count=Math.max(1,Math.floor(len/82))
 for(let i=0;i<count;i++){
   const s=len/count,x=i*s
   span(2,-5.9,11,5.2,black,paint,x+.6,x+s-.6)
   span(1,.83,3,1.25,rim,chrome,x+.5,x+s-.5)
   if(rule!=='mark'){
     span(4,1.3,2.6,1.5,i%5===2?amber:frost,chase,x+4,x+s-4)
     b.flare(p(x+.5*s,3,2.3),f.clone().multiplyScalar(s*1.5),n.clone().multiplyScalar(34),i%5===2?orange:0x05a9ff,.61)
   }
   b.rod(p(x+3,-2,.95),p(x+3,-2,1.62),1.12,rim,steel,6)
   if(rule==='walk'||rule==='rails'){
     // Overhanging open lattice. It casts a dark band against lit windows.
     span(14,-8,17,3,black,paint,x,x+s)
     span(21,-5,3,6,rim,chrome,x,x+s)
     for(let j=0;j<13;j++){
       const q=x+s*j/13
       b.beam(p(q,6,-4),p(q,21,-4),1.9,2.4,slate)
     }
     b.beam(p(x,20,-6),p(x,2,-29),4,3,rim)
     if(rule==='rails'){
       b.rod(p(x,20,-4),p(x,20,17),1.45,slate)
       span(20,7,1.2,1.3,enamel,steel,x,x+s)
       if(i%3===0){
         b.rod(p(x,20,15),p(x,20,24),3.7,black)
         b.rod(p(x,20,18),p(x,20,23),4,cherry,pilot)
         b.glow(p(x,20,24),39,36,cherry,.6)
       }
     }
   }
   if(rule==='mark'&&s>64)warning(b,p(x+s/2,-7,.6),f)
 }
 if(rule==='rails'){
   b.rod(p(0,20,16.8),p(len,20,16.8),1.54,rim,chrome)
   b.rod(p(len,20,-5),p(len,20,17),1.45,slate)
 }
}

// A restaurant one floor below the playing surface. The warm lights
// also silhouette the front railings in low-angle camera mode.
function concourse(b,center,width){
 const {x,y,z}=center
 const ll=width/2
 b.box(x,y+48,z-2875,width,128,5722,nightFacade,.14)
 b.box(x,y-22,z-99,width+12,21,17,enamel)
 b.box(x,y-27,z-97,width,16,6,slate)
 b.box(x,y-31,z-94,width,3,2,0x53b5e3,light)
 const count=Math.ceil(width/41),step=width/count
 for(let i=0;i<count;i++){
   const u=x-ll+(i+.5)*step
   b.box(u,y-16,z-64,step-4,2,51,glassColor(i),glass)
   if(i%5!==3){
     b.box(u,y-17.5,z-56,step-5,1,28,i%4===1?0xa94631:0xea9348,light)
     b.box(u,y-18,z-47,step-5,1.1,4,0xffdeb9,light)
     b.box(u-7,y-19,z-64,5,1.3,12,0x3a2423)
     b.box(u+4,y-19,z-64,9,1.3,15,0x332028)
     b.flare(V(u,y-24,z-57),V(step*2),V(0,0,68),0xff481e,.37)
   }
   b.box(u,y-20,z-52,step,2,2,black)
   b.box(u-step*.5,y-15,z-65,4.2,17,58,slate)
   if(i%4===0){
     b.box(u,y-12,z-1005,19,41,1922,enamel)
     b.box(u,y-34,z-147,3,4,77,amber,light)
   }
 }
 for(const s of [-1,1]){
   b.beam(V(x+s*ll,y-29,z-94),V(x+s*(ll-116),y-12,z-216),16,12,rim)
 }
}
const nightFacade=0x142c42
const glassColor=i=>i%5===3?0x071526:0x492031

function stair(b,a,z,width,n){
 const dir=z.clone().sub(a)
 dir.z=0
 const across=V().crossVectors(up,dir).normalize()
 const length=dir.length()
 dir.normalize()
 const step=length/n
 const p=(i,x=0,h=0)=>a.clone().lerp(z,i/n).addScaledVector(across,x).addScaledVector(up,h)
 for(let i=0;i<n;i++){
   b.block(p(i+.5),dir.clone().multiplyScalar(step+.3),across.clone().multiplyScalar(width),V(0,0,4.6),slate)
   b.beam(p(i+.04,-width/2,.55),p(i+.04,width/2,.55),2.4,4,rim,chrome)
   if(i%3===0)b.beam(p(i+.16,-width*.35,2.5),p(i+.16,width*.35,2.5),1.42,1,amber,light)
 }
 for(const x of [-width*.52,width*.52]){
   b.beam(p(0,x,-6),p(n,x,-6),5,14,enamel)
   b.rod(p(0,x,18),p(n,x,18),1.66,rim,chrome)
   b.rod(p(0,x,8),p(n,x,8),1.16,slate)
   for(let i=0;i<=n;i+=3)b.rod(p(i,x,-4),p(i,x,18),1.6,slate)
 }
}

export function terminal(ctx,mill){
 const {l,k,combat,band}=ctx
 const {narrow}=l
 const half=narrow?l.w/(2*k)+18:569
 const top=narrow?((combat?281+band*.4:194+band+l.shopH*.5)/k):(combat?293+.68*band/k:325+band/k)
 const foot=narrow?(combat?280+band*.4:169)/k:(combat?282+band*.65/k:211)
 const nose=foot+(narrow?6:combat?31:75)
 const R=half
 const D=(x,y,z=0)=>site(ctx,x,y,z)
 const b=mill.batch()
 const outline=narrow?[
   [-R,-top],[R,-top],[R,foot],[R-154,foot],[R-178,nose],[-R,nose]
 ]:[
   [-R,-top+12],[-R+15,-top],[-319,-top],[-287,-top-10],[191,-top-10],
   [212,-top],[R-14,-top],[R,-top+14],[R,foot-19],[R-26,foot],
   [475,foot],[445,nose],[337,nose],[301,nose+13],[-301,nose+13],
   [-347,nose],[-460,nose],[-495,foot],[-R,foot],[-R,16],[-R-17,-4],[-R-17,-131],[-R,-148]
 ]
 ctx.slab(outline.map(([x,y])=>[narrow?x*(k*900/l.w):x,y]))
 const points=outline.map(([x,y])=>D(x,y))
 const bottom=points.map(v=>V(v.x,v.y,-48))
 b.join(points,bottom,slate)
 const modes=narrow?['rails','bare','mark','bare','walk','bare']:
  ['bare','rails','bare','walk','bare','rails','bare','bare','mark','mark','bare','rails','bare','walk','bare','rails','mark','mark','walk','bare','bare','bare','rails']
 for(let i=0;i<points.length;i++)lip(b,points[i],points[(i+1)%points.length],modes[i])
 const front=D(0,nose+5)
 concourse(b,front,D(narrow?R:463,nose).x*2)
 if(!narrow){
   stair(b,D(528,foot+12,-4),D(466,nose+133,-183),67,18)
   const leftLanding=D(-519,foot+(combat?39:17),-5)
   if(combat)b.beam(D(-518,foot-8,-8),leftLanding,65,9,slate)
   stair(b,leftLanding,D(-660,nose+107,-185),69,18)
   // Concrete pilings and the exposed utility ducts under the eaves.
   for(const s of [-1,1]){
     for(const y of [-top+21,-29,foot-42]){
       const q=D(535*s,y)
       b.box(q.x,q.y,-701,51,59,1345,dark)
       b.box(q.x+25*s,q.y,-542,8,47,1009,slate)
       for(let i=0;i<12;i++)b.box(q.x,q.y,-84-i*78,61,68,11,enamel)
     }
     const p=D(s*554,-top+16),q=D(s*554,foot-11)
     for(const z of [-68,-83]){
       b.rod(V(p.x,p.y,z),V(q.x,q.y,z),6,enamel,chrome)
     }
   }
 }
 return {top,foot,nose,half}
}
