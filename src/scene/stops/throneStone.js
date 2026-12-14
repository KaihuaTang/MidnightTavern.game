import {group,sin,PI,tau,abs,gold,lamp,finish} from './fairForge.js'
import {blade} from './throneLion.js'
const iron=finish(0x292529,.58),ash=finish(0x383236,.41),black=finish(0x130e14,.38)
const brass=gold(0xb96b27),old=gold(0x80502e),flame=lamp(0xff5104,1.27),line=lamp(0xff9911,1.3)
const sides=[-1,1]

// Clipped stone blocks are individually split at the corners. The furnace
// beneath shows through holes between the lower courses.
export function basalt(b,rnd,x,y,z,w,h,d){
 b.enter([x,y,z])
 const ring=[[-.36,-.5],[.37,-.5],[.5,-.34],[.5,.36],[.33,.5],[-.37,.5],[-.5,.33],[-.5,-.37]]
 const upper=ring.map(([x,y])=>[x*w*(.82+rnd()*.16),y*h*(.82+rnd()*.16),d/2-rnd()*4])
 const middle=ring.map(([x,y])=>[x*w,y*h,d/2-5-rnd()*7])
 const lower=ring.map(([x,y])=>[x*w,y*h,-d/2])
 const palette=[0x30292b,0x251f23,0x312b2c,0x251e21,0x2e2323]
 for(let i=0;i<8;i++){
   const j=(i+1)%8
   b.tri([0,0,d/2],upper[i],upper[j],palette[Math.floor(rnd()*5)])
   b.quad(upper[i],middle[i],middle[j],upper[j],i%3?ash:iron)
   b.quad(middle[i],lower[i],lower[j],middle[j],i%3?iron:black)
   b.tri([0,0,-d/2],lower[i],lower[j],black)
 }
 b.leave()
}

