// The mask is a continuous rising porcelain shell. Its eyes, metalwork, bell
// clappers, ears and tassels are separate, including the enamel on the snout.
import {group,paint,cos,sin,abs,max,min,sqrt,exp,PI,tau,mix,ease,pulse,lamp,gold,finish} from './fairForge.js'

const red=0xbd1620,ink=0x210e21,leaf=gold(0xffbd55),brass=gold(0xb06122),scarlet=finish(0xe13019,.18)
const paper=0xffe6ae
function stroke(c,d,fill,edge,size=.8){
 const path=new Path2D(d)
 c.fillStyle=fill;c.fill(path)
 if(edge){c.lineWidth=size;c.strokeStyle=edge;c.stroke(path)}
}
export function flower(c,x,y,r,rot,fill='#ed3d27',gold='#ffc65d',outline='#6b181b'){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(r/25,r/25)
 for(let i=0;i<5;i++){
   c.rotate(tau/5)
   stroke(c,'M0 -1 Q-17 -19 -4 -26 L0 -22 L4 -26 Q17 -19 0 -1Z',fill,outline,1.15)
   stroke(c,'M0 -2 Q-4 -10 -1 -17 L0 -12 L2 -15 Q3 -7 0 -2',gold)
   for(const j of [-1,1]){
     c.beginPath();c.arc(j*3.4,-8,1,0,tau);c.fillStyle=gold;c.fill()
   }
 }
 c.beginPath();c.arc(0,0,4,0,tau);c.fillStyle=gold;c.fill();c.restore()
}
function crackle(c,rnd){
 c.lineWidth=.21;c.strokeStyle='#6c2a166e'
 for(let i=0;i<67;i++){
   let x=rnd()*240-120,y=rnd()*200-100,a=rnd()*tau
   c.beginPath();c.moveTo(x,y)
   for(let j=0;j<9;j++){
     a+=rnd()*2-1
     const len=rnd()*7
     x+=cos(a)*len;y+=sin(a)*len
     c.lineTo(x,y)
     if(rnd()<.19){
       c.lineTo(x+cos(a-1.5)*6,y+sin(a-1.5)*6);c.moveTo(x,y)
     }
   }
   c.stroke()
 }
 for(let i=0;i<5300;i++){
   const x=rnd()*200-100,y=rnd()*200-100
   c.fillStyle=rnd()<.24?'#fffbcc99':'#8c350441'
   c.fillRect(x,y,rnd()*.65,rnd()*.71)
 }
}
function glaze(rnd){
 return paint(1024,1024,c=>{
   c.translate(512,512);c.scale(5.12,5.12)
   const g=c.createRadialGradient(-9,-9,18,0,-22,108)
   g.addColorStop(0,'#fff5db');g.addColorStop(.5,'#ffe6ae');g.addColorStop(.85,'#e9b671');g.addColorStop(1,'#86351c')
   c.fillStyle=g;c.fillRect(-100,-100,200,200)
   const vermilion='#d11e15',rust='#791016',gilt='#eeae40',dark='#320e13'
   for(const s of [-1,1]){
     c.save();c.scale(s,1)
     // Sumi crescents follow the raised eye sockets.
     stroke(c,'M 14 15 C 22 -12 53 -23 66 -21 Q 72 -21 78 -36 Q 78 -12 59 -10 Q 23 -3 14 15Z',vermilion,rust,.58)
     stroke(c,'M 14 15 Q 29 -3 72 -20 Q 65 -2 14 15Z',dark)
     stroke(c,'M 20 -5 C 23 -28 33 -39 56 -41 C 52 -21 38 -28 20 -5Z',gilt,'#a65426')
     stroke(c,'M22 -11 Q27 -26 51 -38 Q38 -25 22 -11Z','#fffac1')
     stroke(c,'M 18 39 Q 31 22 53 18 Q 75 12 86 -7 C 80 32 42 20 18 39Z',vermilion,rust)
     stroke(c,'M 27 47 C 36 35 58 41 72 22 Q 66 38 48 41 Q 37 41 27 47Z',vermilion,rust,.51)
     stroke(c,'M 39 56 Q 53 46 73 43 Q 57 54 39 56Z',gilt,rust,.53)
     stroke(c,'M 69 -36 Q 71 -47 55 -56 Q 73 -55 80 -42 Q 86 -31 83 -19Z',rust)
     stroke(c,'M 2 74 Q 11 68 20 72 Q 7 72 2 74Z',vermilion,rust,.4)
     for(let i=0;i<4;i++){
       c.fillStyle=rust;c.beginPath();c.arc(20+4.8*i,48.1+4*(i%2),1.24-.14*i,0,tau);c.fill()
     }
     stroke(c,'M 3 81 Q 8 72 30 71 Q 21 74 18 82Z',gilt,rust,.65)
     c.restore()
   }
   // Three curling tongues of flame, a temple blossom and scattered gilt.
   stroke(c,'M 0 -72 C -11 -57 24 -52 12 -33 C 10 -28 2 -27 -1 -31 Q -6 -37 4 -39 Q -6 -36 1 -43 Q 12 -45 18 -36 C 21 -27 6 -20 5 -12 L 0 -3 Q -2 -23 -13 -33 Q -23 -42 -16 -53 Q -15 -39 -8 -37 C -18 -53 -2 -59 0 -72Z',vermilion,rust,.66)
   stroke(c,'M0 -7 Q-1 -18 -9 -29 Q-13 -34 -12 -38 Q -5 -23 10 -30 Q 3 -26 0 -7Z',gilt)
   stroke(c,'M -5 -61 Q -10 -49 -4 -44 Q -7 -54 -5 -61Z','#fff1a2')
   flower(c,-60,-33,14,.45,vermilion,'#ffcc68',rust)
   flower(c,47,36,10,.5,rust,'#ffe884','#f4a62a')
   flower(c,55,24,4,.85,vermilion,gilt,gilt)
   for(let j=0;j<144;j++){
     const x=rnd()*184-92,y=rnd()*154-77
     if(abs(x)<38&&abs(y)<45)continue
     c.fillStyle=rnd()<.5?'#fff6ab':'#b66a1e';c.fillRect(x,y,.7+rnd(),.42+rnd())
   }
   crackle(c,rnd)
 })
}
const profile=[[-90,.01,0],[-87,12,7],[-80,22,17],[-63,43,25],[-43,66,28],[-25,79,31],[-6,85,32],[14,84,34],[35,75,35],[53,62,31],[65,43,24],[74,24,12],[78,.01,0]]
function value(y,k){
 for(let i=1;i<profile.length;i++){
   const end=profile[i],start=profile[i-1]
   if(y<=end[0]){
     const t=(y-start[0])/(end[0]-start[0])
     const a=profile[max(i-2,0)],b=profile[min(i+1,profile.length-1)]
     const m=(end[k]-a[k])*(end[0]-start[0])/(end[0]-a[0])
     const n=(b[k]-start[k])*(end[0]-start[0])/(b[0]-start[0])
     return mix(start[k],end[k],ease(t))+(t*(t-1))*((t-1)*m+t*n)
   }
 }
 return 0
}
function shape(x,y){
 const width=value(y,1)
 const bell=(a,b)=>exp(-a*a-b*b)
 const cheek=bell((abs(x)-53)/27,(y+15)/19)*7
 const muzzle=bell(x/32,(y+50)/31)*43
 const bridge=bell(x/11,(y+18)/34)*9
 const brow=bell((abs(x)-39)/29,(y-12-.31*(abs(x)-39))/9)*5
 const socket=bell((abs(x)-40)/27,(y+2-.36*(abs(x)-40))/7)*6
 return (value(y,2)+cheek+muzzle+bridge+brow-socket)*sqrt(max(.001,1-(x/width)**2))
}

