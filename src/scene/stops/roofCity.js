import * as T from 'three'
import {V,up,site,polar,shade,joint,steel,paint,chrome,light,pilot,chase,tau} from './roofMill.js'

const night=0x071423,black=0x040a13,blue=0x163251,frame=0x263e55,steelwork=0x46708b,rim=0x96c6da
const red=0xfd2431,orange=0xff592b,amber=0xffab58,frost=0x83faff,neon=0x0096ed

function mast(b,o,h){
 const {x,y,z}=o
 b.disc(x,y,z+3,9,6,frame,steel,8)
 b.disc(x,y,z+h*.5,3,h,steelwork,steel,8,.9)
 for(const s of [-1,1])b.rod(V(x+s*8,y,z),V(x,y,z+h*.46),1.26,night)
 for(const t of [.42,.66]){
   b.box(x,y,z+h*t,17,3,2,frame)
   b.disc(x-7,y,z+h*t,1.4,14,rim,steel,6)
   b.disc(x+7,y,z+h*t,1.4,14,frame,steel,6)
 }
 b.disc(x,y,z+h,2.8,7,red,pilot,8)
 b.glow(V(x,y,z+h+4),39,41,red,.73)
}

function skyline(ctx,mill,points){
 const b=mill.batch(),{rnd}=ctx
 for(const [u,v,z,w] of points){
   const {x,y}=site(ctx,u,v,z)
   const size=w*(.85+rnd()*.37),h=w*(.65+rnd()*.48)
   // The facade shader lights individual rooms. Cornices, roofs, cooling
   // housings and transmission poles are separate solid geometry.
   b.box(x,y,z-2780,size,h,5560,shade(blue,.55+rnd()*.7),.14)
   if((u+v)%3){
     const i=(u+v)%2?1:-1
     b.box(x+size*.5*i,y,z-63,6,h+5,127,night)
     b.box(x+size*.5*i,y-h*.38,z-222,7,7,442,frame)
     for(let j=0;j<7;j++){
       b.box(x,y,z-27-j*65,size+4,h+4,5,night)
       b.box(x-size*.19,y-h/2-3,z-29-j*65,size*.55,2,2,0x228cd9,chase)
     }
   }
   b.box(x,y,z-8,size+7,h+7,15,night)
   b.box(x,y,z,size-10,h-10,4,frame)
   b.box(x,y,z+1,size-17,h-17,4,night)
   b.box(x-size*.12,y+h*.13,z+9,size*.46,h*.32,17,frame)
   for(let j=0;j<4;j++){
     b.box(x+size*(j*.096-.26),y+h*.13,z+19,size*.074,h*.23,4,night)
   }
   for(const s of [-1,1]){
     b.box(x+s*size*.5,y-h*.5,z-455,5,4,908,black)
     b.box(x+s*size*.5,y-h*.5-3,z-73,1.1,2,145,neon,chase)
   }
   const hue=rnd()>.38?0x48c8ff:0xff3454
   b.box(x,y-h/2-4,z-7,size+6,2,3,hue,light)
   b.box(x+size/2+4,y,z-7,2,h+6,3,hue,light)
   b.glow(V(x,y-h/2-6,z-2),size*1.8,52,hue,.35)
   if(rnd()>.35)mast(b,V(x+size*.27,y+h*.23,z+3),48+rnd()*153)
 }
}

