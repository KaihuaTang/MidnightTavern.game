import {group,V,cos,sin,PI,tau,abs,gold,lamp,finish} from './fairForge.js'
import {chain} from './throneMetal.js'
import {basalt} from './throneStone.js'

const iron=finish(0x2c2528,.67),black=finish(0x181318,.48),rust=finish(0x593021,.82)
const brass=gold(0xbb6a29),edge=gold(0xe29442),bronze=gold(0x6f442b)
const heat=lamp(0xff5703,1.2),sun=lamp(0xffb414,1.45)
const sides=[-1,1]

function annulus(b,inner,outer,z,depth,color,n=48){
 b.lathe([0,0,z],[[inner,0],[outer,0],[outer,-depth],[inner,-depth],[inner,0]],color,n)
}
function regalia(ctx,beast){
 const {batch,glow}=ctx
 const throne=group(beast.throne,6,0,-117,0,0,0,.886)
 const b=batch(throne)
 annulus(b,11,150,-36,51,black)
 annulus(b,54,138,-25,11,heat)
 annulus(b,61,131,-19,8,sun)
 annulus(b,72,122,-17,3,heat)
 annulus(b,127,151,-5,27,iron)
 annulus(b,132,145,-1,5,bronze)
 for(const [r,z,c] of [[100,-14,sun],[125,-8,edge],[130,1,rust],[146,-2,brass],[150,-9,black]]){
    b.hoop([0,0,z],r,2.31,c,48,5)
 }
 for(let i=0;i<30;i++){
   b.enter([0,0,0],[0,0,tau*i/30])
   b.box([0,104,-14],[i%5?3:8,49,3],i%5?rust:brass)
   b.box([0,138,3],[i%5?9:17,18,7],i%5?iron:black,.65)
   b.ball([0,137,7],3.62,brass,7,4)
   b.leave()
 }
 // Wide fluted supports lock the sun wheel into a block of basalt.
 for(const s of sides){
   b.box([s*86,-164,-33],[49,224,69],iron,5)
   b.box([s*84,-155,2],[24,157,9],black,2)
   b.box([s*83,-151,9],[8,152,4],heat)
   b.rod([s*96,-264,19],[s*96,-107,19],8.5,bronze,10)
   b.beam([s*88,-221,5],[s*45,-177,128],26,18,iron,2)
   b.beam([s*88,-203,5],[s*46,-170,131],12,18,brass,2)
 }
 b.box([0,-262,-6],[251,71,127],iron,4)
 b.box([0,-226,-6],[264,7,148],bronze,1)
 b.box([0,-241,62],[239,6,6],heat)
 b.mesh()
 const wheel=group(throne)
 const k=batch(wheel)
 for(let i=0;i<24;i++){
   k.enter([0,0,0],[0,0,tau*i/24])
   k.box([0,115,-9],[22,7,3],i%3?sun:bronze,.51)
   k.box([0,95,-8],[8,28,5],iron)
   k.leave()
 }
 k.mesh()
 const halo=glow(throne,0,1,2,357,343,0xff8404,.61)
 return (t,show)=>{
   wheel.rotation.z=-t*.218-show*.68
   halo.material.opacity=.51+sin(5*t)*.074+show*.37
 }
}

function pipe(b,path,r,hot=false,n=8){
 b.path(path,r,hot?heat:rust,n)
 for(let j=1;j<path.length;j++){
    const a=V(...path[j-1]),q=V(...path[j]),l=q.distanceTo(a)
    if(l<r*3)continue
    const p=t=>a.clone().lerp(q,t)
    for(const f of [.18,.82]){
       b.rod(p(f-4/l),p(f+4/l),r*1.35,iron,n)
       b.rod(p(f-1.6/l),p(f+1.6/l),r*1.44,brass,n)
    }
 }
}

