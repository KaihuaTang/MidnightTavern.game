import * as T from 'three'
import {group,V,PI,tau,cos,sin,sat,abs,mix,finish,lamp,gold} from './fairForge.js'

const copper=gold(0x995020),bronze=gold(0x7d411a),golden=gold(0xcc8742)
const iron=finish(0x2d2425,.58),dark=finish(0x141218,.3),hot=lamp(0xff7007,1.33)
const signs=[-1,1]

function sluices(ctx,rock){
 const {batch,base,coord,glow,rnd}=ctx
 const b=batch(),y0=coord(0,rock.foot+10).y
 for(const s of signs){
   const spot=(u,x=0,z=0)=>[(212+u*72+x)*s,y0-322*u,-14-144*u+z]
   for(const d of signs){
      b.beam(spot(0,21*d),spot(1,21*d),9,16,iron,2)
      b.beam(spot(0,21*d,7),spot(1,21*d,7),4,5,copper)
   }
   for(let i=0;i<14;i++){
      const t=i/14,h=(i+1)/14
      b.beam(spot(t),spot(h),36,8,hot)
      b.beam(spot(t,0,4),spot(h,i%2?2:-3,4),9+9*rnd(),2,lamp(0xffbe28,1.37))
      if(i%3===1){
         b.beam(spot(t,-24,9),spot(t,24,9),12,14,iron,1)
         for(const d of signs)b.ball(spot(t,21*d,16),4,copper,7,4)
      }
   }
   // Open cages around the white-hot core of each stair lamp.
   for(const i of [0,2]){
      const pos=spot(.13+i*.29,15,33)
      b.enter(pos)
      b.box([0,0,-38],[33,37,94],iron,2)
      b.box([0,0,-12],[39,39,4],golden,1)
      b.lathe([0,0,0],[[10,-8],[18,-2],[18,5],[11,8],[11,42],[18,46],[18,51],[0,63]],bronze,8,PI/8)
      b.rod([0,0,7],[0,0,44],14,hot,12)
      b.hoop([0,0,25],15.5,1.69,golden,12,5)
      b.hoop([0,0,48],18,2.26,golden,12,5)
      for(let j=0;j<8;j++){
        const x=15*cos(j*PI/4),y=15*sin(j*PI/4)
        b.rod([x,y,3],[x,y,47],1.93,iron,6)
      }
      b.ball([0,0,61],5,golden,7,4)
      b.leave()
      glow(base,pos[0],pos[1],pos[2]+69,137,136,0xff7511,.52)
   }
   for(const j of [.2,.56,.9]){
      const [x,y,z]=spot(j)
      glow(base,x,y,z+18,129,217,0xff5008,.48)
   }
   const shade=glow(base,s*388,y0-104,-1,387,253,0x130808,.93,false)
   shade.rotation.z=s*.21
 }
 // A low chevron of stepped metal inlay directs the eye up the stairs.
 for(let j=0;j<14;j++){
    const y=y0-j*19-10,z=-4.71-j*9
    for(const s of signs){
       const x=112+j*3.8
       b.beam([x*s,y+8,z],[(x-21)*s,y-8,z],1.9,1,bronze)
       b.beam([(x+25)*s,y+8,z],[(x+4)*s,y-8,z],1.9,1,bronze)
       if(j%2===0)b.box([s*(x+41),y,z],[8,6,2],copper)
    }
 }
 b.mesh()
}