// A lower, faster line dives beneath the landing. This train stays in
// motion when the much larger night express is waiting at the platform.
function shuttle(ctx,mill){
 const narrow=ctx.l.narrow
 const {stage,batch}=mill
 const y=narrow?(ctx.minor.y-ctx.l.cy)/ctx.k:-128
 const path=(narrow?[
   [-1020,y+86,-160],[-425,y+19,-129],[-120,y+6,-144],[297,y-74,-157],[915,y-127,-208]
 ]:[
   [-1340,90,-431],[-898,-4,-376],[-624,y,-332],[-319,-356,-369],[146,-602,-461],[1141,-612,-560]
 ]).map(q=>site(ctx,...q))
 const rail=new T.CatmullRomCurve3(path)
 const len=rail.getLength()
 const at=d=>rail.getPointAt(Math.max(0,Math.min(1,d/len)))
 const across=d=>up.clone().cross(at(d+4).sub(at(d-4))).normalize()
 const step=28
 const b=batch()
 for(let d=0;d<len;d+=step){
   const a=at(d),z=at(d+step)
   b.beam(a,z,42,10,night)
   const tie=across(d)
   b.beam(a.clone().addScaledVector(tie,-17).add(V(0,0,5)),a.clone().addScaledVector(tie,17).add(V(0,0,5)),5,3,frame)
   for(const s of [-1,1]){
     const v=a.clone().addScaledVector(tie,19*s).add(V(0,0,5))
     const w=z.clone().addScaledVector(across(d+step),19*s).add(V(0,0,5))
     b.beam(v,w,1.9,3,frost,chase)
     b.beam(v.clone().addScaledVector(tie,-7*s),w.clone().addScaledVector(across(d+step),-7*s),2,4,steelwork,chrome)
   }
   if(Math.round(d/step)%7===0){
     b.box(a.x,a.y,a.z-700,13,19,1394,night)
     b.beam(a.clone().add(V(0,0,-95)),at(d+56),6,7,frame)
     b.beam(a.clone().add(V(0,0,-95)),at(d-56),6,7,frame)
   }
 }
 const train=[]
 for(let i=0;i<8;i++){
   const car=joint(stage),q=batch(car)
   train.push(car)
   q.bevel(0,0,21,84,33,29,4,steelwork)
   q.box(0,0,37,72,24,3,frame)
   q.box(0,0,39,56,16,3,night)
   for(let j=-4;j<5;j++)q.box(j*5,0,41.1,2.4,13,2,blue,chrome)
   for(const x of [-26,26]){
     q.box(x,0,8,21,26,6,black)
     for(const u of [-6,6])q.rod(V(x+u,-14,9),V(x+u,14,9),4.2,frame,chrome,8)
   }
   for(const s of [-1,1]){
     q.box(0,16.6*s,24,75,1.3,18,black)
     q.box(0,16.8*s,14,77,1.6,2,orange,paint)
     q.box(0,12*s,36.4,77,1.91,1.8,rim,chrome)
     for(let j=-3;j<4;j++)q.box(j*10,17.5*s,24,8,1,11,amber,light)
     q.glow(V(0,s*21,26),99,26,orange,.51)
   }
   if(i===0||i===7){
     const s=i===0?1:-1
     q.bevel(45*s,0,16,22,29,19,4,rim)
     q.block(V(45*s,0,30),V(0,28),V(-14*s,0,12),V(0,0,5),night)
     q.box(56.5*s,0,18,2,22,4,s===1?frost:red,light)
     q.glow(V(59*s,0,19),110,99,s===1?neon:red,.87)
     q.glow(V(59*s,0,19),61,55,s===1?frost:orange,.85)
   }
 }
 return t=>{
   const travel=(t*146+len*.31)%(len+810)
   for(let i=0;i<train.length;i++){
     const car=train[i],d=travel-i*92
     car.visible=d>0&&d<len
     if(car.visible){
       const a=at(d),f=at(d+9).sub(at(d-9))
       car.rotation.z=Math.atan2(f.y,f.x)
       car.position.copy(a)
     }
   }
 }
}

function cooler(mill,node,q,x,y,z,r){
 q.disc(x,y,z+2,r,5,steelwork,steel,20)
 q.disc(x,y,z+5,r-2,4,black,steel,28)
 q.ring(V(x,y,z+8),r-1.7,1.6,rim,chrome,30)
 const rotor=joint(node,V(x,y,z+8)),b=mill.batch(rotor)
 for(let j=0;j<9;j++){
   const a=tau*j/9
   b.quad(polar(4,a),polar(r-4,a+.34),polar(r-5,a+.8,3),polar(4,a+.47,2),steelwork,chrome)
 }
 b.disc(0,0,1,6,5,blue,steel,10)
 b.disc(0,0,4,3,2,orange,paint,8)
 for(let i=0;i<5;i++){
   const a=tau*i/5
   q.rod(V(x,y,z+14),polar(r-1,a,z+12).add(V(x,y)),.62,night)
 }
 q.ring(V(x,y,z+13),r*.72,.51,night,steel,24,0,tau,4)
 return rotor
}

