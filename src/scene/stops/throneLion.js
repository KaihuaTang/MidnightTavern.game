// The regent of the foundry. A bronze skull cast around a hollow hot mouth,
// chased plates of the mane and a separately hinged lower mandibular casting.
import {PI,tau,sin,cos,sqrt,abs,max,pulse,group,gold,lamp,finish} from './fairForge.js'

const aurum=gold(0xe49a40),honey=gold(0xf4b557),bronze=gold(0xae6128),burnt=gold(0x713414)
const shade=finish(0x311914,.64),iron=finish(0x282127,.71),char=0x10090c
const tooth=gold(0xffdc87),spark=lamp(0xff9a05,1.52)
const signs=[-1,1]

// A ridged piece of embossed metal. Local +Y is the long direction. Five
// fold lines let the thin cut edges catch different parts of the light.
export function blade(b,w,h,d,tint,etch=false){
 const shape=(u,v,z=0)=>{
   const r=v<.25?.56+1.76*v:(1-v)/.75
   const ridge=(1-abs(u))*(.22+.84*sin(PI*v))
   return [u*w*r,h*v,d*(ridge-.64*v*v)+z]
 }
 const cuts=[-1,-.92,-.72,0,.72,.92,1],rows=[0,.25,.56,1]
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const a=cuts[i],c=cuts[i+1],p=rows[j],q=rows[j+1]
   b.quad(shape(a,p),shape(c,p),shape(c,q),shape(a,q),i===0||i===5?honey:i===1||i===4?bronze:tint)
 }
 for(const s of signs){
   for(let i=0;i<3;i++){
     const p=rows[i],q=rows[i+1]
     b.quad(shape(s,p),shape(s,q),shape(s,q,-5),shape(s,p,-5),burnt)
     b.quad(shape(s,p,-5),shape(s,q,-5),shape(0,q,-5-d),shape(0,p,-5-d),bronze)
   }
   if(etch){
     const g=(a,r)=>shape(a*s,r,1.43)
     b.tri(g(.79,.29),g(.18,.47),g(.55,.58),burnt)
     b.tri(g(.56,.38),g(.33,.47),g(.51,.54),honey)
     b.quad(g(.19,.54),g(.37,.61),g(.27,.82),g(.05,.59),aurum)
   }
 }
 if(etch)b.ball(shape(0,.26,-1),[2.56,2.56,2.1],honey,7,4)
}

function mantle(ctx,g){
 const {batch}=ctx
 const hinges=[]
 for(let i=0;i<18;i++){
   if(i===9)continue
   const a=i*tau/18
   const side=abs(sin(a)),y=cos(a)
   const parent=group(g,-sin(a)*40,y*40,-28,0,0,a)
   const bladelet=group(parent)
   const b=batch(bladelet)
   b.enter([0,0,2],[.05,0,0])
   blade(b,26,71+6*y,18,i%2?burnt:bronze,true)
   b.leave()
   b.enter([0,3,12],[.07,0,.173])
   blade(b,21,64+sin(a*3)*5,14,i%2?bronze:aurum,true)
   b.leave()
   if(i%2){
     b.enter([0,-3,18],[.18,0,.11])
     blade(b,19,51,13,honey)
     b.leave()
   }
   b.mesh()
   hinges.push({parent,bladelet,a,side})
 }
 return (t,show)=>{
    for(const {bladelet,parent,a,side} of hinges){
      const ripple=sin(t*1.77+cos(a)*2)
      bladelet.rotation.x=-.18+.087*ripple+.39*show
      bladelet.rotation.z=.018*sin(t*1.64+a)+.17*show
      bladelet.position.y=1.72*ripple+show*(12+side*7)
      bladelet.position.z=show*(6+3*ripple)
    }
 }
}

function ear(ctx,skull,s){
 const ear=group(skull,46*s,42,12,0,0,-.64*s)
 const b=ctx.batch(ear)
 b.ball([0,8,0],[16,20,7.3],bronze,16,9)
 b.ball([0,9,4],[11.7,16,6],shade,16,8)
 b.hoop([0,8,6],13.6,3.48,aurum,22,7,17)
 b.hoop([0,8,6],10,1.4,burnt,22,5,13)
 for(const d of signs)b.path([[0,-2,12],[6*d,7,11],[7*d,17,9]],u=>2.4*(1-u),honey,5,7)
 b.mesh()
 return ear
}

