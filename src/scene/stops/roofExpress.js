import * as T from 'three'
import {V,up,joint,site,steel,paint,chrome,glass,light,pilot,chase,ramp} from './roofMill.js'

const porcelain=0x9bb4c7,shadow=0x080f1b,navy=0x122443,detail=0x47658c,fire=0xf52b19
const nickel=0x7997aa,blue=0x0077c5,ice=0x86faff,peach=0xffc385
const stride=234

// A cross-section loft, with a shorter roof than keel. The driver looks
// through a curved visor on the upper half of the raked nose.
function cab(b,mill,bodyNode,tail){
 const led=tail?0xff321e:ice
 const lens=tail?0xff9b63:0xf8ffff
 const haze=tail?0xff290a:0x328eff
 const section=[
   [-119,17,18,31],[-116,29,15,37],[-111,37,13,42],[-102,43,12,48],
   [-91,47,12,58],[-73,50,12,76],[-52,52,12,92],[-37,52,12,101],
   [-26,52,12,104],[-10,52,12,105],[84,52,12,105],[102,51,12,103],[109,46,13,96]
 ]
 const loop=([y,w,z,h])=>{
   const line=[[0,z],[.78,z],[.95,z+3],[1,z+9],[1,h-9],[.96,h-5],[.87,h-2],[.65,h],[.35,h+1],[0,h+1]]
   const rev=line.slice(1,-1).reverse().map(([x,z])=>[-x,z])
   return line.concat(rev).map(([u,v])=>V(w*u,y,v))
 }
 const body=section.map(loop)
 for(let j=1;j<body.length;j++){
   const a=body[j-1],d=body[j]
   for(let i=0;i<a.length;i++){
     const n=(i+1)%a.length,index=Math.min(i,a.length-i-1)
     const color=index<3?navy:index>5&&j>9?0x456685:porcelain
     b.quad(a[i],a[n],d[n],d[i],color,paint)
   }
 }
 b.cap(body[0],navy);b.cap(body.at(-1),detail)
 const face=(u,v)=>{
   const y=-107+77*v+u*u*(8-5*v)
   const i=section.findIndex(a=>a[0]>=y)
   const [y0,w0,,h0]=section[i-1],[y1,w1,,h1]=section[i]
   const t=(y-y0)/(y1-y0)
   const w=w0+(w1-w0)*t,h=h0+(h1-h0)*t
   return V(u*(w*.9-6.3*v*v),y,h+1.48-1.65*u*u+.85*Math.sin(Math.PI*v))
 }
 function patch(x0,x1,y0,y1,offset,c,m,n=20,h=10){
   b.skin((x,y)=>{
     const p=face(x0+(x1-x0)*x,y0+(y1-y0)*y)
     p.y-=offset*.58;p.z+=offset*.78
     return p
   },n,h,c,m)
 }
 patch(-1,1,.075,.99,.35,shadow,paint)
 patch(-.961,.961,.13,.942,.76,detail,chrome)
 patch(-.928,.928,.15,.917,1.24,0x07192d,glass)
 patch(-.917,.917,.195,.226,1.75,0x8198b5,glass,18,1)
 patch(-.019,.019,.15,.93,2.68,navy,chrome,2)
 patch(-.88,.88,.85,.88,2.65,0x0c1628,steel,18,1)
 for(const s of [-1,1]){
   patch(s*.48,s*.77,.8,.825,2.7,ice,light,6,1)
   // Twin wipers and the chrome trim that continues along the roof gutters.
   const p=(x,v)=>face(x*s,v).add(V(0,-2.07,2.3))
   const hinge=joint(bodyNode,p(.78,.19))
   hinge.rotation.x=.776
   const arm=joint(hinge),w=mill.batch(arm)
   arm.userData.wiper=s
   w.rod(V(0,0,-1),V(0,0,2),2.38,shadow,steel,10)
   w.rod(V(0,0,1),V(-8*s,28,3),.74,navy,chrome)
   w.rod(V(-8*s,28,3),V(-10*s,30,3),1.19,shadow)
   w.tube([V(-13*s,10,1.1),V(-10*s,30,2),V(-8*s,48,-.24)],1.17,shadow,steel)
   w.tube([V(-13*s,10,2),V(-10*s,30,3.2),V(-8*s,48,.63)],.38,nickel,chrome)
   b.tube([p(.965,.19),p(.977,.51),p(.963,.9),V(39*s,-27,104),V(43*s,-12,104),V(43*s,93,103)],.96,nickel,chrome)
   const shoulder=section.slice(2).map(([y,w,z,h])=>V((w+.26)*s,y,Math.min(h-9,38)))
   const line=shoulder.map(v=>v.clone().add(V(0,0,-5)))
   b.join(shoulder,line,fire,paint,false)
   b.tube(line,.98,navy,steel)
   b.tube(shoulder,.54,0xffc575,light)
   const lamps=[V(s*13,-116.5,36),V(s*24,-114.5,37.2),V(s*33,-110,39),V(s*41,-103,40.5),V(s*45.6,-94,42)]
   b.tube(lamps,4.05,navy,paint,10)
   const strip=lamps.map(v=>v.clone().add(V(1.55*s,-1.8,2.2)))
   b.tube(strip,2.1,led,light,10)
   b.tube(strip.map(v=>v.clone().add(V(.4*s,-.85,1))),1.26,lens,light)
   b.rod(V(s*20,-115.2,35),V(s*20,-119,38.5),3.75,lens,light,14)
   b.glow(V(s*22,-124,45),128,98,haze,.69)
   b.glow(V(s*22,-124,45.4),52,39,tail?0xff4f23:0x8feaff,.82)
   b.glow(V(s*22,-124,46),145,6,tail?0xff5421:0xa7ffff,.59)
   b.beam(V(8*s,-121,23),V(33*s,-116,24),2,2.7,0x102f55)
   b.beam(V(15*s,-122,23),V(30*s,-118,24),1.2,1,led,light)
 }
 b.tube([V(-39,-106,20),V(-30,-115,18),V(-14,-120,17),V(14,-120,17),V(30,-115,18),V(39,-106,20)],2.7,navy)
 b.bevel(0,-119,28,23,5,8,1,shadow)
 for(const x of [-1,1])b.rod(V(0,-122,25),V(8*x,-121.8,30),1.25,0xffb241,light)
 // Cast destination housing on the roof brow, the runner's wing insignia.
 b.block(V(0,-36,106.4),V(37),V(0,7,6),V(0,-4,5),shadow)
 b.sign(V(0,-38.7,109.6),V(31),V(0,6.3,5.5),0xffbc65,light,0)
 b.glow(V(0,-42,112),53,24,0xff780f,.18)
 for(const s of [-1,1]){
   for(let i=0;i<3;i++){
    b.beam(V(s*7,-14+i*4,106.6),V(s*(25-i*5),-6+i*4,106.6),2.3,.65,blue,paint)
   }
 }
 b.disc(0,-11,106.35,6.2,1,blue,paint,20)
 b.disc(0,-11,107,4.5,.5,0xff7450,paint,20)
}

