// The conductor's arms. A shoulder lives inside the opening in the cat's
// face. Curvature, muscle tension and roll travel down each separate spine.
// The fixed points below are composition guides in counter coordinates.
// The two renderers share the same joints, suckers and acting.
import {clamp,mix,smooth} from './actors.js'
const {PI,hypot,cos,sin,exp,atan2}=Math
const plans=[
 // The short arm has two contacts on the ticket. It can flex between them.
 {root:[-.51,.09],tug:[-11,5],r:27,when:.374,end:.938,n:226,eye:[.231,.844],mouth:[.091],nodes:[]},
 {root:[-.18,-.542],tug:[-3,-15],r:24,when:.407,end:.987,n:147,eye:[.305,.689],mouth:[.465],nodes:[
  [1307,481,583],[1228,413,497],[1118,361,477],[1136,288,450],
  [1229,201,419],[1187,117,355],[1110,118,310]
 ],coil:[79,3.01,-1,9.7,.97]},
 {root:[.314,-.38],tug:[11,2],r:21.1,when:.343,end:.863,n:129,eye:[.345],mouth:[.612],nodes:[
  [1384,523,570],[1426,447,421],[1541,464,291],[1581,413,196],
  [1530,343,143],[1498,294,149],[1500,236,155]
 ],coil:[42,-1.37,1,8.9,1.16]},
 {root:[-.074,1.058],tug:[9,-1],r:30,when:.354,end:.825,n:142,eye:[.389,.772],mouth:[.563],nodes:[
  [1343,638,615],[1331,712,670],[1222,801,714],[1100,776,738]
 ],coil:[72,3.48,1,10.8,.94]},
 {root:[.527,.16],tug:[-2,17],r:22.9,when:.396,end:.834,n:118,eye:[.344],mouth:[.185,.63],nodes:[
  [1420,581,582],[1456,623,568],[1510,515,586],[1581,553,596],[1581,657,652],
  [1562,690,712],[1517,716,726]
 ],coil:[49,2.57,-1,9.48,1.02]},
 {root:[-.265,.593],tug:[-13,-4],r:24.4,when:.423,end:.998,n:179,eye:[.454,.733],mouth:[.204,.596],nodes:[
  [1279,610,552],[1252,724,481],[1147,709,417],[1008,616,370],
  [940,550,342],[845,565,328],[820,663,396],[772,699,412],[708,678,438]
 ],coil:[83,3.36,1,10.5,.94]},
 {root:[.131,-.779],tug:[-3,8],r:15.1,when:.461,end:.923,n:106,eye:[.354],mouth:[.632],nodes:[
  [1356,475,571],[1339,418,509],[1254,433,472],[1182,367,430],[1207,320,360],
  [1252,279,315],[1265,241,289]
 ],coil:[39,-1.47,-1,8.5,.93]},
 {root:[.248,.722],tug:[2,-10],r:17.6,when:.474,end:.89,n:142,eye:[.506],mouth:[.289],nodes:[
  [1374,595,644],[1462,651,719],[1461,739,762],[1391,779,808],[1340,793,826]
 ],coil:[45,3.13,1,10.6,.94]}
]
const bindings=[
  [.267,.312,78],[.148,.257,49],[.017,.213,36],[-.406,.162,38],[-.579,.105,31],
  [-.633,.053,-2],[-.568,.012,-51],[-.218,-.026,-59],[.24,-.09,-59],[.55,-.151,-45],
  [.599,-.199,1],[.53,-.228,41],[.33,-.237,35],[.009,-.207,33],[-.281,-.216,34],
  [-.422,-.271,36],[-.384,-.375,38],[-.241,-.386,41],[-.177,-.324,42],
  [-.242,-.279,41],[-.301,-.314,40]
]
function wrap(slot,q){
 const c=cos(slot.rot),s=sin(slot.rot),t=q.time
 const tension=q.pressure*4,loosen=1-q.grip
 return [[1255+q.fx*4+q.pressure*3,584+tension,550],
    [1221+q.fx*3,604+tension,475],...bindings.map(([a,b,z],j)=>{
   const tip=smooth(j,13,20)
   // The suckers hold the two edges. Ripples can still travel between them.
   const side=(1-smooth(Math.abs(a),.25,.575))*(2.7+loosen*9)
   const flex=sin(j*1.118-t*2.25+.89*sin(t+.44*j))*side
   const x=slot.w*a+tip*(7.3*cos(t*2.1)+7.5*sin(j*.7-t*1.84))
   const y=slot.h*b+flex+tip*8*sin(t*2.95-j*.51)
   return [slot.x+c*x+s*y,slot.y-s*x+c*y,slot.z+z+tip*1.6*cos(t*3.1)]
 })]
}
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],.51*(a[2]-b[2]))
// A roll starts on the last tangent and becomes tighter towards the tip.
// Integrating direction (instead of moving the tip on a circle) keeps
// the unrolling section joined to the preceding curve at any angle.
function freeGuide(plan,i,q){
 const t=q.time,phase=t*(.75+i*.053)+i*2.637
 const {nodes,coil:[size,angle,sign,turns,aspect]}=plan
 const points=nodes.map(([x,y,z],j)=>{
   const v=(j+1)/nodes.length
   const wave=phase*1.36-v*5.375
   const force=(.36+.64*v)*smooth(v,0,.41)*(i===2?.65:1)
   return [x+force*(sin(wave)*17+cos(wave*.78+2.3*i)*8+q.fx*17*v),
    y+force*(cos(wave*.88)*14-12*q.fy*v+5.6*sin(t*1.29+i)),
    z+force*(11*sin(wave)+5*sin(wave*1.76))]
 })
 const limit=Math.min(1,size/70)
 const curl=sin(phase*1.46-5.91)+.41*sin(t*2.15+i*3.1)
 const wind=turns+2.36*curl+.86*q.guard
 const launch=angle+.24*sin(phase*1.72-6.4)+.084*q.fx
 const radius=size*(1-.116*curl)
 const fall=.19+.021*sin(phase*.89)+.014*curl
 const step=wind/29
 let [x,y,z]=points.at(-1)
 for(let j=1;j<=29;j++){
   const a=step*(j-.5)
   const d=step*radius*exp(-fall*a)
   const theta=launch+sign*a
   x+=cos(theta)*d
   y+=sin(theta)*d*aspect
   z+=d*(.105*limit+.23*cos(theta+phase*.71))
   points.push([x,y,z])
 }
 return points
}
// A cubic B-spline has continuous curvature at guide points. Subdivide it
// first and resample by distance so a ring of skin cannot jump a joint.
function spine(points){
 const list=[points[0]],distance=[0]
 const last=points.length-1
 for(let j=-1;j<=last;j++){
    const a=points[Math.max(0,j-1)],b=points[Math.max(0,j)]
    const c=points[Math.min(last,j+1)],d=points[Math.min(last,j+2)]
    const n=clamp(Math.ceil(dist(b,c)/11),3,16)
    for(let k=1;k<=n;k++){
       const u=k/n,v=1-u,aa=v*v*v/6,dd=u*u*u/6,bb=(4-6*u*u+3*u*u*u)/6,cc=1-aa-bb-dd
       const q=[a[0]*aa+b[0]*bb+c[0]*cc+d[0]*dd,
                 a[1]*aa+b[1]*bb+c[1]*cc+d[1]*dd,
                 a[2]*aa+b[2]*bb+c[2]*cc+d[2]*dd]
       const len=dist(list.at(-1),q)
       if(len<.002)continue
       distance.push(distance.at(-1)+len);list.push(q)
    }
 }
 return {list,distance,length:distance.at(-1)}
}
export const kinks=plans.map(({n})=>n)
export function emptyArms(){
 return plans.map(({n},i)=>({i,path:Array.from({length:n+1},()=>({})),eyes:[],mouths:[],cups:[],live:false}))
}