function eye(ctx,skull,s){
 const eye=group(skull,27*s,28,34,-.14,s*.39,s*.33)
 const b=ctx.batch(eye)
 b.ball([0,0,-1],[17,10,5.4],shade,16,9)
 b.ball([0,0,3],[11.6,5.25,3.9],lamp(0xff8806,1.32),20,9)
 b.ball([0,0,5],[7,3.5,2.4],lamp(0xffee64,1.65),16,9)
 b.ball([0,.17,7.3],[.96,2.99,.77],burnt,10,7)
 b.ball([-2.6,.86,7.04],1.14,lamp(0xfffdd7,1.5),6,4)
 b.path([[-15,2,1],[0,-6.3,3],[15,1,1]],u=>.62+sin(PI*u)*2.45,bronze,7,13)
 b.path([[-16,1,1],[0,5,4],[16,2,1]],u=>.56+sin(PI*u)*2.94,shade,7,13)
 b.path([[-15,2,3],[0,6.5,5],[15,1,4]],u=>.33+sin(PI*u)*1.74,honey,7,13)
 b.mesh()
 const light=ctx.glow(eye,0,0,8,58,37,0xff6d02,.61)
 return {eye,light}
}

function snout(b){
 // Flatten the cheeks into linked whisker pads. Bronze pins sit on the
 // casting surface, following its slope through to the outer corner.
 for(const s of signs){
   b.enter([s*18,7,49],[-.21,.29*s,-.31*s])
   b.ball([0,0,0],[21.8,14.6,19.1],aurum,23,15)
   for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
      const x=(1+i*4.6+j*1.5)*s,y=6-j*4.6,z=19*sqrt(max(0,1-(x/21.8)**2-(y/14.6)**2))
      b.ball([x,y,z],[1.23,.82,.62],burnt,7,4)
      b.ball([x+.28,y+.41,z+.4],[.54,.29,.47],honey,6,3)
   }
   b.leave()
   const lip=[[0,2,66],[7,1,69],[21,0,65],[33,-6,58],[36,-18,47],[35,-25,38]]
   const jaw=lip.map(([x,y,z])=>[s*x,y,z])
   b.path(jaw,u=>1.7+1.4*sin(PI*u),shade,9,21)
   b.path(jaw.map(([x,y,z])=>[x,y+2.7,z+.2]),u=>1.52+1.86*sin(PI*u),honey,8,17)
 }
 // Dark nose with a rolled lip and concave nostrils.
 b.enter([0,18,64],[.38,0,0])
 b.skin(28,11,(u,v)=>{
   const r=(5+v*19)*max(.001,sin(v*PI))**.45
   return [cos(u*tau)*r,v*19-11,sin(u*tau)*r*.54]
 },iron,true)
 for(const s of signs){
   b.enter([s*10,2,6],[0,s*.28,-s*.35])
   b.ball([0,0,0],[5.94,3.21,1.62],char,16,8)
   b.path([[-5,-1,0],[-4,2,1],[0,3,1.8],[4,1,1],[6,-2,0]],.86,bronze,6,12)
   b.leave()
   b.path([[0,-10,2],[s*8,-4,3],[s*17,1,0],[s*17,6,1],[s*12,8,2],[0,8,2]],.96,honey,6,16)
 }
 b.path([[0,-11,2],[0,-3,8],[0,3,8.9],[0,8,4]],.74,bronze,6,8)
 b.leave()
 b.path([[0,9,66],[0,5,67],[0,1,67]],1.39,burnt,6,6)
}

function bite(b){
 for(const s of signs){
    const fang=[[21,1,56],[23,-6,58],[22,-15,60],[19,-25,60],[16,-32,56]].map(([x,y,z])=>[s*x,y,z])
    b.path(fang,u=>6.55*(1-u)**.79+.01,tooth,15,15)
    b.path(fang.map(([x,y,z])=>[x+s*2.2,y+1,z-1.12]),u=>4.44*(1-u)**.81,aurum,9,13)
    for(let i=0;i<3;i++){
      const x=s*(3+i*5.1)
      b.rod([x,2,58],[x,-7+i*.42,61],3.57,tooth,8,1.21)
    }
 }
}
function jaw(ctx,skull){
 const pivot=group(skull,0,-7,14)
 const b=ctx.batch(pivot)
 b.ball([0,-47,27],[7.2,8.6,9.8],bronze,12,8)
 b.ball([0,-42,14],[34,13.5,19],bronze,22,14)
 b.ball([0,-42,19],[28,5,17],shade,18,9)
 for(const s of signs){
   const arch=[[36,1,1],[37,-19,5],[31,-36,12],[21,-45,23],[0,-47,27]].map(([x,y,z])=>[s*x,y,z])
   b.path(arch,u=>7+2.72*u,aurum,8,18)
   b.path(arch.map(([x,y,z])=>[x*.91,y+4,z+3.7]),3.6,honey,8,16)
   b.path([[s*21,-40,27],[s*22,-32,31],[s*20,-22,33]],u=>5.43*(1-u)**.86,tooth,11,13)
   for(let i=0;i<3;i++){
      const x=(i*4.5+3)*s
      b.rod([x,-42,32],[x,-34,34],3.15,tooth,8,1.15)
   }
   b.enter([s*21,-39,16],[.11,0,PI+.34*s])
   blade(b,13,33,10,aurum,true)
   b.leave()
 }
 b.enter([0,-47,19],[.05,0,PI])
 blade(b,17,33,12,honey,true)
 b.leave()
 b.mesh()
 return pivot
}

