import * as T from 'three'
import {V,PI,tau,sin,cos,abs,min,mix,pulse,ease,group,gold,lamp,finish} from './fairForge.js'

const rim=gold(0xe9a041),bronze=gold(0x9c5222),burnt=gold(0x5b2a14)
const iron=finish(0x33282a,.76),oxide=finish(0x544039,.53),dark=finish(0x191317,.61)
const heat=lamp(0xff7405,1.14),lemon=lamp(0xffd72e,1.47)
const sides=[-1,1]

// Cast chain links lie on successive tangent frames of a hanging curve.
// Alternating the normal on each link gives the interlocking shadows.
export function chain(b,nodes,r,n,m=10){
 const curve=new T.CatmullRomCurve3(nodes.map(p=>V(...p)))
 const long=curve.getLength()/n*.735
 const up=V(0,1,0)
 for(let i=0;i<n;i++){
    const f=(i+.5)/n
    const mid=curve.getPointAt(f),dir=curve.getTangentAt(f)
    b.enter(mid,new T.Quaternion().setFromUnitVectors(up,dir))
    b.enter([0,0,0],[0,i%2?-.47:1.1,0])
    b.hoop([0,0,0],r,r*.42,i%3?bronze:oxide,m,5,long)
    b.leave();b.leave()
 }
}

// Surface coordinates travel down the flow. The radius contracts as the
// stream accelerates, then opens into a lipped crown where the metal lands.
function stream(parent,ctx,rad,throwZ,quality=1){
 const u={source:{value:V()},sink:{value:V()},r:{value:rad},launch:{value:throwZ},clock:{value:0},marks:{value:ctx.tex(1)}}
 const geo=new T.PlaneGeometry(1,1,Math.ceil(33*quality),Math.ceil(44*quality))
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,
 vertexShader:`
 uniform vec3 source,sink;
 uniform float r,clock,launch;
 varying vec2 v;
 void main(){
    v=uv;
    float a=uv.x*6.2831853,t=uv.y;
    vec3 p=mix(source,sink,vec3(t,t*t,t));
    vec3 motion=(sink-source)*vec3(1.,2.*t,1.);
    p.z+=launch*t*(1.-t);
    motion.z+=launch*(1.-2.*t);
    vec3 axis=normalize(motion);
    vec3 B=normalize(cross(axis,vec3(1.,0.,0.)));
    vec3 A=normalize(cross(B,axis));
    float q=t*14.-clock*9.;
    float wave=.065*cos(5.*a+q)+.046*sin(a*3.-q*1.83)+.031*sin(q*3.+a*8.);
    float lip=pow(t,16.)*(.61+.21*sin(6.*a+clock*6.));
    float radial=r*(1.13-.54*t+lip+wave);
    p+=radial*(cos(a)*A+sin(a)*B);
    p.x+=sin(q*.86)*r*.063;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 uniform float clock;
 uniform sampler2D marks;
 varying vec2 v;
 void main(){
   float x=v.x*6.2831853,y=v.y*2.48-clock*1.57;
   float cracks=texture2D(marks,vec2(4.*v.x,y*.32)).r;
   float a=sin(x*9.+y*.41+sin(7.*x-y*1.9)+.74*cracks);
   float h=.48+.31*a+.15*sin(19.*x+4.2*y)+.19*cracks+.11*sin(3.*x-y);
   h+=.09*sin(44.*x+8.*y+2.3*a)+.06*sin(13.*x+22.*y+cracks*5.);
   float band=pow(abs(sin(x)),.86);
   vec3 pool=vec3(1.,.135,.003);
   vec3 c=mix(pool,vec3(1.,.62,.028),smoothstep(.08,.65,h));
   c=mix(c,vec3(1.,1.,.59),smoothstep(.58,.92,h));
   c=mix(vec3(.84,.081,.002),c,.37+band*.63);
   c+=vec3(.62,.33,.078)*(1.-smoothstep(.0,.24,v.y)+smoothstep(.86,1.,v.y));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 } `
 })
 const liquid=new T.Mesh(geo,material)
 liquid.frustumCulled=false;parent.add(liquid)
 return (t,from,to,factor=1)=>{
    liquid.visible=factor>.012
    if(!liquid.visible)return
    u.clock.value=t
    u.r.value=rad*factor
    u.source.value.copy(from);u.sink.value.copy(to)
    u.launch.value=throwZ
 }
}

