import * as T from 'three'
import {ceilingLight} from './optics.js'
import {spin} from '../fx.js'
import {smooth} from '../layout.js'
import {badgeH} from '../prints.js'
import {arcAt,landing,drift,placeCard,settle,touchdown} from './flight.js'

// A radial fracture net in card coordinates. The same triangles are used
// for the intact shell, its illuminated faults and the individual tumblers.
const half=162,high=208
const centers=[[-13,19],[32,46],[-29,-15],[21,-41],[-35,27],[24,-9]]
export const pattern=q=>Math.abs(q.c?.uid|0)%centers.length
export const glassRim=[[-130,-high],[130,-high],[half,-176],[half,176],[130,high],[-130,high],[-half,176],[-half,-176]]
const dome=(x,y)=>9+36*(1-(x/half)**2)*(1-(y/high)**2)
export const faultOrigin=id=>centers[id]
export function facets(id=0){
 const center=centers[id],rand=i=>spin(i,731+17*id)
 const outside=[]
 for(let i=0;i<glassRim.length;i++){
   const [x,y]=glassRim[i],[u,v]=glassRim[(i+1)%glassRim.length]
   const n=i%2?1:i%4?5:4
   for(let j=0;j<n;j++){
     const f=j?(j+rand(i*17+j)*.58-.29)/n:0
     outside.push([x+(u-x)*f,y+(v-y)*f])
   }
 }
 const ring=(r,d)=>outside.map(([x,y],i)=>{
   const k=r+rand(i+r)*d
   return [center[0]*(1-k)+x*k,center[1]*(1-k)+y*k]
 })
 const a=ring(.115,.22),b=ring(.445,.31),polys=[]
 for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    polys.push([center,a[i],a[j]])
    for(const [inner,outer] of [[a,b],[b,outside]]){
      const p=inner[i],q=outer[i],s=outer[j],t=inner[j]
      // Vary angles and the point of failure but keep the vertex count
      // fixed, so a pooled GPU buffer can serve any shield on the next seek.
      if(spin(i,inner===a?582:718)<.27)polys.push([p,q,t],[t,q,s])
      else polys.push([p,q,s,t])
    }
 }
 return polys
}
export function cutShell(id=0){
 const pos=[],normals=[],info=[],cells=[]
 const vertex=([x,y],edge,wall=0,nx=0,ny=0)=>{
   pos.push(x,y,dome(x,y)-(wall===2?7:0))
   if(wall)normals.push(nx,ny,0)
   else normals.push(72*x/(half*half)*(1-(y/high)**2),72*y/(high*high)*(1-(x/half)**2),1)
   info.push(x,y,edge,wall?1:0)
 }
 for(const poly of facets(id)){
    const n=poly.length
    const x=poly.reduce((s,p)=>s+p[0],0)/n,y=poly.reduce((s,p)=>s+p[1],0)/n
    const start=pos.length/3
    let area=0
    for(let i=0;i<n;i++){
      const a=poly[i],b=poly[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1]
      const len=Math.hypot(dx,dy)
      const twice=dx*(y-a[1])-dy*(x-a[0])
      area+=twice*.5
      vertex(a,0);vertex(b,0);vertex([x,y],twice/len)
      for(const k of [0,1,2,2,3,0])vertex(k===1||k===2?b:a,0,k>1?2:1,dy/len,-dx/len)
    }
    cells.push({start,end:pos.length/3,x,y,z:dome(x,y),r:Math.sqrt(area)})
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('facet',new T.Float32BufferAttribute(info,4))
 return {geo,cells}
}

const vertexShader=`
 attribute vec4 facet;
 uniform vec3 depression;
 uniform vec2 axis;
 varying vec4 cut;
 varying vec3 at,normalW;
 void main(){
   cut=facet;
   vec4 p=modelMatrix*vec4(position,1.);
   vec2 dent=facet.xy/vec2(162.,208.)+.36*axis;
   float profile=1.-smoothstep(.0,.89,length(dent));
   p.xyz-=depression*profile;
   at=p.xyz;
   normalW=normalize((normalMatrix*normal)*mat3(viewMatrix));
   gl_Position=projectionMatrix*viewMatrix*p;
 }
`
const fragmentShader=`
 varying vec4 cut;
 varying vec3 at,normalW;
 uniform float phase,pressure,split;
 uniform vec2 point;
 uniform vec2 axis;
 ${ceilingLight}
 float stroke(float v,float w){return 1.-smoothstep(w-.95,w+.95,abs(v));}
 void main(){
   float side=cut.w,burst=smoothstep(.0,.095,split);
   if(side>.5&&burst<.01)discard;
   vec2 p=cut.xy/vec2(162.,208.);
   vec2 inlay=vec2(162.,208.)-abs(cut.xy);
   float d=min(min(inlay.x,inlay.y),(inlay.x+inlay.y-32.)*.7071);
   float rim=1.-smoothstep(9.,24.,d);
   float corner=(1.-smoothstep(57.,79.,inlay.x+inlay.y));
   float filigree=corner*(stroke(d-15.,1.65)+stroke(d-21.,.9));
   float bracket=1.-smoothstep(12.,19.,abs(inlay.x-inlay.y));
   float gem=corner*bracket*stroke(inlay.x+inlay.y-53.,4.8);
   float bevel=stroke(d-3.,2.)+.78*stroke(d-10.,1.);
   float gleam=.5+.5*sin(phase*2.1+p.y*5.1+p.x*3.4);
   float lead=dot(p,axis);
   float bend=smoothstep(.0,1.,pressure);
   float release=1.-smoothstep(.0,.21,split);
   float reach=length((p-point)*vec2(.75,.91))+.19*lead;
   float stress=smoothstep(.0,.38,bend*1.78-.31-reach*.79)*release;
   float seam=stroke(cut.z,.97+.71*pressure)*max(stress,burst);
   float halo=exp(-cut.z*.10)*stress;
   float lap=pow(gleam,12.);
   vec3 eye=normalize(cameraPosition-at),n=normalize(normalW);
   vec3 r=reflect(-eye,n);
   float fres=pow(max(0.,1.-abs(dot(n,eye))),3.);
   vec3 lamp=glints(at,r);
   vec3 ice=vec3(.024,.81,1.13);
   vec3 spectrum=.5+.5*cos(vec3(.3,2.6,4.1)+10.*r.y+9.*r.x);
   float reflection=smoothstep(-.62,.14,r.z);
   float flare=pow(max(0.,.5+.5*sin(8.*r.z+6.*r.x)),5.);
   vec3 sapphire=vec3(.008,.098,.425);
   vec3 face=mix(sapphire,ice,.08+.47*reflection+.19*gleam);
   float tint=max(max(lamp.x,lamp.y),lamp.z);
   float alpha=.025+.185*tint+.04*lap+.32*fres;
   alpha+=rim*.84+bevel*.36+seam*.87+.28*halo+.076*stress;
   alpha+=burst*(.40+.26*tint+.18*gleam)+side*.44+filigree*.9+gem;
   vec3 glass=mix(face*.66,sapphire,rim)+lamp*.72;
   glass+=ice*(.51*lap*rim+.24*halo+.68*fres+.48*bevel);
   glass+=vec3(.76,1.,1.)*(bevel*(.18+.68*gleam)+filigree*.76);
   glass+=gem*vec3(1.,.75,.36);
   vec3 shard=face*(.38+.35*reflection)+spectrum*vec3(.24,.15,.18)*reflection;
   shard+=lamp+flare*ice*.38+fres*vec3(.52,.75,1.);
   glass=mix(glass,shard,burst*(1.-.48*rim));
   float cutLight=seam*(.58*release+.31+.56*gleam+.53*flare);
   glass+=vec3(.11,.78,1.)*cutLight+vec3(.58,.45,.15)*cutLight*reflection;
   glass=mix(glass,face*(.56+flare*.52)+spectrum*.16+lamp*.78,side);
   gl_FragColor=vec4(glass,min(.97,alpha)*(side>.5?burst:1.));
   #include <colorspace_fragment>
 }`
export function glassKit(clock,ceiling){
 return new T.ShaderMaterial({
   uniforms:{...ceiling.uniforms,phase:clock,point:{value:new T.Vector2()},depression:{value:new T.Vector3()},pressure:{value:0},split:{value:0},axis:{value:new T.Vector2(0,1)}},
   vertexShader,fragmentShader,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,transparent:true
 })
}
export function loadGlass(mesh,q,root,id){
 const u=mesh.material.uniforms
 const [x,y]=centers[id]
 u.point.value.set(x/half,y/high)
 u.pressure.value=q.brace||0
 u.axis.value.set(q.axis?.x||0,-(q.axis?.y??1))
 const flex=16*u.pressure.value*(1-smooth(u.split.value,0,.047))
 u.depression.value.set(0,0,flex*root.scale.z).applyQuaternion(root.quaternion)
}

const body=new T.Object3D(),turn=new T.Quaternion(),euler=new T.Euler()
const origin=new T.Vector3(),v=new T.Vector3(),scale=new T.Vector3(),normalScale=new T.Vector3()
export class Shards{
 constructor(scene,mint){
   this.mint=mint
   this.template=mint.shell()
   const geo=this.template.geo.clone()
   for(const k of ['position','normal'])geo.attributes[k].setUsage(T.DynamicDrawUsage)
   const mesh=this.mesh=new T.Mesh(geo,glassKit(mint.phase,mint.ceiling))
   mesh.frustumCulled=false
   mesh.renderOrder=2
   scene.add(mesh)
 }
 pose(q,t,proj,foot){
   const slot=q.shell||{...q,w:146,h:198,tilt:.16}
   const id=pattern(slot),template=this.mint.shell(id)
   const {cells,geo}=template
   const src=geo.attributes,dst=this.mesh.geometry.attributes
   if(this.template!==template){
     dst.facet.copyArray(src.facet.array)
     dst.facet.needsUpdate=true
     this.template=template
   }
   placeCard(body,slot,badgeH,proj)
   const axis=q.axis||{x:0,y:1},f=q.force||1
   const size=body.scale.z
   normalScale.setScalar(1).divide(body.scale)
   this.mesh.visible=true
   this.mesh.material.uniforms.split.value=t
   loadGlass(this.mesh,{axis,brace:Math.max(slot.brace??1,smooth(t,0,.024))},body,id)
   for(let i=0;i<cells.length;i++){
     const c=cells[i],a=spin(i+37,q.seed),b=spin(i+99,q.seed),d=spin(i+164,q.seed)
     origin.set(c.x,c.y,c.z).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position)
     const r=Math.hypot(c.x,c.y)
     const dt=Math.max(0,t-.024*(r/210)-.014*d)
     const x=c.x/r,y=c.y/r
     const thrust=(510+605*a)*size*Math.sqrt(f)
     const vz=(260+b*601)*size
     const gravity=3630*size
     const rest=Math.min(origin.z,c.r*size*.26+2.9)
     const hit=landing(origin.z-rest,vz,gravity)
     const step=drift(dt,hit,2.64)*thrust
     const shrink=1-smooth(t/q.duration,.24+.33*b,.79+.21*a)
     scale.copy(body.scale).multiplyScalar(shrink*(1-.34*smooth(dt,0,.14)))
     origin.x+=(x+.32*axis.x)*step
     origin.y+=(y-.32*axis.y)*step
     const height=arcAt(origin.z-rest,vz,dt,gravity,.42,hit)
     origin.z=rest+height
     const rot=drift(Math.min(dt,hit),hit,.95)*(6.4+d*11.3)
     turn.setFromEuler(euler.set(rot*(b-.48)*2.6,rot*(a-.54)*2.3,rot*(d-.5))).multiply(body.quaternion)
     settle(turn,dt-hit)
     let floor=Infinity
     for(let j=c.start;j<c.end;j++){
        v.fromBufferAttribute(src.position,j)
        v.set(v.x-c.x,v.y-c.y,v.z-c.z).multiply(scale).applyQuaternion(turn).add(origin)
        floor=Math.min(floor,v.z)
        dst.position.setXYZ(j,v.x,v.y,v.z)
        v.fromBufferAttribute(src.normal,j).multiply(normalScale).applyQuaternion(turn)
        dst.normal.setXYZ(j,v.x,v.y,v.z)
     }
     touchdown(dst.position,c.start,c.end,floor,dt-hit,height)
     if(foot&&shrink>.04)foot.trace(origin,c.r*scale.x,0x50deff,1.08,Math.atan2(y,x))
   }
   if(foot&&t<.38){
     foot.trace(body.position,size*277*(1-smooth(t,.08,.38)),0x68ebff,2.8*(1-smooth(t,.02,.38)),Math.atan2(axis.x,axis.y))
   }
   dst.position.needsUpdate=true
   dst.normal.needsUpdate=true
 }
 dispose(){
   this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose()
 }
}