function turbine(ctx,x,y,z,size,tilt,phase){
 const {base,at,batch,glow,p}=ctx
 const body=group(base,...at(x,y,z).toArray(),p.angle+.19,tilt,0,size)
 const fan=group(body)
 const b=batch(body)
 annulus(b,0,126,-42,59,black,36)
 annulus(b,24,118,-37,12,heat,36)
 for(let i=0;i<17;i++){
    b.enter([0,0,0],[0,0,tau*i/17])
    b.box([0,67,-27],[17,102,16],iron)
    b.box([0,83,-15],[11,26,8],rust)
    b.leave()
 }
 annulus(b,99,124,-23,18,bronze)
 annulus(b,117,123,-21,5,heat)
 b.mesh()
 const c=batch(fan)
 annulus(c,77,99,-2,31,iron)
 c.hoop([0,0,0],88,4,bronze,39,6)
 c.rod([0,0,-28],[0,0,8],39,iron,16)
 c.hoop([0,0,9],31,6,brass,20,6)
 c.rod([0,0,7],[0,0,19],24,rust,10,21)
 c.rod([0,0,19],[0,0,22],16,sun,10,15)
 for(let i=0;i<24;i++){
   c.enter([0,0,0],[0,0,tau*i/24])
   c.box([0,101,-12],[16,17,22],iron,2)
   c.ball([0,86,4],4,brass,6,4)
   if(i%3===0&&i!==0){
     c.beam([0,21,-6],[22,84,-6],21,23,rust,2)
     c.beam([0,26,6],[22,84,6],5,3,brass)
   }
   c.leave()
 }
 c.mesh()
 const glowGear=glow(body,0,0,-9,301,301,0xff5003,.54)
 return (t,motion)=>{
   fan.rotation.z=phase*(t*.27+motion*.84)
   glowGear.material.opacity=.39+.084*sin(3*t)+.21*motion
 }
}

function viaduct(ctx,top){
 const {batch,at,base,l,rnd}=ctx
 const p=at(0,top-(l.narrow?266:153),-284)
 const rear=group(base,...p.toArray(),-.73,0,0,l.narrow?1.19:1.07)
 const b=batch(rear)
 b.box([0,0,0],[2290,92,28],black,4)
 b.box([0,-48,4],[2290,7,5],brass)
 b.box([0,-48,-13],[2290,7,4],heat)
 for(let i=-7;i<=7;i++){
   b.enter([142*i,0,-78])
   b.box([71,0,-82],[31,72,268],iron,3)
   b.box([71,0,-31],[41,82,17],bronze,1)
   b.box([71,-37,-127],[12,9,162],rust)
   const arch=(j,r,y)=>[cos(j*PI/12)*r,y,sin(j*PI/12)*r-12]
   for(let j=0;j<12;j++){
     const a=arch(j,55,-36),c=arch(j+1,55,-36)
     b.quad(a,c,[c[0],-36,64],[a[0],-36,64],j%2?iron:black)
     b.quad(a,c,arch(j+1,55,36),arch(j,55,36),rust)
     b.quad(arch(j,55,-38),arch(j+1,55,-38),arch(j+1,63,-38),arch(j,63,-38),j%2?bronze:rust)
   }
   if(i%3===0&&i!==0){
      b.rod([0,87,-339],[0,87,146],18,heat,10)
      b.rod([31,87,-322],[31,87,109],7,sun,7)
      b.box([0,87,158],[74,68,44],black,2)
   }
   for(const x of [-66,-22,22,66])b.rod([x,-27,94],[x,-27,118],2.51,iron,6)
   b.rod([-71,-27,118],[71,-27,118],2.83,bronze,6)
   b.leave()
 }
 b.mesh()
}

