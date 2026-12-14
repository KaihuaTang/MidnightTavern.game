// Analytic one-bounce reflections for the optically clear top coat.
// Sources are finite, two-sided rectangular luminaires in scene coordinates.
// Reflected paths can leave the image. No copy of the main buffer is sampled.
import * as T from 'three'
import {fittings} from './prints.js'
const vec=()=>new T.Vector3()
export const lightPlans=[
 [0xe1efff,0xff3927,0xfaffff,0xbce3ff],
 [0x58cbfc,0xffb567,0xbde6ff,0x3a8df5],
 [0xffb339,0xf02b27,0xffdf9b,0x82caac],
 [0xc9e4fb,0xf11919,0xe7ebff,0xffbb92],
 [0xd7fffb,0x9c70ff,0xffefcf,0x55edb6],
 [0xffdd97,0xff5a15,0xfff4e8,0xff9d4d],
 [0xceefff,0xfe1e0d,0xffdaba,0x96ceef]
]
export const castAllowed=!(typeof location==='object'&&new URLSearchParams(location.search).get('ray')==='0')
export class Ceiling {
 constructor(){
  this.centers=Array.from({length:4},vec)
  this.footprints=Array.from({length:4},()=>new T.Vector4())
  this.light=Array.from({length:4},()=>new T.Color())
  this.enabled=castAllowed
  this.uniforms={
    panelCenter:{value:this.centers},panelShape:{value:this.footprints},radiance:{value:this.light},
    traceVarnish:{value:castAllowed?1:0}
  }
  this.select(0)
 }
 select(index){
   if(index===this.index)return
   this.index=index
   lightPlans[index].forEach((color,i)=>this.light[i].setHex(color))
   const landing=index===6
   const data=landing?[
    [-82,177,863,60,585,-.42,87],[823,72,968,21,680,.3,46],
    [251,-239,610,304,25,-.17,122],[396,579,580,614,68,.65,135]
   ]:[
    [-588,373,715,93,803,-.25,197],[761,474,613,113,692,.29,229],
    [79,921,1061,1017,67,.07,161],[67,-298,380,440,38,-.08,165]
   ]
   for(let i=0;i<data.length;i++){
     const [x,y,z,w,h,t,s]=data[i]
     this.centers[i].set(x,y,z)
     this.footprints[i].set(w,h,t,s)
   }
   this.base=data
 }
 update(t,dx=0,dy=0){
   const u=this.uniforms.traceVarnish
   u.value=+(castAllowed&&this.enabled)
   const f=this.index===6?210:55
   this.centers[0].x=this.base[0][0]+f*(.16*Math.sin(.8*t)+dx)
   this.centers[2].y=this.base[2][1]+f*(.19*Math.cos(.48*t)+dy)
 }
}

