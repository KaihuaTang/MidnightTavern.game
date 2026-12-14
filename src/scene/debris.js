import * as T from 'three'
import {CW,badgeH,shape} from './prints.js'
import {spin} from './fx.js'
import {smooth} from './layout.js'
import {landing,arcAt,drift,placeCard,settle,touchdown} from './impact/flight.js'

// Bisect the original outline, keeping each cell's local coordinates and UV.
// The painted surface stays attached to its fragment throughout the tumble.
function cut(poly,seeds,index){
 const site=seeds[index]
 for(let n=0;n<seeds.length;n++){
   if(index===n||!poly.length)continue
   const other=seeds[n]
   const p=(other.x+site.x)/2,q=(other.y+site.y)/2
   const distance=([x,y])=>(x-p)*(other.x-site.x)+(y-q)*(other.y-site.y)
   const out=[]
   for(let i=0;i<poly.length;i++){
     const start=poly[i],end=poly[(i+1)%poly.length],a=distance(start),b=distance(end)
     if(a<=0)out.push(start)
     if((a<0&&b>0)||(a>0&&b<0)){
       const t=a/(a-b)
       out.push([start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t])
     }
   }
   poly=out
 }
 return poly
}

// Keep all faces, backs and the cut metal of one card in one draw. The
// interpolated inset is the distance to the nearest broken edge in print units.
function split(seed){
 const cells=[],points=shape('disc'),local=[],skin=[]
 const sites=Array.from({length:19},(_,i)=>({x:26+spin(i+19,seed)*248,y:33+spin(i+140,seed)*(badgeH-59)}))
 for(let i=0;i<sites.length;i++){
   const poly=cut(points,sites,i)
   if(poly.length<3)continue
   const n=poly.length
   const x=poly.reduce((a,b)=>a+b[0],0)/n,y=poly.reduce((a,b)=>a+b[1],0)/n
   const start=local.length/3,random=j=>spin(i*20+j,seed)
   const vertex=([u,v],z,layer,inset=0)=>{
      local.push(u-x,y-v,z)
      skin.push(u/CW,1-v/badgeH,layer,inset)
   }
   let area=0
   for(let j=0;j<n;j++){
      const a=poly[j],b=poly[(j+1)%n]
      const dx=b[0]-a[0],dy=b[1]-a[1]
      const twice=Math.abs(dx*(y-a[1])-dy*(x-a[0]))
      if(twice<.001)continue
      const inset=twice/Math.hypot(dx,dy)
      area+=twice*.5
      vertex(a,10,-1);vertex(b,10,-1);vertex([x,y],10,-1,inset)
      vertex(a,-10,2);vertex(b,-10,2);vertex([x,y],-10,2,inset)
      vertex(a,10,0);vertex(b,10,0);vertex(b,-10,1)
      vertex(b,-10,1);vertex(a,-10,1);vertex(a,10,0)
   }
   const cx=x-CW*.5,cy=badgeH*.5-y
   cells.push({start,end:local.length/3,x:cx,y:cy,r:Math.sqrt(area),
     vx:cx*(2.1+random(5)*2.5)+(random(6)-.5)*184,
     vy:cy*(2.2+random(7)*2.2)+(random(15)-.5)*186,
     vz:209+random(3)*356,pitch:random(1)*31-15.5,yaw:random(2)*32-16,
     roll:random(4)*18-9,delay:random(9)*.026,life:.77+random(12)*.23})
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(local.length),3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('skin',new T.Float32BufferAttribute(skin,4))
 return {cells,local:new Float32Array(local),geo}
}
const vertexShader=`
  attribute vec4 skin;
  varying vec4 chip;
  varying vec3 p;
  void main(){
    chip=skin;
    p=(modelViewMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*vec4(p,1.);
  }`
const fragmentShader=`
  varying vec4 chip;
  varying vec3 p;
  uniform sampler2D printFace,printBack;
  uniform float heat,age;
  uniform vec3 metal;
  void main(){
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    vec3 ray=reflect(normalize(p),n);
    float light=.47+.55*max(0.,dot(n,vec3(-.62,.43,.64)));
    float glint=pow(max(0.,cos(ray.x*6.7-ray.y*3.2)),14.);
    vec3 color;
    if(chip.z<-.5||chip.z>1.5){
      vec3 paper=chip.z<-.5?texture2D(printFace,chip.xy).rgb:texture2D(printBack,vec2(1.-chip.x,chip.y)).rgb;
      float crack=exp(-chip.w*.25);
      color=paper*mix(1.,light,age)+vec3(.11,.13,.14)*glint*age;
      color+=metal*crack*(.27+glint*.46);
      color+=vec3(1.4,.56,.095)*heat*(crack+.042);
    }else{
      float z=chip.z;
      float band=smoothstep(.08,.14,abs(z-.62));
      float bevel=1.-smoothstep(.06,.17,min(z,1.-z));
      color=mix(metal,vec3(.018,.024,.033),band*(1.-bevel))*(light+.79*glint);
      color+=vec3(.92,.31,.043)*heat*(1.-z);
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`
const card=new T.Object3D(),turn=new T.Quaternion(),euler=new T.Euler()
const point=new T.Vector3(),origin=new T.Vector3()
export class BrokenCard{
 constructor(seed,scene){
   const {cells,geo,local}=split(seed)
   this.cells=cells;this.local=local
   const uniforms={printFace:{value:null},printBack:{value:null},heat:{value:0},age:{value:0},metal:{value:new T.Color()}}
   const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide})
   this.mesh=new T.Mesh(geo,m)
   this.mesh.frustumCulled=false
   scene.add(this.mesh)
 }
 pose(slot,texture,proj,reverse,foot){
   const age=slot.shatter,uniforms=this.mesh.material.uniforms
   uniforms.printFace.value=texture
   uniforms.printBack.value=reverse
   uniforms.metal.value.set(slot.c.gold?0xffbd3d:0xd69863)
   uniforms.age.value=smooth(age,.035,.52)
   uniforms.heat.value=1-smooth(age,.01,.4)
   placeCard(card,slot,badgeH,proj)
   const pos=this.mesh.geometry.attributes.position
   const unit=card.scale.z,g=4700*unit
   for(const c of this.cells){
     const t=Math.max(0,age*.51-c.delay)
     const size=(1-smooth(age,.34,c.life))*(1-.16*smooth(t,0,.18))
     origin.set(c.x,c.y,-10).multiply(card.scale).applyQuaternion(card.quaternion).add(card.position)
     const rest=Math.min(origin.z,c.r*unit*.27+2.9)
     const hit=landing(origin.z-rest,c.vz*unit,g)
     const distance=drift(t,hit,3.72)*unit
     origin.x+=distance*(c.vx+201*(slot.axis?.x||0))
     origin.y+=distance*(c.vy-201*(slot.axis?.y||0))
     const height=arcAt(origin.z-rest,c.vz*unit,t,g,.36,hit)
     origin.z=rest+height
     const spinTime=drift(Math.min(t,hit),hit,1.6)
     turn.setFromEuler(euler.set(c.pitch*spinTime,c.yaw*spinTime,c.roll*spinTime)).multiply(card.quaternion)
     settle(turn,t-hit)
     let floor=Infinity
     for(let j=c.start;j<c.end;j++){
       point.fromArray(this.local,j*3).multiply(card.scale).multiplyScalar(size).applyQuaternion(turn).add(origin)
       floor=Math.min(floor,point.z)
       pos.setXYZ(j,point.x,point.y,point.z)
     }
     touchdown(pos,c.start,c.end,floor,t-hit,height)
     foot.trace(origin,c.r*unit*size,0xff7a22,.55*uniforms.heat.value,spinTime*c.roll)
   }
   pos.needsUpdate=true
 }
 dispose(){
   this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose()
 }
}
