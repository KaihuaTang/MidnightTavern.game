import * as T from 'three'
import {tau,cos,sin,abs,add,max,sqrt,ring,pulse,tone,dust} from './oceanCourtKit.js'
import {block,shard,ash,marble,gold,white,bronze,jade} from './courtStone.js'
// Surface harmonics for the suspended pools. Their reflections move in
// object space; the concentric wave front is triggered by the orrery.
export function mirror(kit,o,r,scale=1,night=0){
 const {world,time,surge}=kit
 const m=new T.ShaderMaterial({
   uniforms:{time,surge,night:{value:night}},
   vertexShader:`
   varying vec2 p;
   varying vec3 v;
   void main(){
     vec4 w=modelMatrix*vec4(position,1.);
     p=position.xy;
     v=cameraPosition-w.xyz;
     gl_Position=projectionMatrix*viewMatrix*w;
   }`,
   fragmentShader:`
   uniform float time,surge,night;
   varying vec2 p;
   varying vec3 v;
   float grain(vec2 uv){
     vec3 a=fract(vec3(uv.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
   }
   float beacon(float f,float d){return exp2(-f*f*d);}
   void main(){
     vec2 coord=p;
     float radius=length(p);
     vec2 q=coord*vec2(19.,54.);
     float t=time*.92;
     float w=cos(.94*q.y+1.16*sin(q.x+t)+t)+sin(q.x+.9*cos(q.y-t));
     float z=sin(.91*q.x-1.15*q.y-t)+sin(1.3*q.y+2.4*cos(.71*q.x+t*.5));
     float micro=.46*cos(q.y*3.+q.x+1.87*t)+.19*sin(q.x*3.7+cos(q.y*.88));
     float ripple=w+.47*z+micro;
     float wave=sin(radius*59.-t*2.04+.72*ripple);
     vec2 u=p+.019*vec2(ripple,w)+.016*wave;
     float glow=max(.0,1.-length(u));
     float mist=.5+.5*cos(length(u)*6.28+2.4);
     vec2 uv=q*vec2(4.3,6.6)+vec2(.2*t,1.41*t);
     vec2 f=fract(uv),g=floor(uv);
     float grainLight=mix(mix(grain(g),grain(g+vec2(1.,0.)),f.x),mix(grain(g+vec2(0.,1.)),grain(g+1.),f.x),f.y);
     vec3 deep=vec3(.005,.021,.069),lagoon=vec3(.033,.274,.28);
     vec3 color=mix(deep,lagoon,glow*.83+.16*mist);
     color=mix(color,vec3(.113,.077,.235),.53*smoothstep(.19,.86,u.y));
     color+=vec3(.034,.13,.145)*beacon(.45+w*.54+z*.39,27.);
     color+=vec3(.024,.083,.086)*beacon(.6+w+.4*micro,13.)*mist;
     // A gold colonnade and its reflection warp into individual glints.
     vec3 eye=normalize(v);
     float col=sin(27.*u.x+eye.x*1.8+.31*ripple+cos(u.y*3.8));
     float shade=beacon(col,11.)*smoothstep(.17,.98,abs(u.y));
     color+=vec3(.31,.24,.21)*shade*(.35+grainLight*.84);
     color+=vec3(.11,.31,.29)*beacon(u.x+u.y*.076,53.)*(.1+glow)*(grainLight+.39)*(.59+.48*wave);
     color+=vec3(.13,.26,.27)*beacon(ripple,3.)*grainLight*.49;
     color+=vec3(.75,.84,.65)*beacon(ripple,24.)*pow(grainLight,8.)*glow;
     color+=vec3(.128,.65,.51)*surge*beacon(wave-.14,12.)*glow;
     color*=.48+.29*(1.-smoothstep(.82,1.,radius));
     color*=mix(vec3(.77,.77,1.),vec3(.52,.32,.58),night);
     color+=vec3(.012,.008,.081)*night;
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(new T.CircleGeometry(1,96),m)
 mesh.position.fromArray(o);mesh.scale.set(r,r*scale,1);mesh.name='Pool of stars'
 world.add(mesh)
}
// Narrow foaming ribbons visibly accelerate where they fall away from a lip.
export function falls(kit,o,width,h,angle=0){
 const {world,time}=kit
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1,6,12),new T.ShaderMaterial({
   uniforms:{time},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     varying vec2 f;
     void main(){
       f=uv;
       float t=1.-uv.y;
       vec3 p=vec3((uv.x-.5)*(1.-.36*t),-.37*sqrt(t),-t*t);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     uniform float time;
     varying vec2 f;
     void main(){
       float x=f.x-.5+.053*sin(8.*f.y+time*1.5);
       float s=2.2*time+f.y*15.;
       float v=.26+.21*cos(x*27.+sin(s))+.19*sin(144.*x+sin(s*.73+4.6))+.16*sin(x*78.-sin(s));
       float a=smoothstep(0.,.16,f.x)*smoothstep(0.,.19,1.-f.x)*smoothstep(0.,.57,f.y);
       float shade=clamp(.38+.61*f.y+.24*sin(s),0.,1.);
       gl_FragColor=vec4(mix(vec3(.16,.23,.84),vec3(.45,.96,.98),shade),a*(v+.21*shade));
       #include <colorspace_fragment>
     }`
 }))
 mesh.position.fromArray(o);mesh.scale.set(width,width*1.26,h);mesh.rotation.z=angle
 mesh.name='Mist';mesh.frustumCulled=false;world.add(mesh)
}
export function reservoirs(ctx,kit,field){
 const {world,eye,batch}=kit,{l,k,rnd,glow,major}=ctx,n=l.narrow
 const s=major.r/k/107
 const x=(major.x-l.cx)/k,y=(major.y-l.cy)/k
 const pool=eye(x-16,y+47,-151),r=(n?284:241)*s
 const b=batch(world,'The reflecting pool',9)
 mirror(kit,pool,r,1.025,1)
 for(let i=0;i<36;i++){
   const a=tau*i/36
   if(i>21&&i<26)continue
   const range=[r-6,r+27+rnd()*14]
   const shape=[0,1,1,0].map((v,j)=>add(pool,ring(a+tau/36*(j<2?.013:.987),range[v],4+rnd()*2)))
   block(b,shape,46,tone(ash,marble,rnd()*.62),2)
   b.rod(shape[0],shape[3],2,bronze,.86)
   if(rnd()>.7)shard(b,shape[1],11+rnd()*13,26,marble,rnd)
 }
 for(let f of [.58,.62,.64,.91]){
   const radius=r*f
   b.loop(add(pool,[0,0,1]),radius,f===.62?1.94:.79,f===.64?0x308f97:bronze,f===.64?-.17:.79,80,5)
 }
 for(let i=0;i<48;i++){
   const a=tau*i/48
   b.rod(add(pool,ring(a,r*.61,1.6)),add(pool,ring(a,r*(i%4?.586:.542),1.6)),i%4?.67:1.6,white,.84,5)
   if(i%4===0)b.gem(add(pool,ring(a,r*.62,2)),4.6,4.6,3.7,jade,-.17,5)
 }
 const rear=eye(-140,field.front+(n?281:244),-218)
 const length=n?713:786
 mirror(kit,rear,length,n?.66:.36)
 for(let side of [-1,1])for(let i=0;i<11;i++){
   const a=(i+1)*.09
   const p=(t,u)=>add(rear,[side*cos(t)*(length+u),sin(t)*(length*(n?.66:.36)+u),6])
   const q=[p(a,-9),p(a+.088,-9),p(a+.088,39),p(a,39)]
   block(b,q,51,ash,2.9)
   b.rod(q[0],q[1],1.6,gold,.78)
 }
 b.make()
 falls(kit,add(pool,[-r*.57,-r*.8,0]),r*.61,416,-.3)
 const gems=dust(world,165,()=>[add(pool,ring(tau*rnd(),r*rnd(),6)),4+rnd()*12,0xfff3ca,rnd(),.18+rnd()*.32],3)
 const reflection=glow(world,...add(pool,[0,0,3]),251,230,0x45ffdb,.36)
 const shaft=glow(world,...add(pool,[0,0,4]),42,356,0x8effd8,.44)
 const flash=glow(world,...add(pool,[0,0,5]),189,24,0xc2fff1,.58)
 glow(world,...add(rear,[0,147,7]),length*2.29,552,0x100820,.92,false)
 return (t,a,b,e)=>{
   const burst=max(pulse(a,2.82),.46*pulse(b,1.79),e.name==='breach'?pulse(e.age,1.21):0)
   kit.surge.value=burst
   gems(t,.72+burst)
   reflection.material.opacity=.15+.061*sin(1.13*t)+.34*burst
   shaft.material.opacity=.24+.19*cos(1.32*t)+.29*burst
   flash.material.opacity=.51+.17*sin(1.72*t)+.21*burst
 }
}
