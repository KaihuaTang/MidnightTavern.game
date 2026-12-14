import {group,V,cos,sin,abs,min,PI,tau,ease,lamp,gold,finish} from './fairForge.js'
import {paperLamp,flags} from './fairLantern.js'

const red=0xaa2017,ink=0x180f1b,leaf=gold(0xebad4a),brass=gold(0xa7581e),lacquer=finish(0xca3017,.13)
const pine=0x5b1d16,black=0x1b1c2b
export function timber(ctx){
 const {l,band,combat,k,coord,slab,batch,rnd,glow,base}=ctx
 const top=l.narrow?(combat?-(283+band*.4)/k:(l.shopY-l.shopH/2-l.cy-23)/k):-(combat?288+.62*band/k:325+band/k)
 const foot=l.narrow?(combat?(291+band*.4)/k:174/k):(combat?288+.62*band/k:206)
 const w=l.narrow?505:569
 const outline=[[-w,top],[w,top],[w,foot],[-w,foot]]
 slab(outline)
 const b=batch()
 // Lacquered joists, projecting mortises, thin brass pegs and pinned edging.
 for(let i=0;i<4;i++){
   const [x,y]=outline[i],[xx,yy]=outline[(i+1)%4]
   const a=coord(x,y),z=coord(xx,yy),at=(u,h)=>{
     const p=a.clone().lerp(z,u);p.z=h;return p
   }
   for(const [h,size,height,c] of [[-60,42,78,pine],[-36,54,16,ink],[-22,30,32,red],[-12,36,4,brass],[-5,32,10,black],[.21,19,.7,pine],[.82,9,.6,lacquer],[1.2,1.81,.4,brass]]){
     b.beam(at(0,h),at(1,h),size,height,c)
   }
   const n=Math.ceil(a.distanceTo(z)/209)
   for(let j=0;j<=n;j++){
     const p=at(j/n,0)
     b.enter(p,[0,0,Math.atan2(z.y-a.y,z.x-a.x)])
     b.box([0,0,-39],[27,54,76],red,2)
     b.box([0,0,-9],[25,26,18],brass,1)
     b.box([0,0,.9],[21,19,1.24],black)
     for(const s of [-1,1])b.box([s*9,0,1.61],[1.1,17,.25],leaf)
     for(let q=0;q<5;q++){
       const u=q*tau/5
       b.tri([1,1,1.64],[7*cos(u-.53),7*sin(u-.53),1.65],[7*cos(u+.53),7*sin(u+.53),1.65],leaf)
     }
     b.leave()
   }
 }
 // The floor turns into open, irregularly stained boards at the tea stalls.
 const start=coord(0,foot).y-19
 const reach=l.narrow?675:646
 for(let j=0;j<13;j++){
   const y=start-j*25
   const z=-12-j*2.7
   for(let i=0;i<4;i++){
     if((i===1||i===2)&&(!l.narrow||j>1))continue
     if(!l.narrow&&i===0&&j>1)continue
     const w=reach/2
     b.box([(i-1.5)*w,y,z],[w-1.3,24.4,17],[pine,0x752b1b,0x862d1e,0x5b1b11][Math.floor(rnd()*4)],.92)
   }
   for(const d of [-1,1]){
     b.box([d*reach,y,z],[41,25,33],red)
     b.box([d*(reach-14),y,z+16],[2.5,24.8,2.5],leaf)
   }
 }
 // A red balustrade returns along both sides of the stairs. The open bay
 // leaves room to see down the steps and to fan out a full hand of cards.
 for(const s of [-1,1]){
   const left=l.narrow?260:426
   const rail=t=>V((left+t*(reach-left))*s,start-89+48*t*t,17+15*t*t)
   for(let i=0;i<7;i++){
     const p=rail(i/6)
     b.enter(p)
     b.box([0,0,-28],[10,10,67],red,.8)
     if(i%3===0){
        b.box([0,0,-30],[19,19,85],lacquer,1)
        b.box([0,0,10],[25,25,5],ink,.8)
        b.box([0,0,14],[21,21,3],brass)
        b.ball([0,0,23],[9,9,8],black)
        b.ball([0,0,30],3,leaf,8,5)
        b.hoop([0,0,20],9,.91,leaf,12,5)
     }
     b.leave()
     if(i===0)continue
     for(const [z,size,thick,c] of [[-20,5,6,red],[0,14,9,lacquer],[5,15,2,leaf]]){
        const a=rail((i-1)/6),v=rail(i/6)
        a.z+=z;v.z+=z
        b.beam(a,v,size,thick,c)
     }
   }
   if(!l.narrow)for(const y of [top,foot]){
     const p=coord(s*w,y,-121)
     b.enter(p)
     b.rod([0,0,0],[0,0,136],23,red,12,20)
     b.rod([0,0,129],[0,0,144],21,brass,12,17)
     b.ball([0,0,151],[13,13,12],ink)
     b.hoop([0,0,147],12,1.6,leaf,14,5)
     b.ball([0,0,163],4,leaf,8,5)
     b.leave()
   }
 }
 b.mesh()
 return {top,foot}
}

