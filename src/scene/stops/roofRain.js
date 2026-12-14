import * as T from 'three'
import {V} from './roofMill.js'

// Rain occupies a real volume, so it passes in front of and behind the
// cars. The pool of light moves with the cab. Spray/rings stop at the slab.
const vertex=`
attribute vec4 seed;
uniform float now,scale;
uniform vec3 lamp;
varying vec2 square;
varying float opacity;
void main(){
  vec3 w=position;
  square=uv;
  #ifdef RINGS
   float phase=fract(seed.x+now*(.62+.23*seed.y));
   float r=(.45+seed.z*.74)*(.5+phase*17.);
   w.xy+=r*square*1.5;
   opacity=pow(1.-phase,1.41)*(.17+.29*seed.w);
  #else
   float u=fract(seed.x+now*(.53+seed.y*.49));
   float h=840.*(.5-u);
   w.z+=h+square.y*(9.+seed.z*27.);
   w.x+=square.x*(.32+seed.w*.43)+h*.069+square.y*1.84;
   opacity=(.088+.19*seed.y)*smoothstep(0.,.17,u)*(1.-smoothstep(.78,1.,u));
   opacity*=.26+.74*smoothstep(415.,818.,length(w.xy));
  #endif
  float nearLight=1.-smoothstep(0.,236.,length(w-lamp/scale));
  opacity*=1.+nearLight*1.74;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
}`
const fragment=`
varying vec2 square;
varying float opacity;
void main(){
 #ifdef RINGS
   float r=length(square);
   float edge=max(.018,min(fwidth(r),.17));
   float v=1.-smoothstep(.0,edge,abs(r-.723));
   v+=.52*(1.-smoothstep(.0,edge,abs(r-.531)));
   v*=.27+.73*abs(square.y);
   gl_FragColor=vec4(.52,.82,1.,opacity*v);
 #else
   float v=(1.-abs(square.x))*(1.-square.y*square.y);
   gl_FragColor=vec4(.57,.82,1.,v*opacity);
 #endif
}`

function sheet(ctx,mill,uniforms,count,centers,rings){
 const p=[],s=[],uv=[],ix=[]
 const {rnd}=ctx
 for(let j=0;j<count;j++){
   const center=centers(),data=[rnd(),rnd(),rnd(),rnd()]
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     p.push(...center.toArray());s.push(...data);uv.push(u,v)
   }
   const n=j*4
   ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('seed',new T.Float32BufferAttribute(s,4))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix)
 const m=new T.ShaderMaterial({
   defines:rings?{RINGS:1}:{},uniforms,vertexShader:vertex,fragmentShader:fragment,
   transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,blending:T.AdditiveBlending
 })
 const mesh=new T.Mesh(g,m)
 mesh.frustumCulled=false
 mill.stage.add(mesh)
}

export function rain(ctx,mill,plan){
 const {l,k,rnd}=ctx
 const uniforms={now:{value:0},lamp:{value:V()},scale:{value:k}}
 sheet(ctx,mill,uniforms,1342,()=>V((rnd()-.5)*(l.w/k+331),(rnd()-.47)*(l.h/k+519),rnd()*160-112),false)
 sheet(ctx,mill,uniforms,148,()=>{
   const x=(rnd()-.5)*(l.narrow?810:1047)
   const y=-plan.top+30+rnd()*(plan.top+plan.foot-69)
   return ctx.design(x,y,.74).divideScalar(k)
 },true)
 // A low deck of illuminated mist softens the vanishing point under the
 // stairs. Leave the horizon open for the painted storm.
 const mist=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{now:uniforms.now,grit:{value:ctx.tex(2)}},
  vertexShader:`varying vec2 q;
   void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform float now;uniform sampler2D grit;
   void main(){
    vec2 p=q*.00074;
    float cloud=texture2D(grit,p+vec2(now*.008,0.)).r+
      texture2D(grit,p*2.31+vec2(-now*.014,.2)).r;
    float edge=1.-smoothstep(1400.,3070.,length(q));
    float light=smoothstep(.037,.085,cloud);
    vec3 color=mix(vec3(.018,.057,.14),vec3(.11,.49,.92),light);
    gl_FragColor=vec4(color,edge*(.12+light*.33));
   }`
 })
 const fog=new T.Mesh(new T.PlaneGeometry(6300,6300),mist)
 fog.position.z=-936
 fog.renderOrder=-2
 mill.stage.add(fog)
 return (t,lamp)=>{
   uniforms.now.value=t
   lamp.getWorldPosition(uniforms.lamp.value)
 }
}
