import * as T from 'three'
import {V,polar,tau,joint,towardEye,ramp,shade,light,arc,chrome,paint,steel} from './roofMill.js'

const basalt=.14
const voidBlack=0x080708,coal=0x18171a,gunmetal=0x252226,ash=0x52484a,iron=0x82716d
const red=0xff200d,ember=0xff6238,blaze=0xffd2a1
const vertex=`
varying vec2 v;
void main(){
  v=uv*2.-1.;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
// Filaments rotate independently inside and outside the line of totality.
// Noise is sampled in Cartesian coordinates so the corona has no seam.
const corona=`
varying vec2 v;
uniform float time,open,shock;
uniform sampler2D grains;
float sq(float x){return x*x;}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float fire(vec2 p){return clamp(texture2D(grains,p).r*23.-.23,.0,1.);}
void main(){
 float r=length(v);
 vec2 n=v/max(.001,r);
 float t=time*.115+open*.21;
 float a=fire(turn(t)*n*(1.8+2.4*r)+vec2(t,-t));
 float b=fire(turn(-t*.46)*n*(2.9+3.6*r)+vec2(.5,-t*.36));
 float flicker=.35*a+.65*b;
 float caustic=abs(r-.666+sin(t*6.)*.003);
 float line=exp(-caustic*259.);
 float haze=exp(-caustic*21.)*.39+exp(-caustic*6.)*.18;
 float lick=exp(-caustic*(27.-18.*flicker))*(.6*a+.4*b);
 float strength=.54+.31*abs(n.x)+open*.31;
 vec3 plasma=vec3(1.,.083,.022)*(haze+lick*.82);
 plasma+=line*vec3(1.4,.53,.28);
 plasma+=vec3(1.,.18,.039)*exp(-abs(r-.46)*19.)*(.36+1.38*flicker);
 float wave=exp(-abs(r-(.45+.51*shock))*79.);
 plasma+=wave*(1.-shock)*vec3(1.,.34,.17);
 plasma+=vec3(.25,.02,.011)*sq(max(.0,1.-r))*(.9+open);
 float density=clamp(.07+plasma.r*1.54,.0,1.)*(1.-smoothstep(.72,1.,r));
 gl_FragColor=vec4(plasma*strength/max(.21,density),density);
}`
const aperture=`
varying vec2 v;
uniform float time,open,shock;
uniform sampler2D grains;
void main(){
  float r=length(v);
  vec2 n=v/max(.002,r);
  float t=.28*time+open;
  float c=cos(t),s=sin(t);
  mat2 rot=mat2(c,s,-s,c);
  float haze=texture2D(grains,rot*n*(1.32+r*.21)).r;
  float veins=sin(7.2*atan(n.x,n.y)+r*9.+t)*.5+.5;
  float ring=abs(r-.47+.018*sin(time*3.3)+.033*veins);
  vec3 color=vec3(.31,.016,.008)*(1.-r)*(.68+veins+open*1.4);
  color+=vec3(1.,.043,.008)*exp(-ring*6.2)*(.6+haze*28.);
  color+=vec3(1.,.51,.15)*exp(-ring*24.)*(.66+open*1.1);
  float pupil=1.-smoothstep(.25,.32,r);
  color=mix(color,vec3(.018,.0,.0),pupil*open);
  color+=vec3(1.,.66,.29)*exp(-r*12.)*(1.-.95*open);
  gl_FragColor=vec4(color,1.);
}`
function phenomena(ctx,node,lens){
 const controls={time:{value:0},open:{value:0},shock:{value:1},grains:{value:ctx.tex(2)}}
 for(const [parent,frag,w,z,halo] of [[node,corona,290,-8,true],[lens,aperture,76,48,false]]){
   const mat=new T.ShaderMaterial({
     uniforms:controls,vertexShader:vertex,fragmentShader:frag,
     transparent:halo,blending:halo?T.AdditiveBlending:T.NormalBlending,
     depthWrite:!halo,side:halo?T.DoubleSide:T.FrontSide,forceSinglePass:true
   })
   const geometry=halo?new T.PlaneGeometry(w,w):new T.CircleGeometry(w*.5,72)
   const mesh=new T.Mesh(geometry,mat)
   mesh.position.z=z
   parent.add(mesh)
 }
 return (t,open,shock)=>{
   controls.time.value=t
   controls.open.value=open
   controls.shock.value=shock
 }
}

const sphere=(a,t,r)=>polar(r*Math.sin(t),a,r*Math.cos(t))
function casing(b){
 // The seams in the great circle double as the rotor's toothed race.
 b.disc(0,0,36,42,16,voidBlack,basalt,64)
 b.disc(0,0,46,39,3.4,coal,chrome,64)
 b.ring(V(0,0,48),36,1.4,red,arc,64)
 b.ring(V(0,0,49),32.3,.84,ember,light,64)
 b.ring(V(0,0,50),29.4,1.74,gunmetal,chrome,64)
 for(let i=0;i<48;i++){
   const a=i*tau/48
   b.beam(polar(28,a,50),polar(34,a,50),1.81,1.33,i%6?coal:ash,chrome)
   if(!(i%4))b.rod(polar(30,a,50),polar(30,a,52),.83,ember,arc,6)
 }
 b.skin((u,v)=>sphere(u*tau,1.03+v*2.11,61),64,18,0x280905,basalt)
 for(let i=0;i<18;i++){
   const a=i*tau/18,h=tau/18
   for(const [lo,hi,r,c] of [[.96,1.47,63.6,coal],[1.52,1.71,64.1,gunmetal],[1.735,2.57,63,coal],[2.59,3.14,63,gunmetal]]){
     const curve=(u,v)=>sphere(a+.008+u*(h-.016)+.061*v,lo+(hi-lo)*v,r)
     b.skin(curve,5,Math.ceil((hi-lo)*13),shade(c,.8+.13*(i%4)),basalt)
     for(const s of [0,1]){
       b.skin((u,v)=>curve(s,u).setLength(r-3*v),6,1,voidBlack,steel)
     }
   }
   const p=polar(63,a+.08,-1)
   b.box(p.x,p.y,p.z,3.3,12.5,8,voidBlack,basalt,a+.08)
   b.box(p.x*1.03,p.y*1.03,p.z,1,8,1.1,red,arc,a+.08)
 }
 for(const z of [-11,7]){
   b.ring(V(0,0,z),63,1.38,ash,chrome,72)
   b.ring(V(0,0,z+1.2),63,.64,red,arc,72)
 }
}

function blades(mill,body){
 // The leaves move on the same sphere rather than scaling a flat slit.
 // Each leaf has a milled leading edge, a recessed hot strip and a pivot.
 const parts=[]
 for(let i=0;i<12;i++){
   const hub=joint(body),leaf=joint(hub),b=mill.batch(leaf)
   hub.rotation.z=i*tau/12
   const phase=i%3
   const radius=66+.29*phase
   function p(u,v,h=0){
     const latitude=.105+.924*v
     const a=(.512*u+.015)+.194*Math.sin(v*2.26)-.092*v+.055*u*(1-v)
     return sphere(a-.26,latitude,radius+h)
   }
   b.skin(p,9,17,shade(gunmetal,.61+phase*.11),basalt)
   for(const s of [0,1]){
     b.skin((u,v)=>p(s,u,-3.21*v),20,1,s?voidBlack:ash,basalt)
     b.skin((u,v)=>p(u,s,-3.21*v),8,1,voidBlack,basalt)
   }
   b.skin((u,v)=>p(.006+u*.026,v,.28),2,16,ash,basalt)
   b.skin((u,v)=>p(u*.034,.01+.73*v,.35),2,15,0xe92c0f,arc)
   b.skin((u,v)=>p(.07+.86*u,.021*v,.18),9,1,ember,arc)
   for(const [u,v] of [[.16,.8],[.78,.8]]){
     b.rod(p(u,v,-.47),p(u,v,.53),1,voidBlack,steel,7)
     b.rod(p(u,v,.53),p(u,v,.74),.55,iron,basalt,6)
   }
   b.skin((u,v)=>p(.13+u*.72,.879+.042*v,.29),7,2,voidBlack,steel)
   if(i%3===0){
     b.skin((u,v)=>p(.26+u*.43,.877+.019*v,.46),6,1,red,arc)
     for(let j=0;j<4;j++)b.skin((u,v)=>p(.48+u*.04,.64+v*.011+j*.038,.15),2,1,ash,basalt)
   }
   parts.push(leaf)
 }
 return (t,open)=>{
   body.rotation.z=.079*t+open*.67
   for(let i=0;i<parts.length;i++){
     const leaf=parts[i]
     leaf.rotation.y=.023+.021*Math.sin(t*2.18)+open*(.313+.053*(i%2))
     leaf.rotation.z=.17*open
     leaf.position.x=open*5.8
     leaf.position.z=open*(i%2?2:-1.28)
   }
 }
}

// A fragment has an uneven triangular keel, a chisel tip and a pair of
// exposed hot facets. The clustered clouds are rigid in different orbits.
function shard(b,p,v,w,h,c=coal){
 const d=v.clone().normalize(),x=d.clone().cross(V(.16,.31,1)).setLength(w)
 const y=x.clone().cross(d).setLength(w*.73)
 const a=p.clone().addScaledVector(d,h*.66),z=p.clone().addScaledVector(d,-h*.34)
 const u=p.clone().add(x),r=p.clone().add(y),f=p.clone().sub(x),j=p.clone().sub(y)
 b.tri(a,u,r,c,basalt);b.tri(a,r,f,ash,basalt);b.tri(a,f,j,voidBlack,steel)
 b.tri(a,j,u,gunmetal,chrome);b.tri(z,u,r,voidBlack,steel);b.tri(z,r,f,gunmetal,basalt)
 b.tri(z,f,j,0x991712,paint);b.tri(z,j,u,coal,chrome)
}
function fragments(ctx,mill,node){
 const {rnd}=ctx
 const bands=[]
 for(const [r,count,tilt,angle,size] of [[79,56,.51,-.6,.94],[92,92,.31,.13,.49],[102,13,-.23,.61,1.54],[102,123,.19,-.41,.21]]){
   const plane=joint(node)
   plane.rotation.x=tilt;plane.rotation.z=angle
   const orbit=joint(plane)
   const b=mill.batch(orbit)
   for(let i=0;i<count;i++){
     const a=tau*i/count+.13*rnd(),h=(.24+Math.pow(rnd(),2.1))*size
     const p=polar(r+(rnd()-.5)*12,a,6+(rnd()-.5)*15)
     const v=polar(1,a+.9+rnd()*.68,rnd()-.5)
     shard(b,p,v,h*3.5,h*19.8,i%4?coal:ash)
     if(i%8===0)b.glow(p.clone().add(V(0,0,3)),17,17,red,.42)
   }
   bands.push(orbit)
 }
 return (t,activity)=>{
   for(let i=0;i<bands.length;i++){
     const orbit=bands[i],s=i%2===0?1:-1
     orbit.rotation.z=s*(.38*t/(1+i*.69)+activity*(2-i*.32))
     orbit.scale.setScalar(1+.013*Math.sin(t*1.3+i)+.029*activity)
   }
 }
}

export function eclipse(ctx,mill){
 const {k,major,peg,relay}=ctx
 const lock=peg(major,58*k,ctx.l.narrow&&ctx.combat?8:0)
 lock.position.x+=3*k
 lock.scale.multiplyScalar(ctx.l.narrow?.95:.929)
 towardEye(lock,ctx.p)
 const field=joint(lock),orb=joint(field)
 const shell=joint(orb),iris=joint(orb)
 casing(mill.batch(shell))
 const openLens=blades(mill,iris)
 const veil=phenomena(ctx,field,orb)
 const debris=fragments(ctx,mill,field)
 const corona=joint(field),ring=mill.batch(corona)
 for(const s of [0,Math.PI]){
   ring.ring(V(),96.3,.77,ember,light,61,.08+s,Math.PI-.08+s)
   ring.ring(V(0,0,.42),96.3,.44,blaze,light,61,.18+s,Math.PI-.48+s)
   ring.ring(V(0,0,-2),98,.42,ember,arc,26,.49+s,1.7+s)
 }
 const lamp=joint(orb,V(0,0,53))
 relay(orb,66,66,66,coal)
 relay(lamp,21,22,9,red,3.2)
 relay(joint(corona,V(-91,0,0)),8,34,12,red,3.13)
 const flash=ctx.glow(orb,0,0,69.5,119,114,red,.24)
 const flare=ctx.glow(orb,0,0,72,217,9,ember,.17)
 return (t,a,event)=>{
   const wake=event.name==='golden'||event.name==='power'?Math.min(event.age,a):a
   const strike=event.name==='breach'||event.name==='strike'?Math.exp(-event.age*5):0
   const open=ramp(wake,.02,.71)*(1-ramp(wake,1.91,3.15))
   const activity=Math.max(open,.35*strike)
   const wave=ramp(wake,.31,1.19)
   field.position.y=4.6*Math.sin(t*1.37)+3*open
   field.rotation.y=.077*Math.sin(.87*t)
   corona.rotation.z=.35*t+open*1.7
   orb.rotation.x=.13*Math.sin(t*.71)
   orb.rotation.y=-.11+.12*Math.cos(.91*t)+.09*open
   shell.rotation.z=-.41*t-open*.76
   flash.material.opacity=.23+activity*.59+.069*Math.sin(3*t)
   flare.material.opacity=.13+activity*.61
   flare.scale.x=57+162*activity
   veil(t,activity,wave)
   openLens(t,activity)
   debris(t,activity)
   return {lamp,activity}
 }
}