function carriage(mill,node,lead,tail=false){
 const b=mill.batch(node)
 if(lead)cab(b,mill,node,tail)
 else{
   b.bevel(0,0,57,104,218,91,9,porcelain,paint)
   b.bevel(0,0,101,95,216,8,3.9,0x3e5265,paint)
 }
 const a=lead?-28:-101,z=100
 const sideLength=z-a
 for(const s of [-1,1]){
   // Window gaskets, warm interior, seats and mullions.
   b.box(52.25*s,(z+a)/2,69,1.6,sideLength,43,navy,paint)
   b.box(52.6*s,(z+a)/2,90,1.7,sideLength,3,blue,paint)
   b.box(52.5*s,(z+a)/2,46,1.45,sideLength,3,navy,paint)
   const count=lead?4:7
   const step=(sideLength-22)/count
   for(let i=0;i<count;i++){
     const y=a+step*(i+.5)+1
     b.box(53.22*s,y,69,1.2,step-3,29,shadow,paint)
     b.box(53.9*s,y,70,1.2,step-5,23,i===0&&lead?0x4f85ab:i%4===2?0xff9d58:peach,light)
     b.box(54.55*s,y,78,.45,step-6,3,0xffeed7,light)
     b.box(54.7*s,y-2,62,.6,step-9,7,0x5a3531)
     if((i%3||lead)&&i>0){
       const offset=y+Math.sin(i*3.5)*3.1
       const h=66+(i*7)%4
       b.rod(V(55.2*s,offset,h),V(55.35*s,offset,h),3.85,0x342336,steel,10)
       b.box(55.3*s,offset,62,.5,9,5,0x252437)
       b.box(55.3*s,offset+.31,65,.5,4,5,0x342336)
       if(i%2===0)b.box(55.3*s,offset-3,h-.54,.5,2.7,1.42,0x342336)
     }
     b.flare(V(56*s,y,71),V(0,step*2),V(0,0,53),0xff7229,.36)
   }
   for(const i of [0,1]){
     b.box(53.2*s,z-17+10*i,57,1.6,9.5,65,detail)
     b.box(54.2*s,z-17+10*i,68,1.1,6.4,20,peach,light)
   }
   if(lead){
     b.sign(V(s*53.3,-11,30),V(0,-s*17),V(0,0,8),navy,paint,1)
     b.box(53*s,16,29,1.33,24,1.1,detail)
   }
   b.box(53.4*s,(a+z)/2,39,2,sideLength,5,fire,paint)
   b.box(45*s,(a+z)/2,103.1,3,sideLength-4,2.4,navy,chrome)
   b.box(45*s,(a+z)/2,104.55,1.35,sideLength-6,1.45,0x5dcafa,chase)
   b.box(48.8*s,(a+z)/2,19,7,sideLength,15,navy)
   b.box(51.9*s,(a+z)/2,20,3,sideLength-1,1.91,ice,chase)
   b.box(37*s,(a+z)/2,105,2,sideLength,1.9,porcelain,chrome)
 }
 b.bevel(0,0,14,84,203,12,4,shadow)
 for(const y of [-71,71]){
   b.box(0,y,9,79,48,13,shadow)
   for(const j of [-14,14]){
     for(const s of [-1,1]){
       b.rod(V(27*s,y+j,9),V(41*s,y+j,9),10,navy,steel,16)
       b.rod(V(41*s,y+j,9),V(42*s,y+j,9),5,nickel,chrome,12)
     }
   }
 }
 // Corrugated gangway and sprung couplers.
 b.box(0,126,53,69,43,76,shadow)
 for(const y of [109,115,121,127,133,139,145])b.box(0,y,51,79,2,76,navy)
 for(const y of lead?[22,78]:[-74,-18,72]){
   b.box(0,y,105.9,63,43,.5,0x22394e)
   b.bevel(0,y,107,59,39,5,2,navy)
   b.bevel(0,y,110,56,34,5,2,nickel)
   for(const s of [-1,1]){
     b.box(14*s,y,112.65,22,26,1,shadow)
     for(let i=-11;i<12;i+=3.2)b.box(14*s,y+i,113.7,21,1.46,1.3,detail)
   }
   b.box(0,y,113,2.2,30,2.2,porcelain)
   for(const s of [-1,1])for(const j of [-1,1]){
     b.disc(26*s,y+13*j,112.8,1.36,1.21,navy,steel,6)
     b.disc(26*s,y+13*j,113.6,.73,.44,nickel,chrome,6)
   }
   for(const s of [-1,1])b.box(25*s,y-14,113,5,2,2,0xff7163,pilot)
 }
 if(!lead){
   for(const s of [-1,1]){
     b.rod(V(24*s,3,105),V(24*s,3,116),4,shadow)
     b.rod(V(24*s,3,116),V(15*s,42,126),2,fire,paint)
     b.rod(V(15*s,42,126),V(12*s,10,137),1.64,shadow)
     b.rod(V(12*s,10,137),V(12*s,10,141),2,detail)
   }
   b.rod(V(-30,10,141),V(30,10,141),2,chromeColor,chrome)
   b.rod(V(-15,42,126),V(15,42,126),2,shadow)
 }
}
const chromeColor=0x92b6d4

