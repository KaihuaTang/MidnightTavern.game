import * as T from 'three'

// Project a soft landing shadow with a streak of refracted light down
// onto the playing surface. Cards occlude them through normal depth tests.
const MAX=768
const place=new T.Object3D(),color=new T.Color()
export class Footprints{
 constructor(scene){
   const g=new T.PlaneGeometry(1,1)
   this.elevation=new T.InstancedBufferAttribute(new Float32Array(MAX),1).setUsage(T.DynamicDrawUsage)
   g.setAttribute('elevation',this.elevation)
   const m=new T.ShaderMaterial({
     depthWrite:false,transparent:true,
     vertexShader:`
       attribute float elevation;
       varying vec2 xy;
       varying float height;
       varying vec3 tint;
       void main(){
         height=elevation;
         tint=instanceColor;
         xy=position.xy*2.;
         gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
       }`,
     fragmentShader:`
       varying vec2 xy;
       varying float height;
       varying vec3 tint;
       void main(){
         float soft=max(0.,1.-dot(xy,xy));
         float trace=exp(-abs(xy.y-.08*xy.x*xy.x+.29)*12.)*(1.-height);
         vec3 glow=tint*(.26+.44*height+trace*1.12);
         float alpha=soft*soft*(.62-.45*height);
         gl_FragColor=vec4(glow,alpha);
         #include <colorspace_fragment>
       }`
   })
   const mesh=this.mesh=new T.InstancedMesh(g,m,MAX)
   mesh.frustumCulled=false
   mesh.visible=false
   mesh.count=0
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(mesh)
 }
 clear(){this.mesh.count=0;this.mesh.visible=false}
 trace(p,r,tint,gain,angle){
   const mesh=this.mesh
   if(mesh.count>=MAX||r<1.2)return
   const i=mesh.count++,z=Math.min(1,p.z/90)
   place.position.set(p.x+p.z*.13,p.y-p.z*.16,2.65)
   place.rotation.z=angle
   place.scale.set(r*(2.85+.6*z),r*(1.68+z),1)
   place.updateMatrix()
   mesh.setMatrixAt(i,place.matrix)
   mesh.setColorAt(i,color.set(tint).multiplyScalar(gain))
   this.elevation.setX(i,z)
 }
 commit(){
   const mesh=this.mesh
   if(mesh.count){
     mesh.visible=true
     this.elevation.needsUpdate=mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   }
 }
 dispose(){
   const mesh=this.mesh
   mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()
 }
}
