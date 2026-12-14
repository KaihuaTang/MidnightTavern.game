// One secondary ray and one bounded key-light visibility ray on the playing
// surface. The ray field lives in world coordinates, not screen coordinates.
// Edges remain fixed when the camera pans, and offscreen objects can be hit.
import * as T from 'three'
import {lightPlans,castAllowed} from './rays.js'
import {CW} from './prints.js'

const SHEETS=28,PROPS=8,TX=6,TY=5,W=96,H=128
const vec=(n,size=4)=>Array.from({length:n},()=>new T['Vector'+size]())
const uni=value=>({value})
const modes=[
 // brightness, reflection, micro-normal strength, animated liquid
 [.69,.35,.91,.62],[.66,.27,.55,.29],[.59,.17,.42,0],[.77,.14,.79,.065],[.4,.24,.6,.42],[.79,.105,.65,.025]
]
const vertex=`varying vec2 wuv;uniform vec2 dims;
void main(){
  wuv=uv; gl_Position=vec4(position.xy,0.,1.);
}`
const surface=`varying vec3 outPos;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  outPos=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
// Luminance differences are measured in the texture's own tangent frame.
// Re-use the same waves in both passes, so the reflection and normal map agree.
const common=`
uniform sampler2D albedo;
uniform vec4 finish;
uniform vec2 extent,dims;
uniform float clock, cY;
uniform int stop;
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec2 floorUV(vec2 w){return (w-vec2(0.,cY))/extent+.5;}
float grain(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec2 wave(vec2 p){
 vec2 q=p*.064;
 float v=clock*.83;
 return vec2(sin(q.x+v+sin(q.y*1.31+v)),cos(q.y*1.23-v+sin(q.x*1.04+v*.8)))+
  .47*vec2(cos(q.x*4.3+q.y*.67-v),sin(q.y*2.65+q.x*1.1+v));
}
vec3 surfaceNormal(vec2 w, vec3 base, vec2 uv){
 vec2 dx=vec2(.91,.0)/extent;
 vec2 dy=vec2(.0,.91)/extent;
 float h=sqrt(luma(base));
 vec2 dh=vec2(h-sqrt(luma(texture2D(albedo,uv+dx).rgb)),
              h-sqrt(luma(texture2D(albedo,uv+dy).rgb)));
 float g=grain(floor(w))-.5;
 vec2 ripple=finish.w>.0?wave(w)*finish.w:vec2(0.);
 return normalize(vec3((clamp(dh,-.18,.18)*.33+vec2(.014,.022)*g)*finish.z+.023*ripple,1.));
}
`
const cast=common+`
uniform vec3 eye,source;
uniform sampler2D vista,bills;
varying vec2 wuv;
uniform int nb,nr;
uniform vec4 centers[`+SHEETS+`],axisX[`+SHEETS+`],axisY[`+SHEETS+`];
uniform vec3 balls[`+PROPS+`],inverseRadii[`+PROPS+`],pigment[`+PROPS+`];
uniform vec3 panelCenter[4],radiance[4];
uniform vec4 panelShape[4];
// Signed distance in the plane of a piece, with chamfered corners.
float panel(vec2 p,vec2 extent){
 vec2 v=abs(p)-extent;
 return max(max(v.x,v.y),(v.x+v.y+min(extent.x*.11,8.))*.7071);
}
vec3 trace(vec3 p,vec3 n,vec3 view,out float shadow){
 vec3 r=reflect(-view,n),sv=source-p;
 float keyDistance=length(sv);
 vec3 s=sv/keyDistance;
 float first=11000.;
 vec3 outLight=vec3(.0);
 vec2 bill=vec2(-1.);
 float blur=.0;
 shadow=1.;
 // The illustrated world is a finite luminous cyclorama behind the stage.
 if(r.y>.0001){
   float t=(1551.-p.y)/r.y;
   if(t>0.&&t<first){
     vec2 pp=vec2(p.x,p.z)+r.xz*t;
     vec2 uv=(pp-vec2(0.,1463.))/vec2(7900.,4740.)+.5;
     outLight=textureLod(vista,clamp(uv,vec2(.002),vec2(.998)),4.42).rgb*.244;
     first=t;
   }
 }
 // Rectangular lights remain visible to a ray that leaves the camera frustum.
 for(int i=0;i<4;i++)if(r.z>.0001){
   vec4 lamp=panelShape[i];
   float t=(panelCenter[i].z-p.z)/r.z;
   if(t>.0&&t<first){
     vec2 b=p.xy+t*r.xy-panelCenter[i].xy;
     vec2 a=vec2(cos(lamp.z),sin(lamp.z));
     vec2 q=vec2(dot(a,b),dot(vec2(-a.y,a.x),b));
     float d=panel(q,lamp.xy);
     float v=1.-smoothstep(-lamp.w,lamp.w,d);
     if(v>.002){
       outLight=mix(outLight,radiance[i]*.171,v);
       first=t;
     }
   }
 }
 // Animated scene fittings, sampled with their current world scales.
 for(int i=0;i<`+PROPS+`;i++){
   if(i>=nr)break;
   vec3 l=inverseRadii[i], oc=(p-balls[i])*l;
   vec3 q=r*l;
   float a=dot(q,q),b=dot(oc,q),c=dot(oc,oc)-1.;
   float k=b*b-a*c;
   if(k>0.){
     float t=(-b-sqrt(k))/a;
     if(t>.0&&t<first){
       vec3 normal=normalize((oc+q*t)*l);
       outLight=pigment[i]*(.21+.79*max(.0,dot(normal,s)));
       first=t;
     }
   }
   q=s*l;
   float t=clamp(-dot(oc,q)/dot(q,q),.0,keyDistance);
   float radius=length(oc+q*t);
   float pen=clamp(t*.00087,.015,.42);
   if(t>.02)shadow=min(shadow,.36+.64*smoothstep(1.-pen,1.+pen,radius));
 }
 // 7 + 7 battle pieces, or the entire tavern, hand, board and drag previews.
 // Reject distant candidates before calculating an oriented contact.
 for(int i=0;i<`+SHEETS+`;i++){
   if(i>=nb)break;
   vec4 p0=centers[i];
   vec3 d=p0.xyz-p;
   if(max(abs(d.x),abs(d.y))>p0.w)continue;
   vec4 x=axisX[i],y=axisY[i];
   vec3 normal=cross(x.xyz,y.xyz);
   vec2 ex=vec2(x.w,y.w);
   float z=dot(d,normal);
   float ds=dot(normal,s);
   if(abs(ds)>.0001){
     float t=z/ds;
     if(t>.0&&t<keyDistance){
       vec3 b=t*s-d;
       vec2 local=vec2(dot(b,x.xyz),dot(b,y.xyz));
       float wh=3.1+min(54.,t*.158);
       float pen=smoothstep(-wh,wh,panel(local,ex));
       shadow=min(shadow,.127+pen*.873);
     }
   }
   float dr=dot(normal,r);
   if(abs(dr)>.0001){
     float t=z/dr;
     if(t>.0&&t<first){
       vec3 b=t*r-d;
       vec2 local=vec2(dot(b,x.xyz),dot(b,y.xyz));
       if(panel(local,ex)<0.){
         float index=dr<0.?float(i):28.;
         vec2 inside=local/ex*.5+.5;
         if(dr>0.)inside.x=1.-inside.x;
         bill=(clamp(inside,vec2(.032),vec2(.968))+vec2(mod(index,6.),floor(index/6.)))/vec2(6.,5.);
         blur=clamp(t*.009,.2,2.85);
         first=t;
       }
     }
   }
 }
 if(bill.x>=.0)outLight=textureLod(bills,bill,blur).rgb*2.4;
 return outLight;
}
void main(){
  vec2 w=(wuv-.5)*dims;
  vec3 p=vec3(w,.01);
  vec2 uv=floorUV(w);
  vec3 coat=texture2D(albedo,uv).rgb;
  vec3 v=normalize(eye-p);
  vec3 n=surfaceNormal(w,coat,uv);
  float sha;
  vec3 color=trace(p,n,v,sha);
  // Compand radiance before writing an 8-bit target.
  gl_FragColor=vec4(sqrt(max(vec3(0.),color*.34)),sha);
}`
const finish=common+`
uniform bool enabled;
uniform sampler2D reflected;
uniform vec3 cold,warm,flare,lightAt;
uniform float lumen;
varying vec3 outPos;
void main(){
 vec2 w=outPos.xy, uv=floorUV(w);
 vec3 c=texture2D(albedo,uv).rgb;
 float raw=luma(c);
 vec3 normal=surfaceNormal(w,c,uv);
 vec3 v=normalize(cameraPosition-outPos);
 float grazing=1.-max(0.,dot(v,normal));
 vec2 ds=uv-.5;
 vec3 glow=warm*pow(max(0.,1.-length(ds-vec2(.52,.29))*1.7),2.)+
           cold*pow(max(0.,1.-length(ds-vec2(-.49,-.2))*1.55),2.);
 float sky=1.-.32*smoothstep(.25,.62,length(ds));
 vec3 color=c*finish.x*(sky+glow*1.42);
 vec3 reflectedLight=vec3(.0);
 float shadow=1.;
 if(enabled){
   vec4 ray=texture2D(reflected,.5+w/dims);
   reflectedLight=ray.rgb*ray.rgb*(1./.34);
   shadow=ray.w;
 }
 // The sky also returns through a thin water film on two floors.
 float damp=finish.w*.09*(sin(uv.x*31.+sin(uv.y*8.))+1.);
 float strength=(finish.y+damp)*(.46+.43*smoothstep(.0,.2,raw))+.87*pow(grazing,3.4);
 if(stop==1||stop==4){
   vec2 a=wave(w*.33),b=wave(w*.57+vec2(42.2,3.9));
   float caustic=pow(clamp(.88-abs(dot(a,b)),0.,1.),3.);
   color+=caustic*(.009+.33*raw)*cold;
 }
 if(stop==5)color+=vec3(.31,.055,.003)*max(0.,c.r-2.8*c.b)*(.9+.68*sin(clock*1.65+sin(uv.y*32.)));
 color=color*shadow+glow*.026+reflectedLight*strength*(.68+.32*shadow);
 if(lumen>.0){
   vec3 d=lightAt-outPos;
   float light=max(.0,1.-length(d)/584.);
   vec3 halfV=normalize(normalize(d)+v);
   color+=flare*lumen*light*light*(vec3(.16)+c*4.+.65*pow(max(.0,dot(halfV,normal)),42.))*(.43+shadow*.57);
 }
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`


// Atlas tile order follows render order. A tile is refreshed only on a
// changed print. No mip-chain regeneration for a simple camera move.
export class DeckLight{
 constructor(index,l,p,map,vista){
   this.map=map
   this.vista=vista
   const [hi,lo]=lightPlans[index]
   const size=l.k, w=l.narrow?l.w:1286*size
   const u=this.u={
     albedo:uni(map),vista:uni(vista),clock:uni(0),stop:uni(index),
     finish:uni(new T.Vector4(...modes[index])),
     extent:uni(new T.Vector2(l.narrow?Math.max(1160,w+153):1400*size,918*size+(l.narrow?120:0))),
     dims:uni(new T.Vector2(Math.max(1400,w*1.23),Math.max(1260,1150*size))),
     cY:uni(74*size),reflected:uni(null),enabled:uni(false),
     cold:uni(new T.Color(hi)),warm:uni(new T.Color(lo)),
     flare:uni(new T.Color(0xff9f45)),lightAt:uni(new T.Vector3()),lumen:uni(0),
     eye:uni(new T.Vector3()),source:uni(new T.Vector3(-578,477,1240)),
     bills:uni(null),centers:uni(vec(SHEETS)),axisX:uni(vec(SHEETS)),axisY:uni(vec(SHEETS)),nb:uni(0),
     balls:uni(vec(PROPS,3)),inverseRadii:uni(vec(PROPS,3)),pigment:uni(vec(PROPS,3)),nr:uni(0)
   }
   this.material=new T.ShaderMaterial({uniforms:u,vertexShader:surface,fragmentShader:finish,side:T.DoubleSide})
   this.actors=[]
   this.l=l
   this.coord=new T.Vector3()
   this.turn=new T.Quaternion()
   this.size=new T.Vector3()
   this.normal=new T.Vector3()
   this.keys=[]
 }
 setup(c){
   const u=this.u
   for(const k of ['panelCenter','radiance','panelShape'])u[k]=c.uniforms[k]
   const w=this.l.narrow?512:736
   const h=Math.ceil(w*u.dims.value.y/u.dims.value.x)
   this.target=new T.WebGLRenderTarget(w,h,{depthBuffer:false,stencilBuffer:false})
   u.reflected.value=this.target.texture
   const cv=document.createElement('canvas')
   cv.width=TX*W;cv.height=TY*H
   this.ctx=cv.getContext('2d',{alpha:false})
   this.bills=u.bills.value=new T.CanvasTexture(cv)
   this.bills.colorSpace=T.SRGBColorSpace
   this.plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
     uniforms:u,vertexShader:vertex,fragmentShader:cast,depthWrite:false,depthTest:false,blending:T.NoBlending
   }))
   this.plane.frustumCulled=false
   this.scene=new T.Scene()
   this.scene.add(this.plane)
 }
 relay(o,x,y,z,color,gain=1){
   if(this.actors.length>=PROPS)return
   const col=new T.Color(color).multiplyScalar(gain)
   this.u.pigment.value[this.actors.length].set(col.r,col.g,col.b)
   this.actors.push({o,x,y,z})
 }
 step(t){this.u.clock.value=t}
 tile(i,map){
   if(this.keys[i]===map.uuid)return
   this.ctx.drawImage(map.image,(i%TX)*W,(TY-1-Math.floor(i/TX))*H,W,H)
   this.bills.needsUpdate=true
   this.keys[i]=map.uuid
 }
 draw(w){
   const u=this.u
   u.lumen.value=w.flash.intensity/480000
   u.flare.value.copy(w.flash.color)
   u.lightAt.value.copy(w.flash.position)
   u.enabled.value=w.rays!==false&&castAllowed
   if(!u.enabled.value)return
   if(!this.target)this.setup(w.mint.ceiling)
   u.eye.value.copy(w.camera.position)
   let i=0
   for(const {o,x,y,z} of this.actors){
     o.updateWorldMatrix(true,false)
     o.matrixWorld.decompose(u.balls.value[i],this.turn,this.size)
     u.inverseRadii.value[i].set(1/Math.max(.1,x*this.size.x),1/Math.max(.1,y*this.size.y),1/Math.max(.1,z*this.size.z))
     i++
   }
   u.nr.value=i
   this.tile(SHEETS,w.mint.reverse.map)
   i=0
   for(const item of w.pieces.values()){
     const {root,geo}=item
     if(!root.visible||i>=SHEETS)continue
     const {position:p,scale:k,quaternion:q}=root
     const a=CW*k.x*.5,b=geo.h*k.y*.5
     const n=this.normal.set(0,0,1).applyQuaternion(q).multiplyScalar(-k.z*(item.type==='disc'?10:6)).add(p)
     u.centers.value[i].set(n.x,n.y,n.z,Math.hypot(a,b)*2.1+Math.abs(p.z)*2.55+18)
     const xy=this.coord.set(1,0,0).applyQuaternion(q)
     u.axisX.value[i].set(xy.x,xy.y,xy.z,a)
     xy.set(0,1,0).applyQuaternion(q)
     u.axisY.value[i].set(xy.x,xy.y,xy.z,b)
     this.tile(i,item.front.material.map)
     i++
   }
   u.nb.value=i
   const r=w.renderer,prev=r.getRenderTarget()
   r.setRenderTarget(this.target)
   r.render(this.scene,w.camera)
   r.setRenderTarget(prev)
 }
 dispose(){
   this.target?.dispose()
   this.plane?.geometry.dispose()
   this.plane?.material.dispose()
   // Shared maps and the top material are released once by stage.dispose.
   if(this.ctx)this.ctx.canvas.width=1
 }
}