export function lion(ctx){
 const {batch,face,major,relay,glow}=ctx
 const throne=face(major,87,-5),skull=group(throne,0,2,0)
 const spread=mantle(ctx,throne)
 const ears=signs.map(s=>ear(ctx,skull,s))
 const eyes=signs.map(s=>eye(ctx,skull,s))
 const b=batch(skull)
 b.ball([0,11,-18],[61,61,39],burnt,24,17)
 b.ball([0,37,4],[44,26,32],bronze,24,14)
 b.ball([0,27,28],[16,27,15],aurum,19,13)
 // Sunken, unlit throat and rolled upper lip.
 b.ball([0,-27,17],[36.4,31,9],char,24,13)
 b.hoop([0,-27,22],32,3.7,burnt,32,8,28)
 for(const s of signs){
   b.ball([s*42,6,5],[16,31,17],burnt,17,12)
   b.path([[10*s,21,38],[14*s,15,42],[19*s,8,45],[23*s,4,47]],u=>5.4-u*1.79,bronze,8,14)
   const brow=[[9,33,34],[19,39,36],[33,44,32],[43,43,21],[48,44,13]].map(([x,y,z])=>[s*x,y,z])
   b.path(brow,u=>1.9+5.7*sin(PI*(.14+.86*u))**.72,aurum,10,16)
   b.path(brow.map(([x,y,z])=>[x,y+4,z+5]),u=>2.23*sin(PI*u),honey,6,13)
   b.path([[s*7,31,41],[s*12,47,33],[s*13,54,25]],u=>1.48*(1-u),burnt,6,9)
   for(let j=0;j<4;j++){
     b.enter([s*(29+2*j),16-j*11,30-2*j],[-.12,.25*s,-s*(2.03+j*.235)])
     blade(b,11+j,40+j*3,14,j%2?bronze:aurum,j===0)
     b.leave()
   }
   b.path([[s*46,24,26],[s*37,17,35],[s*34,11,42],[s*36,4,46]],u=>1.62+u*2.5,honey,8,12)
   b.path([[s*12,33,40],[s*19,26,40],[s*27,20,35],[s*38,21,33]],1.87,burnt,7,10)
 }
 snout(b);bite(b)
 // Crown set into the vertical keel of the forehead.
 b.enter([0,30,43],[-.53,0,0])
 blade(b,9.2,38,6,bronze,true)
 b.leave()
 b.mesh()
 const lower=jaw(ctx,skull)
 const spout=group(skull,0,-21,33)
 const mouth=glow(skull,0,-21,48,77,68,0xff6410,.45)
 relay(skull,68,70,45,0xb7702e)
 relay(spout,21,14,21,0xff9616,2.7)
 return {throne,spout,animate(t,a,event){
   const roar=max(pulse(a,1.71),event.name==='breach'?.93*pulse(event.age,.96):0)
   const attack=event.name==='strike'?pulse(event.age,.51):0
   const breath=sin(t*1.87),snap=pulse(a,.37)
   const motion=roar+.19*attack
   skull.position.set(2*sin(t*.91),2+2.9*breath+motion*11,6+motion*13)
   skull.rotation.set(-.05+.04*breath+.13*snap-.29*motion,.046*sin(t*.89)+.094*roar*sin(7*t),.028*sin(t*1.72))
   lower.rotation.x=.11+.083*sin(1.89*t)+.53*motion-.27*snap
   spread(t,motion)
   for(const [i,{eye,light}] of eyes.entries()){
      ears[i].rotation.y=(i?1:-1)*(.16+.09*sin(t*1.28+i)+.42*roar)
      eye.scale.y=.82+.09*breath+.32*motion
      light.material.opacity=.43+.12*breath+.51*motion
   }
   mouth.material.opacity=.45+.12*sin(t*7)+.31*motion
   return motion
 }}
}
