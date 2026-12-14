import * as T from 'three'
import {tau,cos,sin,min,add,ring,samples,group,pulse,ramp,dust,tone} from './oceanCourtKit.js'
const brass=0xf7ac43,pale=0xffdc8e,bronze=0x7c3c14,night=0x112541,lit=0xe5fcff,cyan=0x57f7ff
const fore=(x,a,r)=>[x,r*cos(a),r*sin(a)]
function compass(b,o,r){
 b.orb(o,[r*1.22,r*1.22,r*.43],night,.51,20,6)
 b.loop(add(o,[0,0,r*.29]),r*1.03,r*.16,brass,.94,32,8)
 b.loop(add(o,[0,0,r*.39]),r*.87,r*.048,pale,.98,24,5)
 for(let i=0;i<10;i++)b.gem(add(o,ring(tau*i/10,r*1.045,r*.45)),r*.074,r*.076,r*.086,pale,.82,5)
 b.orb(add(o,[0,0,r*.35]),[.88*r,.88*r,.36*r],(u,v)=>tone(0x0c2355,0x16dfee,.82+.47*cos(u*tau)-sin(v*4)),.58,28,10)
 b.tube(samples(10,t=>add(o,ring(1.67+t*1.29,r*.6,r*.62))),t=>r*.073*sin(t*Math.PI),lit,-.46,5)
 b.orb(add(o,[-r*.39,r*.53,r*.61]),[r*.135,r*.095,r*.066],lit,-.55,7,4)
}
export function nautilus(ctx,kit){
 const {peg,minor,rnd,relay,glow,k}=ctx,{batch}=kit
 const anchor=peg(minor,76*k),vehicle=group(anchor),b=batch(vehicle,'Pelagic express')
 const band=(x,r,w,c=brass,f=.95)=>b.loop([x,0,0],r,w,c,f,32,8,[0,1,0],[0,0,1])
 const land=[[-96,.1],[-93,13],[-89,21],[-78,32],[-64,40],[-45,46],[-19,48],[4,47],[25,43],[44,36],[59,28],[70,19],[80,12],[95,8]]
 b.patch(40,land.length-1,(u,v,i,j)=>fore(land[j][0],u*tau,land[j][1]),
   (u,v,i,j)=>j<4?tone(0x00c7d2,night,sin(u*tau)*.64+.37):tone(0x7d340a,0xffb62f,.62+.32*cos(tau*u)+.041*(j%3)),.78,true)
 for(const [x,r,w,color,f] of [[-78,32,4,brass],[-72,35.5,1,pale],[-63,40.3,2.5,bronze],[-59,42,1.2,pale],[-48,45,2,brass],[-44,46,1.5,night],[-42,46.2,1,pale],[15,45,1.6,bronze],[17,45,1.3,pale],[42,37,3,night],[45,35.8,1.7,pale],[54,31.5,2.4,cyan,-.21],[61,26.5,2,brass],[70,19.2,2,bronze],[74,17,1.7,pale],[82,11.5,3,brass]])band(x,r,w,color,f)
 for(let i=0;i<10;i++){
   const a=tau*i/10
   b.tube(land.slice(0,4).map(([x,r])=>fore(x,a,r)),1.14,brass,.96)
   b.tube(land.slice(8).map(([x,r])=>fore(x,a,r)),1.1,brass,.96)
   for(const [x,r] of [[-73,36],[-52,44],[11,46],[46,36]])b.orb(fore(x,a,r),1.47,pale,.87,6,4)
 }
 b.orb([-95,0,0],[5,9,9],lit,-1.2)
 // Thick portholes and a pair of sweep fins under a pressure bell.
 for(const s of [-1,1]){
   const window=group(vehicle,[-16,0,s*44]);window.rotation.x=s>0?0:Math.PI
   const arm=batch(window,'Pressure window')
   compass(arm,[0,0,0],23)
   arm.make()
   b.orb([29,1,s*40],[8,8,3.4],night,.63)
   b.loop([29,1,s*42],8,1.6,pale,.9,18,6)
   b.orb([29,1,s*42],[6,6,3],0x5cf8fd,-.13)
   b.patch(10,8,(u,v)=>[45+35*v+cos(u*tau)*20*sin(v*Math.PI),s*(24+23*v),sin(u*tau)*4],(u,v)=>tone(0x5d160a,0xe1530c,v),.58,true)
   b.curve([[41,s*32,0],[67,s*46,0],[80,s*47,0],[82,s*40,0],[77,s*21,0],[69,s*13,0]],1.66,brass,.95)
   b.curve([[-71,-31,s*13],[-63,-45,s*16],[-39,-55,s*19],[18,-53,s*19],[51,-38,s*15],[58,-21,s*13]],2.64,brass,.86,20)
   for(const x of [-43,-17,12,41])b.rod([x,-39+(x>40?13:0),s*19],[x,-54+(x>40?9:0),s*19],1.73,bronze,.89)
   b.curve([[-70,26,s*14],[-48,45,s*16],[-17,51,s*14],[24,49,s*12],[58,22,s*13]],1.66,brass,.89,17)
 }
 const stack=group(vehicle,[1,39,0]);stack.rotation.x=-Math.PI*.5
 const c=batch(stack,'Observation deck')
 c.turn([0,0,0],[[23,0],[20,12],[17,13],[17,28],[21,29],[21,32],[.1,32]],(u,v,i,j)=>[night,brass,bronze,0x163043,brass,pale,bronze][j],.85)
 for(let i=0;i<6;i++)c.tube(samples(6,t=>ring((i+t*.84)*tau/6,17.4,21)),2.74,0x8cf4fb,-.46)
 for(let z of [15,27,33])c.loop([0,0,z],z===33?9:17,1.8,pale,.93)
 c.make()
 const pipe=group(stack,[0,0,30])
 const d=batch(pipe,'Snorkel')
 d.curve([[0,0,-7],[0,0,16],[-2,0,24],[-8,0,27],[-21,0,27]],4.34,brass,.89,12,10)
 d.rod([-17,0,27],[-25,0,27],t=>5.8+t*3,brass,.96,14)
 d.orb([-25,0,27],[1.2,7,7],lit,-.55)
 d.loop([0,0,11],4.55,1.6,bronze,.95,12)
 d.make()
 const blades=group(vehicle,[97,0,0]),screw=batch(blades,'Screw')
 screw.orb([0,0,0],[14,9,9],brass,.86)
 for(let i=0;i<4;i++){
   const a=i*tau/4
   screw.patch(8,8,(u,v)=>fore(6*sin(tau*u)*sin(v*Math.PI),a+v*.46+cos(tau*u)*.36*sin(v*Math.PI),4+v*27),pale,.93,true)
 }
 screw.make();b.make()
 relay(vehicle,78,47,42,brass)
 const lamp=group(vehicle,[-95,0,0])
 relay(lamp,15,15,15,lit,2.15)
 // A gimballed beam formed by many parallel translucent rays.
 const shaft=group(lamp)
 const beamShape=new T.PlaneGeometry(1,1)
 const strength={value:0}
 const rays=new T.Mesh(beamShape,new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{strength},
   vertexShader:`
     varying vec2 pos;
     void main(){
       pos=uv;
       vec3 p=vec3(-uv.x*148.,(uv.y-.5)*(17.+uv.x*117.),0.);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     varying vec2 pos;
     uniform float strength;
     void main(){
       float a=pow(1.-pos.x,1.68)*pow(sin(pos.y*3.14159),.75);
       a*=.87+.09*cos(pos.y*67.)+.04*sin(pos.y*90.);
       gl_FragColor=vec4(.31,.91,1.,a*strength);
       #include <colorspace_fragment>
     }`
 }))
 rays.frustumCulled=false;shaft.add(rays)
 const beam=glow(lamp,0,0,7,104,92,0x43f5ff,.56)
 const wash=glow(anchor,4,0,-56,326,215,0x11aaf5,.36)
 const bubbles=dust(vehicle,74,()=>[[79+rnd()*39,-32+rnd()*64,rnd()*24],3+rnd()*13,lit,rnd(),.56+rnd()*.43],1)
 const flash=dust(vehicle,91,()=>[[rnd()*278-139,rnd()*256-128,rnd()*168-84],7+rnd()*15,rnd()>.4?pale:lit,0,rnd()*.26+.45],4)
 return (t,b,e)=>{
   const boost=pulse(b,1.96),twist=ramp(b,1.92),power=e.name==='power'?pulse(e.age,2):0
   vehicle.position.set(sin(.93*t)*8-boost*9,cos(t*1.43)*10+boost*18,sin(.74*t)*8+boost*35)
   vehicle.scale.setScalar(.935+.061*boost)
   vehicle.rotation.set(.36+sin(t*.88)*.13+twist*tau,-.14+cos(t)*.13,.27+sin(t*1.26)*.09+boost*.27,'ZYX')
   pipe.position.z=24+3*cos(t*1.4)+12*boost
   blades.rotation.x=-t*6-twist*15*tau
   shaft.rotation.z=.28+.39*cos(.91*t)
   strength.value=.44+boost*.49
   beam.material.opacity=.53+.18*sin(t*3.9)+boost*.43
   wash.material.opacity=.21+.18*power+boost*.41
   bubbles(t+twist,.64+boost*.72)
   flash(min(1.6,b),boost+.4*power)
 }
}
