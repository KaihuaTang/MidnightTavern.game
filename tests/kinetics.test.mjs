import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {projection} from '../src/scene/layout.js'
import {Ceiling} from '../src/scene/rays.js'
import {Matter} from '../src/scene/matter.js'
import {BrokenCard} from '../src/scene/debris.js'
import {cutShell,pattern} from '../src/scene/impact/crystal.js'
import {arcAt,landing,placeCard} from '../src/scene/impact/flight.js'
import {badgeH} from '../src/scene/prints.js'

const projection3D=projection({w:1600,h:900,narrow:false},true)
const slot={x:1080,y:414,z:111,w:147,h:201,rot:.22,tilt:.27,flip:.12,size:1.12,
 stretchX:1.05,stretchY:.87,axis:{x:.6,y:-.8},brace:1,c:{uid:34}}
function setup(){
 const scene=new T.Scene(),shells=[]
 const mint={phase:{value:.7},ceiling:new Ceiling(),shell:(id=0)=>shells[id]??=cutShell(id)}
 const shell=mint.shell(pattern(slot))
 const matter=new Matter(scene)
 const draw=(t,events)=>{
   matter.show(events,t,projection3D,mint)
   matter.foot.commit()
 }
 const dispose=()=>{matter.dispose();for(const s of shells)s?.geo.dispose();assert.equal(scene.children.length,0)}
 return {draw,matter,shell,scene,dispose}
}
const event=group=>({type:'motif',group,t:.2,duration:.75,x:slot.x,y:slot.y,z:slot.z,
 axis:slot.axis,seed:7,count:12,force:1.13,impact:group===13?'shield':'strike',shell:slot})

test('Shield exactly matches a moving, tilted and compressed card at release',()=>{
 const {draw,matter,shell,dispose}=setup()
 const body=new T.Object3D()
 placeCard(body,slot,badgeH,projection3D)
 body.updateMatrix()
 draw(.2,[event(13)])
 const src=shell.geo.attributes.position
 const dst=matter.shards[0].mesh.geometry.attributes.position
 const a=new T.Vector3(),b=new T.Vector3()
 for(let j=0;j<src.count;j++){
   a.fromBufferAttribute(src,j).applyMatrix4(body.matrix)
   b.fromBufferAttribute(dst,j)
   assert.ok(a.distanceTo(b)<.0001)
 }
 dispose()
})
test('Rewinding a simultaneous break reproduces shards, every faction and projected light',()=>{
 const {draw,matter,dispose}=setup()
 const events=Array.from({length:14},(_,i)=>event(i))
 events.push({...event(13),seed:443,shell:{...slot,c:{uid:35},x:671,y:309}})
 const sample=()=>{
   draw(.422,events)
   const data=[]
   for(const s of matter.shards){
     data.push(s.mesh.geometry.attributes.facet.array.slice())
     assert.ok(s.mesh.visible)
     const pos=s.mesh.geometry.attributes.position
     for(let j=0;j<pos.count;j++)assert.ok(pos.getZ(j)>=2.89)
     data.push(pos.array.slice())
   }
   for(const m of [...matter.groups.values(),matter.foot.mesh]){
     assert.ok(m.visible&&m.count)
     data.push(m.instanceMatrix.array.slice(0,16*m.count),m.instanceColor.array.slice(0,3*m.count))
   }
   for(const v of data)assert.ok(v.every(Number.isFinite))
   return data
 }
 const first=sample()
 draw(.55,events.slice().reverse())
 draw(.89,events)
 draw(.422,null)
 assert.ok(matter.shards.every(s=>!s.mesh.visible))
 assert.ok(!matter.foot.mesh.visible)
 assert.ok([...matter.groups.values()].every(m=>!m.visible))
 assert.deepEqual(sample(),first)
 dispose()
})
test('A fallen card keeps its two textures and no rotated corner passes through the deck',()=>{
 const {scene,matter,dispose}=setup()
 const card=new BrokenCard(34,scene),front=new T.Texture(),back=new T.Texture()
 for(const shatter of [.002,.24,.52,.79,.96,.15]){
   matter.foot.clear()
   card.pose({...slot,z:27,shatter},front,projection3D,back,matter.foot)
   const pos=card.mesh.geometry.attributes.position
   for(let j=0;j<pos.count;j++)assert.ok(pos.getZ(j)>=2.89)
 }
 const u=card.mesh.material.uniforms
 assert.equal(u.printFace.value,front)
 assert.equal(u.printBack.value,back)
 card.dispose();front.dispose();back.dispose();dispose()
})
test('Ballistic motion is continuous at contact and returns to rest after one rebound',()=>{
 const z=79,v=208,g=2240
 const hit=landing(z,v,g)
 const h=t=>arcAt(z,v,t,g)
 assert.equal(h(0),z)
 assert.ok(h(hit-.000001)<.001)
 assert.equal(h(hit),0)
 assert.ok(h(hit+.03)>0)
 assert.equal(h(hit+.6),0)
})

test('Each stable fracture pattern fills the clipped plate and fits the same replay buffers',()=>{
 const counts=new Set(),origins=new Set()
 for(let i=0;i<6;i++){
   const {geo,cells}=cutShell(i)
   const area=cells.reduce((sum,c)=>sum+c.r**2,0)
   assert.ok(Math.abs(area-(324*416-2*32**2))<.001)
   counts.add(geo.attributes.position.count)
   origins.add(geo.attributes.position.getX(0))
   geo.dispose()
 }
 assert.equal(counts.size,1)
 assert.equal(origins.size,6)
})