function kiosk(ctx,x,y,depth,angle,size,lanterns=true){
 const {at,base,batch,rnd,glow}=ctx
 const stand=group(base,...at(x,y,depth).toArray(),-.49,0,angle,size)
 const b=batch(stand)
 // Warm screens caught between dark wooden uprights.
 b.box([0,0,-94],[234,157,162],pine,4)
 b.box([0,-79,-90],[209,3,112],lamp(0xff9d35,.82))
 for(const x of [-102,-51,0,51,102]){
   b.box([x,-82,-87],[5,6,129],ink)
   b.box([x,-85,-130],[6,4,7],brass)
 }
 for(let j=0;j<25;j++)b.box([(j-12)*8.5,-84,-89],[1.3,2,115],pine)
 for(let j=0;j<5;j++)b.box([0,-86,-54-j*17],[209,2,2],pine)
 b.box([0,-99,-143],[252,43,14],pine,1)
 b.box([0,-121,-143],[240,6,6],brass)
 for(const s of [-1,1]){
   b.box([s*113,-89,-97],[15,18,181],lacquer,1.3)
   for(const z of [-34,-43,-152])b.box([s*113,-89,z],[18,22,4],brass)
 }
 b.box([0,-83,-19],[276,26,18],red,2)
 b.box([0,-89,-7],[286,36,12],ink,1.2)
 // Paired overlapping ceramic slopes. The ends curl up more strongly at
 // the bottom eaves. The glint on every third ridge catches the moon.
 for(const s of [-1,1]){
   const roof=(u,v,dz=0)=>V(u*(111+42*v),s*v*106,75*(1-v)**2+8*(1-v)+u**4*(18+28*v)+dz)
   for(let i=0;i<22;i++){
      const a=i/11-1,d=(i+1)/11-1
      for(let j=0;j<8;j++){
         const v=j/8,w=(j+1)/8
         const c=[0x22365b,0x212d4e,0x354366,0x17274a,0x2d3d62][Math.floor(5*rnd())]
         b.quad(roof(a,v),roof(a,w),roof(d,w),roof(d,v),c)
         b.quad(roof(a,w,-1.7),roof(a,w,0),roof(d,w,0),roof(d,w,-1.7),black)
      }
      const row=Array.from({length:9},(_,j)=>roof(a,j/8,1))
      b.path(row,2.72,i%3===0?0x4b5e7e:0x303e62,5)
      b.rod(roof(a,.986,1),roof(a,1.027,1),3.8,brass,6)
      for(const [dz,thick,c] of [[-5,8,red],[-9.4,2,brass],[-13,5.5,black]]){
        b.beam(roof(a,1,dz),roof(d,1,dz),13,thick,c)
      }
   }
   for(const q of [-1,1]){
     const row=Array.from({length:14},(_,j)=>roof(q,j/13,4))
     b.path(row,6.1,ink,7)
     b.path(row.map(p=>p.clone().add(V(0,0,5))),2.38,leaf,5)
     b.ball(roof(q,1,4),5.9,brass,8,5)
   }
 }
 const ridge=Array.from({length:17},(_,j)=>[(j-8)*15,0,87+((j-8)/8)**4*25])
 b.path(ridge,8,black,8)
 b.path(ridge.map(([x,y,z])=>[x,y,z+7]),2.53,brass,6)
 for(const s of [-1,1]){
   b.ball([s*120,0,113],10,brass,9,5)
   b.rod([s*120,0,116],[s*122,0,132],6,leaf,8,0)
 }
 if(lanterns)for(let i=-3;i<=3;i++){
   const x=i*36,z=-51+3*cos(i*2.81)
   b.rod([x,-108,-8],[x,-108,z],1.5,ink)
   paperLamp(b,[x,-108,z],14,i%3===0)
   b.rod([x,-108,z-20],[x,-108,z-41],1.5,red)
 }
 b.mesh()
 if(lanterns){
   const light=glow(stand,0,-122,-53,323,156,0xff7014,.42)
   light.rotation.x=.98
 }
}