// The counterweights ride between guide pipes. Clay-red light spills through
// a pair of split jackets as the piston moves in and out of the cylinders.
function engines(ctx,{top,foot}){
 const {l,batch,at,base,glow,p,rnd}=ctx
 const narrow=l.narrow
 const tracks=[]
 const fixtures=narrow?[[-398,top-181,.89],[476,top-153,.76],[-391,foot+260,1.14]]:[[-689,-201,1.07],[-652,146,.92],[858,81,1.25],[708,-409,1.16]]
 for(const [x,y,size] of fixtures){
    const sign=Math.sign(x)
    const body=group(base,...at(x,y,-116).toArray(),p.angle-.31,-.18*sign,.049*sign,size)
    const b=batch(body)
    b.box([0,0,-61],[135,368,61],black,4)
    for(const s of sides){
       b.box([0,s*171,-18],[139,36,68],iron,4)
       b.box([0,s*173,16],[127,9,11],bronze,2)
       b.rod([0,s*170,-16],[0,s*254,-16],26,rust,10)
       b.box([0,s*236,-4],[116,17,62],iron,2)
    }
    for(const s of sides){
       const x=58*s
       b.box([x,0,-9],[21,319,44],iron,3)
       b.rod([x,-136,22],[x,142,22],9,bronze,9)
       for(const h of [-134,-42,44,130]){
          b.box([x,h,21],[24,13,28],iron,2)
          b.ball([x,h,34],6,brass,6,4)
       }
       const q=sign*s>0
       pipe(b,[[s*38,-231,2],[s*38,-184,2],[s*82,-138,2],[s*82,132,2],[s*38,176,2],[s*38,238,2]],q?10:6,!q)
    }
    b.rod([0,-161,0],[0,167,0],32,heat,16)
    b.rod([0,-169,0],[0,-66,0],44,iron,16)
    b.rod([0,75,0],[0,161,0],44,iron,16)
    for(const y of [-151,-122,-86,-69,81,100,147]){
       b.rod([0,y-5,0],[0,y+5,0],48,abs(y)>110?rust:bronze,14)
       b.rod([0,y-1,0],[0,y+1,0],49,abs(y)>110?brass:heat,14)
    }
    b.mesh()
    const piston=group(body)
    const q=batch(piston)
    q.rod([0,-41,0],[0,43,0],36,iron,16)
    for(const d of sides){
      q.rod([0,d*21,0],[0,d*32,0],39,bronze,14)
      q.rod([0,d*12,0],[0,d*15,0],37,sun,14)
    }
    q.box([0,0,37],[39,38,11],rust,3)
    q.rod([0,0,41],[0,0,53],13,brass,8,11)
    q.mesh()
    const halo=glow(body,0,0,31,238,289,0xff4702,.51)
    tracks.push({piston,halo})
 }
 return (t,a)=>{
   for(const [i,{piston,halo}] of tracks.entries()){
     const v=sin(1.81*t+i*2.73+.46*a)
     piston.position.y=v*37
     halo.material.opacity=.27+.11*abs(v)+.21*a
   }
 }
}

function furnace(ctx,rock){
 const {top,foot}=rock
 const {at,base,l,batch,glow,rnd,p}=ctx
 const y=l.narrow?top-126:0
 const wall=batch()
 for(const s of sides){
    const pos=at((l.narrow?482:775)*s,y,-245)
    wall.enter(pos,[0,-s*.21,s*.11])
    for(let i=0;i<13;i++){
       basalt(wall,rnd,0,i*91-526,-62-rnd()*73,289,99,372)
    }
    for(let i=0;i<3;i++){
       const x=(i-1)*53
       pipe(wall,[[x-32,-608,47],[x-32,-301,47],[x,-268,47],[x,-193,47],[x-29,-168,47],[x-29,226,47],[x-58,263,47],[x-58,689,47]],11+i*4,i===1)
    }
    wall.leave()
 }
 wall.mesh()
 const links=batch()
 const paths=l.narrow?[
   [[-522,top-390],[-203,top-241],[270,top-365]],
   [[460,foot+284],[241,foot+426],[-201,foot+383],[-528,foot+205]]]:
  [[[-868,-487],[-725,-319],[-514,-349],[-337,-501]],
   [[498,-473],[604,-363],[759,-366],[888,-467]],
   [[-851,-204],[-686,82],[-617,286],[-355,505]],
   [[867,153],[757,336],[597,390],[318,508]]]
 for(const [i,path] of paths.entries()){
   const points=path.map(([x,y],j)=>at(x,y,91+sin(j*2)*34).toArray())
   chain(links,points,i<2?11:14,i<2?26:28,12)
   for(const point of [points[0],points[points.length-1]]){
      links.enter(point)
      links.box([0,0,-164],[37,39,338],black,4)
      links.box([0,0,-44],[53,52,17],bronze,2)
      links.box([0,0,-16],[46,49,18],iron,1)
      links.hoop([0,0,0],18,5,brass,15,6)
      links.ball([0,0,-9],12,rust,10,6)
      links.leave()
   }
 }
 links.mesh()
}
export function works(ctx,rock,beast){
 const {top,foot}=rock,narrow=ctx.l.narrow
 viaduct(ctx,top)
 furnace(ctx,rock)
 const press=engines(ctx,rock)
 const sunwheel=regalia(ctx,beast)
 const fan=turbine(ctx,narrow?-177:-752,narrow?top-125:-22,9,1.24,.14,1)
 const wheel=turbine(ctx,narrow?120:-649,narrow?top-206:295,-54,.86,.21,-1.4)
 return (t,show)=>{
   press(t,show);sunwheel(t,show);fan(t,show);wheel(t,show)
 }
}
