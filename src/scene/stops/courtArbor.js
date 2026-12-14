import {tau,sin,abs,max,add,blend,ring,samples,pulse,dust,tint,tone} from './oceanCourtKit.js'
const pine=0x1b303f,moss=0x284f54,leaf=0x507a57,lime=0x9bbb5c,night=0x39196b,
 lavender=0x9763da,lilac=0xe5baff,petal=0xffdcf2,white=0xfff6b9,amber=0xf6b04a
const pi=Math.PI
// Folded leaves have different sun-facing and shaded halves.
function blade(b,o,a,l,w,h,color,f=0){
 const point=(t,s)=>add(o,add(ring(a,l*t,h*t+l*.21*sin(pi*t)),ring(a+pi/2,w*s,-w*.43*abs(s))))
 const root=point(0,0),rib=point(.49,0),tip=point(1,0)
 for(let sign of [-1,1]){
   const edge=point(.31,sign*.92),end=point(.68,sign*.74)
   b.face(root,rib,edge,tint(color,sign>0?.51:.67),f)
   b.face(edge,rib,end,tint(color,sign>0?.79:.98),f)
   b.face(tip,rib,end,tint(color,sign>0?1:1.25),f)
 }
}
function floret(b,o,size,c,f=.14){
 const center=add(o,[0,0,size*.24])
 for(let i=0;i<5;i++){
   const a=tau*i/5
   const p=add(o,ring(a,size,size*.82))
   for(let s of [-1,1]){
     const q=add(o,ring(a+.45*s,size*.72,size*.52))
     b.face(p,q,center,tint(c,s<0?.68:1),f)
   }
 }
 b.gem(add(center,[0,0,1.1]),size*.3,size*.3,size*.43,amber,-.23,4)
}
function anemones(b,o,s,count,rnd){
 for(let j=0;j<count;j++){
   const center=add(o,ring(rnd()*tau,rnd()*44*s))
   for(let i=0;i<9;i++){
     const a=tau*rnd()
     const tintLeaf=tone(moss,leaf,rnd())
     blade(b,center,a,(11+rnd()*24)*s,(2+rnd()*6)*s,(4+rnd()*24)*s,tintLeaf)
   }
   for(let i=0;i<3;i++){
     const h=(29+rnd()*35)*s,q=add(center,ring(tau*rnd(),15*s,h))
     b.rod(center,q,.87*s,leaf,0,4)
     blade(b,blend(center,q,.31),tau*rnd(),15*s,5*s,h*.23,leaf)
     if(i===0){
       for(let j=0;j<6;j++){
         let p=add(blend(center,q,.6+.4*j/5),ring(tau*j/2.6,3.1*s))
         b.gem(p,4.4*s,3.8*s,5.4*s,tone(lavender,petal,j/6),.1,4)
       }
     }else floret(b,q,(4.6+rnd()*5.3)*s,rnd()>.56?white:lilac,rnd()>.7?-.16:.04)
   }
 }
}
function raceme(b,o,length,a,rnd){
 const tip=add(o,ring(a,22,-length))
 tip[1]-=length*.4
 const bend=add(blend(o,tip,.5),ring(a+.7,11))
 b.tube([o,bend,tip],.81,0x513836,0,4)
 const shade=tone(night,lavender,rnd()*.69)
 b.tube(samples(5,t=>blend(blend(o,bend,t),blend(bend,tip,t),t)),t=>(1-t)*6.56,
    (u,v)=>tone(shade,lilac,v*.68),.12,5)
 for(let j=0;j<18;j++){
    const t=j/18
    const p=blend(blend(o,bend,t),blend(bend,tip,t),t)
    const size=(1-t*.64)*(6.8+rnd()*2.6)
    const az=j*2.42
    const center=add(p,ring(az,size*.78))
    const c=tone(shade,lilac,.07+.49*t+.24*rnd())
    const q=add(center,ring(az,size*1.16,-size*.61))
    const top=add(center,[0,0,size*.7]),end=add(center,[0,0,-size*1.56])
    for(let s of [-1,1]){
       const edge=add(center,ring(az+s*1.26,size*.97,-size*.23))
       b.face(top,q,edge,c,.09)
       b.face(end,q,edge,tint(c,.97))
       b.face(end,top,edge,tint(c,.56))
    }
 }
}
// Cascades vary both in reach and density. The lowest buds are almost white.
function vine(b,o,total,rnd){
 for(let i=0;i<total;i++){
    const a=tau*(i/total+.13*rnd())
    const reach=rnd()*42+14
    const drop=32+rnd()*76
    const root=add(o,ring(a,rnd()*14,4))
    const point=t=>add(root,ring(a+.21*sin(t*tau+i),reach*(1-(1-t)**2),16*sin(t*pi)-drop*t**2))
    b.tube(samples(9,point),t=>2.17-t*1.62,0x452c38,.1,4)
    const hue=tone(leaf,lime,rnd())
    for(let j=0;j<11;j++){
      const t=j/11,h=j*2.4
      const p=point(t)
      blade(b,p,h,10+rnd()*13,5+rnd()*3,7-20*t,tone(moss,hue,rnd()))
      if(j<5)blade(b,p,h+2.61,11+rnd()*13,4+rnd()*4,12-22*t,tone(pine,leaf,rnd()))
    }
    raceme(b,point(.29+.51*rnd()),48+rnd()*61,a,rnd)
 }
}
export function grove(ctx,kit,field,plants){
 const {world,eye,xy,batch}=kit,{l,rnd,k,glow}=ctx
 const flowers=batch(world,'Luminous anemones',3)
 const tree=batch(world,'Wisteria',3)
 const {narrow:n}=l
 for(let [o,s,count] of plants.flowers)anemones(flowers,o,s,count,rnd)
 for(let [o,count] of plants.branches)vine(tree,o,count,rnd)
 const {front,top,w}=field
 // Sprays emerging from the actual fractures in the slab. Keep the tall
 // growing tips outside both rows, with occasional petals on the stone.
 for(let side of [-1,1]){
   const clusters=[[w+4,front+7,4],[w+9,top+12,4],[w+28,top+(front-top)*.59,3],[w-83,front+28,3],[w-132,top-14,2]]
   for(const [x,y,c] of clusters){
     const o=xy(side*x,y,.64)
     anemones(flowers,o,.52,c,rnd)
     vine(tree,o,2,rnd)
     glow(world,...o,126,109,0x241436,.83,false)
   }
 }
 for(let j=0;j<67;j++){
   const side=j%2?-1:1
   const p=xy(side*(w-rnd()*89),rnd()>.5?top+rnd()*44:front-rnd()*19,1.71)
   blade(flowers,p,tau*rnd(),4+rnd()*7,2+rnd()*2,-.18,tone(lavender,lilac,rnd()))
 }
 const canopy=n?[[-337,top-239,136],[201,top-269,37],[-393,front+261,86],[394,front+459,54]]:
   [[-777,-196,132],[-715,283,98],[652,-393,116],[809,413,53]]
 for(let j=0;j<canopy.length;j++){
   const [x,y,z]=canopy[j],side=x>0?1:-1
   const branch=eye(x,y,z)
   const point=t=>add(branch,[side*(331*t-28),83*sin(3.1*t)+53*t*t,92*t])
   tree.tube(samples(14,point),t=>3+t*12,(u,v)=>tone(0x19172e,0x5a3147,.63+.33*sin(u*tau*3+v*5)),.09,9)
   for(let i=0;i<5;i++){
     const root=point(.56+.085*i),sign=i%2?1:-1
     const arm=t=>add(root,[-t*63*side,sign*(19*t+53*t*t),t*22-33*t*t])
     tree.tube(samples(6,arm),t=>4.37*(1-t),0x4b3346,.12,5)
     for(let j=0;j<12;j++)blade(tree,arm(j/12),.63+2.4*j,15,6,6,tone(leaf,moss,sin(j)*.44+.53))
     if(i%2)raceme(tree,arm(.96),97,1.26+i*.61,rnd)
   }
   for(let i=0;i<5;i++){
     const q=point(.139*i)
     vine(tree,q,3,rnd)
     if(i<3)raceme(tree,q,89+rnd()*67,1.26+j*1.9,rnd)
     anemones(flowers,q,.67,1,rnd)
   }
 }
 flowers.make();tree.make()
 const motes=dust(world,420,()=>[[rnd()*1750-875,rnd()*1670-792,rnd()*281-232],4+rnd()*18,rnd()>.5?0xffdc9c:0xadfcff,rnd(),.18+rnd()*.28],3)
 const rain=dust(world,287,()=>[[rnd()*2167-972,rnd()*1512-277,rnd()*336-85],14+rnd()*68,rnd()>.83?white:0x91edff,rnd(),.13+rnd()*.26],2)
 const fireflies=dust(world,201,i=>[add(plants.flowers[i%plants.flowers.length][0],ring(tau*rnd(),rnd()*79,rnd()*58)),4+rnd()*16,rnd()>.3?white:lilac,rnd(),.25+rnd()*.45],3)
 return (t,a,b,e)=>{
    const echo=e.name==='level'||e.name==='golden'?pulse(e.age,2.47):0
    const active=max(pulse(a,2.82),pulse(b,2.42),echo)
    motes(t,.68+active*.29)
    rain(t,.49+active*.81)
    fireflies(t,.92+active*.36)
 }
}