function ear(g,s,batch){
 const tip=group(g,54*s,42,-3)
 const b=batch(tip)
 const curve=(u,t,z)=>{
   const w=34*(1-t**1.59)+.2
   return [s*(u*w+19*t+7*sin(t*PI)),t*72,z+8*sin(t*PI)-6*t+7*u*u]
 }
 for(const [a,z,c] of [[1,-6,ink],[.98,0,brass],[.94,1,paper],[.78,2,red],[.63,3,leaf],[.59,4,0x91101b]]){
   b.skin(8,12,(u,v)=>curve((u*2-1)*a,v*a,z),c)
 }
 b.skin(8,16,(u,v)=>curve(u*2-1,v,-7),red)
 for(const d of [-1,1])b.skin(1,12,(u,v)=>curve(d,v,-6+6*u),brass)
 for(let j=0;j<6;j++){
   const u=-.46+j*.18
   b.path([curve(u,0,5),curve(u+.08,.18,5),curve(u-.12,.34-.07*sin(j),5)],t=>1.6*(1-t),j%2?leaf:scarlet,5,9)
 }
 b.mesh()
 return tip
}

function tassel(g,batch,s){
 const pend=group(g,s*76,-27,4)
 const b=batch(pend)
 b.path([[0,0,0],[s*7,-7,2],[s*3,-19,1],[s*10,-31,3]],1.6,red,7,14)
 b.enter([s*10,-35,3],[PI/2,0,0])
 b.hoop([0,0,-5],4,1.4,leaf,12,5)
 b.lathe([0,0,0],[[2,-5],[6,-2],[8,1],[9,4],[10,5],[10,7],[1,8]],leaf,20)
 b.hoop([0,0,6],10,.8,ink)
 b.ball([0,0,9],3.6,brass)
 b.leave()
 for(let j=0;j<9;j++)b.path([[s*10,-46,3],[s*10+cos(j)*4,-58,3+sin(j)*3],[s*14+cos(j)*6,-81+sin(j*10)*4,sin(j)*3]],t=>1.6-.5*t,j%3===1?scarlet:red,5,5)
 b.ball([s*10,-51,3],[5,3,5],leaf)
 b.mesh()
 return pend
}

