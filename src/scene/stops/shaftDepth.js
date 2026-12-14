import * as T from 'three'

// Several overlapping banks of airborne dust. The distant layer masks the
// bottoms of the columns, the middle one catches the rotating lift lights.
const fogVS=`
 varying vec3 place;
 void main(){
   place=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fogFS=`
 varying vec3 place;
 uniform float time,flame;
 uniform sampler2D patina;
 float grain(vec2 p){return texture2D(patina,p).g;}
 void main(){
   float z=-place.z;
   vec2 p=place.xy*.00053+vec2(.0001,.00024)*z;
   float t=time*.013;
   vec2 f=vec2(grain(p+.8*t),grain(p*.87-vec2(0.,t)));
   float a=.44*grain(p*1.8+f+vec2(.61*t,t))+.31*grain(p*3.2+f*.77-vec2(.59*t,.12*t))+
     .25*grain(p*5.1-f*.69+t);
   float cloud=smoothstep(.038,.167,a);
   float wave=sin(p.x*16.+p.y*17.-time*.59+5.*f.x);
   float power=.72+.16*wave+.24*cloud;
   float deep=smoothstep(710.,1620.,z);
   vec3 color=mix(vec3(.22,.105,.095),vec3(.77,.068,.014),deep);
   color+=vec3(.14,.019,.005)*(cloud-.4)+vec3(.28,.014,.004)*flame;
   float opacity=(.074+.31*cloud)+.18*deep;
   float farEdge=1.-smoothstep(1300.,3840.,length(place.xy));
   float upper=smoothstep(40.,1340.,place.y);
   color=mix(color,vec3(.18,.147,.144),upper*.81);
   gl_FragColor=vec4(color*power,opacity*farEdge*(.87-.41*upper));
 }`

// Camera-facing fragments with world-space trajectories. Sparks are born
// in the chasm and disappear before they can obscure the playable area.
const dustVS=`
 attribute vec3 seed;
 varying vec2 v;
 varying float alpha,white;
 uniform float time,flame;
 void main(){
   v=uv;
   float u=fract(seed.x+time*(.079+seed.y*.17));
   vec3 p=position;
   p.z+=u*1011.;
   p.x+=sin(14.*u+seed.x*72.)*(32.+seed.z*57.)+u*48.;
   p.y+=cos(9.*u+seed.z*69.)*43.;
   vec4 view=modelViewMatrix*vec4(p,1.);
   view.xy+=v*vec2(2.6,5.1)*(.49+seed.z);
   view.x+=v.y*1.5;
   alpha=smoothstep(.03,.28,u)*(1.-smoothstep(.73,.99,u))*(.74+.51*flame);
   white=seed.y;
   gl_Position=projectionMatrix*view;
 }`
const dustFS=`
 varying vec2 v;
 varying float alpha,white;
 void main(){
   float r=length(v);
   float hot=1.-smoothstep(.01,.39,r);
   float halo=1.-smoothstep(.0,1.,r);
   vec3 color=vec3(1.,.078,.025)+vec3(.1,.55,.23)*hot*white;
   gl_FragColor=vec4(color,alpha*(hot+.22*halo));
 }`

export function abyss(ctx,mill){
 const {l,k,rnd}=ctx
 const u={time:{value:0},flame:{value:0},patina:{value:ctx.tex(1)}}
 for(const z of [-1530,-714]){
   const g=new T.PlaneGeometry(8300,8300)
   g.translate(0,0,z)
   const mat=new T.ShaderMaterial({uniforms:u,vertexShader:fogVS,fragmentShader:fogFS,transparent:true,depthWrite:false})
   const bank=new T.Mesh(g,mat)
   bank.renderOrder=z
   mill.stage.add(bank)
 }
 const p=[],s=[],uv=[],ix=[]
 for(let i=0;i<631;i++){
   const angle=rnd()*Math.PI*2,r=.8+rnd()*.6
   const origin=[r*Math.cos(angle)*(l.narrow?l.cx/k+37:830),r*Math.sin(angle)*(l.narrow?l.cy/k+23:620),-1190+365*rnd()]
   const data=[rnd(),rnd(),rnd()]
   for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     p.push(...origin);s.push(...data);uv.push(x,y)
   }
   const n=i*4
   ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('seed',new T.Float32BufferAttribute(s,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix)
 const motes=new T.Mesh(g,new T.ShaderMaterial({
   uniforms:u,vertexShader:dustVS,fragmentShader:dustFS,
   blending:T.AdditiveBlending,transparent:true,depthWrite:false
 }))
 motes.frustumCulled=false
 mill.stage.add(motes)
 return (t,flame)=>{u.time.value=t;u.flame.value=flame}
}