function dais(ctx,w,top,foot){
 const {slab,coord,batch,l,rnd,glow,base}=ctx
 const arm=w-127
 const left=[[-w,top+7],[-w+14,top-5],[-arm,top-5],[-arm+27,top-27],[-209,top-27],[-176,top-7],[-75,top-7],[0,top-31]]
 const right=[[w,foot-5],[w-17,foot+9],[w-122,foot+9],[w-162,foot+36],[273,foot+36],[228,foot+9],[0,foot+9]]
 const outline=[...left,...left.slice(0,-1).reverse().map(([x,y])=>[-x,y]),...right,...right.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
 slab(outline)
 const b=batch()
 for(let i=0;i<outline.length;i++){
   const u=coord(...outline[i]),v=coord(...outline[(i+1)%outline.length])
   const pos=(t,z)=>{const p=u.clone().lerp(v,t);p.z=z;return p}
   b.quad(pos(0,-23),pos(1,-23),v,u,ash)
   b.quad(pos(0,-152),pos(1,-152),pos(1,-26),pos(0,-26),iron)
   for(const [z,h,d,c] of [[-1,7,2,old],[-7,11,5,black],[-14,9,2,brass],[-23,3,4,flame],[-33,22,11,iron],[-41,22,2,old],[-81,17,13,black]]){
     b.beam(pos(0,z),pos(1,z),h,d,c)
   }
   const divisions=Math.ceil(u.distanceTo(v)/86)
   for(let j=0;j<divisions;j++){
      const p=pos(j/divisions,-52)
      b.box(p,[23,24,98],iron,3)
      b.box(pos(j/divisions,-12),[25,25,16],old,2)
      b.box(pos(j/divisions,-4),[21,21,7.5],black,.8)
   }
 }
 // Recessed brass stepped inlay in the four main corners.
 for(const s of sides){
   for(const [y,d] of [[top,1],[foot,-1]]){
      const pt=(x,h,z=.52)=>coord((w-x)*s,y+h*d,z)
      for(let i=0;i<6;i++){
        const x=22+i*13,h=7+i*3.6
        b.beam(pt(x,7),pt(x+h,7+h),1.81,.46,old)
      }
      b.beam(pt(14,52),pt(14,12),2,.76,brass)
      b.beam(pt(14,12),pt(104,12),2,.76,brass)
      const path=[[7,98],[7,30],[33,4],[84,4]]
      for(let i=1;i<path.length;i++)b.beam(pt(...path[i-1],.98),pt(...path[i],.98),3.1,.52,old)
   }
   for(const y of [top+17,foot-15]){
      const p=coord(s*(w+5),y,3)
      b.enter(p)
      b.lathe([0,0,0],[[28,-36],[26,-22],[23,-19],[23,7],[19,11],[0,11]],iron,8,PI/8)
      b.lathe([0,0,0],[[24,2],[24,5],[22,6]],flame,8,PI/8)
      b.hoop([0,0,10],18,2.7,brass,8,5)
      b.lathe([0,0,0],[[11,11],[10,17],[7,21],[.1,21]],brass,6)
      b.leave()
   }
 }
 b.mesh()
}
function steps(ctx,w,top,foot){
 const {batch,coord,rnd,base,glow,l}=ctx,b=batch()
 const y0=coord(0,foot+9).y
 for(let i=0;i<15;i++){
   const p=[0,y0-i*19-11,-12-i*9]
   b.enter(p)
   const width=357+i*9
   b.box([0,0,0],[width,22,14],i%2?iron:ash,2)
   b.box([0,-10,4],[width-2,2.7,2],old)
   b.box([0,-10,-3],[width-3,1.3,4],black)
   for(const s of sides){
      b.box([s*(width*.5-11),0,8],[5,19,2],brass)
      b.box([s*(width*.5+5),0,-23],[18,24,58],iron,2.7)
      if(i%4===0){
         b.box([s*(width*.5+5),0,21],[27,29,57],iron,3)
         b.box([s*(width*.5+5),0,47],[29,31,7],brass,1)
         b.rod([s*(width*.5+5),0,51],[s*(width*.5+5),0,58],10,old,8)
      }
   }
   b.leave()
 }
 for(const s of sides){
   for(let i=0;i<4;i++){
      for(let j=0;j<6;j++){
         const x=(i*81+296)*s,z=-22-rnd()*43-12*j
         basalt(b,rnd,x,y0-j*59-24,z-156,83,61,315)
      }
   }
   b.beam([s*184,y0,39],[s*248,y0-259,-86],8,11,old,1)
   b.beam([s*179,y0,-43],[s*253,y0-274,-168],10,11,flame)
   for(const y of [-136,-268])glow(base,s*213,y0+y,-53+y*.44,142,321,0xff5308,.52)
 }
 b.mesh()
}

function paw(ctx,s,y){
 const {batch,at,base,l,glow,relay}=ctx
 const anchor=at(s*(l.narrow?274:381),y+108,12)
 const support=group(base,...anchor.toArray(),.23,-.24*s,s*1.84,l.narrow?.7:.93)
 const b=batch(support)
 // Broad articulated wrist rings and the four knuckles of the guardian.
 b.ball([0,-45,4],[88,68,47],iron,23,11)
 b.ball([0,-181,-31],[47,46,48],iron,15,9)
 b.rod([0,-239,-163],[0,-176,-23],32,brass,12,31)
 b.rod([0,-264,-192],[0,-208,-89],51,black,12,45)
 for(const d of sides){
    b.path([[d*28,-159,-31],[d*32,-190,-21],[d*29,-232,-86],[d*28,-251,-164]],9,bronzeMetal,8,14)
    b.path([[d*38,-151,-17],[d*47,-191,-18],[d*45,-241,-81],[d*36,-259,-154]],3,flame,6,14)
 }
 b.rod([-56,-184,-28],[56,-184,-28],21,old,12)
 for(const s of sides)b.rod([s*51,-184,-28],[s*58,-184,-28],16,brass,8,13)
 b.enter([0,-78,5],[1.31,0,0])
 b.lathe([0,0,0],[[0,-102],[56,-102],[66,-83],[72,-31],[72,27],[82,39],[82,67],[76,76],[0,76]],iron,20)
 for(const [z,r,c] of [[-61,71,old],[22,73,flame],[41,82,brass],[69,82,old]])b.hoop([0,0,z],r,4.1,c,24,6)
 for(let i=0;i<12;i++){
   b.enter([0,0,0],[0,0,tau*i/12])
   b.box([74,0,-9],[6,16,41],bronzeMetal,2)
   b.ball([83,0,51],5,brass,8,5)
   b.leave()
 }
 b.leave()
 b.ball([0,-6,17],[86,48,38],bronzeMetal,20,12)
 b.path([[-83,-12,24],[-51,-15,54],[0,-18,56],[51,-15,54],[83,-12,24]],5.7,brass,8,22)
 b.enter([0,-16,59],[-.26,0,0])
 blade(b,27,53,8,brass,true)
 b.leave()
 b.mesh()
 const digits=[]
 for(let i=0;i<4;i++){
   const x=(i-1.5)*42
   const hinge=group(support,x,37-abs(x)*.116,37-abs(x)*.17,.05,0,-x*.0028)
   const q=batch(hinge)
   q.ball([0,8,0],[20.2,33,25],brass,13,8)
   q.ball([0,26,-4],[18.8,21,21],bronzeMetal,12,8)
   q.enter([0,18,0],[1.21,0,0])
   q.hoop([0,0,0],19,2.1,iron,16,5,21)
   q.hoop([0,0,-4],19.84,1.36,brass,16,5,21)
   q.leave()
   const nail=[[0,34,2],[0,45,2],[0,61,-7],[0,68,-23]]
   q.path(nail,u=>14.3*(1-u)**.64+.08,gold(0xf9bd62),11,11)
   q.path(nail.map(([x,y,z])=>[x+5,y-1,z]),u=>6.4*(1-u),old,5,9)
   q.mesh();digits.push(hinge)
 }
 relay(support,80,54,38,0x965325)
 return (t,motion)=>{
   support.position.z=anchor.z+motion*11
   for(let j=0;j<4;j++)digits[j].rotation.x=.05+.06*sin(t*1.35+s*j*.7)+motion*(.31+.19*sin(t*6+j))
 }
}
const bronzeMetal=gold(0x9d5726)

export function plinth(ctx){
 const {l,band,k,combat}=ctx
 const w=l.narrow?505:564
 const top=l.narrow?(combat?-(275+band*.4)/k:(l.shopY-l.shopH/2-l.cy-16)/k):-(combat?277+.62*band/k:322+band/k)
 const foot=l.narrow?(combat?(276+band*.4)/k:165/k):(combat?277+.62*band/k:169)
 dais(ctx,w,top,foot)
 steps(ctx,w,top,foot)
 const paws=sides.map(s=>paw(ctx,s,foot))
 return {w,top,foot,animate(t,motion){
   for(const act of paws)act(t,motion)
 }}
}
