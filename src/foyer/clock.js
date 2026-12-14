// The broken signal is the station's only clock. All of the cogs, silver
// punches and enamel digits occupy the stage, behind the host and the pack.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {lightPrint} from '../scene/mint.js'
const TAU=2*Math.PI,{sin,cos}=Math
export const dial={x:920,y:383,r:326,z:-283}
const steel=(color,shininess,specular,emissive=0x000000)=>new T.MeshPhongMaterial({color,shininess,specular,emissive,side:T.DoubleSide})
function batch(root){
 const map=new Map()
 const iron=(mat,g,x=0,y=0,z=0,r=0)=>{
    g.rotateZ(r);g.translate(x,y,z)
    if(!map.has(mat))map.set(mat,[])
    map.get(mat).push(g.index?g.toNonIndexed():g)
 }
 function beam(mat,x,y,z,w,h,d,r){iron(mat,new T.BoxGeometry(w,h,d),x,y,z,r)}
 // Revolve a radial cross-section from theta1 by sweep radians.
 function profile(mat,points,theta1=0,sweep=TAU){
   const path=points.map(([u,v])=>new T.Vector2(u,v))
   const ring=new T.LatheGeometry(path,Math.max(4,Math.round(54*sweep)),theta1,sweep)
   iron(mat,ring.rotateX(Math.PI/2))
 }
 function band(mat,r1,r2,z,d,off=.0,sweep=TAU){
    const edge=Math.min(2,(r2-r1)*.22,d*.25)
    profile(mat,[[r1,z-d],[r1,z-edge],[r1+edge,z],[r2-edge,z],[r2,z-edge],[r2,z-d]],off,sweep)
 }
 return {beam,band,iron,profile,build(){
   for(const [material,list] of map){
    const g=mergeGeometries(list)
    const s=new T.Mesh(g,material)
    root.add(s);list.forEach(a=>a.dispose())
   }
 }}
}
function lamp(r){
 const c=document.createElement('canvas')
 c.height=c.width=1024
 const g=c.getContext('2d')
 const p=g.createRadialGradient(512,512,0,512,512,512)
 for(const [x,a] of [[0,0],[.57,.02],[.83,.09],[.922,.36],[.976,.54],[1,.83],[1.018,.48],[1.06,.21],[1.18,.06],[1.35,0]]){
   p.addColorStop(x*r/512,'rgba(250,29,6,'+a+')')
 }
 g.fillStyle=p;g.fillRect(0,0,1024,1024)
 const m=new T.MeshBasicMaterial({map:lightPrint(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const mesh=new T.Mesh(new T.PlaneGeometry(1024,1024),m)
 mesh.position.z=35;mesh.renderOrder=-11
 return mesh
}
export class Mechanism{
 constructor(scene,proj){
   const body=this.root=new T.Group()
   const {x,y,r}=proj.surface(dial.x,dial.y,dial.z)
   body.position.set(x,y,dial.z)
   body.scale.setScalar(r)
   scene.add(body)
   const frame=batch(body)
   const steelDark=steel(0x282427,40,0x6f8390)
   const coal=steel(0x0f1011,67,0x777780)
   const brass=steel(0x967052,75,0xb89279)
   const silver=steel(0x9d8e7d,88,0xffe9dd)
   const red=steel(0x6b0904,98,0xff6640,0x840600)
   const orange=steel(0x9b1109,64,0xff7977,0xe1290f)
   const neon=new T.MeshBasicMaterial({color:0xff4323,side:T.DoubleSide})
   const blazing=new T.MeshBasicMaterial({color:0xff7743,side:T.DoubleSide})
   const display=steel(0x220e0c,92,0x4c2920,0x210702)
   const {band,beam}=frame
   const r0=dial.r
   // A triangular notch interrupts the ring at 12 o'clock.
   for(let i=0;i<4;i++){
      const a=i*TAU/4+.018,b=TAU/4-.036
      band(coal,r0-20,r0+16,-7,45,a,b)
      band(steelDark,r0+7,r0+14,-2,39,a,b)
      band(red,r0-15,r0+6,5,38,a,b)
      band(orange,r0+4,r0+6,9,5,a,b)
      band(display,r0-12,r0+1,8,6,a,b)
      band(blazing,r0-14,r0-11.4,11,7,a,b)
      band(neon,r0+.2,r0+2.1,9,7,a,b)
   }
   band(coal,r0-42,r0-20,-13,25)
   band(brass,r0-44,r0-41,-7,30)
   band(red,r0-45,r0-44,-6,24)
   band(steelDark,r0+18,r0+21,-21,6,-1.5,2.09)
   band(steelDark,r0+18,r0+21,-21,6,.68,1.59)
   for(let i=0;i<60;i++){
     const a=TAU*i/60,r=r0-(i%5?31:38)
     const x=sin(a),y=cos(a)
     if(i%15===0){
       beam(steelDark,x*(r0+5),y*(r0+5),4,23,58,21,-a)
       beam(orange,x*r0,y*r0,15,11,46,5,-a)
       beam(blazing,x*(r0+2),y*(r0+2),18,3.2,27,2,-a)
     }
     if(i%5===0){
       beam(display,x*r,y*r,-3,13,31,11,-a)
       beam(silver,x*r,y*r,5,6,27,5,-a)
       beam(orange,x*(r-6),y*(r-6),9,3.5,16,2,-a)
     }else{
       beam(i%2?brass:steelDark,x*r,y*r,-10,3,12,7,-a)
     }
   }
   frame.build()
   const escapement=this.gear=new T.Group()
   const gear=batch(escapement)
   gear.band(coal,r0-55,r0-49,-25,19)
   gear.band(brass,r0-51,r0-50,-19,21)
   for(let i=0;i<96;i++){
     const a=i*TAU/96,r=(r0-56)
     gear.beam(i%8?steelDark:brass,sin(a)*r,cos(a)*r,-27,7.6,17,16,-a)
   }
   gear.build()
   const hand=this.hand=new T.Group()
   const pointer=batch(hand)
   pointer.beam(coal,0,90,1,12,359,17)
   pointer.beam(red,0,91,11,9,366,4)
   pointer.beam(blazing,0,142,14,2.4,253,1)
   pointer.beam(orange,0,267,14,10,10,6,.785)
   pointer.build()
   hand.position.z=27
   this.halo=lamp(r0)
   body.add(escapement,hand,this.halo)
   // Splinters suspended in the clock's field.
   this.chips=new T.InstancedMesh(new T.OctahedronGeometry(1),steelDark,45)
   this.object=new T.Object3D()
   this.chips.frustumCulled=false
   body.add(this.chips)
 }
 update(t,look,signal){
    this.halo.material.opacity=.71+.11*cos(.93*t)+.16*signal+.13*look.code
    this.root.rotation.y=.018+look.hx*.029
    this.root.rotation.x=-.044+look.hy*.04
    const f=t*1.2+.22
    const n=Math.floor(f),u=f-n
    const tap=Math.min(1,4*u)
    this.hand.rotation.z=-(n+tap*tap*(3-2*tap)-7)*TAU/60-signal*.069+.153*look.code+.108*look.grip
    this.gear.rotation.z=.008*t+.13*signal+.119*look.code-.21*look.grip
    const m=this.object
    for(let i=0;i<45;i++){
       const p=i*2.39691+.054*(i%3-1)*t+.022*t,a=.8+((i*29)%45)*.095
       const r=dial.r+16+83*sin(i*71.18+.32*t)+54*signal
       m.rotation.set(.43*t+.86*i,2.17*i-t*.31,.61*i+.42*t)
       m.position.set(sin(p)*r,cos(p)*r,19+53*sin(i*2.916+t*.35))
       m.scale.set(a*.64,a*(1.1+i%3*.33),a)
       m.updateMatrix();this.chips.setMatrixAt(i,m.matrix)
    }
    this.chips.instanceMatrix.needsUpdate=true
 }
}



// A little fault in the arrivals board. Ask the clock for the time and
// it gives the station number. When all eight seats are held, so is time.
export function reading(look,i){
 const eight=look.grip||0
 const h=eight>.04?eight:look.code||0
 const page=eight>.04?'0808':'0079'
 const k=Math.min(1,Math.max(0,(h-.094*i)*1.41))
 return {digit:k<.49?0:+page[i],angle:k*Math.PI*2}
}

