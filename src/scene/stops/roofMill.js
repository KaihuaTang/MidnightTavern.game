// A small hard-surface workshop shared by the two industrial scenes.
// Positions are local to a rigid assembly. Each assembly is welded into one
// indexed geometry, including its lamps and its painted/illuminated legends.
import * as T from 'three'
export const tau=Math.PI*2
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const polar=(r,a,z=0)=>V(r*Math.cos(a),r*Math.sin(a),z)
export const up=V(0,0,1),right=V(1),back=V(0,1)
export const unit=x=>Math.max(0,Math.min(1,x))
export const ramp=(x,a,b)=>{const u=unit((x-a)/(b-a));return u*u*(3-2*u)}
export function joint(parent,at=V()){
 const node=new T.Group()
 node.position.copy(at)
 parent.add(node)
 return node
}
export function towardEye(parent,p,position=parent.position){
 // The props at the sides of the table are viewed substantially off axis.
 const z=V(0,-p.s*p.d,p.c*p.d).sub(position).normalize()
 const x=V().crossVectors(back,z).normalize(),y=V().crossVectors(z,x)
 parent.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
export function site(ctx,x,y,z=0){
 const {l,p,k}=ctx
 const a=p.surface(l.cx+x*k,l.cy+y*k,z*k)
 return V(a.x/k,a.y/k,z)
}
export function shade(color,n){
 const ch=c=>Math.min(255,Math.round((c&255)*n))
 return (ch(color>>16)<<16)|(ch(color>>8)<<8)|ch(color)
}
export const stone=.01,steel=.24,paint=.34,chrome=.52,glass=.63,light=.76,pilot=.84,chase=.92,arc=.99

const vertex=`
 attribute vec4 pigment;
 varying vec4 ink;
 varying vec3 normalW,pos,q;
 varying vec2 stencil;
 void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  pos=world.xyz;
  normalW=normalize(mat3(modelMatrix)*normal);
  q=position;
  ink=pigment;
  stencil=uv;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`

// Steel sample in the part's own frame. The environment is modelled as
// broad luminaires, broken skyline reflections and an emissive lower sky.
// 'local' tracks a moving source independently from the fixed studio keys.
const fragment=`
 varying vec4 ink;
 varying vec3 normalW,pos,q;
 varying vec2 stencil;
 uniform float t,scale,action,contact;
 uniform vec3 local;
 uniform sampler2D steelMap,signs;
 #ifdef SHAFT
 uniform sampler2D patina;
 uniform vec3 cage;
 #endif
 float sq(float x){return x*x;}
 float shine(float x,float n){return pow(max(x,.0),n);}
 void main(){
  vec3 n=normalize(normalW),v=normalize(cameraPosition-pos);
  if(dot(n,v)<.0)n=-n;
  vec3 w=pos/scale;
  float m=ink.a;
  vec3 base=ink.rgb;
  vec2 coord=(q.xy+q.z*vec2(.413,.729))*.006;
  vec3 grain=texture2D(steelMap,coord).rgb;
  float dust=clamp(grain.r*39.-.9,-.64,1.3);
  float marking=.0;
  if(stencil.x>.0)marking=texture2D(signs,stencil).a;
  float fall=smoothstep(68.,900.,-w.z);
  vec3 ray=reflect(-v,n);
  float f=1.-abs(dot(n,v));
  float hot=1.-smoothstep(25.,295.,distance(pos,local)/scale);
  #ifdef SHAFT
   vec3 fog=vec3(.31,.055,.046);
   vec3 key=vec3(.86,.93,1.);
   vec3 rim=vec3(1.,.12,.039);
   vec3 bounce=vec3(1.,.085,.033);
   vec3 glow=vec3(.93,.039,.015);
   vec3 skylight=vec3(.82,.85,1.);
   vec3 k=normalize(vec3(-.32,.67,.94));
   vec3 r=normalize(vec3(.61,-.4,-.5));
  #else
   vec3 fog=vec3(.062,.255,.47);
   vec3 key=vec3(.67,.84,1.);
   vec3 rim=vec3(1.,.47,.25);
   vec3 bounce=vec3(.044,.37,1.);
   vec3 glow=vec3(.38,.79,1.);
   vec3 skylight=vec3(.18,.56,1.);
   vec3 k=normalize(vec3(-.56,.3,.8));
   vec3 r=normalize(vec3(.41,-.87,.23));
  #endif
  vec3 col;
  if(m>.7){
   col=base;
   if(m>.8&&m<.88){
    float a=sin(t*4.6+w.x*.001);
    col*=.39+.63*smoothstep(.25,.65,a)+contact*.51;
   }
   if(m>.88&&m<.96)col*=.51+.6*shine(cos(t*3.4+dot(w.xy,vec2(-.017,.024))),7.)+action*.43;
   if(m>.96)col*=.76+.23*sin(t*3.5)+action*.69;
   if(stencil.x>.0)col=mix(vec3(.012,.026,.047),col,marking);
  }else{
   if(stencil.x>.0)base=mix(base,vec3(.86,.81,.69),marking);
   float gloss=smoothstep(.0,.52,m);
   float edge=sq(f);
   float d=max(.0,dot(k,n)),b=max(.0,dot(r,n));
   float wear=m<.1?.6:.28;
   vec3 albedo=base*(1.+dust*wear);
   vec3 fill=vec3(.24,.267,.34)+.14*skylight*n.z+.08*bounce;
   col=albedo*(fill+key*d*.53+rim*b*.53+bounce*max(.0,-n.z)*.51);
   // A narrow grazing line in the reflection and a longer, dimmer lobe.
   float ak=max(.0,dot(ray,k)),ar=max(.0,dot(ray,r));
   float strength=.4+gloss*.74;
   vec3 spec=key*(shine(ak,16.)*.21+shine(ak,140.)*.53)+rim*(shine(ar,24.)*.29+shine(ar,180.)*.72);
   float pane=ray.x-.23*ray.y+.035*dust;
   float led=exp(-abs(pane+.43)*27.)+.5*exp(-abs(pane+.34)*84.);
   float skyline=.45+.55*sin(14.*ray.z+2.*sin(ray.y*18.)+dust*.46);
   spec+=skylight*(led*.34+skyline*.1)*(.2+gloss);
   spec+=edge*(skylight*.43+bounce*.17);
   if(m>.58){
    col*=.58;
    spec+=skylight*shine(skyline,5.)*.17+rim*shine(sin(ray.x*22.+dust),16.)*.11;
    #ifndef SHAFT
      // The tinted windscreen picks up smeared lamps from the viaduct.
      vec2 g=vec2(9.1*ray.x+.08*q.x+t*.24,16.*ray.z+.16*q.y);
      float glint=smoothstep(.56,.92,sin(g.y+sin(g.x*.41)))*shine(cos(g.x),6.);
      float pane=exp(-abs(g.x-5.*sin(t*.77))*.61);
      float drops=texture2D(steelMap,q.xy*.019-vec2(.0,t*.057)).r;
      spec+=glint*vec3(.091,.083,.061)+pane*vec3(.056,.13,.21);
      spec+=vec3(.24,.45,.51)*smoothstep(.069,.21,drops);
    #endif
   }
   col+=spec*strength*(.74+min(1.,dust)*.23);
   col+=glow*sq(hot)*(.13+action*.43)*(.4+.6*abs(n.y)+edge);
   #ifdef SHAFT
    // Porous formwork catches water below its tie holes. The streaks and
    // rust are anchored to the concrete even in a moving elevator car.
    float under=smoothstep(0.,480.,-w.z);
    if(m<.075){
     vec2 face=vec2(q.x+q.y*.67,q.z+(q.y-q.x*.36)*abs(n.z));
     vec2 wall=face*.0087;
     vec2 uvTie=mod(face+vec2(39.,2.),vec2(64.,84.))-vec2(32.,42.);
     float drip=texture2D(patina,wall*vec2(1.73,.094)).r;
     float weather=texture2D(patina,wall*.34).r;
     float grit=texture2D(steelMap,wall*2.3).r;
     float chip=clamp(grit*43.-1.1,-.39,.41);
     float streak=clamp(drip*2.8-.67,-.36,.39);
     float tie=length(uvTie);
     float stain=exp(-abs(uvTie.x)*.47)*smoothstep(.0,3.,-uvTie.y);
     albedo=base*(.76+chip*.55+dust*.25+streak*.45+weather*.72-stain*.26);
     albedo*=.41+.59*smoothstep(1.7,2.4,tie);
     float wet=smoothstep(.24,.45,drip);
     col=albedo*(fill+key*.61*d+rim*.79*b)+spec*(.19+wet*.62);
     col+=vec3(.09,.054,.031)*max(.0,weather-.29)+vec3(.09,.083,.075)*exp(-abs(tie-2.7)*3.);
    }
    if(m>.18){
     float corrosion=texture2D(patina,coord*.73+.04).r;
     col*=.74+.39*corrosion+.17*dust;
    }
    float hoist=1.-smoothstep(34.,189.,length(pos-cage)/scale);
    col+=vec3(1.,.135,.048)*sq(hoist)*(.077+.37*contact);
    col+=bounce*(.037+.084*f)*under;
    if(m>.09&&m<.17){
     float specular=shine(ak,29.)*.18+.4*shine(ak,106.);
     float strobe=shine(ar,69.)*.46;
     float rust=texture2D(steelMap,(q.yz+.21*q.x)*.0048+.42).r;
     float pit=clamp((grain.r+rust)*8.-.45,-.31,.61);
     col=base*(.34+.74*d+pit)+
       key*(specular+.31*edge*d)+rim*(edge*.51+.06*b+strobe);
     col+=glow*action*.21*(.13+edge+.34*abs(n.x));
    }
   #else
    if(m>.09&&m<.17&&abs(n.z)<.2){
    // Lit and unlit floors behind the curtain wall. The grid follows each
    // building, even when the photograph is taken from across the street.
    vec2 g=vec2(dot(q.xy,vec2(-n.y,n.x))*.098,q.z*.082);
    vec2 p=fract(g)-.5;
    vec2 id=floor(g)+.03*n.xy;
    float which=fract(52.982*fract(dot(id,vec2(.06711,.005838))));
    float floorId=fract(52.982*fract(id.y*.067));
    float pane=1.-smoothstep(.19,.43,max(abs(p.x*.9),abs(p.y*1.6)));
    vec3 windowColor=which>.92?vec3(.98,.42,.24):floorId>.5?vec3(.39,.76,1.):vec3(.24,.47,1.);
    float power=smoothstep(.54,.85,which)*(.17+.8*floorId);
    col=col*.61+windowColor*pane*power;
    col+=vec3(.12,.18,.39)*smoothstep(.45,.5,abs(p.y))*.39;
   }
   col*=vec3(.83,.87,.89);
   float glancing=sq(1.-abs(dot(n,v)));
   col+=glancing*vec3(.013,.068,.18);
   float pool=pow(max(.0,cos(dot(w.xy,vec2(.015,-.019))+sin(w.y*.039))),6.);
   col*=.75+.25*pool+.12*smoothstep(.0,.45,base.b);
   col+=bounce*.023*(1.-d);
   #endif
  }
  #ifdef SHAFT
   float swirl=texture2D(patina,vec2(q.x*.00076+q.y*.00055,q.z*.0016+t*.013)).r;
   vec3 haze=mix(vec3(.14,.13,.15),fog,.3+.61*fall);
   haze*=.73+.74*swirl;
   col=mix(col,haze,fall*.68);
   col+=glow*.09*smoothstep(840.,1580.,-w.z);
  #else
   float haze=texture2D(steelMap,w.xy*.00163+vec2(t*.009,-.003*t)).r;
   float cloud=fall*(.51+.31*smoothstep(380.,960.,-w.z));
   fog*=clamp(.7+haze*14.,.9,1.7);
   fog+=vec3(.045,.12,.18)*smoothstep(.42,.58,fall);
   col=mix(col,fog,cloud);
   col*=1.-.29*smoothstep(100.,410.,-w.z);
  #endif
  gl_FragColor=vec4(col,1.);
 }`

const hazeVertex=`
 attribute vec4 pigment;
 varying vec4 ink;
 varying vec2 v;
 void main(){
  ink=pigment;v=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const hazeFragment=`
 varying vec4 ink;
 varying vec2 v;
 void main(){
  float r=dot(v,v);
  float a=max(0.,1.-r);
  float l=a*a/(1.+r*7.);
  gl_FragColor=vec4(ink.rgb,ink.a*l);
 }`

export function mill(ctx,legends){
 const atlas=document.createElement('canvas')
 atlas.width=1024;atlas.height=512
 const c=atlas.getContext('2d')
 c.fillStyle='#fff'
 c.textAlign='center';c.textBaseline='middle'
 for(let j=0;j<legends.length;j++){
   const s=legends[j]
   c.save()
   c.translate(256+(j%2)*512,64+128*(j>>1))
   if(typeof s==='function')s(c)
   else{
     c.font='104px Anton, sans-serif'
     c.scale(452/c.measureText(s).width,.97)
     c.fillText(s,0,8)
   }
   c.restore()
 }
 const map=new T.CanvasTexture(atlas)
 map.anisotropy=4
 const uniforms={
   steelMap:{value:ctx.tex(2)},signs:{value:map},t:{value:0},scale:{value:ctx.k},
   action:{value:0},contact:{value:0},local:{value:V(0,0,-3000)}
 }
 if(ctx.venue===3){
   uniforms.patina={value:ctx.tex(1)}
   uniforms.cage={value:V(0,0,-3500)}
 }
 const surface=new T.ShaderMaterial({
   defines:ctx.venue===3?{SHAFT:1}:{},uniforms,
   vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide
 })
 const glow=new T.ShaderMaterial({
   vertexShader:hazeVertex,fragmentShader:hazeFragment,side:T.DoubleSide,forceSinglePass:true,
   transparent:true,blending:T.AdditiveBlending,depthWrite:false
 })
 const stage=joint(ctx.root)
 stage.scale.setScalar(ctx.k)
 const pending=[]
 function batch(node=stage){
   const b=new Shop()
   pending.push([b,node])
   return b
 }
 function weld(){
   for(const [b,node] of pending){
    b.draw(node,surface)
    b.halo?.draw(node,glow)
   }
   pending.length=0
 }
 function lightAt(t,source,action,contact,cage){
   uniforms.t.value=t;uniforms.action.value=action;uniforms.contact.value=contact
   if(source)source.getWorldPosition(uniforms.local.value)
   if(cage&&uniforms.cage)cage.getWorldPosition(uniforms.cage.value)
 }
 return {stage,batch,weld,lightAt}
}

class Shop{
 constructor(){
  this.points=[];this.normals=[];this.indices=[];this.pigments=[];this.uv=[]
 }
 draw(parent,mat){
   if(!this.points.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3))
   g.setAttribute('pigment',new T.Uint8BufferAttribute(this.pigments,4,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
   g.setIndex(this.indices)
   const mesh=new T.Mesh(g,mat)
   parent.add(mesh)
   this.points=this.normals=this.indices=this.pigments=this.uv=null
   return mesh
 }
 pt(p,n,color,m,u=0,v=0){
   this.points.push(p.x,p.y,p.z)
   this.normals.push(n.x,n.y,n.z)
   this.pigments.push(color>>16&255,color>>8&255,color&255,Math.round(m*255))
   this.uv.push(u,v)
   return this.points.length/3-1
 }
 quad(a,b,c,d,color,m=steel,legend=-1){
   const n=V().subVectors(b,a).cross(V().subVectors(c,a)).normalize()
   const j=this.points.length/3
   if(legend===-1){
     this.pt(a,n,color,m);this.pt(b,n,color,m)
     this.pt(c,n,color,m);this.pt(d,n,color,m)
   }else{
     const u=(legend%2)*.5+.001,v=.752-Math.floor(legend*.5)*.25
     this.pt(a,n,color,m,u,v);this.pt(b,n,color,m,u+.498,v)
     this.pt(c,n,color,m,u+.498,v+.246);this.pt(d,n,color,m,u,v+.246)
   }
   this.indices.push(j,j+1,j+2,j,j+2,j+3)
 }
 tri(a,b,c,color,m=steel){
   const n=V().subVectors(b,a).cross(V().subVectors(c,a)).normalize()
   this.indices.push(this.pt(a,n,color,m),this.pt(b,n,color,m),this.pt(c,n,color,m))
 }
 // Shared vertices and tangent-derived normals on compound curved skins.
 skin(at,n,h,c,m=steel){
   for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
     const x=i/n,y=j/h
     const a=at(Math.min(1,x+.025),y).sub(at(Math.max(0,x-.025),y))
     const b=at(x,Math.min(1,y+.025)).sub(at(x,Math.max(0,y-.025)))
     const k=this.pt(at(x,y),a.cross(b).normalize(),c,m)
     if(i&&j)this.indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
 }
 // Full-width and full-height vectors allow lettering and bloom on sloped surfaces.
 sign(o,x,y,c,m=light,id=-1){
   this.quad(...corners(o,x,y),c,m,id)
 }
 flare(o,x,y,c,opacity=.5){
   const g=this.halo??=new Shop()
   const [a,b,d,e]=corners(o,x,y)
   const j=g.pt(a,up,c,opacity,-1,-1)
   g.pt(b,up,c,opacity,1,-1);g.pt(d,up,c,opacity,1,1);g.pt(e,up,c,opacity,-1,1)
   g.indices.push(j,j+1,j+2,j,j+2,j+3)
 }
 glow(o,w,h,c,a=.5){
   this.flare(o,V(w),V(0,h),c,a)
 }
 // Boxes use daylight, edge and underside finishes. Bevels are real faces.
 block(o,x,y,z,c,m=steel){
   const a=corners(o.clone().addScaledVector(z,-.5),x,y)
   const b=corners(o.clone().addScaledVector(z,.5),x,y)
   this.quad(...a,c,m);this.quad(...b,c,m)
   this.join(a,b,c,m)
 }
 box(x,y,z,w,h,d,c,m=steel,az=0){
   this.block(V(x,y,z),polar(w,az),polar(h,az+Math.PI*.5),V(0,0,d),c,m)
 }
 bevel(x,y,z,w,h,d,e,c,m=steel,az=0){
   const center=V(x,y,z),a=polar(1,az),b=polar(1,az+Math.PI*.5)
   const ring=(z,f,s)=>{
     const i=w/2-f,j=h/2-f
     return [[i-s,j],[-i+s,j],[-i,j-s],[-i,-j+s],[-i+s,-j],[i-s,-j],[i,-j+s],[i,j-s]]
      .map(([u,v])=>center.clone().addScaledVector(a,u).addScaledVector(b,v).addScaledVector(up,z))
   }
   e=Math.min(e,w*.42,h*.42,d*.42)
   const top=ring(d/2,e,e*.32),mid=ring(d/2-e,0,e),low=ring(-d/2+e,0,e),foot=ring(-d/2,e,e*.32)
   this.join(low,mid,c,m)
   this.join(mid,top,shade(c,1.18),m)
   this.join(foot,low,shade(c,.74),m)
   this.cap(top,c,m);this.cap(foot,c,m)
 }
 cap(points,c,m=steel){
   for(let i=2;i<points.length;i++)this.tri(points[0],points[i-1],points[i],c,m)
 }
 join(a,b,c,m=steel,closed=true){
   for(let i=0;i<(closed?a.length:a.length-1);i++){
     const j=(i+1)%a.length
     this.quad(a[i],a[j],b[j],b[i],c,m)
   }
 }
 beam(a,b,w,h,c,m=steel,axis=up){
   const d=b.clone().sub(a)
   if(!d.lengthSq())return
   const x=V().crossVectors(d,axis)
   if(x.lengthSq()<1e-8)x.crossVectors(d,right)
   const y=V().crossVectors(x,d).setLength(h)
   this.block(a.clone().lerp(b,.5),d,x.setLength(w),y,c,m)
 }
 rod(a,b,r,c,m=steel,sides=8,tip=r,caps=true){
   const d=b.clone().sub(a).normalize()
   const x=V().crossVectors(d,Math.abs(d.z)>.98?right:up).normalize()
   const y=V().crossVectors(d,x)
   const j=this.points.length/3
   for(let i=0;i<sides;i++){
     const ang=tau*i/sides
     const v=x.clone().multiplyScalar(Math.cos(ang)).addScaledVector(y,Math.sin(ang))
     this.pt(a.clone().addScaledVector(v,r),v,c,m)
     this.pt(b.clone().addScaledVector(v,tip),v,c,m)
     const u=j+i*2,t=j+((i+1)%sides)*2
     this.indices.push(u,t,t+1,u,t+1,u+1)
   }
   if(caps){
     for(const [p,n,radius] of [[a,d.clone().negate(),r],[b,d,tip]]){
       const k=this.points.length/3
       for(let i=0;i<sides;i++){
         const ang=tau*i/sides
         this.pt(p.clone().addScaledVector(x,radius*Math.cos(ang)).addScaledVector(y,radius*Math.sin(ang)),n,c,m)
         if(i>1)this.indices.push(k,k+i-1,k+i)
       }
     }
   }
 }
 disc(x,y,z,r,d,c,m=steel,sides=24,top=r){
   this.rod(V(x,y,z-d/2),V(x,y,z+d/2),r,c,m,sides,top)
 }
 // Consecutive cross sections use a transported frame to prevent rolled
 // seams on cable runs. End caps are hidden under clamps and fittings.
 tube(path,r,c,m=steel,sides=6){
   let axis
   for(let i=0;i<path.length;i++){
     const t=V().subVectors(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]).normalize()
     if(!axis)axis=Math.abs(t.z)>.97?back:up
     const x=V().crossVectors(t,axis).normalize()
     axis=V().crossVectors(x,t)
     const j=this.points.length/3
     for(let k=0;k<sides;k++){
       const a=tau*k/sides,v=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(axis,Math.sin(a))
       this.pt(path[i].clone().addScaledVector(v,r),v,c,m)
       if(i){
         const p=j+k,h=j+(k+1)%sides
         this.indices.push(p,h,h-sides,p,h-sides,p-sides)
       }
     }
   }
 }
 cable(path,r,c,m=steel,n=16,sides=6){
   this.tube(new T.CatmullRomCurve3(path).getPoints(n),r,c,m,sides)
 }
 ring(o,r,d,c,m=steel,n=40,a=0,b=tau,sides=6){
   this.tube(Array.from({length:n+1},(_,i)=>polar(r,a+(b-a)*i/n).add(o)),d,c,m,sides)
 }
 strip(o,ri,ro,z,c,m=steel,n=32,a=0,b=tau){
   const row=(angle,r,h)=>polar(r,angle,h).add(o)
   for(let i=0;i<n;i++){
     const s=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n
     this.quad(row(s,ri,0),row(s,ro,z),row(t,ro,z),row(t,ri,0),c,m)
   }
 }
}
function corners(o,x,y){
 return [
  o.clone().addScaledVector(x,-.5).addScaledVector(y,-.5),
  o.clone().addScaledVector(x,.5).addScaledVector(y,-.5),
  o.clone().addScaledVector(x,.5).addScaledVector(y,.5),
  o.clone().addScaledVector(x,-.5).addScaledVector(y,.5)
 ]
}