function signTower(ctx,mill){
 const narrow=ctx.l.narrow
 const x=narrow?-ctx.l.cx/ctx.k+117:-688
 const y=narrow?(ctx.minor.y-ctx.l.cy)/ctx.k+2:-61
 const origin=site(ctx,x,y,25)
 const tower=joint(mill.stage,origin)
 if(narrow)tower.scale.setScalar(Math.max(.5,ctx.minor.r/83))
 tower.rotation.z=-.124
 const b=mill.batch(tower)
 b.box(-58,17,-2575,199,263,5140,night,.14)
 b.box(-58,17,-42,201,268,74,blue)
 b.bevel(-58,17,-4,208,268,8,3,frame)
 b.box(-58,17,.5,199,260,2,night)
 b.box(-58,17,1,185,252,2,slate)
 for(let j=0;j<7;j++){
   b.box(-58,-99+j*37,2,183,.95,1,black)
 }
 b.box(44,17,-38,2,260,34,black)
 for(let j=0;j<19;j++){
   b.box(46,-104+j*13,-34,2,10,23,j%4===1?0x6e351d:amber,light)
 }
 b.box(45,17,-8,7,263,7,blue)
 b.box(47,17,-7,4,251,2,neon,light)
 b.bevel(-63,49,13,107,78,24,3,steelwork)
 const fans=[]
 for(const i of [-1,1])fans.push(cooler(mill,tower,b,-63+26*i,49,25,23))
 b.bevel(-66,-41,16,107,83,29,4,frame)
 for(let i=0;i<15;i++){
   b.box(-66,-75+i*5,31,94,2.8,2,night)
 }
 for(let i=0;i<3;i++){
   b.cable([V(-124+i*6,18,4),V(-135+i*5,-18,12),V(-134+i*5,-94,9),V(-97,-104+i*5,10),V(16,-102+i*5,11)],2.25,i===1?steelwork:night,steel,25)
 }
 // A triangular LED wing under a split-flap station clock.
 const blade=joint(tower,V(36,0,27)),s=mill.batch(blade)
 blade.rotation.x=.28
 blade.rotation.z=.066
 b.box(22,0,15,21,175,23,blue)
 for(const i of [-1,1]){
   b.rod(V(0,i*68,1),V(28,i*68,24),2.8,steelwork)
   b.box(32,i*83,22,47,6,10,frame)
 }
 s.bevel(0,0,0,63,181,14,3,steelwork)
 s.box(0,0,8,59,174,4,black)
 s.sign(V(0,43,10.6),V(47),V(0,52),0xddfbff,light,1)
 s.sign(V(0,1,10.6),V(47),V(0,14),amber,light,3)
 s.glow(V(0,43,13),119,120,neon,.33)
 for(const i of [-1,1]){
   s.box(i*29,0,10,2,162,2,neon,chase)
   s.glow(V(i*29,0,12),22,197,neon,.64)
   s.rod(V(i*27,-77,11),V(i*27,-80,13),2.2,red,pilot)
   s.rod(V(i*27,77,11),V(i*27,80,13),2.2,red,pilot)
   for(let j=0;j<3;j++){
     s.beam(V(i*19,-17-j*16,11),V(0,-30-j*16,11),4,2,j===0?amber:frost,chase)
   }
 }
 for(const [u,v,h] of [[-117,122,190],[-92,122,117],[-4,126,161],[-143,-84,117]])mast(b,V(u,v,3),h)
 for(const i of [-1,1]){
   b.rod(V(-147,132*i,9),V(35,132*i,9),1.4,rim,chrome)
   for(let j=0;j<8;j++)b.rod(V(-141+j*25,132*i,-3),V(-141+j*25,132*i,10),1.1,frame)
 }
 const lines=mill.batch()
 tower.updateMatrix()
 const a=V(-117,122,167).applyMatrix4(tower.matrix)
 const z=site(ctx,x-350,y-750,31)
 for(let i=0;i<4;i++){
   const d=V(0,0,-i*9)
   lines.cable([a.clone().add(d),a.clone().lerp(z,.53).add(d).add(V(17,18,-113)),z.clone().add(d)],1.54,black,steel,18)
 }
 return t=>fans.forEach((fan,i)=>fan.rotation.z=t*(i?2.16:3.5))
}
const slate=0x172132

