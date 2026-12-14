import {V,up,polar,tau,joint,stone,steel,paint,chrome,light,pilot,chase,site,shade} from './roofMill.js'

const charcoal=0x161314,dark=0x090708,iron=0x564942,oxide=0x612f24,gray=0x847b73
const red=0xf2220e,white=0xffc9a5,concrete=0x605853

// One bay of the cylindrical works. The extruded archivolt and inset wall
// continue three storeys down, leaving genuine openings into the abyss.
function arch(b,a,z,head,bays,rnd,index){
 const axis=z.clone().sub(a),width=axis.length()
 axis.normalize()
 const normal=up.clone().cross(axis)
 const center=a.clone().lerp(z,.5)
 const p=(u,d,h)=>center.clone().addScaledVector(axis,u).addScaledVector(normal,d).addScaledVector(up,h)
 const block=(u,d,h,w,l,r,c,m=stone)=>b.block(p(u,d,h),axis.clone().multiplyScalar(w),normal.clone().multiplyScalar(l),V(0,0,r),c,m)
 const span=width*.5,r=width*.332
 const color=shade(concrete,.66+rnd()*.44)
 const height=291
 const post=width*.147
 block(-span,-14,head-2350,post*1.34,56,4693,color)
 block(-span,13,head-2342,post*.92,11,4680,color)
 for(let j=0;j<bays;j++){
   const level=head-j*height
   const spring=level-43-r
   const tone=shade(color,.93+.08*rnd())
   const point=(i,d=0,radius=r)=>p(Math.cos(i*Math.PI/12)*radius,d,spring+Math.sin(i*Math.PI/12)*radius)
   for(let i=0;i<12;i++){
     const v=point(i),w=point(i+1)
     const u=v.clone(),q=w.clone()
     u.z=q.z=level-14
     b.quad(v,w,q,u,tone,stone)
     b.quad(v,w,point(i+1,-45),point(i,-45),shade(tone,.71),stone)
     b.quad(point(i,2),point(i+1,2),point(i+1,2,r+13),point(i,2,r+13),shade(tone,i%4===0?1.18:.86),stone)
     if(i%3===1)b.quad(point(i,3),point(i+.07,3),point(i+.07,3,r+13),point(i,3,r+13),charcoal)
   }
   for(const s of [-1,1]){
     block(s*(r+8),-21,level-150,16,42,278,tone)
     block(s*(r+10),4,spring,20,11,13,iron)
     block(s*(r+9),2,spring-57,5,6,106,oxide,steel)
   }
   block(0,-20,level-9,width+3,54,21,color)
   block(0,4,level-4,width+1,34,8,iron,steel)
   block(0,19,level-7,width+6,9,4,charcoal,steel)
   // Landing slab on the level below the opening.
   if((index+j)%3!==1){
     block(0,-52,level-289,width*.82,117,18,iron,stone)
     block(0,-89,level-174,width*.74,8,219,charcoal,stone)
     for(let i=-2;i<=2;i++)block(i*22,-83,level-177,4,5,198,iron,steel)
     block(0,-75,level-133,64,3,4,red,chase)
   }
   if(j<2){
     for(let i=0;i<5;i++){
       const x=(i/5-.5)*width
       block(x,17,level+9,2,2,22,charcoal,steel)
     }
     block(0,17,level+19,width+4,1.66,1.66,gray,chrome)
     block(0,17,level+9,width,1.2,1.2,iron,steel)
   }
   block(-span,20,level-44,15,12,37,charcoal,steel)
   block(-span,27,level-45,6,4,26,red,pilot)
   b.flare(p(-span,32,level-45),axis.clone().multiplyScalar(79),V(0,0,133),red,.71)
   if(!j){
     block(-span,16,level+16,6,8,34,dark,steel)
     block(-span,16,level+31,6,8,12,red,light)
     b.glow(p(-span,16,level+39),61,61,red,.82)
     if(index%3===0){
       // A broken access ladder runs out over the gallery.
       for(const s of [-1,1])b.rod(p(-span+10*s,37,level+26),p(-span+10*s,37,level-326),1.9,iron)
       for(let h=0;h<24;h++)b.rod(p(-span-10,37,level+21-14*h),p(-span+10,37,level+21-14*h),1.2,gray)
       for(let h=0;h<4;h++)block(-span,24,level-86*h,24,28,4,oxide,steel)
     }
   }
 }
 // Service risers on alternate buttresses give a strong vertical read.
 if(index%2===1){
   for(let j=0;j<2;j++){
     const u=span-10-j*14
     b.rod(p(u,12,head-4481),p(u,12,head-1),j?5:8,j?charcoal:oxide,steel,9)
     for(let q=0;q<7;q++)b.rod(p(u,12,head-24-131*q),p(u,12,head-16-131*q),j?6.6:10,iron,chrome,8)
   }
 }
}

