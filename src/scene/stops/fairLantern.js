import {group,paint,cos,sin,max,min,PI,tau,ease,sat,pulse,lamp,gold,finish} from './fairForge.js'
import {flower} from './fairMask.js'

const red=0xb32219,black=0x1b1020,leaf=gold(0xffc25f),brass=gold(0xb47126),scarlet=finish(0xe43516,.16)
const straw=0xf7c575

function washi(rnd){
 return paint(1024,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [y,color] of [[0,'#660c0e'],[.11,'#d33b0f'],[.25,'#ffad37'],[.51,'#fff29d'],[.75,'#ffaf3f'],[.9,'#d33c0f'],[1,'#6f100b']])g.addColorStop(y,color)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<3;i++){
     const x=w*(i+.5)/3
     c.strokeStyle='#a81910';c.lineWidth=8;c.beginPath();c.arc(x,256,142,0,tau);c.stroke()
     c.strokeStyle='#ae350f';c.lineWidth=2;c.beginPath();c.arc(x,256,152,0,tau);c.stroke()
     flower(c,x,256,115,PI,'#c91811','#ffe26a','#8b180d')
     for(let j=0;j<12;j++){
       const a=tau*j/12
       c.fillStyle='#891c0b';c.beginPath();c.arc(x+cos(a)*126,256+sin(a)*126,4,0,tau);c.fill()
     }
   }
   for(let i=0;i<24;i++){
      const y=i*h/24
      c.fillStyle='#7f15067d';c.fillRect(0,y,w,4)
      c.fillStyle='#fff5a68c';c.fillRect(0,y+5,w,3)
   }
   for(let i=0;i<12000;i++){
      c.fillStyle=rnd()>.6?'#fffddd5c':'#8633084d'
      c.fillRect(w*rnd(),h*rnd(),rnd()*5,rnd()*2)
   }
 })
}

function stripes(rnd){
 return paint(256,768,(c,w,h)=>{
    c.fillStyle='#b30d12';c.fillRect(0,0,w,h)
    for(let j=0;j<2;j++){
      c.fillStyle='#ffc760';c.fillRect(10+230*j,0,5,h)
      c.fillStyle='#53091b';c.fillRect(20+210*j,0,4,h)
    }
    c.fillStyle='#391830';c.fillRect(0,0,w,104);c.fillRect(0,h-104,w,104)
    for(const y of [107,h-112]){c.fillStyle='#fec05a';c.fillRect(0,y,w,5)}
    for(let j=0;j<3;j++)flower(c,128,196+j*180,66,.24+j*1.6,'#ffd693','#d73313','#75220c')
    for(let i=0;i<128;i++){
       const x=w*rnd(),y=h*rnd()
       c.fillStyle='#ffc577';c.fillRect(x,y,3+rnd()*6,2)
    }
 })
}
export function flags(ctx,arr){
 const {batch,rnd,base,at}=ctx
 const cloth=batch(base,stripes(rnd),true),wood=batch()
 for(const [x,y,z,scale,rz] of arr){
   const p=at(x,y,z)
   for(const b of [cloth,wood])b.enter(p,[.81,0,rz],scale)
   wood.rod([-27,-144,0],[-27,12,0],2.74,red)
   wood.rod([-33,0,0],[21,0,0],2.3,brass)
   wood.ball([-27,14,0],5,leaf,8,6)
   cloth.skin(8,25,(u,v)=>[(u-.5)*38,-3-v*121,1+sin(u*PI*5)*1.7],lamp(0xffffff,.29))
   for(const b of [cloth,wood])b.leave()
 }
 wood.mesh();cloth.mesh()
}