// A mottled pool well below the floor provides a moving orange horizon
// through the machinery and fills the shafts exposed by an orbiting camera.
function bath(ctx,rock){
 const {base,tex,coord,l}=ctx
 const u={time:{value:0},grain:{value:tex(1)},slag:{value:tex(0)}}
 const mat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 st;void main(){
 st=position.xy;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`varying vec2 st;
 uniform sampler2D grain,slag;uniform float time;
 void main(){
   vec2 p=st*vec2(.0046,.0064)+vec2(.034,.15)*time;
   float rock=texture2D(slag,p*.64).r;
   float hot=texture2D(grain,.87*p+rock*.46).r;
   float narrow=texture2D(grain,p*3.2+vec2(0.,-.14*time)).g;
   float f=2.*abs(hot-.26)+.68*rock+narrow*.49;
   float skin=smoothstep(.13,.24,f);
   vec3 c=mix(vec3(1.,.58,.042),vec3(.95,.101,.002),skin);
   c*=1.-.97*smoothstep(.28,.49,f);
   c+=vec3(.028,.004,.001);
   float edge=smoothstep(-465.,-236.,st.y)*(1.-smoothstep(203.,434.,st.y));
   gl_FragColor=vec4(c,edge*.88);
   #include <colorspace_fragment>
 }`})
 const lava=new T.Mesh(new T.PlaneGeometry(2390,930),mat)
 lava.position.set(0,coord(0,rock.foot).y-89,-394)
 base.add(lava)
 return t=>u.time.value=t
}

// A single moving cloud of lit tangential sparks. Streak size and brightness
// are analytic functions of time so a replay may be scrubbed in either order.
function sparks(ctx,rock,beast){
 const {base,batch,l,rnd,at,k}=ctx
 const n=176,b=batch()
 b.ball([0,0,0],[.9,2.57,.78],lamp(0xffad18,1.7),5,3)
 const mesh=b.mesh(n),o=group(base)
 const init=Array.from({length:n},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
 return (t,a,show)=>{
   for(let i=0;i<n;i++){
      const [x,y,z,fade,s]=init[i],h=(y+t*(.21+.29*z))%1
      const sign=i%2?1:-1
      if(i<58){
         const u=sat((a-.33*s)/1.72),angle=x*tau,r=42+(1-(1-u)**2)*(61+102*z)
         o.position.copy(beast.throne.position).divideScalar(k)
         o.position.add(V(cos(angle)*r,sin(angle)*r-64*u*u,63+97*fade))
         o.rotation.set(.2,-.26,angle+PI/2)
         o.scale.setScalar(.0001+(1.36+s)*sin(PI*u)**.61)
      }else{
         const side=i<125
         const y0=side?(l.narrow?rock.top-81:410):rock.foot+257
         const x0=side?(l.narrow?452*x:sign*(590+219*x)):sign*(154+x*213)
         const y1=y0-(side?873:262)*h
         const x1=x0+sin(5*h+tau*fade)*21
         o.position.copy(at(x1,y1,12+101*z))
         o.rotation.set(s*1.15,0,.38*cos(h*5+fade*tau))
         o.scale.setScalar(.0001+(.37+s**2*1.33)*sin(PI*h)*(1+show*.42))
      }
      o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
}

function radiance(ctx,rock,beast,pot){
 const {base,glow,at,l}=ctx
 const blooms=[]
 const add=(parent,x,y,z,w,h,col,a)=>{
    const obj=glow(parent,x,y,z,w,h,col,a)
    blooms.push([obj,a])
 }
 const dx=l.narrow?-246:-691
 for(const [x,y] of [[dx,l.narrow?rock.top-147:-186],[dx,l.narrow?rock.top-28:143],[l.narrow?336:793,l.narrow?rock.top-93:-289]]){
    const p=at(x,y,125)
    add(base,...p.toArray(),281,428,0xff4c01,.31)
 }
 add(beast.throne,0,0,1,352,350,0xff6b05,.24)
 add(beast.throne,0,-33,94,101,147,0xffad05,.26)
 add(beast.throne,0,-138,141,158,93,0xff7006,.34)
 add(pot.lip,0,24,32,184,94,0xff9101,.32)
 return (t,show,pour)=>{
   for(const [i,[o,v]] of blooms.entries()){
      const energy=i===blooms.length-1?pour:show
      o.material.opacity=v*(.89+.1*sin(t*6.17+i)+.095*sin(t*13.07-i)+.63*energy)
   }
 }
}
export function foundry(ctx,rock,beast,pot){
 sluices(ctx,rock)
 const floor=bath(ctx,rock),fire=sparks(ctx,rock,beast),haze=radiance(ctx,rock,beast,pot)
 return (t,a,show,pour)=>{floor(t);fire(t,a,show);haze(t,show,pour)}
}