function pool(ctx,parent,rad){
 const u={time:{value:0},pour:{value:0},marks:{value:ctx.tex(1)}}
 const mat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
 vertexShader:`varying vec2 q;uniform float pour;
 void main(){
   q=uv*2.-1.;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,(-17.-21.*q.y)*pour,1.);
 }`,
 fragmentShader:`varying vec2 q;uniform sampler2D marks;uniform float time;
 void main(){
   float r=length(q);
   float f=texture2D(marks,.58*q+vec2(.13*time,.21*time)).r;
   float a=atan(q.y,q.x)+.37*time;
   float foam=texture2D(marks,.74*q+vec2(.16*sin(time+q.y*4.),.1*cos(q.x*3.+time))).g;
   float s=.45+.22*sin(r*24.-time*6.+f*4.+foam*7.)+.16*sin(5.*a+sin(r*14.))+f*.61;
   s+=.14*cos(51.*r+sin(14.*a)+16.*f-2.*time)+foam*.33;
   vec3 c=mix(vec3(1.,.124,.004),vec3(1.,.76,.042),smoothstep(.21,.88,s));
   c+=vec3(.44,.39,.29)*(1.-smoothstep(.1,.59,r));
   c*=1.-.67*smoothstep(.69+f*.45,.99,r);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`})
 const liquid=new T.Mesh(new T.CircleGeometry(rad,48),mat)
 parent.add(liquid)
 return (t,pour=0)=>{u.time.value=t;u.pour.value=pour}
}

function splash(ctx,parent,at,n){
 const {batch,rnd}=ctx
 const b=batch(parent),o=group(parent)
 b.ball([0,0,0],[1.34,2.26,1.34],lemon,6,4)
 const drops=b.mesh(n)
 const seeds=Array.from({length:n},()=>[rnd(),rnd(),rnd(),rnd()])
 return (t,factor)=>{
   drops.visible=factor>.015
   if(!drops.visible)return
   for(const [i,[a,b,c,d]] of seeds.entries()){
     const u=(d+t*(1.37+.72*a))%1
     const r=(u*35+6)*(b+.63)*factor
     const h=4*u*(1-u)*(11+c*28)*factor
     const angle=a*tau
     o.position.set(at.x+r*cos(angle),at.y+h,at.z+r*sin(angle))
     o.rotation.set(.63*angle,.41,angle+u*3)
     o.scale.setScalar((.42+b)*factor*sin(u*PI)**.32)
     o.updateMatrix();drops.setMatrixAt(i,o.matrix)
   }
   drops.instanceMatrix.needsUpdate=true
 }
}

// A half-submerged receiving dish is pitched toward the viewer so the ripples
// and the stream's impact stay visible in both camera configurations.
export function fountain(ctx,beast){
 const {batch,glow,relay}=ctx,{throne,spout}=beast
 const anchor=V(1,-146,87)
 const vessel=group(throne,...anchor.toArray(),-1.17,0,0)
 const b=batch(vessel)
 b.lathe([0,0,0],[[.01,-61],[42,-61],[48,-47],[58,-39],[67,-26],[73,-6],[73,4],[62,4],[59,-5]],iron,40)
 for(const [z,r,d,c] of [[-57,43,3,rim],[-44,53,2,bronze],[-19,68,2,bronze],[-8,72,4,rim],[3,71,3.6,bronze],[4,65,2,heat]])b.hoop([0,0,z],r,d,c,36,6)
 for(let i=0;i<18;i++){
   b.enter([0,0,0],[0,0,tau*i/18])
   b.beam([49,0,-48],[71,0,-8],6,4,bronze,.77)
   b.ball([71,0,-11],3.42,rim,7,4)
   b.leave()
 }
 b.mesh()
 const molten=pool(ctx,vessel,65)
 const streamOut=stream(throne,ctx,10.6,97)
 const sparks=splash(ctx,throne,anchor,68)
 const glowFall=glow(throne,0,-89,125,119,248,0xff6304,.39)
 const glowPool=glow(throne,0,-144,129,198,91,0xff810a,.56)
 const point=V()
 relay(vessel,52,52,31,0xff6d09,1.84)
 return (t,roar)=>{
   spout.getWorldPosition(point)
   throne.worldToLocal(point)
   molten(t);streamOut(t,point,anchor,1+roar*.51+.068*sin(4*t))
   sparks(t,.62+roar*.76)
   glowFall.material.opacity=.37+.31*roar+.054*sin(t*13)
   glowPool.material.opacity=.49+.19*roar+.061*sin(t*7)
 }
}