function intake(b,origin,size,rnd){
 const {x,y,z}=origin
 b.bevel(x,y,z-2202,163*size,191*size,4398,6,0x463e3b,stone)
 b.box(x,y,z+2,162*size,184*size,8,iron)
 b.box(x,y,z+6,144*size,172*size,4,dark)
 for(let j=0;j<2;j++){
   const u=x+size*(j?37:-37)
   for(let i=0;i<15;i++){
     const s=y+size*(i-7)*11
     b.box(u,s,z+9,64*size,6*size,4,shade(iron,.74+.32*rnd()))
     b.box(u,s+4*size,z+7,60*size,3*size,1.8,0x93200f,chase)
   }
 }
 b.box(x,y,z+11,6*size,175*size,4,charcoal)
 for(const s of [-1,1]){
   b.rod(V(x+67*size*s,y-67*size,z+15),V(x+67*size*s,y+67*size,z+15),3.5,oxide)
 }
 b.glow(V(x,y,z+16),195*size,186*size,red,.27)
}

function mains(ctx,mill){
 const b=mill.batch(),narrow=ctx.l.narrow
 const W=ctx.l.cx/ctx.k,H=ctx.l.cy/ctx.k
 // A cluster of return lines frames the near plane. They turn down into
 // the shaft before crossing the hanging platform.
 for(const s of [-1,1]){
   const x=narrow?s*(W-67):s*(W-30)
   const a=site(ctx,x,H-33,29)
   intake(b,a,narrow?1.2:.94,ctx.rnd)
   const K=narrow?.77:1
   for(let i=0;i<3;i++){
     const r=[14,8,5][i]*K
     const u=x-s*(146+i*32)*K
     const z=57-i*11
     const path=[
       site(ctx,x+s*502,H+388+i*29,z-311),site(ctx,x,H-6+i*23,z),site(ctx,u,H-22+i*27,z),
       site(ctx,u-s*43,H-38+i*29,z-11),site(ctx,u-s*57,H-46+i*29,z-49)
     ]
     const end=path.at(-1)
     b.cable(path,r,i===1?iron:charcoal,chrome,28,12)
     b.rod(end,end.clone().add(V(0,0,-1438)),r,charcoal,chrome,12)
     for(const k of [0,1]){
       const p=path[1].clone().lerp(path[2],.3+k*.5)
       const f=path[2].clone().sub(path[1]).normalize()
       b.rod(p.clone().addScaledVector(f,-5),p.clone().addScaledVector(f,5),r+3,oxide,chrome,12)
     }
     for(const h of [28,113,232,318]){
       b.rod(end.clone().add(V(0,0,-h)),end.clone().add(V(0,0,-h-8)),r+3,iron,chrome,12)
     }
   }
   // The vent houses are tied to the walls below, with an enclosed
   // inspection pipe instead of an unsupported trailing cable.
   const cap=V(a.x-s*41,a.y+54,a.z+17)
   for(const i of [0,1]){
     const q=cap.clone().add(V(i*11,0,0))
     const path=[q,q.clone().add(V(0,0,26)),q.clone().add(V(s*31,0,44)),
       q.clone().add(V(s*76,0,26)),q.clone().add(V(s*76,0,0))]
     b.cable(path,3.6,iron,chrome,16,8)
   }
 }
}

export function chasm(ctx,mill){
 const {l,k,rnd}=ctx,narrow=l.narrow,W=l.cx/k,H=l.cy/k
 const b=mill.batch()
 const slice=24
 const x=narrow?W+135:1111,y=narrow?H+23:834
 const at=a=>V(Math.cos(a)*x,Math.sin(a)*y)
 for(let i=0;i<slice;i++){
   const a=(i+.5)*tau/slice
   const head=-247-31*Math.cos(3*a)
   const start=at(a),end=at(a+tau/slice)
   if(i===slice-1||i===12||i===18||i===21||i===0)continue
   arch(b,start,end,head,3,rnd,i)
 }
 // At great depth, only the freight guide rails and their alternating
 // inspection lamps remain visible through the missing galleries.
 const outer=mill.batch()
 for(let i=0;i<24;i++){
   if(i%3===1)continue
   const a=i*tau/24,u=V(1.36*x*Math.cos(a),1.43*y*Math.sin(a))
   const top=-317-167*rnd()
   outer.box(u.x,u.y,top-2111,17,26,4224,charcoal,steel,a)
   outer.box(u.x,u.y,top,27,32,29,iron,steel,a)
   for(let j=0;j<6;j++){
     const h=top-j*205
     const q=u.clone().addScaledVector(polar(1,a),-13)
     outer.box(q.x,q.y,h,2,9,31,red,pilot,a)
     outer.glow(V(q.x,q.y,h+19),87,91,red,.43)
   }
 }
 mains(ctx,mill)
}