export function kitsune(ctx){
 const {major,face,batch,rnd,relay,glow}=ctx
 const shrine=face(major,95),spirit=group(shrine,0,-5,0)
 const b=batch(spirit),ivory=batch(spirit,glaze(rnd))
 ivory.skin(74,88,(u,v)=>{
   const y=mix(-90,78,v),x=(2*u-1)*value(y,1)
   return [x,y,shape(x,y)]
 },finish(0xffffff,.096,.19),false,(u,v,p)=>[.5+p[0]/200,.5+p[1]/200])
 ivory.mesh()
 b.skin(24,42,(u,v)=>{
   const y=mix(-90,78,v),x=(2*u-1)*value(y,1)
   return [x,y,-9-sqrt(1-(2*u-1)**2)*value(y,2)]
 },ink)
 for(const s of [-1,1]){
   const edge=Array.from({length:65},(_,i)=>{
     const y=-90+i*168/64
     return [s*value(y,1),y,0]
   })
   b.skin(1,64,(u,v,i,j)=>[edge[j][0],edge[j][1],-9*u],red)
   b.path(edge,2.1,ink,8)
   b.path(edge.map(([x,y])=>[x,y,1.5]),1.32,leaf,8)
   const lash=Array.from({length:27},(_,i)=>{
     const t=i/26,x=s*(14+58*t),y=-15+35*t+4*sin(PI*t)
     return [x,y,shape(x,y)+1]
   })
   b.path(lash,t=>.2+3.84*sin(t*PI),0x210b17,8)
   b.path(lash.map(([x,y,z])=>[x,y+1.7,z+1]),t=>sin(t*PI)*1.4,leaf,7)
   b.path(lash.map(([x,y,z])=>[x,y-.8,z+2]),t=>.3+1.18*sin(t*PI),lamp(0xff9e36),6)
   const smile=Array.from({length:31},(_,i)=>{
     const t=i/30,x=s*34*t,y=-63+4*(t**1.9)-3*sin(t*PI)
     return [x,y,shape(x,y)+.68]
   })
   b.path(smile,t=>.2+1.33*sin(PI*(t*.9+.1)),0x420c19,6)
 }
 const tip=group(spirit,0,-50,shape(0,-50))
 b.enter(tip.position,[.45,0,0])
 b.skin(28,14,(u,v)=>{
   const r=(5+6*v)*sin(v*PI)**.58
   return [cos(u*tau)*r,v*13-8,3+sin(u*tau)*r*.65]
 },finish(0x98101a,.5),true)
 b.path([[-8,1,5],[-5,3.9,8],[4,3.8,8],[8,1.6,5]],t=>1.2*sin(PI*t),leaf,6,15)
 for(const s of [-1,1])b.ball([s*4.2,-1.5,7.3],[1.9,1,1.14],ink)
 b.leave()
 b.path([[0,-55,shape(0,-55)],[0,-59,shape(0,-59)+1.1],[0,-63,shape(0,-63)]],.85,0x6d0c10,5,12)
 b.mesh()
 const eyes=group(spirit)
 const orbs=batch(eyes)
 for(const s of [-1,1]){
   orbs.skin(36,8,(u,v)=>{
     const x=s*(15+54*u),y=-15+35*u+4*sin(PI*u)-(1-v)*12*sin(u*PI)
     return [x,y,shape(x,y)+5+sin(u*PI)*3]
   },(u,v)=>lamp(abs(u-.47)<.05?0x002b34:v>.2?0x6affef:0x13b9a6,v>.26?2:1))
 }
 orbs.mesh()
 const ears=[ear(spirit,-1,batch),ear(spirit,1,batch)]
 const bells=[tassel(spirit,batch,-1),tassel(spirit,batch,1)]
 const aura=glow(spirit,0,3,-53,369,312,0x21ecdf,.43)
 const light=group(spirit,-44,-47,42)
 relay(spirit,64,71,35,0xb67343)
 relay(light,12,15,12,0x2bfde7,.7)
 return {shrine,light,animate(t,a,event){
   const tap=pulse(a,1.86),bow=pulse(a,.5),start=event.name==='arrival'?pulse(event.age,2):0
   const power=max(tap,event.name==='power'?pulse(event.age,1.42):0)
   const ring=a<2?sin(9*a)*sin(a*PI*.5):0
   const sway=sin(t*1.57)
   spirit.position.set(3*sin(.8*t),-5+6*sway+19*power-9*bow,4*sway+24*power)
   spirit.rotation.set(-.07+.068*sin(1.21*t)+.37*bow-.18*power,-.12+.19*sin(1.13*t)+.36*ring-.39*start,.096*sin(1.74*t)+.18*ring)
   eyes.visible=power>.12
   eyes.scale.z=1+.008*power
   aura.material.opacity=.43+.094*sway+.52*power
   for(let i=0;i<2;i++){
     const s=i*2-1
     ears[i].rotation.z=s*(.079+.066*sin(t*2+i)-.27*power-.25*powFlick(t,i))
     ears[i].rotation.x=.041*sin(t*3+i)+.43*bow
     bells[i].rotation.z=s*.064+.15*sin(2.63*t+i)+.41*ring
     bells[i].rotation.x=.1*sin(t*1.52+i)+.24*power
   }
   return power
 }}
}
function powFlick(t,i){return max(0,sin(t*1.73+sin(t*2.1)+i*.92))**22}

