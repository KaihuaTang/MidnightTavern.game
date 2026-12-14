import {tau,cos,sin,add,sub,unit,blend,ring,samples,tone,tint,group} from './oceanCourtKit.js'
import {ash,marble,white,gold,cream,jade,altar,block,flag,shard,islet,vault,pillar} from './courtStone.js'
import {falls,mirror} from './courtWater.js'
const up=(p,h)=>add(p,[0,0,h])
const arc=(b,o,r,n=28)=>b.loop(o,r,1.2,gold,.72,n,5)
export function ruins(ctx,kit,field){
 const {world,batch,eye,xy}=kit
 const {l,rnd,glow,k,minor,relay}=ctx,n=l.narrow,w=l.w/(k*2),h=l.h/(k*2)
 const stone=batch(world,'Court of the anemones',9)
 const distant=batch(world,'Hanging sanctuaries',10)
 const flowers=[],branches=[]
 const flora=(o,size=1,count=1)=>flowers.push([o,size,count])
 const ivy=(o,n)=>branches.push([o,n])
 const {front,top}=field
 const shade=(p,r=143,a=.7)=>glow(world,...up(p,2),r,r*.87,0x1b0c37,a,false)
 function temple(b,o,r,height,rnd){
   islet(b,up(o,-12),r,r*1.69,rnd)
   block(b,Array.from({length:11},(_,i)=>add(o,ring(i*tau/11,r*.88))),26,ash,2)
   const p=add(o,[-.52*r,0,0]),span=1.02*r,w=r*.164
   for(const x of [p,add(p,[span,0,0])]){
     b.turn(x,[[1.36*w,0],[1.28*w,7],[w,11],[.83*w,height-12],[1.1*w,height-5],[1.36*w,height]],(u,v)=>tone(ash,marble,sin(Math.PI*v)),2,16)
     flag(b,up(x,height),1.47*w,1.47*w,7,white)
   }
   vault(b,p,[1,0,0],span,height,span*.41,w,0xc7c6ec)
   flag(b,add(p,[span*.5,0,height+span*.41+21]),r*.94,r*.29,16,marble)
 }
 const left=n?-w+147:-653
 // The colonnade was struck through its north aisle. The surviving arches
 // stand in three distinct planes, with a separate broken island behind.
 const o=eye(left,n?top-156:-41,-145)
 islet(stone,up(o,-22),n?176:179,268,rnd,1)
 altar(stone,o,n?158:164)
 for(let j=0;j<31;j++){
   const a=j*tau/31
   stone.rod(add(o,ring(a,120,1)),add(o,ring(a+.091,132,1)),1.39,gold,.73,5)
 }
 const rear=add(o,[n?-56:46,n?12:93,0])
 const fore=add(o,[n?65:16,n?-54:-71,0])
 const span=Math.hypot(...sub(fore,rear)),direction=unit(sub(fore,rear))
 const columnH=n?254:237
 for(let q of [rear,fore]){
   pillar(stone,q,32,columnH,rnd,false,.14)
   const slab=up(q,columnH)
   shade(q)
   flag(stone,up(slab,12),52,58,17,marble,.14)
   arc(stone,up(slab,13),25)
   for(let j=0;j<7;j++){
     let p=add(q,ring(rnd()*tau,55+rnd()*9,8))
     shard(stone,p,8+rnd()*13,16,tint(ash,.87+rnd()*.59),rnd)
   }
   flora(add(q,[17,-31,1]),.91,6)
   ivy(add(slab,[31,-49,13]),6)
 }
 vault(stone,rear,direction,span,columnH+8,68,31,marble)
 const head=add(blend(rear,fore,.5),[0,0,columnH+104])
 const incline=Math.atan2(direction[1],direction[0])
 for(let j=0;j<3;j++){
   flag(stone,up(head,j*8),span*.5+41+j*4,41+j*5,10,[ash,marble,white][j],incline)
 }
 for(let j=0;j<6;j++){
   const a=add(head,ring(rnd()*tau,30+rnd()*28,16))
   shard(stone,a,rnd()*11+8,33,marble,rnd)
 }
 ivy(add(head,[52,-28,17]),9)
 flora(up(head,18),.88,6)
 const broken=add(o,[-54,-57,1])
 pillar(stone,broken,21,139,rnd,true,.28)
 ivy(add(broken,[12,-5,97]),4)
 shade(broken,106)
 flora(add(o,[48,62,4]),1.32,8)
 flora(add(o,[84,-96,2]),1.18,7)
 falls(kit,add(o,[55,-147,0]),78,448,.2)
 // Separate, elevated shelf for the almost weightless moonflower.
 const x=(minor.x-l.cx)/k,y=(minor.y-l.cy)/k
 const lily=eye(x+1,y-7,-102)
 const r=n?113:137
 islet(stone,up(lily,-12),r,197,rnd,1)
 altar(stone,lily,r*.87)
 const bowl=up(lily,1)
 stone.turn(bowl,[[66,0],[77,6],[83,12],[91,24],[94,31],[87,33],[79,27],[61,16],[0,14]],(u,v)=>tone(0x837a9c,white,v),2,42)
 for(let h of [8,28,33])arc(stone,up(bowl,h),h===8?78:92,42)
 mirror(kit,up(bowl,25),78,1,.63)
 for(let j=0;j<28;j++){
   const a=tau*j/28,p=add(bowl,ring(a,90,33))
   stone.gem(p,2.8,2.8,2.4,j%4?cream:jade,j%4?.9:-.36)
   stone.rod(add(bowl,ring(a,81,29)),p,.78,gold,.83,5)
 }
 const target=ctx.p.surface(minor.x,minor.y,72*k)
 const tip=[target.x/k,target.y/k,72]
 const q=t=>blend(up(bowl,25),tip,t)
 for(let i=0;i<3;i++){
   const point=t=>add(q(t),ring(i*tau/3+7*t,1+14*sin(t*Math.PI)))
   stone.tube(samples(18,point),t=>2.21+1.2*cos(4*t),i===1?jade:gold,i===1?-.08:.91,7)
   stone.gem(point(.54),3.6,3.6,6.1,cream,.91)
 }
 const pivot=group(world,tip)
 relay(pivot,15,15,25,jade,1.61)
 glow(world,...up(bowl,26.2),214,203,0x741e85,.58)
 shade(up(bowl,25),146,.68)
 for(let j=0;j<3;j++){
   const a=tau*(j+.29)/3
   let q=add(lily,ring(a,r*.76,2))
   flora(q,.91,5)
   if(j!==1)ivy(q,4)
   if(j===0||j===1)pillar(stone,q,18,j?112:173,rnd,true,.31)
 }
 falls(kit,add(lily,[-41,-r*.81,2]),53,388,-.33)
 // Sunken stair flights. Wedge-shaped treads fan out toward the water.
 const stair=(center,r0,angle,span,depth,count,inc,base,drop)=>{
   const p=(a,r,z)=>add(center,ring(angle+a*span,r,z))
   for(let j=0;j<count;j++){
     const r=r0+j*depth,h=base-j*drop
     const width=1+j*.018
     for(let i=0;i<inc;i++){
       if(j===count-1&&rnd()<.26)continue
       const a=(i/inc-.5)*width,e=((i+1)/inc-.5)*width
       const chip=rnd()*1.86
       const q=[p(a,r,h),p(e,r,h),p(e-.002,r+depth-.5,h-chip),p(a+.002,r+depth-.6,h-chip)]
       block(stone,q,34,tone(ash,marble,.49+rnd()*.46),1.47,.016)
       if(j%3===0)stone.rod(up(q[2],.7),up(q[3],.7),.92,gold,.82,5)
       if(rnd()<.23)shard(stone,q[0],4+rnd()*6,7,tint(ash,.84+rnd()*.39),rnd)
     }
   }
   return p
 }
 const entry=xy(-74,front-289,0)
 stair(entry,274,-1.571,1.63,22,11,9,-8,19)
 for(let s of [-1,1]){
   const a=-1.571+.83*s
   const p=(r,h)=>add(entry,ring(a,r,h))
   for(let i=0;i<6;i++){
     const q=p(324+42*i,-26-35*i)
     const gap=s===-1&&i===4
     if(!gap){
       flag(stone,q,29,28,91,ash,a,2.8)
       flag(stone,up(q,4),32,31,12,marble,a)
       if(i<4&&i>1)flora(up(q,6),.68,3)
       if(i===3)ivy(up(q,4),2)
     }
   }
   const plinth=p(408,-118)
   pillar(stone,plinth,20,s===-1?128:109,rnd,true,a)
   glow(world,...up(plinth,37),113,97,0x11071f,.57,false)
 }
 // Off-axis blockwork and a fractured arcade at the front edge.
 const edge=eye(n?-w+66:-611,n?front+272:384,-147)
 islet(stone,up(edge,-12),218,201,rnd,1)
 altar(stone,edge,201,9)
 const blockA=add(edge,[-103,0,0]),blockB=add(edge,[77,-53,0])
 const z=n?177:217
 pillar(stone,blockA,37,z,rnd,false,.25)
 pillar(stone,blockB,31,149,rnd,true,.25)
 const bridge=add(blockA,[58,0,z+33])
 flag(stone,bridge,123,48,41,marble,-.22)
 flag(stone,up(bridge,12),131,53,14,white,-.22)
 block(stone,[add(bridge,[71,-40,16]),add(bridge,[123,-42,16]),add(bridge,[133,-79,16]),add(bridge,[74,-90,16])],34,ash)
 flora(up(bridge,15),1.11,8)
 flora(add(edge,[52,90,4]),1.18,9)
 flora(up(blockB,113),1.04,6)
 ivy(add(bridge,[85,-51,8]),7)
 ivy(up(blockB,111),5)
 for(let q of [blockA,blockB])shade(q)
 const step=eye(n?w-54:646,n?front+496:422,-135)
 islet(stone,up(step,-17),196,233,rnd,1)
 altar(stone,step,177)
 for(let i=0;i<3;i++){
   const p=add(step,[i*88-80,39*sin(i*3.14+1),0])
   pillar(stone,p,25+i*5,i===0?106:128+i*12,rnd,true,.12)
   flora(add(p,[8,25,3]),1.22,7)
   ivy(up(p,69),3)
 }
 const near=eye(n?15:114,n?h-44:492,-72)
 for(let i=0;i<9;i++){
   const p=add(near,[-313+71*i,sin(piOver8(i))*57,-7-rnd()*15])
   flag(stone,p,34,47,141,tone(ash,marble,rnd()),.079)
   if(i%2)flora(p,.91,4)
 }
 // Sky islands only tenuously connected to the court.
 const drift=n?[[-157,top-313,88],[-407,front+81,68],[31,top-124,71],[w-116,top-330,67]]:
    [[-732,-380,113],[-727,111,87],[-335,-411,77],[367,-381,89],[920,183,81]]
 for(const [x,y,r] of drift){
   const p=eye(x,y,-411-rnd()*176)
   temple(distant,p,r,r*.99,rnd)
   falls(kit,add(p,[0,-r*.74,-16]),r*.42,411,.061)
   ivy(add(p,[23,-r*.61,-18]),3)
 }
 for(let j=0;j<59;j++){
   const a=tau*rnd()
   const p=eye((n?w:823)*cos(a),(n?h-130:474)*sin(a),-279-349*rnd())
   shard(distant,p,9+29*rnd(),26+92*rnd(),tone(ash,marble,rnd()),rnd)
 }
 stone.make()
 distant.make()
 return {flowers,branches}
}
function piOver8(i){return Math.PI*i/8}
