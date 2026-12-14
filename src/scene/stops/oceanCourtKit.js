// Patch modelling tools for the two luminous stations. Patches in one moving
// part share a single buffer. Finish is a vertex property so filigree, enamel,
// baked occlusion and lit faces need no material swaps.
import * as T from 'three'
export const tau=Math.PI*2, {sin,cos,abs,pow,sqrt,max,min}=Math
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>mul(a,1/(Math.hypot(...a)||1))
export const mix=(a,b,k)=>a+(b-a)*k
export const sat=a=>min(1,max(0,a))
export const blend=(a,b,k)=>add(mul(a,1-k),mul(b,k))
export const ramp=(age,duration=1)=>.5-.5*cos(Math.PI*sat(age/duration))
export const pulse=(age,duration=1)=>sin(Math.PI*sat(age/duration))**2
export const samples=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
export const ring=(angle,r,z=0)=>[cos(angle)*r,sin(angle)*r,z]
export const vec=a=>new T.Vector3(...a)
export const vecs=arr=>arr.map(vec)
export const spline=(arr,n,closed=false)=>new T.CatmullRomCurve3(vecs(arr),closed).getPoints(n).map(p=>p.toArray())
export const tint=(c,g)=>new T.Color(c).multiplyScalar(g)
export const tone=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),sat(k))
export const group=(parent,pos=[0,0,0],s=1)=>{
 const o=new T.Group();parent.add(o);o.position.fromArray(pos);o.scale.setScalar(s);return o
}
export function craft(ctx){
 const {root,k,design,p}=ctx
 const world=group(root,[0,0,0],k)
 const xy=(x,y,z=0)=>design(x,y,z).divideScalar(k).toArray()
 const eye=(x,y,z=0)=>{
   const a=p.surface(ctx.l.cx+x*k,ctx.l.cy+y*k,z*k)
   return [a.x/k,a.y/k,z]
 }
 const time={value:0},surge={value:0}
 const mats=new Map()
 const build=(mode=0)=>{
   if(mats.has(mode))return mats.get(mode)
   const material=new T.ShaderMaterial({
    defines:{SKY:ctx.venue===4?1:0,MOTION:mode},
    uniforms:{time,surge,patina:{value:ctx.tex(1)},stone:{value:ctx.tex(2)},burl:{value:ctx.tex(0)}},
    side:T.DoubleSide,
    vertexShader:`
    uniform float time,surge;
    attribute vec4 finish;
    varying vec4 pigment;
    varying vec3 wpos,wnorm,local;
    void main(){
      pigment=finish;
      vec3 x=position,n=normal;
      local=x;
      #if MOTION == 1
        // A travelling flexion wave, from the shoulder through the flukes.
        float a=(63.-x.x)*.005;
        float q=pow(clamp(a,0.,1.44),2.);
        float phase=time*2.28-a*4.6+surge*1.1;
        float amp=14.+surge*11.;
        float slope=.46*amp*(q*.023*cos(phase)-max(0.,a)*.01*sin(phase));
        float dy=q*amp*sin(phase);
        x.x-=sin(slope)*x.y;
        x.y+=dy+(cos(slope)-1.)*x.y;
        n.xy=mat2(cos(slope),sin(slope),-sin(slope),cos(slope))*n.xy;
      #elif MOTION == 2
        float a=sin(x.z*.034+time*1.26+x.x*.018)*.54+cos(time*1.67+x.y*.02);
        x.x+=a*7.;
        x.y+=cos(time+x.x*.013+x.z*.08)*6.;
      #elif MOTION == 3
        x.x+=sin(time*1.9+x.y*.025+x.z*.048)*2.4;
        x.y+=cos(time*1.6+x.x*.018+x.z*.04)*1.6;
      #endif
      vec4 w=modelMatrix*vec4(x,1.);
      wpos=w.xyz;
      wnorm=mat3(modelMatrix)*n;
      gl_Position=projectionMatrix*viewMatrix*w;
    }`,
    fragmentShader:`
    uniform sampler2D patina,stone,burl;
    uniform float time,surge;
    varying vec3 wpos,wnorm,local;
    varying vec4 pigment;
    float sq(float a){return a*a;}
    float spot(float a,float r){return exp2(-r*sq(a));}
    float sun(vec3 r, vec3 v, float p){return pow(max(dot(r,v),0.),p);}
    void main(){
      vec3 V=normalize(cameraPosition-wpos),N=normalize(wnorm);
      if(dot(N,V)<0.)N=-N;
      vec3 R=reflect(-V,N);
      float f=pigment.a;
      vec3 albedo=pigment.rgb;
      float m=clamp(f,0.,1.);
      bool rock=f>1.5;
      if(rock)m=.03;
      float fres=pow(1.-clamp(dot(V,N),0.,1.),3.);
      vec2 uv=local.xy+vec2(.43,-.71)*local.z;
      vec3 grain=texture2D(patina,uv*.0043).rgb;
      vec3 metal=texture2D(stone,uv*.0032).rgb;
      vec3 light=normalize(vec3(-.54,-.46,.79));
      vec3 rim=normalize(vec3(.6,.8,.57));
      float key=max(0.,dot(N,light));
      float edge=max(0.,dot(N,rim));
      #if SKY
        vec3 ambient=vec3(.24,.21,.4),cold=vec3(.51,.74,1.),warm=vec3(1.,.77,.61);
      #else
        vec3 ambient=vec3(.1,.2,.28),cold=vec3(.19,.9,1.),warm=vec3(1.,.67,.33);
      #endif
      vec3 diffuse=ambient*(.65+.35*N.z)+warm*(key*1.06)+cold*edge*.93;
      vec3 color=albedo*diffuse;
      float pat=clamp(grain.r+.32*metal.b,0.,1.);
      if(rock){
        vec3 flaw=texture2D(burl,uv*.00186+grain.rg*.013).rgb;
        float base=dot(uv,vec2(.024,.016));
        float vein=sin(base+2.9*sin(uv.x*.019+uv.y*.025)+metal.g*21.+grain.r*2.+flaw.r*9.);
        float variegation=texture2D(stone,uv*.0089).g;
        color*=.7+variegation*1.71+.27*flaw.r;
        color*=.66+.29*pat+.52*metal.r-.14*smoothstep(.987,1.,vein);
        color+=vec3(.23,.21,.47)*pow(max(0.,dot(N,rim)),2.)*.26;
        color+=vec3(.35,.38,.65)*albedo*fres;
      }else{
        // Bands of the glazed ceiling and the lights of the carriage.
        float y=R.z+.128*sin(R.y*8.+R.x*4.)+.033*pat;
        vec3 lights=cold*(.12+.54*spot(y-.26,32.)+1.35*spot(y+.21,1000.))
                   +warm*(spot(y-.8,42.)*1.65+spot(R.x+.31,132.)*.75+spot(y-.62,960.)*1.9);
        float b=sun(R,light,48.)*2.7+sun(R,rim,65.)*2.4;
        vec3 mirror=albedo*(.34*diffuse+lights*.82+vec3(.014))*(.61+pat*.78)+b*mix(albedo,vec3(1.),.18);
        color=mix(color*(.91+.16*pat),mirror,m);
        color+=fres*cold*(.115+.21*m)+warm*b*.055;
      }
      #if MOTION == 1 || MOTION == 7
        vec2 ca=uv*.13+time*vec2(.76,.15);
        float curve=sin(ca.x+sin(ca.y*1.4))+cos(ca.y+sin(ca.x*.92));
        curve+=.19*sin(ca.x*2.5+ca.y*.72)+.2*sin(ca.y*3.09-ca.x*1.13);
        float lace=sin(dot(uv,vec2(.155,.072))+time+1.24*cos(uv.y*.17))+cos(dot(uv,vec2(-.133,.225))+time*.58);
        float shine=(spot(curve,28.)+.36*spot(lace,55.))*max(0.,N.z+.34);
        color+=vec3(.055,.47,.62)*(shine*(.51+surge)+.31*edge+.31*fres);
        float detail=texture2D(stone,uv*.027).g;
        color*=.57+metal.g*1.25+detail*.74;
        float fleck=fract(sin(dot(floor(uv*1.12),vec2(16.553,17.38)))*8719.32);
        color*=.91+.23*fleck;
        color+=max(smoothstep(.32,.59,detail),.4*smoothstep(.982,1.,fleck))*vec3(.39,.95,1.)*.61;
        #if MOTION == 1
          color*=1.-spot(local.x-18.,.0007)*spot(local.y+15.,.003)*.71;
        #endif
      #endif
      #if MOTION == 3
        float foliage=sin(dot(local,vec3(.034,.017,.043))+.88*cos(local.y*.11)+time*.43);
        float leafLight=sin(local.x*.87+local.y*.35+cos(local.z*.88));
        color*=.69+.29*foliage+.095*leafLight+.27*grain.g;
        color+=.1*fres*vec3(.31,.19,.47);
        color+=albedo*albedo*.37;
      #endif
      #if MOTION == 9 || MOTION == 10
        float beams=sin(local.x*.016+local.y*.008+local.z*.012+1.24*sin(local.y*.023)+time*.17);
        float heaven=smoothstep(-297.,104.,local.z);
        float chink=spot(beams-.33,12.);
        vec3 skyTint=mix(vec3(.69,.74,1.1),vec3(1.18,.93,.91),heaven);
        color*=skyTint*(.67+.25*beams+.39*chink);
        float vein=sin(dot(uv,vec2(.065,.048))+grain.g*11.+metal.g*28.+sin(uv.y*.085));
        float holes=smoothstep(.84,.95,vein+metal.r*2.);
        color*=1.-holes*.21;
        color+=.09*chink*(1.-holes)*max(0.,N.z)*vec3(1.,.67,.55);
        float v=sin(dot(uv,vec2(.015,.017))+grain.r*.21+metal.g*2.);
        color+=vec3(.09,.12,.24)*spot(v,.91)*edge;
        color+=vec3(.057,.131,.122)*edge*chink*.4;
        #if MOTION == 10
          color=mix(color,vec3(.224,.219,.461),.45);
        #endif
      #endif
      #if MOTION == 4
        float radius=length(local.xy);
        float warmth=exp2(-radius*radius*.00026);
        vec3 lightTint=mix(vec3(.26,.25,.37),vec3(1.25,.96,.76),warmth);
        color*=lightTint*(.79+.26*grain.r);
        if(local.z>0.)color+=warmth*vec3(.31,.11,.037)*albedo;
        if(local.z<0.)color*=.77;
        color+=albedo*rim*edge*.2;
      #elif MOTION == 5
        vec3 walnut=texture2D(burl,local.xy*vec2(.0018,.0048)).rgb;
        color=vec3(.01,.009,.016)+walnut*vec3(.29,.49,.69)+albedo*.21;
        color*=.68+.39*sq(cos(local.y*.0591));
      #elif MOTION == 6
        float k=.53+.21*cos(dot(wpos.xy,vec2(.012,.0095)));
        color*=k+.14*grain.r;
        color+=vec3(.05,.38,.51)*spot(length(wpos.xy)-637.+205.*sin(time),.00037)*surge;
        color+=albedo*(.3*spot(sin(dot(wpos.xy,vec2(.0153,.008))),91.)+.09*grain.r);
      #endif
      if(f<0.)color=mix(albedo*(.83-.35*f),albedo*diffuse,.12);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
   })
   mats.set(mode,material)
   return material
 }
 const batch=(parent=world,label='',motion=0)=>new Batch(parent,label,build(motion))
 return {batch,xy,world,eye,time,surge}
}

const val=(a,...p)=>typeof a==='function'?a(...p):a
class Batch{
 constructor(parent,name,material){
   this.p=[];this.paint=[];this.i=[];this.seams=[]
   this.parent=parent;this.name=name;this.material=material
   this.ink=new T.Color()
 }
 point(a,c,f){
   const col=this.ink.set(c)
   this.p.push(...a)
   this.paint.push(col.r,col.g,col.b,f)
 }
 face(a,b,c,col,f=0){
   const i=this.p.length/3
   this.point(a,col,f);this.point(b,col,f);this.point(c,col,f)
   this.i.push(i,i+1,i+2)
 }
 patch(n,m,fn,c,f=0,join=false){
   const start=this.p.length/3
   for(let j=0;j<=m;j++){
     const v=j/m
     for(let i=0;i<=n;i++){
       const u=i/n,p=fn(u,v,i,j)
       this.point(p,val(c,u,v,i,j,p),val(f,u,v,i,j,p))
       if(i<n&&j<m){
         const l=start+i+j*(n+1)
         this.i.push(l,l+1,l+n+1,l+n+1,l+1,l+n+2)
       }
     }
     if(join)this.seams.push(start+j*(n+1),start+j*(n+1)+n)
   }
 }
 tube(path,r,c,f=0,n=7){
   let h
   const steps=path.map((p,i)=>{
     const w=unit(sub(path[min(i+1,path.length-1)],path[max(0,i-1)]))
     const a=unit(cross(w,h||(abs(w[2])<.97?[0,0,1]:[1,0,0])))
     const b=unit(cross(a,w));h=b
     return [a,b,val(r,i/(path.length-1),i)]
   })
   this.patch(n,path.length-1,(u,v,i,j)=>{
     const [a,b,r]=steps[j]
     return add(path[j],add(mul(a,r*cos(tau*u)),mul(b,r*sin(tau*u))))
   },c,f,true)
 }
 rod(a,b,r,c,f=0,n=7){this.tube([a,b],r,c,f,n)}
 curve(points,r,c,f=0,s=12,n=6){this.tube(spline(points,s),r,c,f,n)}
 loop(o,r,w,c,f=0,n=36,m=7,a=[1,0,0],b=[0,1,0]){
   this.tube(samples(n,t=>add(o,add(mul(a,r*cos(t*tau)),mul(b,r*sin(t*tau))))),w,c,f,m)
 }
 orb(o,r,c,f=0,n=12,m=7){
   let [x,y,z]=Array.isArray(r)?r:[r,r,r]
   this.patch(n,m,(u,v)=>add(o,[x*cos(u*tau)*sin(v*Math.PI),y*sin(u*tau)*sin(v*Math.PI),z*cos(v*Math.PI)]),c,f,true)
 }
 turn(o,profile,c,f=0,n=24){
   this.patch(n,profile.length-1,(u,v,i,j)=>add(o,ring(u*tau,profile[j][0],profile[j][1])),c,f,true)
 }
 gem(o,rx,ry,rz,col,f=.65,n=6,angle=0){
   for(let i=0;i<n;i++){
     const p=j=>add(o,[rx*cos(tau*j/n+angle),ry*sin(tau*j/n+angle),0])
     for(let s of [1,-1])this.face(p(i),p(i+1),add(o,[0,0,s*rz]),col,f)
   }
 }
 // Lathed contour with independent normals at the edges of each course.
 course(outline,profile,c,f=0,center=[0,0,0]){
   const rows=profile.map(([r,z])=>outline.map(([x,y])=>[mix(center[0],x,r),mix(center[1],y,r),z]))
   for(let j=1;j<rows.length;j++)for(let i=0;i<outline.length;i++){
     let next=(i+1)%outline.length
     this.patch(1,1,(u,v)=>rows[j-1+v][u?next:i],val(c,j,i),f)
   }
 }
 make(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
   g.setAttribute('finish',new T.Float32BufferAttribute(this.paint,4))
   g.setIndex(this.i);g.computeVertexNormals()
   const N=g.attributes.normal.array
   for(let i=0;i<this.seams.length;i+=2)for(let j=0;j<3;j++){
      const a=this.seams[i]*3+j,b=this.seams[i+1]*3+j
      N[a]=N[b]=(N[a]+N[b])*.5
   }
   const mesh=new T.Mesh(g,this.material);mesh.name=this.name
   this.parent.add(mesh)
   this.p=this.paint=this.i=this.seams=null
   return mesh
 }
}

// Soft motes, bubbles and diffraction glints. Perspective size and depth
// testing keep the small details attached to their actual place in the room.
export function dust(parent,n,init,kind=0){
 const g=new T.BufferGeometry(),pos=[],col=[],data=[]
 for(let i=0;i<n;i++){
   const [p,r,c,phase,rate]=init(i)
   pos.push(...p);col.push(...new T.Color(c).toArray());data.push(r,phase,rate)
 }
 for(const [key,values] of Object.entries({position:pos,color:col,params:data}))g.setAttribute(key,new T.Float32BufferAttribute(values,3))
 const time={value:0},bloom={value:1}
 const mat=new T.ShaderMaterial({
   defines:{STYLE:kind},transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time,bloom},
   vertexShader:`
     attribute vec3 color,params;
     uniform float time,bloom;
     varying vec3 light;
     varying float strength;
     void main(){
       float phase=fract(params.y+time*params.z);
       vec3 p=position;
       float fade=sin(phase*3.14159);
       #if STYLE == 1
         p+=vec3(sin(phase*15.+p.x)*9.,phase*218.,phase*132.);
       #elif STYLE == 2
         p+=vec3(-149.*phase,-phase*370.,phase*-210.);
       #elif STYLE == 3
         p+=vec3(sin(phase*6.28+p.x)*29.,phase*54.,phase*66.);
       #elif STYLE == 4
         p*=phase;
       #else
         p+=vec3(sin(phase*6.28+p.x)*9.,phase*66.,phase*102.);
       #endif
       vec4 v=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*v;
       gl_PointSize=clamp(params.x*1670.*length(modelMatrix[0].xyz)/max(1.,-v.z),1.,160.);
       strength=fade*fade*bloom;light=color;
     }`,
   fragmentShader:`
     varying vec3 light;
     varying float strength;
     void main(){
       vec2 uv=gl_PointCoord*2.-1.;
       float d=length(uv);
       float a=max(0.,1.-d);
       #if STYLE == 1
         a=.09*a+exp2(-300.*(d-.83)*(d-.83))*.59+exp2(-58.*dot(uv+vec2(.46,.53),uv+vec2(.46,.53)));
       #elif STYLE == 2
         float x=abs(dot(uv,vec2(.91,.414)));
         a=pow(a,1.7)*exp(-60.*x);
       #elif STYLE == 3 || STYLE == 4
         a=a*a*(.36+1.3*exp(-82.*min(abs(uv.x),abs(uv.y))))+exp2(-78.*d*d);
       #else
         a=a*a;
       #endif
       gl_FragColor=vec4(light,min(1.,a*strength));
       #include <colorspace_fragment>
     }`
 })
 const mesh=new T.Points(g,mat);mesh.frustumCulled=false;parent.add(mesh)
 return (t,b=1)=>{time.value=t;bloom.value=b;mesh.visible=b>.001}
}
