// The ventral disks are flared bells. A single instanced mesh can draw
// both rows all the way into the smallest spiral. The cup is hollow, so
// an oblique camera sees a pale rim narrowing towards a shaded cavity.
import * as T from 'three'
import {clamp,mix} from './actors.js'
const {PI,sin,cos}=Math
const TAU=PI*2
const vs=`
varying vec3 normalW;
varying vec3 disk;
varying vec3 living;
void main(){
 normalW=normalize(mat3(instanceMatrix)*normal);
 disk=vec3(position.xy,uv.y);
 living=instanceColor;
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
}`
const fs=`
varying vec3 normalW;
varying vec3 disk;
varying vec3 living;
void main(){
 vec3 n=normalize(normalW);
 vec3 l=normalize(vec3(-.52,.71,.59));
 vec3 v=vec3(0.,0.,1.);
 float L=.23+.93*max(dot(n,l),0.);
 float shine=pow(max(0.,dot(n,normalize(l+v))),27.);
 float r=length(disk.xy);
 float a=atan(disk.y,disk.x);
 float s=disk.z;
 float warm=living.r;
 float groove=.13*sin(22.*a+r*3.+warm*6.)+.06*cos(16.*a-1.65*r)+.046*sin(33.*a);
 float ring=smoothstep(1.9,3.88,s)*(1.-smoothstep(4.35,5.87,s));
 float belly=smoothstep(4.49,5.9,s);
 vec3 skin=mix(vec3(.17,.012,.016),vec3(.52,.109,.047),smoothstep(.22,2.9,s));
 vec3 gum=mix(vec3(.81,.32,.165),vec3(1.,.67,.43),warm);
 vec3 inner=mix(vec3(.049,.002,.009),vec3(.682,.226,.119),smoothstep(.16,.72,r));
 vec3 col=mix(skin,gum,ring);
 col=mix(col,inner,belly);
 col*=mix(L,.68+.44*L,belly)*(1.+groove*ring);
 col+=vec3(1.,.79,.62)*shine*(.38+.57*ring);
 col+=vec3(.042,.075,.106)*max(0.,dot(n,vec3(.91,-.32,.2)));
 col+=.53*vec3(.09,.021,.018)*smoothstep(.53,.88,sin(53.*r))*belly;
 col*=.74+.26*living.b;
 col+=vec3(.13,.037,.032)*living.g;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`
function pad(){
 const profile=[[.58,-.69],[.757,-.14],[.956,.17],[1,.452],[.867,.596],[.64,.493],[.21,.187],[.0002,.13]]
 const seg=13,xyz=[],nor=[],uv=[],tris=[]
 for(let i=0;i<profile.length;i++){
   const a=profile[Math.max(0,i-1)],b=profile[Math.min(i+1,profile.length-1)]
   const mr=b[1]-a[1],mz=a[0]-b[0],h=Math.hypot(mr,mz)
   for(let j=0;j<seg;j++){
      const angle=j/seg*TAU,x=cos(angle),y=sin(angle)
      const [r,z]=profile[i],size=r*(1+.031*cos(5*angle)+.016*sin(3*angle))
      xyz.push(x*size,y*size,z+.018*sin(6*angle));nor.push(x*mr/h,y*mr/h,mz/h);uv.push(j/seg,i)
      const n=i*seg+j,q=i*seg+(j+1)%seg
      if(i)tris.push(n-seg,q-seg,n,n,q-seg,q)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(tris)
 return g
}
export function suctionBank(group){
 const mesh=new T.InstancedMesh(pad(),new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs}),960)
 mesh.frustumCulled=false;group.add(mesh)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const data=new T.Color(),M=new T.Matrix4(),S=new T.Vector3()
 mesh.setColorAt(0,data);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 const axis=new T.Vector3(),ventral=new T.Vector3(),across=new T.Vector3(),eye=new T.Vector3()
 const center=new T.Vector3(),out=new T.Vector3(),side=new T.Vector3()
 function stamp(arms){
   let n=0
   for(const arm of arms){
      if(!arm.live)continue
      const {path}=arm
      for(const sucker of arm.cups){
         if(n>=mesh.instanceMatrix.count)break
         const {idx,r,size,turn,seal}=sucker
         const k=idx|0,a=path[k],b=path[k+1]
         center.copy(a.w).lerp(b.w,idx-k)
         const radius=mix(a.radius,b.radius,idx-k)
         axis.subVectors(path[Math.min(k+2,path.length-1)].w,path[Math.max(k-1,0)].w).normalize()
         eye.set(-center.x,-center.y,1830-center.z).normalize()
         across.crossVectors(eye,axis).normalize()
         ventral.crossVectors(axis,across).normalize()
         // A second, slower roll follows the muscular wave. The lip
         // spreads laterally and flattens where it clings to the card.
         const turnToGlass=turn+seal*.5
         out.copy(ventral).multiplyScalar(cos(turnToGlass)).addScaledVector(across,sin(turnToGlass))
         if(out.dot(eye)<-.67)continue
         side.crossVectors(out,axis).normalize()
         center.addScaledVector(out,radius*(1.006+.019*seal))
         const h=radius*size/r
         M.makeBasis(axis,side,out).scale(S.set(h*(1+.07*seal),h*(1+.065*seal),h*(.94-.54*seal))).setPosition(center)
         mesh.setMatrixAt(n,M)
         data.setRGB(.56+.24*sin(k*1.025+.58*turn+arm.i),seal,clamp(out.dot(eye)))
         mesh.setColorAt(n++,data)
      }
   }
   mesh.count=n
   mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 return {stamp,mesh}
}

