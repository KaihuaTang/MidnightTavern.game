import * as T from 'three'
import {benchProject,benchReceive,floorShine,floorProject} from './cast.js'
import {castAllowed} from '../scene/rays.js'
import {dial,reading} from './clock.js'
import {lightPrint} from '../scene/mint.js'
// A planar receiver with a brushed, uneven clear coat. The reflected ray
// meets three moving ticket planes, the two actor proxies and the clock.
// There is no screen-space color copy.
const vertexShader=benchProject+`
varying vec3 P;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 P=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
 ${floorProject}
}`
const fragmentShader=benchReceive+`
varying vec3 P;
uniform mat4 inverseBody[5];
uniform sampler2D leftFace,midFace,rightFace,keeper,familiar;
uniform float glint,castRays;
uniform vec4 ring;
float salt(vec2 p){
 vec3 q=fract(p.xyx*vec3(.133,.1367,.1021));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
float gravel(vec2 p){
 vec2 q=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(salt(q),salt(q+vec2(1.,0.)),f.x),mix(salt(q+vec2(0.,1.)),salt(q+vec2(1.)),f.x),f.y);
}
vec4 traceCard(vec3 dir,mat4 M,vec2 halfSize){
 vec3 p=(M*vec4(P,1.)).xyz;
 vec3 d=(M*vec4(dir,0.)).xyz;
 float u=-p.z/d.z;
 vec2 hit=(p.xy+u*d.xy)/halfSize;
 float m=max(abs(hit.x),abs(hit.y));
 return vec4(hit*.5+.5,u,m);
}
vec3 reflected(vec3 r,float grit){
 float u=(ring.z-P.z)/r.z;
 vec2 hit=P.xy+r.xy*u;
 vec2 q=hit-ring.xy;
 float distanceToClock=abs(length(q)-ring.w);
 vec3 red=vec3(1.,.021,.008);
 vec3 bridge=vec3(.055,.075,.091)*smoothstep(35.,830.,hit.x+180.);
 float light=fract((hit.x+36.)/177.);
 bridge*=smoothstep(.09,.28,light)*(1.-smoothstep(.67,.98,light));
 bridge+=red*(pow(max(0.,1.-abs(hit.x+166.)*.0052),4.)+pow(max(0.,1.-abs(hit.x-926.)*.006),3.))*1.33;
 vec3 col=bridge+red*(.91-glint*.25)*(.27*exp(-distanceToClock*.012)+.94*exp(-distanceToClock*.045));
 float last=max(0.,u);
 for(int i=0;i<5;i++){
   vec2 size=i<3?vec2(146.,208.):i==3?vec2(512.,768.):vec2(768.,512.);
   vec4 k=traceCard(r,inverseBody[i],size);
   if(k.z>.0&&k.z<last&&k.w<1.){
       float lod=min(6.4,2.45+k.z*.0035+.68*grit);
       vec4 texel;
       if(i==0)texel=textureLod(leftFace,k.xy,lod);
       else if(i==1)texel=textureLod(midFace,k.xy,lod);
       else if(i==2)texel=textureLod(rightFace,k.xy,lod);
       else if(i==3)texel=textureLod(keeper,k.xy,lod);
       else texel=textureLod(familiar,k.xy,lod);
       // A photographed edge has no thickness. Continue the coloured
       // environment through cropped shoulders and the cat's soft silhouette.
       if(i>=3)texel.a*=smoothstep(0.,i==3?.19:.074,1.-k.w);
       if(texel.a>.01){
          if(texel.a>.45)last=k.z;
          col=mix(col,texel.rgb*(.8+.6*exp(-k.z*.002)),smoothstep(.02,.98,texel.a));
       }
   }
 }
 return col*.53;
}
void main(){
 vec3 view=normalize(cameraPosition-P);
 vec2 p=P.xz;
 float grit=salt(floor(p*.83));
 float stroke=gravel(vec2(.013,.19)*p);
 float n=gravel(vec2(.008,.054)*p)*.75+.25*stroke;
 vec2 cell=abs(fract((p+vec2(78.,247.))/vec2(556.,358.))-.5)*vec2(556.,358.);
 float joint=min(cell.x,cell.y);
 float fre=pow(clamp(1.-view.y,.0,1.),3.5);
 vec3 col=vec3(.005,.0055,.0063)*(.44+grit*.28+stroke*.41+n*.35);
 col+=.022*(.45+.55*n)*(1.-smoothstep(0.,3.9,joint));
 if(castRays>.5){
    float shine=gravel(p*.018);
    vec3 N=normalize(vec3(.025*(stroke-.5),1.,.019*(n-.5)+.003*(grit-.5)));
    vec3 ray=reflect(-view,N);
    col+=reflected(ray,grit)*(.075+.52*fre)*(.43+.57*smoothstep(.14,.78,shine))*(.77+stroke*.16+grit*.21);
    ${floorShine}
 }else{
    col+=vec3(.021,.0012,.0)*pow(max(.0,1.-abs(P.x-234.)*.001),4.);
 }
 col*=.12+.88*smoothstep(.27,1.67,joint);
 vec2 ledge=(p-vec2(95.,248.))/vec2(114.,134.);
 vec2 pet=(p-vec2(495.,291.))/vec2(195.,191.);
 vec2 paw=(p-vec2(443.,345.))/vec2(53.,76.);
 col*=1.-.76*exp(-dot(ledge,ledge));
 col*=1.-.93*exp(-dot(pet,pet));
 col*=1.-.73*exp(-dot(paw,paw));
 // Recessed rail where the far edge passes behind the conductor's sleeves.
 col*=1.-.84*exp(-pow(max(0.,abs(p.y+156.)/80.),2.))*smoothstep(296.,490.,p.x);
 float arm=min(abs(p.x-375.),abs(p.x-864.))/68.;
 float contact=(p.y+64.)/73.;
 col*=1.-.95*exp(-arm*arm-contact*contact);
 col*=.16+.84*smoothstep(-639.,-105.,P.x);
 col*=1.-.54*smoothstep(577.,864.,P.z);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
export class Bench{
 constructor(scene,proj){
   const {r,x,y}=proj.surface(dial.x,dial.y,dial.z)
   const geo=new T.PlaneGeometry(5200,1520)
   geo.rotateX(-Math.PI/2)
   const u=this.u={
     castRays:{value:+castAllowed},inverseBody:{value:Array.from({length:5},()=>new T.Matrix4())},ring:{value:new T.Vector4(x,y,dial.z,r*dial.r)},
     leftFace:{value:null},midFace:{value:null},rightFace:{value:null},
     familiar:{value:null},keeper:{value:null},glint:{value:0}
   }
   const surface=new T.Mesh(geo,new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader}))
   surface.position.set(0,-237,425)
   scene.add(surface)
   // Heavy load-bearing front lip and a single recessed red light.
   const rim=(color,x,y,z,w,h,d,s,e)=>{
      const edge=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshPhongMaterial({color,specular:s,emissive:e,shininess:72}))
      edge.position.set(x,y,z);scene.add(edge)
   }
   rim(0x222326,0,-268,813,4580,67,63,0x494548,0x040405)
   rim(0x393938,0,-241,845,4590,6,2,0x6f7373,0x090807)
   rim(0x0d0e10,0,-258,845,4590,18,2,0x1d1d1d,0)
   rim(0xc01a0a,0,-249,846,4590,1,1,0x551001,0x6d0501)
   this.panel=panel(proj);scene.add(this.panel)
 }
 update(pieces,host,cat,signal,ray,time,flaps,look){
   const u=this.u
   u.castRays.value=+(castAllowed&&ray)
   const names=['leftFace','midFace','rightFace','keeper','familiar']
   for(let i=0;i<5;i++){
      const piece=pieces[i]
      const obj=i<3?piece.root:i===3?host.mesh:cat.proxy
      obj.updateMatrixWorld(true)
      u.inverseBody.value[i].copy(obj.matrixWorld).invert()
      u[names[i]].value=i<3?(Math.cos(obj.rotation.y)<0?piece.back:piece.front).material.map:obj.material.map
   }
   u.glint.value=signal
   this.panel.userData.tick(time,flaps,look)
 }
}
// Four enamel split flaps release their stops in sequence when dealing.
function panel(proj){
 const group=new T.Group()
 const grey=new T.MeshPhongMaterial({color:0x434546,specular:0x7e7a74,shininess:42})
 const dark=new T.MeshPhongMaterial({color:0x0d1012,specular:0x23303b,shininess:58})
 const red=new T.MeshBasicMaterial({color:0xff321c})
 const pale=new T.MeshBasicMaterial({color:0xffccc8})
 const part=(m,x,y,z,w,h,d)=>{
   const e=new T.Mesh(new T.BoxGeometry(w,h,d),m)
   e.position.set(x,y,z)
   group.add(e);return e
 }
 const {x,y,r}=proj.surface(dial.x,702,261)
 group.position.set(x,y,261);group.scale.setScalar(r)
 group.rotation.x=-.09
 part(dark,0,-4,-28,251,43,60)
 part(grey,0,1,-18,234,47,38)
 part(dark,0,1,2,228,42,6)
 part(grey,0,-22,-5,255,5,20)
 for(const d of [-1,1]){
   part(red,0,d*7,7,3.5,4,2)
   part(red,88*d,0,6,35,2,2)
   part(pale,106*d,0,7,4,2,2)
 }
 const plate=n=>{
 const c=document.createElement('canvas')
 c.width=88;c.height=126
 const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,0,c.height)
 grad.addColorStop(0,'#282d33');grad.addColorStop(.51,'#17191a');grad.addColorStop(.515,'#323337');grad.addColorStop(1,'#1a1d1e')
 g.fillStyle=grad;g.fillRect(0,0,c.width,c.height)
 g.font='400 110px Anton,Impact,sans-serif';g.fillStyle='#e8e1d9';g.textBaseline='middle';g.textAlign='center'
 g.fillText(''+n,44,67)
 g.fillStyle='#0a0a0a';g.fillRect(0,63,88,3)
 return new T.MeshBasicMaterial({map:lightPrint(c),side:T.DoubleSide})
 }
 const rolls={0:plate(0),7:plate(7),8:plate(8),9:plate(9)}
 const digits=[]
 for(const n of [-48,-19,19,48]){
    const e=new T.Mesh(new T.PlaneGeometry(24,35),rolls[0]);group.add(e)
    e.position.set(n,1,8);digits.push(e)
 }
 group.userData.tick=(time,pass,look)=>{
   for(let i=0;i<4;i++){
      const {digit,angle}=reading(look,i)
      digits[i].material=rolls[digit]
      digits[i].rotation.x=Math.min(1,Math.max(0,1.5*pass-i*.16))*2*Math.PI+angle
   }
   red.color.setHex(0xff2915).multiplyScalar(Math.cos(6.283*time)>.48?.44:.98)
 }
 return group
}