function bowl(ctx,parent){
 const b=ctx.batch(parent)
 b.lathe([0,0,0],[[.01,-59],[28,-58],[44,-53],[57,-39],[65,-17],[66,17],[63,36],[68,46],[66,51],[56,52],[54,37],[49,20],[1,18]],iron,38)
 for(const [z,r,d,c] of [[-54,39,4,bronze],[-44,52,3,bronze],[-31,61,2,rim],[-24,63,2,burnt],[22,65,3,bronze],[27,65,2,rim],[38,65,4,bronze],[44,68,3,heat],[50,66,4.2,rim]]){
   b.hoop([0,0,z],r,d,c,36,7)
 }
 for(let i=0;i<16;i++){
   b.enter([0,0,0],[0,0,i*tau/16])
   b.beam([44,0,-53],[63,0,-25],4,4,bronze,.67)
   b.beam([63,0,-25],[66,0,31],4,4,burnt,.64)
   b.ball([64,0,-26],3,rim,7,4)
   b.ball([67,0,27],3,rim,7,4)
   const top=[69,0,19],bottom=[69,0,-23]
   for(const s of sides){
      const corner=[66,12*s,-1]
      b.beam(top,corner,2.26,2.26,bronze)
      b.beam(corner,bottom,2.26,2.26,bronze)
      b.tri([69,0,13],[70,s*8,0],[69,0,-16],i%2?oxide:bronze)
   }
   b.ball([70,0,0],3,i%4?rim:heat,6,4)
   b.leave()
 }
 b.rod([0,0,-58],[0,0,-67],20,bronze,18,15)
 b.hoop([0,0,-66],14,3,iron,16,6)
 b.lathe([0,0,0],[[0,-67],[11,-67],[10,-68],[0,-69]],lemon,15)
 for(const s of sides){
   b.rod([s*58,0,4],[s*82,0,4],16,bronze,18,14)
   b.rod([s*77,0,4],[s*86,0,4],12,rim,12,9)
 }
 b.mesh()
}

export function cauldron(ctx){
 const {face,minor,batch,glow,relay}=ctx
 const support=face(minor,63,-3)
 const pivot=group(support,0,161,0)
 const pendulum=group(pivot,0,-161,0)
 const vessel=group(pendulum)
 bowl(ctx,vessel)
 const b=batch(pendulum)
 for(const s of sides){
   const p=[s*77,3,0]
   b.ball(p,[11,12,11],iron)
   b.path([p,[s*79,29,1],[s*72,62,0],[s*57,87,0],[s*38,95,0]],5.2,bronze,8,16)
   b.hoop([s*38,95,0],9,3.1,bronze,13,6)
   chain(b,[[s*38,96,0],[s*51,155,0],[s*67,264,-8]],7,9,14)
 }
 b.mesh()
 const molten=group(vessel,0,0,45),spout=group(vessel,0,-59,47)
 const leak=group(vessel,0,0,-68)
 const surface=pool(ctx,molten,58)
 const hot=glow(pendulum,0,41,54,239,137,0xff7205,.43)
 const edge=glow(pendulum,0,-49,34,124,95,0xff5306,.36)
 const falling=stream(support,ctx,11,74,.86)
 const trickle=stream(support,ctx,4.1,4,.65)
 const from=V(),to=V()
 const lip=group(pendulum,0,5,45)
 relay(vessel,65,65,55,0xca7224)
 relay(molten,48,46,16,0xff9619,2.14)
 return {lip,animate(t,b,event){
   const age=min(b,event.name==='level'?event.age:Infinity)
   const pour=age<2.78?ease(age/.72)*(1-ease((age-1.69)/1.09)):0
   const jerk=age<3?sin(6.1*age)*pulse(age,3):0
   pivot.rotation.z=.076*sin(t*1.41)+jerk*.24
   pivot.position.y=161+5*sin(t*1.33)-13*pour
   vessel.rotation.x=-1.08+.094*sin(t*1.75)+.71*pour
   vessel.rotation.y=.12*sin(1.09*t)
   surface(t,pour)
   spout.getWorldPosition(from)
   support.worldToLocal(from)
   to.set(from.x-16,-308,from.z+29)
   falling(t,from,to,pour)
   leak.getWorldPosition(from)
   support.worldToLocal(from)
   to.set(from.x,-243,from.z-24)
   trickle(t,from,to,1.03-pour+.16*sin(t*8))
   hot.material.opacity=.42+.23*pour+.06*sin(7.22*t)
   edge.material.opacity=.36+.17*pour
   return pour
 }}
}
