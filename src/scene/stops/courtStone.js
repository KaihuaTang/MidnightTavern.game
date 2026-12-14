import {tau,sin,cos,abs,max,min,add,sub,unit,mul,mix,blend,ring,samples,tint,tone} from './oceanCourtKit.js'
export const ash=0x616280,shale=0x343150,night=0x23223f,marble=0xd4c4d6,white=0xf1dfd5,
 cream=0xffebcc,gold=0xd19351,bronze=0x986144,jade=0x6bffdc
const pi=Math.PI
const mean=path=>mul(path.reduce(add,[0,0,0]),1/path.length)
// Broken stone courses taper appreciably at depth. Top normals are split at
// the chipped edges, so even a two-unit sliver catches the moonlight.
export function block(b,path,depth,color,bevel=2,drop=.05){
 const p=mean(path)
 const internal=path.map(v=>blend(v,p,min(.23,bevel/max(1,Math.hypot(...sub(v,p))))))
 const cave=path.map(v=>add(v,[0,0,-bevel]))
 const base=path.map(v=>add(blend(v,p,drop),[0,0,-depth]))
 for(let i=0;i<path.length;i++){
   const j=(i+1)%path.length
   b.face(p,internal[i],internal[j],color,2)
   b.patch(1,1,(u,v)=>(v?cave:internal)[u?j:i],(u,v)=>tint(color,v?.72:1.16),2)
   b.patch(1,1,(u,v)=>(v?base:cave)[u?j:i],(u,v)=>tint(color,v?.16:.7),2)
 }
}
export function flag(b,o,rx,ry,depth,col,angle=0,bevel=1.8){
 const c=cos(angle),s=sin(angle)
 const outline=[[-rx,-ry],[-rx,ry],[rx,ry],[rx,-ry]]
 block(b,outline.map(([x,y])=>add(o,[x*c-y*s,y*c+x*s,0])),depth,col,bevel)
}
export function shard(b,o,r,h,c,rnd,n=7){
 const cloud=Array.from({length:n},(_,i)=>add(o,ring(tau*(i+.38*rnd())/n,r*(.71+rnd()*.37),r*(rnd()-.52)*.56)))
 block(b,cloud,h,c,min(2.4,.17*r),.63)
}
export function islet(b,o,r,h,rnd,tier=0){
 const sides=tier?13:9
 const outline=Array.from({length:sides},(_,i)=>add(o,ring((i+.19*rnd())*tau/sides,r*(.87+rnd()*.23))))
 block(b,outline,h*.84,tier?ash:0x817ba8,4,.83)
 for(let j=0;j<sides;j++){
   let p=blend(o,outline[j],.89)
   const angle=(j+rnd())*tau/sides
   shard(b,add(p,[0,0,-r*.07]),r*(rnd()*.16+.23),h*(.29+.61*rnd()),tint(ash,.74+rnd()*.64),rnd)
   shard(b,add(p,ring(angle,r*.19,-r*.23)),r*(.13+.11*rnd()),h*(.32+.31*rnd()),tint(ash,.36+rnd()*.35),rnd)
   if(tier)shard(b,add(p,ring(angle,r*.37,-h*.54)),r*(.053+.09*rnd()),r*(.1+.24*rnd()),0x59577b,rnd,6)
 }
}
export function altar(b,o,r,n=12){
 const polygon=(radius,h)=>Array.from({length:n},(_,j)=>add(o,ring(tau*j/n,radius*r,h)))
 block(b,polygon(1,-15),29,ash,2.3,.01)
 block(b,polygon(.971,-10),11,gold,1.8,.01)
 block(b,polygon(.937,-3),9,marble,2,.03)
 block(b,polygon(.91,0),5,0xaea2bf,1.4,.01)
 b.loop(o,r*.8,1.12,gold,.86,36,5)
}
export function pillar(b,o,r,height,rnd,broken=false,angle=0){
 const scale=r/26
 const point=(x,y,z)=>add(o,[scale*(x*cos(angle)-y*sin(angle)),scale*(x*sin(angle)+y*cos(angle)),z])
 const lift=z=>add(o,[0,0,z])
 const ringBand=(t,w,c)=>b.loop(lift(t),w*scale,1.66*scale,c,.84,28,5)
 flag(b,lift(6),1.52*r,1.52*r,16,ash,angle)
 flag(b,lift(12),1.38*r,1.38*r,8,marble,angle)
 b.turn(lift(11),[[r*1.32,0],[r*1.32,4],[r*1.16,8],[r*1.15,14],[r*1.24,15],[r*1.23,19],[r,23]],(u,v)=>tone(ash,marble,v),2,28)
 ringBand(19,30,gold)
 const split=broken?21:0
 const chip=Array.from({length:12},()=>rnd())
 function shaft(u,v){
   const a=tau*u,i=Math.round(12*u)%12
   const fluting=.954+.061*cos(12*a)
   const y=height-38+(chip[i]-.4)*split
   return add(o,ring(a,r*fluting*(1-.139*v+.054*sin(pi*v)),mix(32,y,v)))
 }
 b.patch(48,3,shaft,(u,v)=>tint(tone(ash,marble,sin(pi*v)**.45),.901+.17*cos(12*tau*u)),2,true)
 if(broken){
   const p=lift(height-38)
   for(let i=0;i<48;i++)b.face(shaft(i/48,1),shaft((i+1)/48,1),p,tint(ash,.72+.39*rnd()),2)
   for(let j=0;j<5;j++)shard(b,add(p,ring(tau*rnd(),rnd()*r*.8)),r*.26,8,tint(marble,.45+rnd()*.4),rnd)
   return
 }
 const h=height
 b.turn(lift(h-42),[[r*.89,0],[r*.89,4],[r*.99,6],[r*1.03,10],[r*.97,14],[r*1.07,23],[r*1.27,27],[r*1.31,31]],(u,v)=>tone(marble,ash,abs(sin(v*6))*.72),2,28)
 ringBand(h-35,25.3,gold)
 for(let s of [-1,1]){
   const p=point(23*s,-23,h-15)
   b.orb(p,[12*scale,8*scale,12*scale],marble,2,12,7)
   b.tube(samples(24,t=>point(s*(23+cos(10.6*t)*(11-10*t)),-31,h-15+scale*sin(10.6*t)*(11-10*t))),1.61*scale,0xa08a8d,2,5)
 }
 flag(b,lift(h-5),1.4*r,1.4*r,10,marble,angle)
 flag(b,lift(h),1.49*r,1.49*r,6,white,angle)
}
export function vault(b,o,dir,span,height,r,w,c){
 const point=(t,l,s)=>add(o,add(mul(dir,span*.5-cos(t*pi)*(span*.5+l)),[-s*dir[1],s*dir[0],height+sin(t*pi)*(r+l)]))
 for(let i=0;i<13;i++){
    const f=(i+.02)/13,e=(i+.98)/13
    const lower=i===6?-6:0,upper=i===6?26:18
    for(let side of [-w,w]){
      b.patch(2,1,(u,v)=>point(mix(f,e,u),v?upper:lower,side),(u,v)=>tint(c,v?.93:.61),2)
    }
    for(let y of [lower,upper])b.patch(2,1,(u,v)=>point(mix(f,e,u),y,v?w:-w),tint(c,y>0?1:.49),2)
 }
 b.tube(samples(32,t=>point(t,5,-w)),1.8,gold,.82)
 b.tube(samples(32,t=>point(t,16,-w)),2.1,c,2)
}
// This is a fractured terrace, with separate return stones at each break.
export function terrace(ctx,kit){
 const {world,batch,xy}=kit,{l,slab,band,k,combat,rnd,glow}=ctx,n=l.narrow
 const top=n?-(combat?304+.48*band:202+band+l.shopH*.5)/k:combat?-282-.62*band/k:-321-band/k
 const front=n?(combat?271+band*.4:147)/k:combat?277+.62*band/k:163
 const w=n?463:562
 const b=batch(world,'The broken terrace',9)
 const sideL=[[0,0],[73,8],[119,24],[167,31],[223,21],[271,1],[315,-4],[361,7],[415,18],[488,19],[520,5],[562,2]]
 const sideF=[[0,45],[55,48],[109,37],[145,30],[174,16],[215,7],[290,5],[312,15],[372,18],[434,36],[496,18],[528,7],[562,5]]
 const far=sideL.map(([x,y])=>[w*x/562,top-y])
 const near=sideF.map(([x,y])=>[w*x/562,front+y*(n?.56:1)])
 const contour=[...far.slice(1).reverse().map(([x,y])=>[-x,y]),...far]
 const east=[[0,0],[.062,15],[.124,2],[.24,6],[.29,9],[.38,2],[.46,1],[.619,8],[.71,2],[.78,4],[.82,18],[.949,9],[1,0]]
 for(const [a,x] of east.slice(1,-1))contour.push([w+x,mix(top,front,a)])
 contour.push(...near.slice().reverse(),...near.slice(1).map(([x,y])=>[-x,y]))
 for(const [a,x] of east.slice(1,-1).reverse())contour.push([-w-x*1.52,mix(top,front,a)])
 slab(contour)
 const edge=contour.map(([x,y])=>xy(x,y))
 for(let j=0;j<edge.length;j++){
   const a=edge[j],c=edge[(j+1)%edge.length],mid=blend(a,c,.5),dir=unit(sub(c,a)),normal=[-dir[1],dir[0],0]
   const distance=Math.hypot(...sub(c,a)),steps=max(1,Math.ceil(distance/63))
   const width=4+rnd()*16
   for(let i=0;i<steps;i++){
     const pt=(t,w,z)=>add(add(blend(a,c,(i+t)/steps),mul(normal,w)),[0,0,z])
     const raise=-1-rnd()*2.61,drop=73+rnd()*83
     const rim=width*(.73+rnd()*.56)
     const col=tone(0x565375,0xa69bb4,rnd()*.77)
     const outline=[pt(.02,-14,raise),pt(.98,-14,raise),pt(.99,rim*.58,raise),pt(.91,rim,raise),pt(.34,rim*.9,raise),pt(.01,rim*.65,raise)]
     block(b,outline,drop,tint(col,.77),2.23,.3)
     if(rnd()>.42)block(b,outline.map(v=>add(v,mul(normal,3))),14+rnd()*18,col,2.1)
     b.rod(pt(.02,0,-2.6),pt(1.02,0,-2.6),2.68,bronze,.84)
     if(rnd()>.31){
       b.rod(pt(0,-2,.48),pt(.96,-2,.48),.75,gold,.77,5)
       b.gem(pt(.09,-2,.74),1.91,1.97,1.42,cream,.83,5)
     }
     if(rnd()<.42){
       const o=pt(.57,rim*.65,raise+1.3)
       shard(b,o,4+rnd()*9,23,col,rnd,5)
     }
   }
   b.patch(1,1,(u,v)=>add(u?c:a,[0,0,-.14-v*119]),(u,v)=>tone(ash,night,v),2)
 }
 // Inlaid olive fronds, with the empty gaps of missing metalwork.
 for(const s of [-1,1]){
   for(let j=0;j<2;j++){
     const arc=t=>xy(s*(44+t*414),front+11-16*sin(t*pi)+5*cos(2*pi*t)-j*4.9,.91)
     b.tube(samples(41,arc),j?.5:.85,j?0x775147:0xac7356,.81,5)
   }
   for(let j=0;j<13;j++){
     const t=j/12,x=45+t*383
     const y=front+8-16*sin(t*pi)+5*cos(2*pi*t)
     const o=xy(x*s,y,.95)
     for(const a of [-1,1])b.patch(2,5,(u,v)=>add(o,[s*v*26,a*(8*v+sin(v*pi)*(6*u-1.8)),(.16+.42*sin(u*pi))*sin(v*pi)]),
       (u,v)=>tone(0x654146,0xd9b477,v*.4+sin(u*pi)*.26),.75)
   }
   for(let j=0;j<3;j++){
     const p=xy(s*(w+rnd()*8),mix(top+27,front-4,rnd()),1.1)
     glow(world,...p,53,91,0x170d29,.54,false)
   }
 }
 b.make()
 return {top,front,w}
}