function corner(ctx,mill,side){
 const b=mill.batch(),k=ctx.k
 const x=side*(ctx.l.cx/k-37)
 const y=ctx.l.cy/k+18
 const o=site(ctx,x,y,37)
 b.box(o.x,o.y,o.z-2392,166,164,4779,night,.14)
 b.bevel(o.x,o.y,o.z,176,175,17,4,frame)
 b.box(o.x,o.y,o.z+10,162,164,4,black)
 b.box(o.x,o.y,o.z+13,158,148,7,slate)
 for(let i=0;i<8;i++)b.box(o.x,o.y+63-i*17,o.z+17,141,1.6,1,black)
 for(const i of [-1,1]){
   const u=o.x+i*61
   b.rod(V(u,o.y-63,o.z+26),V(u,o.y+63,o.z+26),4,steelwork,chrome)
   b.rod(V(u,o.y-57,o.z+31),V(u,o.y+57,o.z+31),1.4,amber,light)
 }
 const p=V(o.x-23*side,o.y+20,o.z+18)
 mast(b,p,74)
 b.disc(p.x,p.y,p.z+24,13,17,frame,steel,10)
 b.disc(p.x,p.y,p.z+36,9,11,red,pilot,18)
 b.glow(p.clone().add(V(0,0,43)),111,92,red,.52)
 const anchor=site(ctx,x+side*259,y-276,110)
 for(let i=0;i<4;i++){
   const start=p.clone().add(V(0,0,66-i*12))
   const end=anchor.clone().add(V(0,0,-i*14))
   b.cable([start,start.clone().lerp(end,.47).add(V(0,0,-67-i*13)),end],2.1,black,steel,19)
 }
}

export function city(ctx,mill){
 const {l,k}=ctx,narrow=l.narrow
 const H=l.cy/k,W=l.cx/k,y=(ctx.minor.y-l.cy)/k
 const buildings=narrow?[
   [-W+41,y-96,-272,119],[-W+151,y-133,-409,85],[-W+232,y-55,-306,67],
   [-13,y-30,-431,61],[106,y-84,-288,111],[W-171,y-118,-419,57],[W-27,y+94,-106,172],
   [-W+5,H-214,-219,172],[-W+127,H-248,-295,99],[-118,H-288,-376,90],
   [34,H-238,-249,104],[170,H-277,-437,149],[W-114,H-136,-234,137],[W-14,H-296,-195,137]
 ]:[
   [-858,-218,-398,128],[-694,-344,-226,91],[-640,-249,-377,61],
   [-756,134,-238,89],[-648,182,-426,65],[-691,261,-224,134],[-810,259,-310,86],
   [-560,319,-298,89],[-372,438,-392,74],[-260,362,-378,85],
   [450,376,-445,89],[572,272,-296,96],[612,382,-274,131],[693,312,-420,106],
   [839,158,-325,81],[880,-184,-391,64],[907,-147,-310,102],[858,-432,-290,118],
   [-367,-490,-381,129],[-135,-487,-465,119],[54,-421,-326,93],[262,-531,-204,101],
   [382,-457,-263,108],[491,-506,-279,137],[582,-466,-419,84]
 ]
 skyline(ctx,mill,buildings)
 for(const s of [-1,1])corner(ctx,mill,s)
 const fans=signTower(ctx,mill)
 const shuttleLine=shuttle(ctx,mill)
 return t=>{fans(t);shuttleLine(t)}
}