// A crossing above the market stream. Its centre line is a real arch. The
// little costumed musicians step along the same parabola as the footboards.
function taiko(ctx,top,foot){
 const {base,l,batch,rnd,at,glow,relay,p}=ctx
 const narrow=l.narrow
 const origin=at(narrow?-38:-119,narrow?top-48:foot+212,narrow?-37:-219)
 const pier=group(base,...origin.toArray(),p.angle,-.04,narrow?.09:-.056,narrow?1.32:2.0)
 const arch=group(pier,0,0,0,narrow?-.89:-.95)
 const b=batch(arch)
 const level=t=>62-71*t*t
 const point=(t,y,z)=>[213*t,y,level(t)+z]
 for(let i=-20;i<20;i++){
   const u=i/20,v=u+.05
   b.beam(point(u,0,-6),point(v,0,-6),85,10,[0x8d381f,0xad4a25,0x793221][Math.floor(3*rnd())],.73)
   for(const s of [-1,1]){
      for(const [y,z,w,h,c] of [[43,-16,12,17,red],[43,-27,13,6,black],[44,-31,14,2,brass],[42,13,6,6,lacquer],[42,32,11,8,lacquer],[42,37,10,2,brass]]){
         b.beam(point(u,y*s,z),point(v,y*s,z),w,h,c)
      }
   }
 }
 for(const s of [-1,1]){
   for(let i=-10;i<=10;i++){
      b.enter(point(i/10,s*42,0))
      b.box([0,0,16],[6,6,30],red)
      if(!(i%5)){
        b.box([0,0,2],[12,13,87],lacquer,1)
        b.box([0,0,46],[15,16,4],brass)
        b.box([0,0,50],[13,14,4],ink)
        b.ball([0,0,55],6,black,8,5)
        b.ball([0,0,61],2.5,leaf,6,4)
        b.ball([0,s*7,16],3,brass,6,4)
      }
      if(!(i%2))b.ball([0,s*6,-15],[4,1.75,4],brass,6,4)
      b.leave()
   }
   b.box([s*196,0,-104],[32,129,183],pine,2)
   b.box([s*196,0,-32],[47,137,9],brass)
   // Landing planks, diagonal bracing and a pair of hanging approach lamps.
   for(let j=0;j<8;j++){
      b.box([s*(220+j*14),0,-16],[13.72,105,12],j%2?pine:0x83341d,.73)
   }
   for(const d of [-1,1]){
      b.box([s*267,d*49,-26],[126,11,18],red,.94)
      b.beam([s*196,d*48,-98],[s*298,d*48,-28],12,13,pine,1)
      b.box([s*310,d*48,-98],[18,18,159],pine,1)
      b.box([s*307,d*48,-39],[28,26,8],brass,1)
   }
   b.box([s*252,34,27],[8,9,81],red,1)
   b.box([s*244,34,64],[36,8,6],black,1)
   b.box([s*244,34,67],[38,8,2],brass)
   b.rod([s*232,34,43],[s*232,34,65],1.8,ink)
   paperLamp(b,[s*232,34,37],11.6,true)
   b.rod([s*232,34,8],[s*232,34,24],1.33,red)
   for(let j=-8;j<=8;j++){
      const u=j/10
      b.enter(point(u,50*s,-15),[-s*PI/2,0,0])
      for(let m=0;m<5;m++){
         const a=m*tau/5
         b.tri([0,0,4],[5*cos(a-.51),5*sin(a-.51),4],[5*cos(a+.51),5*sin(a+.51),4],leaf)
      }
      b.leave()
   }
 }
 b.mesh()
 const kids=[]
 for(let i=0;i<4;i++){
   const child=group(arch)
   const q=batch(child)
   const hue=[0x218c9a,0xde3022,0xc81a36,0x165ea1][i]
   q.lathe([0,0,0],[[8,1],[13,2],[9,17],[12,25],[6,33],[0,34]],hue,10)
   q.lathe([0,0,0],[[10,11],[11,16]],leaf,12)
   q.ball([0,0,43],[11.5,11.5,12],ink)
   q.ball([0,-4,42],[11.4,10.2,10.8],0xffe2a7)
   for(const d of [-1,1]){
     q.rod([d*6,-3,49],[d*10,-6,61],5.1,0xffdea0,7,.05)
     q.rod([d*6,-8,49],[d*10,-8,59],3.2,red,5,.1)
     q.rod([d*3,-14.1,42],[d*8,-12.2,44],1.1,ink,5,.54)
     q.rod([d*3,-14,39],[d*8,-12,40],1.14,red,5,.45)
     q.rod([d*8,-4,23],[d*16,-8,17],6.4,hue,8,5.5)
   }
   q.ball([0,-15.5,38],2,ink,7,4)
   if(i%2===0){
     q.rod([14,-7,9],[19,-11,65],1.2,ink)
     q.rod([19,-11,63],[30,-10,63],1.1,leaf)
     paperLamp(q,[28,-11,50],8,true)
   }else{
     q.rod([0,-15,18],[0,-26,18],12,red,12)
     q.rod([0,-26,18],[0,-28,18],10,0xffbd54,12)
     q.ball([0,-28,18],4,ink,8,5)
   }
   q.mesh()
   const shadow=glow(child,0,0,.27,49,33,0x090307,.71,false)
   shadow.position.z=.24
   kids.push(child)
 }
 relay(kids[0],12,10,40,0xff5d14)
 return (t,power)=>{
   for(const [i,kid] of kids.entries()){
     const v=(t*.058+.25*i+.096)%1,u=v*2-1
     const step=sin(t*6.1+i*2.73)
     kid.position.set(...point(u,0,abs(step)*2+power*(8+3*step)))
     kid.rotation.x=.066*sin(6.1*t+i*2.73)
     kid.rotation.z=.34+.14*sin(t*2.25+i)
     kid.rotation.y=.07*step+.25*power
     kid.scale.setScalar(.001+ease(min(v,1-v)*9))
   }
 }
}
export function street(ctx,{top,foot}){
 const narrow=ctx.l.narrow
 if(narrow){
   kiosk(ctx,-355,top-165,12,.23,1.12)
   kiosk(ctx,297,top-302,-94,-.22,1.24)
   kiosk(ctx,-330,foot+167,-73,.17,1.1)
   kiosk(ctx,470,foot+281,-133,-.45,1.24)
   flags(ctx,[[-241,top-173,22,1,.19],[219,top-183,8,.82,-.21],[-190,foot+77,17,.81,-.13]])
 }else{
   kiosk(ctx,-716,top+33,-23,.24,1.17)
   kiosk(ctx,-476,top-74,-84,-.15,.82)
   kiosk(ctx,693,-357,-21,-.19,1.17,false)
   kiosk(ctx,-778,-90,-24,.29,1.05)
   kiosk(ctx,-732,145,-9,-.15,1.06)
   kiosk(ctx,781,343,-61,.19,1.23)
   flags(ctx,[[-607,-193,138,1.14,.1],[-807,-251,142,.95,.3],[-611,44,129,1.06,-.17],[792,-309,31,.89,-.32],[591,-316,15,1,.11]])
 }
 return taiko(ctx,top,foot)
}