// Cheap smaller lanterns retain a ribbed profile and lacquer caps even on
// the distant roof stalls. The large lantern has its own painted paper skin.
export function paperLamp(b,pos,r,golden=false){
 const tint=lamp(golden?0xffc24a:0xff3213,golden?1.14:.97)
 b.enter(pos,null,r)
 b.lathe([0,0,0],[[.48,-1.35],[.86,-1],[1,-.48],[1,.49],[.86,1],[.48,1.35]],tint,10)
 for(const s of [-1,1]){
   b.lathe([0,0,0],[[.64,1.19*s],[.64,1.5*s],[0,1.5*s]],black,8)
   b.lathe([0,0,0],[[1.015,.6*s],[1.017,.69*s]],golden?0xc86e1c:0xa52614,10)
 }
 b.leave()
}
export function bonbori(ctx){
 const {minor,face,batch,rnd,glow,relay}=ctx
 const pivot=face(minor,79)
 const tie=group(pivot,0,122,-10)
 const lantern=group(tie,0,-122,0)
 const skin=washi(rnd)
 const b=batch(lantern),paper=batch(lantern,skin)
 paper.skin(56,72,(u,v)=>{
   const a=(u-.5)*tau,t=2*v-1,r=59*max(.27,1-t**4*.9)**.5+.75*cos(v*tau*24)
   return [sin(a)*r,t*71,cos(a)*r]
 },lamp(0xffffff,1.05))
 paper.mesh()
 b.enter([0,0,0],[-PI/2,0,0])
 for(const s of [-1,1]){
   b.lathe([0,0,0],[[0,66*s],[34,66*s],[34,72*s],[26,74*s],[25,81*s],[0,81*s]],black,36)
   b.hoop([0,0,67*s],34,1.9,leaf,36,6)
   b.hoop([0,0,77*s],25,2,brass,36,6)
   for(let j=0;j<12;j++){
     const a=j*tau/12
     b.ball([33*cos(a),33*sin(a),71*s],1.59,leaf,6,4)
   }
 }
 b.leave()
 b.path([[-15,80,0],[-12,94,0],[0,99,0],[12,94,0],[15,80,0]],2.6,leaf,8,13)
 b.rod([0,99,0],[0,178,0],2.2,black)
 b.mesh()
 const fringe=group(lantern,0,-79,0)
 const q=batch(fringe)
 q.hoop([0,-9,0],9,2.8,leaf)
 q.ball([0,-18,0],7,red)
 for(let i=0;i<10;i++)q.path([[0,-18,0],[cos(i)*4,-27,sin(i)*4],[cos(i)*11,-54+3*sin(i*7),sin(i)*8]],t=>1.9-t*.3,i%3?scarlet:leaf,5,7)
 q.mesh()
 const lights=[]
 for(const s of [-1,1]){
   const side=group(pivot,s*87,101,-34),small=batch(side)
   small.enter([0,-98,0],[PI/2,0,0])
   const silk=batch(side,skin)
   silk.skin(32,32,(u,v)=>{
      const a=(u-.5)*tau,r=25.8*max(.27,1-(2*v-1)**4*.9)**.5+.41*cos(v*tau*16)
      return [sin(a)*r,67*v-131,cos(a)*r]
   },lamp(0xff4517,1.22))
   silk.mesh()
   for(const d of [-1,1]){
      small.lathe([0,0,0],[[14,32*d],[14,38*d],[0,38*d]],black,14)
      small.hoop([0,0,32*d],14,1.3,brass,12,5)
   }
   small.rod([0,0,-39],[0,0,-122],2,black)
   small.rod([0,0,39],[0,0,63],2.5,scarlet)
   small.ball([0,0,51],4,leaf)
   small.leave()
   small.mesh();lights.push(side)
 }
 const radiance=glow(lantern,0,1,-31,345,323,0xff6010,.47)
 const core=glow(lantern,0,0,61,210,183,0xffbb30,.16)
 const heart=group(lantern,0,-37,47)
 relay(lantern,56,69,56,0xff8e18,5)
 const sparks=batch(pivot)
 paperLamp(sparks,[0,0,0],8.8,true)
 const fleet=sparks.mesh(16)
 const template=group(pivot)
 return {heart,animate(t,b,event){
   const power=max(pulse(b,2.1),event.name==='level'?pulse(event.age,1.8):0)
   const fly=min(b,event.name==='level'?event.age:Infinity)
   const phase=sin(t*1.73)
   const swing=b<2.3?sin(b*7.84)*pulse(b,2.3):0
   tie.rotation.z=.074*phase+.29*swing
   lantern.rotation.y=.26*sin(t*1.22)+(fly<2?tau*ease(fly/2):0)
   lantern.position.y=-122+5*sin(t*1.42)+25*power
   lantern.scale.setScalar(1+.1*power)
   fringe.rotation.z=-.25*sin(t*2.26)-swing*.57
   lights.forEach((o,i)=>o.rotation.z=.094*sin(2.5*t+i*4)+(i?1:-1)*(.24*power+.21*swing))
   radiance.material.opacity=.41+.43*power+.064*phase
   core.material.opacity=.12+.28*power+.024*sin(t*7.92)
   fleet.visible=fly<3
   if(fleet.visible){
     for(let i=0;i<16;i++){
       const u=sat((fly-i*.056)/1.96),a=i*3.883+u*tau
       template.position.set(sin(a)*(82+u*19),-67+u*337+37*cos(a),cos(a)*106)
       template.scale.setScalar(.0001+sin(PI*u)**.48)
       template.rotation.set(-1.57,.3*sin(a),0)
       template.updateMatrix();fleet.setMatrixAt(i,template.matrix)
     }
     fleet.instanceMatrix.needsUpdate=true
   }
   return power
 }}
}

