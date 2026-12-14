import {pulse,tau,sin,cos,abs,min,add,mix,samples,ring,tint,tone,group} from './oceanCourtKit.js'
const gold=0xc67a31,light=0xf9cc7c,brass=0x92501e,shadow=0x3c1c12,
 blue=0x121e35,oak=0x441e17,teal=0x45e6e8,pearl=0xf7e9d6,cloth=0xc7a37f
// A carved tide line with narrow bronze returns. The lip drops away into the
// well of the carriage; the lower apron is visible past the hand in photo mode.
export function marquetry(ctx,kit){
 const {l,k,band,combat,slab,glow}=ctx,{batch,xy,world}=kit,n=l.narrow
 const w=n?468:563,top=n?-(combat?310+band*.4:215+band+l.shopH*.5)/k:-(combat?286+.62*band/k:323+band/k)
 const bottom=n?(combat?289+band*.4:151)/k:combat?282+.62*band/k:204
 const front=n?15:54
 const bow=(t,y,dir)=>[w*t,y+dir*(1-t*t)*(dir>0?front:21)+dir*16*sin(t*tau)**2*(1-Math.abs(t))]
 const shape=[]
 for(const s of [-1,1]){
   const y=s<0?top:bottom
   for(const [x,z] of samples(36,u=>bow(s*(1-u*2),y,s)))shape.push([x,z])
   for(const [x,z] of samples(20,u=>[-s*(w+5*sin(u*tau)**2+8*sin(u*Math.PI)**4),mix(y,s<0?bottom:top,u)]).slice(1,-1))shape.push([x,z])
 }
 slab(shape)
 const metal=batch(world,'Shell carving',6)
 const contour=(offset,z)=>shape.map(([x,y])=>xy(x*(1+offset/w),y+offset*(y-top-(bottom-top)*.5)*2/(bottom-top),z))
 const loop=(o,z,r,c,f=.94,n=7)=>{
   const path=contour(o,z)
   metal.tube([...path,path[0]],r,c,f,n)
 }
 loop(-2,-1,2.1,shadow)
 loop(.8,.1,1.94,gold)
 loop(6,-2,5.75,0x502618,.67,9)
 loop(8,2,1.5,light)
 loop(14,-2,5,gold,.98,10)
 loop(16,-9,2,brass)
 loop(13,-16,3.8,teal,-.09,6)
 loop(15,-20,2.5,brass)
 loop(13,-51,3.8,gold)
 loop(6,-64,2.8,light)
 const panel=contour(12,0)
 metal.course(panel,[[1,-2],[1,-21],[.99,-25],[1,-54],[.98,-70],[.89,-99]],
   i=>[blue,blue,0x431408,oak,0x1c1012,shadow][i],.38)
 for(const side of [-1,1]){
   // Trumpet volutes and repeating leaf points.
   for(const [y,d] of [[bottom,1],[top,-1]]){
     const pos=(x,a,z=1.4)=>xy(side*(w-x),y+d*a,z)
     for(let j=0;j<3;j++){
       const o=j*6
       metal.curve([pos(148-o*4,9),pos(58,10-o*.3),pos(18-o*.8,3-o*.9),pos(-5+o*.4,-27),pos(-9+o*.3,-82),pos(-9,-124)],t=>1.9*sin(t*Math.PI)+.31,j===1?brass:light,.87,21)
     }
     metal.tube(samples(24,u=>{
       let a=u*tau*1.3+1.2
       return pos(12+(19-17*u)*cos(a),-9+(19-17*u)*sin(a),2+1.8*sin(u*Math.PI))
     }),t=>1.8-t,gold,.94)
     metal.rod(pos(48,7,1.2),pos(122,7,1.2),1.1,gold,.93)
     for(let i=0;i<8;i++)metal.gem(pos(52+i*9,7,2.5),1.8,1.6,1.5,i%3===0?teal:light,.87,5)
     const shell=pos(-4,3,5)
     metal.orb(shell,[16,16,5],brass,.96)
     for(let j=-4;j<=4;j++){
       let a=.232*j+.78
       const reach=27-abs(j)*2,x=side*cos(a),v=d*sin(a)
       metal.tube(samples(6,u=>add(shell,[x*u*reach,v*u*reach,4+8*sin(u*Math.PI)])),t=>.61+sin(t*Math.PI)*2.5,(u,v)=>tone(gold,light,v),.87,6)
     }
     metal.orb(add(shell,[0,0,7]),6.35,pearl,.5,10,6)
     glow(world,...add(shell,[0,0,12]),72,74,0xff9b48,.23)
   }
   for(let j=0;j<12;j++){
     const x=side*(j+.5)*w/12,[,y]=bow(x/w,bottom,1)
     const a=(dx,z)=>xy(x+dx,y+13,z)
     metal.curve([a(-23,-25),a(-9,-30),a(0,-47),a(10,-30),a(23,-25)],1.36,gold,.89,10,5)
     metal.gem(a(0,-32),3,4,7,brass,.9)
   }
 }
 for(const [y,d] of [[top,-1],[bottom,1]]){
   const z=y+d*(d>0?front:21)
   const center=xy(0,z,2)
   for(const side of [-1,1])for(let i=0;i<3;i++){
     const scale=1-i*.25
     metal.curve([-5,21,45,86,136,197].map((x,j)=>xy(x*side*scale,z+[3,18,29,19,8,1][j]*scale*d,1+sin(Math.PI*j/5)*6)),t=>.36+3*sin(t*Math.PI),i===1?brass:gold,.95,22)
   }
   for(let i=-5;i<=5;i++){
     const a=i*.19
     metal.tube(samples(6,t=>add(center,[sin(a)*t*37,-d*cos(a)*t*42,4+7*sin(t*Math.PI)])),t=>.7+3.3*sin(t*Math.PI*.9),light,.92)
   }
   metal.orb(add(center,[0,0,6]),[13,10,6],0x154648,.62)
   metal.orb(add(center,[0,0,9]),[8,7,5],teal,-.18)
   glow(world,...add(center,[0,0,11]),99,99,teal,.28)
 }
 metal.make()
 return {top,bottom,w}
}
function tableLamp(b,o){
 b.turn(o,[[0,0],[19,0],[21,2],[20,4],[12,6],[11,10],[7,11],[4,17],[4,46],[9,49],[10,52],[2,56]],(u,v,i,j)=>j===3||j===10?light:gold,.95,20)
 b.turn(o,[[1,52],[31,52],[30,60],[27,67],[21,74],[15,77],[0,79]],
   (u,v)=>tone(0xffb455,0xfff7d6,min(1,sin(Math.PI*v)*1.3)),-.38,24)
 for(let j=0;j<12;j++){
   const a=j*tau/12
   b.tube([[31,52],[30,60],[27,67],[21,74],[15,77],[0,79]].map(([r,h])=>add(o,ring(a,r+.45,h))),1.1,gold,.85,5)
 }
 for(const [h,r] of [[53,31],[68,26],[78,12]])b.loop(add(o,[0,0,h]),r,1.29,gold,.91,24,5)
 b.gem(add(o,[0,0,81]),5.5,5.5,6.6,light,.89,8)
}
function dinner(b,o,r,rot){
 // Draped linen with a scalloped gilt hem.
 const edge=(a,v,h=0)=>add(o,ring(a,r+(9+3*sin(19*a)+2*cos(26*a))*v,-v*(53+4.4*cos(16*a))+h))
 b.turn(o,[[0,0],[r,0]],(u,v)=>tone(0xd9bb8f,0x886654,v),0,64)
 b.loop(add(o,[0,0,.75]),r-4,.85,gold,.77,48,4)
 b.patch(96,4,(u,v)=>edge(u*tau,v),(u,v)=>tone(cloth,0x5c3733,v*.83+.16*cos(u*tau*19)),0,true)
 for(const v of [.81,.92])b.tube(samples(96,u=>edge(u*tau,v)),v>.9?1.1:1.55,brass,.65,5)
 tableLamp(b,o)
 for(let j=0;j<3;j++){
   const a=rot+j*tau/3,p=add(o,ring(a,r*.68,1))
   b.turn(p,[[0,0],[21,0],[23,4],[24,5],[22,6],[16,3],[.1,3]],(u,v,i,j)=>j===3?light:j===2?0x6d514c:pearl,.16,20)
   b.loop(add(p,[0,0,4]),17,.83,gold,.76,16,4)
   b.rod(add(p,ring(a,-12,7)),add(p,ring(a,12,7)),5.8,0xead7be,.16,8)
   b.orb(add(p,[0,0,7]),6.8,gold,.94,10,6)
   const wine=add(o,ring(a+.52,r*.53,1))
   b.turn(wine,[[0,0],[7,0],[7,1],[1,3],[1,14],[6,16],[8,23],[7,30],[5,29],[.3,22]],(u,v,i,j)=>j===7?pearl:j>4?0xa01544:light,.43,12)
   b.loop(add(wine,[0,0,30]),7,.72,pearl,.46,12,4)
   for(let i=0;i<2;i++){
     let f=add(p,ring(a+Math.PI*.5,28+i*6,1))
     b.rod(add(f,ring(a,-14)),add(f,ring(a,14)),1.35,light,.93,6)
     b.orb(add(f,ring(a,-11)),[2.6,3.3,1.36],pearl,.97,7,4)
   }
 }
}
function banquet(b,o,r,rot,span){
 let at=(u,h=0,off=0)=>add(o,ring(rot+span*(u-.5),r+off,h))
 let arc=(z,off)=>samples(32,u=>at(u,z,off))
 b.patch(32,1,(u,v)=>at(u,-57,15-57*v),blue,.12)
 for(let side=0;side<2;side++)b.patch(32,1,(u,v)=>at(u,-68+v*105,side?13:-13),side?0x431c10:blue,.36)
 for(let i=0;i<18;i++){
   const u=(i+.5)/18
   b.tube([at(u,-59,-9),at(u,-33,-13),at(u,11,-13),at(u,31,-12),at(u,36,-7)],t=>(5.3+sin(t*Math.PI)*3.5)*min(1,r/98),tint(0x163555,1+i%2*.18),.29,8)
 }
 for(let [z,x,w,c] of [[35,0,14,blue],[44,-4,5,gold],[34,12,3,light],[-52,-32,9,blue],[-58,-38,3,brass]])b.tube(arc(z,x),w,c,x===0?.14:.92,9)
 for(const u of [0,1])b.tube([at(u,-59,-41),at(u,-16,-12),at(u,31,-9),at(u,44,-1),at(u,41,10),at(u,-50,14)],4.4,gold,.89,7)
}
export function saloon(ctx,kit,table){
 const {world,eye,batch}=kit,{l,glow,relay}=ctx,n=l.narrow
 const tables=[]
 const seating=(x,y,z,scale,ang,span)=>{
   const o=group(world,eye(x,y,z),scale),b=batch(o,'Velvet and linen',4)
   dinner(b,[0,0,0],84,ang)
   banquet(b,[0,0,0],129,ang,span)
   b.make()
   glow(world,...add(eye(x,y,-217),[0,0,2]),399*scale,399*scale,0x070417,.93,false)
   glow(world,...add(eye(x,y,-217),[0,0,4]),552*scale,541*scale,0xff7233,.12)
   const lamp=group(o,[0,0,68])
   relay(lamp,33,33,29,0xffb565,2.26)
   const glow0=glow(o,0,0,80,205,205,0xff9c37,.67)
   glow(o,0,0,6,166,165,0xff9e41,.21)
   glow(o,0,0,1,77,71,0x180713,.86,false)
   for(let i=0;i<3;i++){
     const a=ang+i*tau/3
     glow(o,...ring(a,61,.59),88,84,0x100513,.91,false)
   }
   tables.push(glow0)
 }
 if(n){
   seating(-289,table.bottom+199,-101,1.08,3.7,3.2)
   seating(-295,table.top-123,-73,1.05,3.05,2.6)
   seating(105,table.bottom+339,-99,1.14,-1.75,2.1)
 }else{
   seating(-694,-162,-56,1.04,2.25,2.54)
   seating(-709,178,-63,.99,3.45,2.55)
   seating(532,381,-101,1.11,-.96,2.01)
   seating(-380,389,-104,1.05,-1.82,2.53)
 }
 return (t,a,b,e)=>{
   const dim=e.name==='breach'?pulse(e.age,.67):0
   const boost=e.name==='golden'||e.name==='level'?pulse(e.age,1.38):0
   tables.forEach((g,i)=>{g.material.opacity=.54+sin(t*1.4+i*2)*.09+.018*cos(t*11+i)-dim*.32+boost*.41})
 }
}
