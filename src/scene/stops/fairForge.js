// The two foundries share a small indexed modelling toolkit. One local batch per
// moving assembly, with grain anchored to the assembly as it swings or tilts.
import * as T from 'three'
export const {PI,sin,cos,sqrt,abs,min,max,exp,pow}=Math, tau=2*PI
export const mix=(a,b,t)=>a+(b-a)*t
export const sat=x=>min(1,max(0,x))
export const ease=x=>{x=sat(x);return x*x*(3-2*x)}
export const pulse=(t,d=1)=>t>=d?0:sin(t*PI/d)**2
export const V=(...a)=>new T.Vector3(...a)
export const finish=(color,metal=0,emit=0)=>[color,metal,emit]
export const gold=(color=0xf3ae52)=>finish(color,1)
export const lamp=(color,power=1)=>finish(color,0,power)
export const vec=a=>a.isVector3?a:V(...a)
export const rot=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
const up=V(0,0,1),right=V(1,0,0),one=V(1,1,1)
export function group(parent,x=0,y=0,z=0,rx=0,ry=0,rz=0,scale=1){
 const g=new T.Group()
 g.position.set(x,y,z)
 g.rotation.set(rx,ry,rz)
 g.scale.setScalar(scale)
 parent.add(g)
 return g
}
export function paint(w,h,draw){
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h
 draw(cv.getContext('2d'),w,h)
 const map=new T.CanvasTexture(cv)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

// Reflections of the open sky, the furnace floor and high rectangular lights.
// Projection in local units keeps chisel marks the same size on tapered pieces,
// trim, stretched roofs, and the very small hinges around the eyes.
const vert=`
varying vec3 at,n,P,dye; varying vec2 sp,tc;
attribute vec3 pigment; attribute vec2 enamel;
uniform float clock;
void main(){
 vec3 p=position;
 #ifdef BANNER
  float wave=clock*2.93+uv.y*4.9+p.x*.08;
  p.z+=uv.y*(sin(wave)*5.+sin(wave*1.7)*1.5);
  p.x+=uv.y*(sin(clock*2.31+uv.y*3.)*6.+5.);
  p.y+=uv.y*sin(wave*1.35)*3.;
 #endif
 vec4 q=vec4(p,1.);
 vec3 N=normal;
 #ifdef USE_INSTANCING
  q=instanceMatrix*q;
  N=mat3(instanceMatrix)*N;
 #endif
 at=position; dye=pigment; sp=enamel; tc=uv;
 n=mat3(modelMatrix)*N;
 vec4 w=modelMatrix*q;
 P=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const frag=`
varying vec3 at,n,P,dye;varying vec2 sp,tc;
uniform sampler2D marks,wood;
#ifdef ART
 uniform sampler2D art;
#endif
uniform vec3 fireA,fireB;
uniform float clock,gainA,gainB,unit;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float strip(float x,float w){return 1.-smoothstep(w*.35,w,abs(x));}
void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-P);
 if(dot(N,V)<0.)N=-N;
 vec3 tint=dye;
 #ifdef ART
  vec4 c=texture2D(art,tc);
  if(c.a<.42)discard;
  tint*=c.rgb;
 #endif
 vec2 u=(at.xy+at.z*vec2(.592,.843))*.0086;
 vec3 plate=texture2D(marks,u).rgb;
 float grain=clamp((plate.r-.27)*2.,-.65,1.);
 float patina=clamp((texture2D(marks,u*2.6).g-.14)*3.,-.45,1.);
 float gloss=sp.x,light=sp.y;
 vec3 L=normalize(vec3(-.47,-.49,.94));
 vec3 R=reflect(-V,N);
 float d=dot(L,N);
 float sky=sat(N.z*.5+.5);
 float rim=sq(1.-sat(dot(N,V)));
 float key=sat(dot(R,L));
 float edge=sat(dot(N,normalize(vec3(.64,.87,.33))));
 vec3 pos=(P-fireA)/unit, pos2=(P-fireB)/unit;
 float a=gainA/(1.+.00014*dot(pos,pos));
 float b=gainB/(1.+.00011*dot(pos2,pos2));
 vec3 heat=vec3(1.,.327,.052);
 #ifdef FAIR
  vec3 lightA=vec3(.055,.74,.83);
  vec3 lightB=vec3(1.,.325,.068);
  // Three levels of warm pigment, a cool keyline and an indigo shadow.
  float woodcut=.31*smoothstep(-.14,-.065,d)+.47*smoothstep(.51,.58,d);
  vec3 col=tint*(vec3(.155,.125,.192)+vec3(1.,.87,.71)*(.22*sky+.24*sat(d)+.78*woodcut));
  col+=tint*vec3(.26,.32,.56)*edge;
  col+=tint*(.2+.4*sky)*.067;
  col=mix(col,vec3(.016,.004,.018),.72*smoothstep(.42,.77,rim));
  col+=vec3(.7,.9,1.)*(.022*pow(edge,8.)+.01*rim);
  col+=tint*gloss*(.35*strip(R.z-.18,.14)+.46*edge+.62*rim);
  col+=vec3(1.,.78,.48)*(.037+gloss)*(pow(key,23.)+1.3*pow(key,95.));
  float fiber=texture2D(wood,u*vec2(.71,1.29)).r;
  float chips=texture2D(wood,u*vec2(4.7,7.2)).r;
  float relief=smoothstep(-113.,73.,P.z/unit);
  col*=clamp(.6+grain*.51+patina*.36+.74*fiber+.32*chips,.26,1.62);
  col*=.53+.51*relief;
  col+=vec3(.009,.002,.007)+vec3(.073,.029,.015)*smoothstep(.27,.43,chips);
  #ifdef ART
   col=mix(col,tint*(.72+.22*sat(d)+.07*grain),.54);
  #endif
 #else
  vec3 lightA=heat,lightB=vec3(1.,.21,.025);
  vec3 col=tint*(vec3(.123,.118,.16)+vec3(.91,.78,.69)*sat(d)+vec3(.21,.26,.39)*edge);
  float pit=texture2D(wood,u*2.34).r;
  float tooling=texture2D(marks,u*vec2(7.21,5.1)).r;
  vec2 scar=vec2(tooling-.27,pit-.09);
  R=normalize(R+vec3(scar.x,scar.y,scar.y-scar.x)*.23);
  float y=R.z+(grain*.049+patina*.041);
  float furnace=strip(y+.28,.175)+.22*strip(y+.65,.33);
  float slot=strip(y-.48,.096)*strip(R.x+.26,.88)+strip(R.y+.87,.14)*strip(y-.55,.52);
  float shafts=strip(sin(atan(R.y,R.x)*4.5+.6),.26)*strip(y,.79);
  vec3 reflected=heat*(1.34*furnace+.41*shafts+rim*.32)+vec3(.74,.79,1.)*(1.28*slot+.076*sat(y));
  col*=1.-.76*gloss;
  col+=tint*gloss*(reflected+.11*pow(sat(d),3.)+.25*edge+.034);
  col+=vec3(1.,.74,.43)*(.06+gloss)*(.64*pow(key,11.)+3.5*pow(key,82.));
  col+=vec3(.63,.77,1.)*(.036+.24*gloss)*pow(edge,12.);
  col*=clamp(.52+grain*.42+patina*.39+.49*tooling+.91*pit,.14,1.47);
  col+=vec3(1.,.83,.47)*gloss*pow(sat(dot(R,normalize(vec3(.31,.43,.82)))),62.)*1.16;
  col+=vec3(1.,.82,.57)*max(0.,tooling-.5)*gloss*.62;
  col+=vec3(.006,.002,.004)+rim*vec3(.039,.014,.009);
 #endif
 vec3 A=normalize(-pos),B=normalize(-pos2);
 vec3 hot=lightA*a*(.1+sat(dot(A,N)))+lightB*b*(.1+sat(dot(B,N)));
 vec3 spec=lightA*a*pow(sat(dot(A,R)),12.)+lightB*b*pow(sat(dot(B,R)),12.);
 #ifdef FAIR
  col+=hot*(tint+.035)+spec*(.045+gloss*1.84);
 #else
  col+=hot*(tint+.019)*.42+spec*(.016+gloss*.78);
  // Spalled iron catches a band of radiance from the channels below.
  float ground=.26+.74*sat(1.-sky);
  float hiss=.87+.13*sin(clock*2.2+P.x*.051+sin(P.y*.081));
  float bounce=sat(.72-P.z/(unit*222.));
  col+=heat*bounce*hiss*(.017+.16*gloss*ground+.15*rim)*(.64+pit);
  col*=clamp(.84-.11*bounce+pit*1.32+.06*grain,.59,1.33);
  if(light>.91){
     float grainFire=texture2D(marks,u*vec2(3.,.8)+vec2(0.,-.28*clock)).r;
     float flame=.52+.48*sin(at.x*.25+at.z*.15+grainFire*7.+sin(clock*2.9+at.y*.131));
     float charge=pow(sat(dot(V,N)),1.38);
     vec3 core=mix(vec3(.81,.036,.002),vec3(1.,.61,.017),
        clamp(charge*(.28+.39*flame+grainFire)+tint.g*.84,0.,1.));
     tint=mix(tint,core,.77)+vec3(.15,.164,.056)*grainFire;
  }
 #endif
 col=mix(col,tint*(1.+grain*.13+.06*patina),min(light,1.)*.83)+tint*max(0.,light-.74);
 gl_FragColor=vec4(max(col,0.),1.);
 #include <colorspace_fragment>
}`

function makeBatch(parent,mat){
 const points=[],pigment=[],enamel=[],uv=[],indices=[],colors=new Map()
 const stack=[],v=V()
 let matrix=new T.Matrix4()
 function enter(pos,orient,scale=1){
   stack.push(matrix)
   matrix=new T.Matrix4().compose(vec(pos),orient?.isQuaternion?orient:rot(...(orient||[])),typeof scale==='number'?one.clone().multiplyScalar(scale):vec(scale)).premultiply(matrix)
 }
 function leave(){matrix=stack.pop()}
 function color(c){
   if(typeof c==='number')c=[c,0,0]
   if(!colors.has(c[0]))colors.set(c[0],new T.Color(c[0]))
   const rgb=colors.get(c[0])
   pigment.push(rgb.r,rgb.g,rgb.b)
   enamel.push(c[1],c[2])
 }
 function vertex(p,c,x=0,y=0){
   if(p.isVector3)v.copy(p);else v.fromArray(p)
   v.applyMatrix4(matrix)
   points.push(v.x,v.y,v.z)
   color(c)
   uv.push(x,y)
   return points.length/3-1
 }
 function quad(a,b,c,d,paint){
   const i=vertex(a,paint)
   vertex(b,paint,1,0);vertex(c,paint,1,1);vertex(d,paint,0,1)
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 function tri(a,b,c,paint){
   const i=vertex(a,paint)
   vertex(b,paint,1,0);vertex(c,paint,.5,1)
   indices.push(i,i+1,i+2)
 }
 function skin(w,h,fn,tint,close=false,texcoord=null){
   const start=points.length/3,n=close?w:w+1
   for(let j=0;j<=h;j++)for(let i=0;i<n;i++){
     const u=i/w,v=j/h,p=fn(u,v,i,j)
     const col=typeof tint==='function'?tint(u,v,i,j):tint
     if(texcoord)vertex(p,col,...texcoord(u,v,p,i,j))
     else vertex(p,col,u,v)
     if(j&&i<w){
       const a=start+n*(j-1)+i,b=start+n*(j-1)+(i+1)%n
       indices.push(a,b,b+n,a,b+n,a+n)
     }
   }
 }
 function box(p,d,tint,bevel=0){
   const [x,y,z]=vec(p).toArray(),w=d[0]/2,h=d[1]/2,l=d[2]/2
   const b=min(w*.8,h*.8,l*.8,bevel)
   const ring=(z,w,h)=>[[x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z]]
   const base=ring(z-l,w-b,h-b),top=ring(z+l,w-b,h-b)
   quad(...base.slice().reverse(),tint);quad(...top,tint)
   const low=ring(z-l+b,w,h),high=ring(z+l-b,w,h)
   for(let i=0;i<4;i++){
      const j=(i+1)%4
      if(b)quad(base[i],base[j],low[j],low[i],tint)
      quad(low[i],low[j],high[j],high[i],tint)
      if(b)quad(high[i],high[j],top[j],top[i],tint)
   }
 }
 function span(a,b){
   const dir=vec(b).clone().sub(vec(a)),mid=vec(a).clone().lerp(vec(b),.5)
   return {dir,mid,len:dir.length()}
 }
 function beam(a,b,w,h,tint,bevel=0){
   const {dir,mid,len}=span(a,b)
   const q=rot(0,-Math.atan2(dir.z,Math.hypot(dir.x,dir.y)),0)
   q.premultiply(rot(0,0,Math.atan2(dir.y,dir.x)))
   enter(mid,q);box([0,0,0],[len,w,h],tint,bevel);leave()
 }
 function ball(p,d,tint,m=12,n=8){
   if(typeof d==='number')d=[d,d,d]
   const [x,y,z]=vec(p).toArray()
   skin(m,n,(u,v)=>{
     const r=max(.0005,sin(v*PI)),a=tau*u
     return [x+cos(a)*r*d[0],y+sin(a)*r*d[1],z-cos(v*PI)*d[2]]
   },tint,true)
 }
 function lathe(p,profile,tint,n=16,start=0){
   const [x,y,z]=vec(p).toArray()
   skin(n,profile.length-1,(u,v,i,j)=>{
     const a=start+tau*u,[r,h]=profile[j]
     return [x+r*cos(a),y+r*sin(a),z+h]
   },tint,true)
 }
 function rod(a,b,r,tint,n=8,r2=r,caps=true){
   const {dir,mid,len}=span(a,b)
   enter(mid,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
   const m=len/2
   lathe([0,0,0],[[r,-m],[r2,m]],tint,n)
   if(caps)for(const side of [-1,1]){
      const rad=side===1?r2:r
      if(rad>0)for(let i=1;i<=n;i++){
        const p=i*tau/n,q=(i-1)*tau/n
        tri([0,0,side*m],[rad*cos(q),rad*sin(q),side*m],[rad*cos(p),rad*sin(p),side*m],tint)
      }
   }
   leave()
 }
 function path(nodes,radius,tint,n=6,steps=0,loop=false){
   const points=nodes.map(vec)
   const line=steps?new T.CatmullRomCurve3(points,loop).getPoints(steps):points
   const len=line.length-1
   let normal
   const rings=line.map((p,j)=>{
     const t=j/len
     const dir=line[j<len?j+1:loop?1:len].clone().sub(line[j?j-1:loop?len-1:0]).normalize()
     if(!normal)normal=abs(dir.z)<.96?up:right
     const b=dir.clone().cross(normal).normalize()
     normal=b.clone().cross(dir).normalize()
     const r=typeof radius==='function'?radius(t,j):radius
     return [p,normal.clone().multiplyScalar(r),b.multiplyScalar(r)]
   })
   skin(n,len,(u,v,i,j)=>{
     const [origin,N,B]=rings[j]
     return origin.clone().addScaledVector(N,cos(u*tau)).addScaledVector(B,sin(u*tau))
   },tint,true)
 }
 function hoop(pos,r,small,tint,n=20,m=6,ry=r){
   const [x,y,z]=vec(pos).toArray()
   skin(m,n,(u,v)=>[x+(r+small*cos(u*tau))*cos(v*tau),y+(ry+small*cos(u*tau))*sin(v*tau),z+small*sin(u*tau)],tint,true)
 }
 function mesh(count=0){
   const geo=new T.BufferGeometry()
   for(const [name,array,n] of [['position',points,3],['pigment',pigment,3],['enamel',enamel,2],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(array,n))
   geo.setIndex(indices);geo.computeVertexNormals()
   const obj=count?new T.InstancedMesh(geo,mat,count):new T.Mesh(geo,mat)
   if(count)obj.frustumCulled=false
   parent.add(obj)
   points.length=pigment.length=enamel.length=uv.length=indices.length=0
   return obj
 }
 return {enter,leave,skin,tri,quad,ball,rod,lathe,beam,box,path,hoop,mesh}
}

export function workshop(ctx){
 const {root,design,k,p,l,tex,venue}=ctx
 const base=group(root);base.scale.setScalar(k)
 const coord=(x,y,z=0)=>design(x,y,z).divideScalar(k)
 const at=(x,y,z=0)=>{
   const q=p.surface(l.cx+x*(l.narrow?l.w/900:k),l.cy+y*k,z*k)
   return V(q.x/k,q.y/k,z)
 }
 const u={clock:{value:0},gainA:{value:1},gainB:{value:1},fireA:{value:V()},fireB:{value:V()},unit:{value:k},marks:{value:tex(1)},wood:{value:tex(0)}}
 const materials=new Map()
 function batch(parent=base,texture,wind=false){
   if(!materials.has(texture)){
     const defines={}
     if(venue===2)defines.FAIR=1
     if(texture)defines.ART=1
     if(wind)defines.BANNER=1
     materials.set(texture,new T.ShaderMaterial({
       uniforms:{...u,art:{value:texture||null}},defines,side:T.DoubleSide,vertexShader:vert,fragmentShader:frag
     }))
   }
   return makeBatch(parent,materials.get(texture))
 }
 function lights(t,a,b,gainA,gainB){
   u.clock.value=t
   a.getWorldPosition(u.fireA.value)
   b.getWorldPosition(u.fireB.value)
   u.gainA.value=gainA;u.gainB.value=gainB
 }
 function face(slot,z,dy=0){
   const g=ctx.peg(slot,z*k,dy*k)
   g.rotation.x=p.angle
   g.rotation.y=l.narrow?-.11:-.31
   return g
 }
 return {...ctx,base,batch,coord,at,lights,face}
}