// Bend propagation. Rotate each differential of the guide curve, preserving
// its length. A longer, slower component steers a searching arm. The smaller
// roll follows the advancing shoulder like a loop travelling down a rope.
// There is no per-frame state, so the same instant can be reproduced on film.
function bend(path,i,q,guide,grow,plan){
 const {list,distance,length}=guide,{r,n,eye,mouth}=plan
 const visible=length*grow,t=q.time,flex=smooth(grow,.015,.54)
 const initial=smooth(visible,.6,i===0?90:67)
 const phase=t*(1.58+.074*i)+i*2.439
 const strength=i===2?.67:i===7?.86:i===6?.78:1
 const side=i%2?-1:1
 const flow=sin(grow*PI)*smooth(visible,29,155)
 const step=visible/n
 let pos=1,priorX=0,priorY=0,dx=0,dy=0
 for(let j=0;j<=n;j++){
    // Concentrate joints near the closing spiral. Its final radius can
    // be smaller than a sucker on the shoulder.
    const w=j/n,h=w+.824*w*w*(1-w),L=h*visible,s=h*grow
    const p=path[j],damp=1-exp(-step*(1+.824*w*(2-3*w))/116)
    while(pos<list.length-1&&L>distance[pos])pos++
    const u=clamp((L-distance[pos-1])/(distance[pos]-distance[pos-1]))
    const a=list[pos-1],b=list[pos]
    const x=mix(a[0],b[0],u),y=mix(a[1],b[1],u),z=mix(a[2],b[2],u)
    const free=i!==0?1:1-smooth(s,.055,.163)
    const base=smooth(L,19,104)
    const wave=phase-.017*L
    const roll=phase*1.53-L*.031+i*.71
    const secondary=sin(roll+.54*cos(.85*wave))
    const front=1-smooth(visible-L,0,Math.min(159,visible*.7))
    const arch=exp(-(((visible-L-88)/86)**2))
    const loose=base*free*strength
    const twist=loose*((.295*sin(wave+.32*cos(roll))+.136*secondary)*(.51+.49*flex)
       +flow*side*(2.24*front-.76*arch)+.16*q.guard*cos(.025*L-1.1*i))
    if(j){
       const sx=x-priorX,sy=y-priorY,A=cos(twist)-1,B=sin(twist)
       dx=(dx+sx*A-sy*B)*(1-damp)
       dy=(dy+sx*B+sy*A)*(1-damp)
    }
    priorX=x;priorY=y
    const recoil=loose*(q.guard*(10*sin(2*s+1.28*i)-4)+q.pressure*(4.6+7.5*cos(8*s-.89*i)))
    p.x=x+free*dx+recoil
    p.y=y+free*dy+recoil*.64
    p.z=z+loose*(11.1*sin(wave*.82)+9.5*secondary+14*front*flow)+recoil
    p.dist=L;p.u=s
    const breathe=.056*sin(phase*1.2-.028*L)+.038*secondary
    const tube=r*initial*(.71+.29*flex)*(1+breathe)*(1-.43*s-.39*s*s)
    // A slight bulge under each living sucker. The softness of the tissue
    // varies locally, and thins as the bend rolls away from the body.
    let bulb=0
    for(const v of eye)bulb=Math.max(bulb,exp(-(((s-v)*length/22)**2))*(v>.6?.37:.24))
    for(const v of mouth)bulb=Math.max(bulb,exp(-(((s-v)*length/23)**2))*.22)
    p.r=(.77+tube*(1+bulb+.10*flow*arch))*
     (.093+.907*Math.sqrt(1-smooth(h,mix(.75,.884,grow),1)))*(.41+.59*smooth(L,5,124))
    p.roll=.61*sin(1.18*t-.012*L+3.9*i)+.34*cos(5.8*s+2.64*i)+i*.38
    p.twist=.69*sin(.87*phase-.009*L)+.54*cos(.72*phase-.0058*L+i)+.23*secondary
    // Flatten the ventral pad where it holds the front of the ticket.
    p.seal=i===0?smooth(s,.136,.182)*(1-smooth(s,.329,.401))*smooth(q.grip,.38,.98):0
 }
}
function naturalSuckers(arm,plan,q,grow,length){
 const {path,i,eyes,mouths,cups}=arm,{n}=plan
 const t=q.time
 const sample=at=>{
    let lo=0,hi=n
    while(lo+1<hi){
       const k=(lo+hi)>>1
       if(path[k].u>at)hi=k
       else lo=k
    }
    const p=path[lo],b=path[hi],f=clamp((at-p.u)/(b.u-p.u),0,.99999)
    const idx=lo+f
    const x=mix(p.x,b.x,f),y=mix(p.y,b.y,f),z=mix(p.z,b.z,f)
    const r=mix(p.r,b.r,f),twist=mix(p.twist,b.twist,f),seal=mix(p.seal,b.seal,f)
    const a=path[Math.max(0,(idx|0)-1)],c=path[Math.min(n,(idx|0)+2)]
    const angle=atan2(c.y-a.y,c.x-a.x)
    return {idx,x,y,z,r,angle,twist,seal}
 }
 // Large disks alternate between ocular and feeding organs. They have
 // their own blink, muscular aperture and catchlight.
 for(const isMouth of [false,true])for(const at of isMouth?plan.mouth:plan.eye){
    if(at>grow-.008)continue
    const {idx,x,y,r,angle,twist,z}=sample(at)
    const roll=.22*sin(t*.92+at*6+i)*cos(twist)
    const u=x-sin(angle)*r*roll,v=y+cos(angle)*r*roll
    const phase=t*(1.35+i*.069)+i*.97+at*41.7
    const blink=sin(phase+.31*sin(phase*.71))
    const speed=.26*sin(t*3.59+at*13)+.13*sin(5.93*t-3.13*i)
    const taste=sin(phase*1.74+cos(phase*1.33)*.47)
    const attentive=1-smooth(hypot(q.px-u,q.py-v),20,155)
    const lick=mix(smooth(taste,-.87,.94),.99,.62*attentive+.28*q.pressure)
    let front=z+r*1.1+2
    for(let k=Math.max(0,Math.floor(idx)-10);k<=Math.min(n,Math.floor(idx)+10);k++){
       const a=path[k]
       if(hypot(u-a.x,v-a.y)<r*1.43)front=Math.max(front,a.z+a.r+1.5)
    }
    const e={x:u,y:v,z:front,at,idx,mouth:isMouth,
       size:r*(isMouth?.795+.09*lick:at>.6?.925:.874)*smooth(grow-at,.006,.058),
       open:isMouth?.16+.84*lick:1-.972*smooth(blink,.977,.998),
       dx:.335*Math.tanh((q.px-u)/157)+speed*.39,
       dy:.296*Math.tanh((q.py-v)/142)+.066*sin(3.23*t+i+at*20),
       tilt:.29*sin(i*4+at*18+t*.79)+roll*.64,
       azure:i===6||i===3&&at>.5||i===2||i===0&&at>.5}
    if(isMouth)mouths.push(e)
    else eyes.push(e)
 }
 // Two staggered rows, spaced in rest length. Retraction never makes
 // the cups drift along the skin. Leave room in both rows for each organ.
 const nominal=[1220,889,685,646,632,1084,512,464][i]
 let unit=51/nominal
 let serial=0
 while(unit<grow-.001){
    const span=(plan.r*1.025*(1-.43*unit-.39*unit*unit)+1.3)/nominal
    for(let row=0;row<2;row++){
       const at=unit+span*row*.21
       if(at>=grow-.001)continue
       const {idx,x,y,z,r,angle,twist,seal}=sample(at)
       if(r<2.28)continue
       let clearance=1
       for(const living of [eyes,mouths])for(const eye of living){
          const d=Math.abs(at-eye.at)*length
          clearance=Math.min(clearance,smooth(d,eye.size*.88,eye.size+r*.72))
       }
       const size=r*(row?.404:.458)*(1+.033*sin(serial*7.36+i+row))*clearance*smooth(at*length,38,83)
       if(size<.49)continue
       const turn=twist+(.49-row*.95)+.093*sin(1.47*t-.58*serial+1.78*i)
       cups.push({idx,x,y,z,r,angle,turn,size,seal})
    }
    unit+=span;serial++
 }
}
export function poseArms(arms,q,slots,rootOf){
 let live=false
 for(let i=0;i<plans.length;i++){
   const plan=plans[i],{root,when,end,tug}=plan
   const arm=arms[i]
   arm.eyes.length=0;arm.mouths.length=0;arm.cups.length=0
   const f=clamp((q.rift-when)/(end-when))
   const grow=f*(1+.54*f*(1-f))*(.52+.48*smooth(f,0,.46))
   arm.live=grow>.001
   if(!arm.live)continue
   live=true
   const anchor=rootOf(q,root[0],root[1])
   const a=[anchor.x,anchor.y,anchor.z-30]
   const way=i===0?wrap(slots[2],q):freeGuide(plan,i,q)
   const b=[a[0]+tug[0]+q.breath*1.7,a[1]+tug[1]-1.7*sin(q.time*2.62+i),490+sin(q.time*1.56+i)*8]
   const guide=spine([a,b,...way])
   bend(arm.path,i,q,guide,grow,plan)
   naturalSuckers(arm,plan,q,grow,guide.length)
 }
 return live
}

