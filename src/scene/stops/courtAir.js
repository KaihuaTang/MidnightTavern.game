import * as T from 'three'
import {tau,sin,cos,add,ring,group} from './oceanCourtKit.js'

// Per-clump contact and soft light in two batched passes. The geometry lives
// on the actual levels of the terraces. Nothing is baked into the camera.
function haze(world,time,additive){
 const positions=[],args=[],colors=[],indices=[]
 function dot(o,w,h,c,opacity,t=0,z=0){
   const at=positions.length/3
   const rgb=new T.Color(c)
   for(let i=0;i<4;i++){
     let x=i%2?1:-1,y=i<2?-1:1
     positions.push(o[0]+w*x*cos(t)-h*y*sin(t),o[1]+w*x*sin(t)+h*y*cos(t),o[2]+z)
     args.push(x,y,opacity)
     colors.push(rgb.r,rgb.g,rgb.b)
   }
   indices.push(at,at+1,at+2,at+2,at+1,at+3)
 }
 function make(){
   const geo=new T.BufferGeometry()
   for(const [name,data] of Object.entries({position:positions,params:args,color:colors}))geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
   geo.setIndex(indices)
   const mat=new T.ShaderMaterial({
     defines:{LIGHT:additive?1:0},uniforms:{time},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
     blending:additive?T.AdditiveBlending:T.NormalBlending,
     vertexShader:`
     attribute vec3 params,color;
     varying vec3 pigment,coord;
     uniform float time;
     void main(){
       pigment=color;
       coord=params;
       #if LIGHT == 1
         coord.z*=.83+.17*sin(time*1.38+position.x*.054+position.y*.017);
       #endif
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:`
     varying vec3 pigment,coord;
     void main(){
       float d=length(coord.xy);
       float s=1.-smoothstep(.0,1.,d);
       gl_FragColor=vec4(pigment,coord.z*s*s);
       #include <colorspace_fragment>
     }`
   })
   const mesh=new T.Mesh(geo,mat);mesh.name=additive?'Dappled light':'Vine shadows';mesh.renderOrder=additive?2:-1
   world.add(mesh)
 }
 return {dot,make}
}
export function atmosphere(ctx,kit,field,plants){
 const {rnd,l,k}=ctx,{world,eye,xy,time}=kit
 const occlusion=haze(world,time,false),lucent=haze(world,time,true)
 let i=0
 for(const [o,size,count] of plants.flowers){
   occlusion.dot(o,77*size,62*size,0x0e062c,.86,-.15,2.42)
   occlusion.dot(o,56*size,49*size,0x120528,.86,-.15,2.67)
   for(let j=0;j<count;j++){
     const p=add(o,ring(tau*rnd(),rnd()*47*size,(24+rnd()*16)*size))
     lucent.dot(p,47*size,47*size,j%3?0x995dff:0xffad62,.17)
   }
   if(i%2===0)lucent.dot(o,127*size,89*size,0x9c5eff,.18,.18,14)
   ++i
 }
 for(const [o,count] of plants.branches){
   occlusion.dot(o,61,47,0x0f052b,.73,.16,2.1)
   lucent.dot(o,89,58,0xa477ff,.12,.18,39)
 }
 for(let s of [-1,1]){
   for(let y of [field.top,field.front]){
     const p=xy(s*(field.w-5),y,1.36)
     lucent.dot(p,143,103,0xb053ff,.21,.23,6)
   }
   const x=l.narrow?333:712
   const a=eye(x*s,field.front+38,-105)
   lucent.dot(a,266,316,0x41cced,.23)
   lucent.dot(eye(s*x,field.top+42,-227),248,311,0xae75ff,.31)
 }
 for(let j=0;j<7;j++){
   const p=eye((j-3)*204,-l.h*.5/k+27,-354)
   lucent.dot(p,286,376,j%2?0xbd8bff:0x3be8ce,.28,.52)
 }
 const step=xy(-74,field.front+26,0)
 occlusion.dot(step,482,156,0x211537,.61,0,-19)
 lucent.dot(add(step,[13,-148,-131]),391,109,0x41ccdc,.29)
 occlusion.make();lucent.make()

 const star=group(world)
 const flare=kit.batch(star,'Falling stars')
 for(let i=0;i<62;i++){
   const p=eye((rnd()-.5)*l.w/k,(rnd()-.5)*l.h/k,rnd()*8+5)
   let size=rnd()*4+1
   flare.gem(p,size,size*.21,.38,0xfff5bd,-.46,4)
   flare.gem(p,size*.26,size*1.25,.56,0xfff5bd,-.46,4)
 }
 flare.make()
 return (t,a,b,e)=>{
   star.position.set(29*cos(.58*t),56*sin(.5*t),2*cos(t))
 }
}