const vert=`
varying vec3 atWorld,acrossCard,upCard;
`
const coords=`
atWorld=(modelMatrix*vec4(position,1.)).xyz;
acrossCard=normalize(modelMatrix[0].xyz);
upCard=normalize(modelMatrix[1].xyz);
`
const rayLibrary=`
uniform vec3 panelCenter[4],radiance[4];
uniform vec4 panelShape[4];
uniform float traceVarnish;
uniform float time, foil, sweep, focus, hit, chill, dimmer, roughCoat;
uniform vec3 alloyTint;
uniform vec2 sheetSize;
varying vec3 atWorld,acrossCard,upCard;

float paperSalt(vec2 P){
   vec3 q=fract(P.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
}
// The z-plane intersection is analytic. The rectangular test is in
// lamp-local coordinates with a cone footprint for brushed reflections.
vec3 throughRoom(vec3 o, vec3 r, float slope, out float travel){
 vec3 light=vec3(.0);
 travel=16000.;
 if(r.z>.0001){
   float iz=1./r.z;
   for(int i=0;i<4;i++){
     float t=(panelCenter[i].z-o.z)*iz;
     if(t>.03&&t<travel){
       vec4 lamp=panelShape[i];
       vec2 v=o.xy+t*r.xy-panelCenter[i].xy;
       vec2 axis=vec2(cos(lamp.z),sin(lamp.z));
       vec2 p=vec2(dot(v,axis),dot(v,vec2(-axis.y,axis.x)));
       float R=lamp.w*slope+.005*t;
       vec2 delta=abs(p)-lamp.xy;
       float d=max(delta.x,delta.y);
       float cov=1.-smoothstep(-R,R,d);
       float grating=smoothstep(.02,.11,abs(fract((p.x+lamp.x)*.005+.5)-.5));
       if(cov>.003){
         travel=t;
         light=radiance[i]*cov*(.24+.76*pow(max(0.,r.z),.35))*(.9+.1*grating);
       }
     }
   }
 }
 return light;
}
vec3 varnish(vec3 base,vec2 uv){
 // The numbers and the name strip are outside the glossy picture.
 float band=max(.0,uv.y);
 vec2 mm=min(uv,1.-uv)*sheetSize;
 float rim=min(mm.x,mm.y);
 float metal=1.-smoothstep(9.,13.,rim);
 float label=(1.-smoothstep(83.,100.,band*sheetSize.y))*(1.-metal);
 float salt=paperSalt(floor(uv*sheetSize*1.13));
 float scratch=paperSalt(floor(uv*vec2(7.,690.)));
 float topMask=1.-.87*label;
 vec3 result=base;
 if(traceVarnish>.5){
   vec3 toEye=normalize(cameraPosition-atWorld);
   vec3 N=normalize(cross(acrossCard,upCard));
   N=faceforward(N,-toEye,N);
   vec2 normalBend=(uv-.5)*(.027+roughCoat*.017);
   normalBend+=metal*(uv-.5)*vec2(step(mm.x,mm.y),step(mm.y,mm.x))*(sin(rim*1.10)*.33+.17);
   normalBend+=((salt-.5)*.022+vec2(0.,.025)*(scratch-.5))*(.42+metal*1.35);
   N=normalize(N+acrossCard*normalBend.x+upCard*normalBend.y);
   float NV=max(.0,dot(N,toEye));
   float travel;
   vec3 R=reflect(-toEye,N);
   vec3 lamp=throughRoom(atWorld,R,roughCoat*(1.-.8*metal)+.12,travel);
   float grazing=.042+.958*pow(1.-NV,4.5);
   float grain=.38+.45*scratch+.28*salt;
   float k=1.-.52*max(max(base.r,base.g),base.b);
   vec3 diffuseTint=mix(vec3(.94,.96,1.),alloyTint,metal*.48);
   float gloss=mix(.068-.031*roughCoat+.035*focus,.62,metal);
   result+=lamp*diffuseTint*(gloss+grazing*.43)*k*topMask*(.76+.35*grain);
   result+=metal*alloyTint*(.018+grain*.055+.126*grazing);
   // Local tint of the interference film changes with the actual reflected ray.
   float angle=dot(R,normalize(vec3(.89,.6,.36)));
   vec3 spectrum=.5+.5*cos(vec3(.14,2.5,4.4)+15.*angle+uv.x*13.+uv.y*4.9);
   float shift=pow(max(0.,cos(7.*angle+(foil>.5?sweep*.013:time*.73)+uv.y*2.5)),6.);
   result+=foil*(spectrum*.12+vec3(.14,.083,.012))*(.33+shift*.67)*(.4+grain+.61*metal)*topMask;
 }
 if(foil>.5){
   float d=uv.x*sheetSize.x+(.5-uv.y)*sheetSize.y*.52-sweep;
   float shine=.24*(1.-smoothstep(1.,68.,abs(d)))+.26*(1.-smoothstep(.5,12.,abs(d)))+.12*(1.-smoothstep(.5,7.,abs(d+37.)));
   result+=shine*vec3(1.,.79,.4)*(.54+metal*2.)*(1.-label)*(.75+.4*scratch);
 }
 float frost=1.-smoothstep(4.,40.,rim);
 result+=chill*frost*(vec3(.014,.37,.71)+salt*.19)*(.32+.68*topMask);
 result+=hit*vec3(1.3,.66,.31)*(.28+topMask*.72);
 return result*(1.+.063*focus)*(1.-dimmer);
}
`
const coats=[.81,.18,.87,.69,.79,.94,.07,.86,.63,.78,.64,.9,.57,.19]
export function finishUniforms(clock,ceiling,height){
 return {time:clock,...ceiling.uniforms,foil:{value:0},sweep:{value:0},focus:{value:0},hit:{value:0},chill:{value:0},dimmer:{value:0},
  roughCoat:{value:.53},alloyTint:{value:new T.Color(0xeee5d8)},sheetSize:{value:new T.Vector2(300,height)}}
}
export function materialType(u,t,gold){
  u.foil.value=gold?1:0
  u.roughCoat.value=gold?.16:coats[t]??.53
  u.alloyTint.value.set(gold?'#ffca55':fittings[t]?.[0]||'#c3bbac')
}
export function laminate(uniforms,back=false){
 const m=new T.MeshBasicMaterial({color:0xffffff})
 m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms)
   shader.vertexShader=vert+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+coords)
   shader.fragmentShader=rayLibrary+shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=varnish(diffuseColor.rgb,vMapUv);')
 }
 m.customProgramCacheKey=()=> 'terminal-varnish-1'
 return m
}

