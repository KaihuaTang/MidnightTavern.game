// Per-faction solid fragments. The time parameter is local to a single
// effect so seeking the tape in either direction reconstructs the same bounce.
import * as T from 'three'
import {smooth} from './layout.js'
import {Footprints} from './impact/footprints.js'
import {BrokenCard} from './debris.js'
import {Shards} from './impact/crystal.js'
import {arcAt,landing,drift} from './impact/flight.js'
import {motif,motifFinish} from './impact/motifs.js'
import {spin} from './fx.js'

const tau=2*Math.PI
const colors=[
 ['#fee5a0','#e39042','#fff9d6','#98553a'],['#69e7ff','#d4f8ff','#1887b7','#ddad5d'],
 ['#cff36e','#c4f8d8','#7383bc','#f8ebfa'],['#f2241e','#ff8467','#ffcf38','#ad2625'],
 ['#95f163','#fffbbb','#26cd8a','#e6ff9d'],['#d11962','#fc82bf','#ff292f','#614687'],
 ['#788fff','#6ed4ef','#3067ed','#d0f4ff'],['#72ffd4','#bff7ff','#34dceb','#58c1d8'],
 ['#f04848','#fff3c6','#ef643a','#21212f'],['#ffcf5f','#ffc067','#ffda63','#fffacb'],
 ['#df8fff','#99fbde','#fff2ff','#6bc1ed'],['#dbf15d','#62b044','#ff5d31','#fbe7bb'],['#66edf5','#fc7867','#ffe3a8','#f39b62'],
]
export {arcAt}
const MAX=128
const place=new T.Object3D()
const color=new T.Color()
const W=new T.Color(0xfff1bb)
// An impact launches most of its mass downrange, with smaller pieces
// escaping the two contact edges or ricocheting towards the attacker.
function spray(q,age,proj,model,foot){
 const s=proj.surface(q.x,q.y,q.z)
 const kind=q.group,palette=colors[kind],seed=q.seed
 const angle=q.axis?Math.atan2(-q.axis.y,q.axis.x):0
 const strike=q.impact==='strike',spell=q.impact==='spell',finale=q.impact==='end'
 const arrival=q.impact==='arrival',f=q.force||1
 const swirl=kind===4||kind===10||kind===2
 const radius=(q.radius||160)*s.r
 const gravity=(swirl?1530:spell?3200:2460)*s.r
 const timeToFan=strike?.229:spell?.192:arrival?.333:.27
 for(let i=0;i<q.count&&model.count<MAX;i++){
   const a=spin(i+81,seed),b=spin(i+137,seed),c=spin(i+102,seed),d=spin(i+49,seed)
   const t=age-(strike?.028:.044)*d
   if(t<=0)continue
   const u=age/q.duration
   const size=(q.size||1)*(5+10*a)*(arrival||finale?1.16:1)*s.r*(1-smooth(u,.37+.19*c,.89+.11*d))*smooth(t,0,.024)
   if(size<.15)continue
   const tangent=(i%2?1:-1)
   const radial=tau*(i+.89*d)/q.count
   const offset=i%5===0?Math.PI+.98*(c-.5):i%3===0?tangent*(1.13+.54*c):tangent*(.21+c*.91)
   const phi=angle+(strike?offset:radial)
   const vz=(arrival?354+255*c:finale?310+316*c:156+311*c)*s.r*Math.sqrt(f)
   const z=Math.max(6,s.z)
   const hit=landing(z,vz,gravity)
   const air=drift(t,hit,swirl?3.5:2.87)
   const advance=radius*((arrival?.53:0)+(.54+.58*b)*air/timeToFan)
   const theta=phi+(swirl?air*tangent*2.42:0)
   const h=arcAt(z,vz,t,gravity,kind===6?.46:kind===7?.16:.32,hit)
   const x=s.x+Math.cos(theta)*advance
   const y=s.y+Math.sin(theta)*advance/proj.c
   const spinTime=drift(t,hit,1.15)
   const turn=tangent*(5+18*d)*spinTime
   const airTilt=(1-smooth(t,hit-.026,hit+.093))
   place.rotation.set((turn+.83*c)*airTilt,(turn*.59+b)*airTilt,theta+spinTime*(9*a-4),'ZXY')
   const squash=kind===7?.46*Math.exp(-Math.abs(t-hit)*38):0
   place.scale.set(size*(1+squash),size*(kind===8?.57:1),size*(1-squash))
   place.position.set(x,y,Math.max(h,size*(.32+.47*airTilt))+2.8)
   place.updateMatrix()
   const id=model.count++,tint=palette[(i+seed)%palette.length]
   model.setMatrixAt(id,place.matrix)
   color.set(tint)
   if(q.gold)color.lerp(W,.33)
   color.multiplyScalar(1.26-smooth(u,.08,.86)*.63)
   model.setColorAt(id,color)
   if(h<100)foot.trace(place.position,size,tint,kind===6||kind===7?.64:.15,theta)
 }
}
export class Matter{
 constructor(scene){
   this.root=new T.Group()
   scene.add(this.root)
   this.groups=new Map();this.shards=[]
   this.foot=new Footprints(this.root)
 }
 // Link the four shared programs while the table is loading. Holding the
 // break material keeps its program resident between non-overlapping deaths.
 prepare(camera,mint){
   if(this.standby)return
   this.standby=new BrokenCard(1,this.root)
   this.shards[0]??=new Shards(this.root,mint)
   const medal=this.batch(9,mint.ceiling)
   for(const m of [medal,this.foot.mesh])m.setColorAt(0,W)
   // Some drivers defer pipeline compilation until an actual draw. Submit
   // clipped geometry beyond the far plane in the opening deal's first pass.
   this.root.position.z=camera.far*8
   this.foot.mesh.visible=medal.visible=true
   this.foot.mesh.count=medal.count=1
 }
 batch(kind,ceiling){
   if(this.groups.has(kind))return this.groups.get(kind)
   const model=new T.InstancedMesh(motif(kind),motifFinish(kind,ceiling),MAX)
   model.frustumCulled=false
   model.count=0
   model.instanceMatrix.setUsage(T.DynamicDrawUsage)
   this.root.add(model)
   this.groups.set(kind,model)
   return model
 }
 show(events,time,proj,mint){
   let index=0
   this.root.position.z=0
   if(this.standby)this.standby.mesh.visible=false
   this.foot.clear()
   for(const item of this.shards)item.mesh.visible=false
   for(const m of this.groups.values())m.count=0
   if(events)for(const q of events){
      if(q.type!=='motif'||time<q.t||time>=q.t+q.duration)continue
      if(q.group===13){
        const item=this.shards[index++]??=new Shards(this.root,mint)
        item.pose(q,time-q.t,proj,this.foot)
      }else spray(q,time-q.t,proj,this.batch(q.group,mint.ceiling),this.foot)
   }
   for(const m of this.groups.values()){
      m.visible=!!m.count
      if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
   }
 }
 dispose(){
   for(const m of this.groups.values()){
     m.removeFromParent();m.dispose();m.geometry.dispose();m.material.dispose()
   }
   this.foot.dispose()
   this.standby?.dispose()
   this.root.removeFromParent()
   this.groups.clear()
   for(const item of this.shards)item.dispose()
 }
}
