import test from 'node:test'
import assert from 'node:assert/strict'
import {performKinu} from '../src/foyer/kinu.js'

const rest={head:4,cat:4,hand:4}
const pose=(look,t=0,age=rest,quiet=false)=>performKinu(t,look,'',age,quiet)

test('Kinu tracks the pointer before moving her head and blinks on greeting',()=>{
 const justMoved=pose({x:-1,y:1}),following=pose({x:-1,y:1,hx:-1,hy:1})
 assert(justMoved.glance[0]<0&&justMoved.glance[1]>0)
 assert(following.yaw<justMoved.yaw&&following.pitch>justMoved.pitch)
 const nod=pose({},0,{...rest,head:.17})
 assert(nod.nod>.62&&nod.blink>.15)
 assert(nod.lids[0]>nod.lids[1])
})

test('She looks down at the opening then across to the left before bracing',()=>{
 const act=grip=>pose({x:1,y:-1,rift:1,grip})
 const opening=act(0),reaching=act(.3),holding=act(1)
 assert(opening.glance[1]>holding.glance[1])
 assert(reaching.glance[0]<opening.glance[0]&&holding.glance[0]<reaching.glance[0])
 assert.equal(reaching.brace,0)
 assert(holding.brace>0&&holding.lean>opening.lean&&holding.lift>opening.lift)
 const release=pose({guard:1})
 assert(release.armor>.9&&release.glance[0]<0)
})

test('Deployment is reversible and quiet mode stops idle and pointer motion',()=>{
 let previous=0
 for(let i=0;i<=32;i++){
   const p=pose({armor:i/32})
   assert(p.armor>=previous&&p.armor<=1)
   previous=p.armor
 }
 assert.equal(previous,1)
 assert.equal(pose({armor:0}).armor,0)
 const still=pose({armor:1},0,rest,true)
 assert.equal(still.armor,1)
 assert.deepEqual(pose({armor:1,x:1,y:1,hx:1,hy:1,guard:1,rift:1,grip:1},2.59,{...rest,head:.18},true),still)
})