// The running rails are built in the same arclength coordinates as the
// wheelsets. Rigid cars rotate about the chord between their two bogies.
export function express(ctx,mill){
 const {l,k,major}=ctx
 const {stage,batch}=mill
 const narrow=l.narrow
 const scale=narrow?major.r/(109*k):.965
 const x=(major.x-l.cx)/k
 const y=(major.y-l.cy)/k
 const floor=narrow?y-29:0
 const high=-(403+ctx.band/k)
 const route=narrow?[
    [1390,floor+290,-90],[970,floor+170,-105],[x+215,floor+104,-54],
    [x-23,floor+45,1],[x-185,floor+39,4],[-165,floor+97,-3],[-887,floor+115,-23]
 ]:[
    [-1330,high-116,-234],[-420,high-56,-213],[110,high-7,-197],[445,high,-181],
    [624,high+42,-162],[674,-246,-145],[639,-139,-126],
    [621,-56,-114],[672,y+31,-85],[770,y+202,-57],[785,442,-32],[1040,927,-2]
 ]
 const pts=route.map(([x,y,z])=>site(ctx,x,y,z))
 if(narrow)pts.reverse()
 const path=new T.CatmullRomCurve3(pts)
 path.arcLengthDivisions=920
 const length=path.getLength()
 const at=d=>path.getPointAt(Math.min(.99999,Math.max(.00001,d/length)))
 const axis=d=>at(d+1).sub(at(d-1)).normalize()
 const across=d=>up.clone().cross(axis(d)).normalize()
 const place=(d,u,z)=>at(d).addScaledVector(across(d),u*scale).addScaledVector(up,z*scale)
 const focus=pts[narrow?3:8]
 let stop=0,dist=Infinity
 for(let i=0;i<length;i+=2){
   const r=at(i).distanceToSquared(focus)
   if(r<dist){dist=r;stop=i}
 }
 const bed=batch()
 const count=Math.ceil(length/26)
 for(let i=0;i<count;i++){
   const a=length*i/count,b=length*(i+1)/count
   bed.beam(place(a,0,-17),place(b,0,-17),126*scale,19*scale,navy)
   bed.beam(place(a,-57,-7),place(a,57,-7),9*scale,6*scale,0x253955)
   for(const s of [-1,1]){
     bed.beam(place(a,33*s,-2),place(b,33*s,-2),5.4*scale,6*scale,0x577388,chrome)
     bed.beam(place(a,61*s,-14),place(b,61*s,-14),7*scale,26*scale,steelBlue)
     bed.beam(place(a,64*s,-2),place(b,64*s,-2),6*scale,4*scale,blue,paint)
     bed.beam(place(a,64*s,.3),place(b,64*s,.3),3*scale,1.8*scale,ice,chase)
     if(i%3===0)bed.glow(place(a,64*s,2),42,94,0x099bff,.41)
     if(i%4===0){
       bed.beam(place(a,62*s,-16),place(a,62*s,5),8,9,detail)
       bed.rod(place(a,62*s,5),place(a,62*s,9),3.2,shadow)
       bed.rod(place(a,62*s,9),place(a,62*s,11),2.1,peach,light)
       bed.glow(place(a,62*s,12),24,20,0xff7525,.48)
     }
   }
   if(i%10===0){
     const base=place(a,0,-210)
     bed.box(base.x,base.y,base.z-2070,17,29,4496,0x0a1321)
     bed.box(base.x-8,base.y-11,base.z-2070,3,4,4492,0x254263)
     for(let h=0;h<12;h++){
       bed.box(base.x,base.y,base.z-82*h,23,34,6,steelBlue)
       bed.box(base.x,base.y-17,base.z-82*h,17,2,2,fire,pilot)
     }
     for(const s of [-1,1]){
       bed.beam(place(a,53*s,-22),base,10,9,0x1c3148)
       bed.beam(place(a,59*s,-31),place(a,0,-127),5,8,fire)
     }
   }
 }
 const line=joint(stage)
 const bodies=[]
 for(let i=0;i<3;i++){
   const part=joint(line)
   carriage(mill,part,i!==1,i===2)
   part.scale.setScalar(scale)
   bodies.push(part)
 }
 const swing=joint(stage)
 const lamp=joint(swing,V(0,-130,52))
 ctx.relay(lamp,46,29,23,0x6beaff,2.8)
 ctx.relay(joint(swing,V(0,0,74)),52,107,41,0xbadfff,.93)
 mill.weld()
 // One gangway and carriage drawing is shared along the full train.
 const fleet=Array.from({length:Math.ceil(length/(stride*scale*8))*8},(_,i)=>{
   if(i<2)return bodies[i]
   if(i===5)return bodies[2]
   const clone=bodies[i%8===0?0:i%8===5?2:1].clone()
   line.add(clone)
   return clone
 })
 const wipers=[]
 line.traverse(o=>{if(o.userData.wiper)wipers.push(o)})
 const run=8*stride*scale
 const flare=batch(swing)
 for(const s of [-1,1]){
   flare.glow(V(22*s,-199,18),69,212,0x71afff,.33)
   flare.glow(V(22*s,-230,24),119,296,0x258dff,.3)
 }
 const spark=joint(swing,V(-47,-76,8)),burst=batch(spark)
 for(let i=0;i<39;i++){
   const a=ctx.rnd()*.71+.25
   const v=V(-.16-ctx.rnd()*.26,a,.36+ctx.rnd()*.89).normalize()
   const d=3+ctx.rnd()*85
   burst.beam(v.clone().multiplyScalar(d),v.clone().multiplyScalar(d+ctx.rnd()*17),.74,.75,i%3===0?0xff7136:0xffdc9e,light)
 }
 burst.glow(V(0,0,7),94,111,0xff6514,.95)
 burst.glow(V(0,0,7),57,56,0xffc25c,.9)
 swing.scale.setScalar(scale)
 return (t,a,event)=>{
   const depart=ramp(a,.17,4.27)
   const cycle=t-32*Math.floor(t/32)
   const auto=ramp(cycle,26,31)
   const enter=event.name==='arrival'?1-ramp(event.age,0,1.42):0
   const slide=run*((depart+auto)%1)-enter*11*scale
   const stroke=Math.pow(.5+.5*Math.sin(3.03*t),1.58)
   for(const arm of wipers)arm.rotation.z=arm.userData.wiper*(-.097+.49*stroke)
   const nose=slide>run*.57?8%fleet.length:0
   for(let i=0;i<fleet.length;i++){
     const car=fleet[i]
     let d=stop-i*stride*scale+slide
     const loop=fleet.length*stride*scale
     d=((d%loop)+loop)%loop
     car.visible=d<length-5&&i%8<6
     if(!car.visible)continue
     const front=at(d+71*scale),tail=at(d-71*scale)
     const ca=axis(d+114*scale),cb=axis(d-114*scale)
     car.scale.y=scale*(1-.19*ramp(1-ca.dot(cb),.012,.34))
     const v=tail.clone().sub(front).normalize(),u=v.clone().cross(up).normalize()
     const normal=u.clone().cross(v)
     car.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,normal))
     car.position.copy(front).lerp(tail,.5)
     car.rotateY(.011*Math.sin(2.9*t+i%8)+.035*Math.sin(d*.015))
     if(i%8===5)car.rotateZ(Math.PI)
     car.position.z+=.92*Math.sin(2.75*t-i%8)
   }
   const car=fleet[nose].visible?fleet[nose]:fleet[8%fleet.length]
   swing.visible=car.visible
   swing.scale.y=car.scale.y
   swing.position.copy(car.position)
   swing.quaternion.copy(car.quaternion)
   if(!car.visible)swing.position.z=-2200
   const pulse=a<1?a:cycle-26
   spark.visible=pulse>.11&&pulse<.77
   if(spark.visible){
     spark.scale.setScalar(.08+.87*Math.sin(Math.PI*(pulse-.11)/.66))
     spark.rotation.x=.41*Math.cos(21*pulse)-.14
   }
   return lamp
 }
}
const steelBlue=0x284768