export function shrine(ctx,peg){
 const {batch,glow}=ctx
 const portal=group(peg,0,0,-73)
 const b=batch(portal)
 for(const s of [-1,1]){
   const x=s*96
   b.rod([x,-230,0],[x,118,0],11,red,15,8)
   for(const [y,r,c] of [[-171,16,brass],[-164,15,black],[-150,13,brass],[-50,11,leaf],[77,11,brass],[104,14,black],[111,15,leaf]])b.rod([x,y-3,0],[x,y+3,0],r,c,14)
   b.box([x,-194,0],[35,59,37],black,3)
   b.rod([x,63,0],[x,91,0],11,scarlet)
   b.box([x,107,0],[34,17,27],red,2)
   b.box([x,112,0],[38,6,31],black)
   b.ball([x,76,12],4.7,leaf)
 }
 b.box([0,84,0],[248,11,15],red,1)
 b.box([0,84,8],[248,1.5,1],brass)
 b.box([0,100,0],[23,36,14],black,1)
 b.box([0,99,9],[19,25,4],leaf,1)
 b.box([0,99,12],[15,21,4],red,1)
 const span=(u,h,z)=>[u*136,h+18*u**4,z]
 for(let i=0;i<24;i++){
   const u=i/12-1,v=u+1/12
   for(const [y,h,c,z] of [[116,13,scarlet,15],[128,6,black,23],[133,2,leaf,22]]){
     b.quad(span(u,y,z),span(v,y,z),span(v,y+h,z),span(u,y+h,z),c)
     b.quad(span(u,y+h,z),span(v,y+h,z),span(v,y+h,-z),span(u,y+h,-z),c)
     b.quad(span(u,y,-z),span(v,y,-z),span(v,y+h,-z),span(u,y+h,-z),c)
   }
 }
 for(const s of [-1,1])b.box([s*136,141,0],[7,20,48],brass,1)
 const rope=t=>[103*t,67+51*t*t,20]
 for(let i=0;i<2;i++){
   const cord=Array.from({length:115},(_,j)=>{
     const [x,y,z]=rope(2*j/114-1),angle=j*1.31+PI*i
     return [x,y+1.33*cos(angle),z+1.33*sin(angle)]
   })
   b.path(cord,1.91,i?straw:brass,5)
 }
 for(let i=-5;i<=5;i++){
   const [x,y,z]=rope(i*.18)
   for(let j=0;j<4;j++){
     const dx=x+(j%2?2:-3),dy=y-j*7
     b.quad([dx-5,dy,z],[dx+4,dy,z],[dx+4,dy-8,z+1],[dx-5,dy-8,z+1],j%2?0xe8a74d:0xffecc2)
   }
 }
 b.mesh()
}
