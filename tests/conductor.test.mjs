import assert from 'node:assert/strict'
import test from 'node:test'
import {acting} from '../src/foyer/actors.js'
import {cleave,rootOf} from '../src/foyer/cat.js'
import {emptyArms,poseArms} from '../src/foyer/reach.js'
import {reading} from '../src/foyer/clock.js'
const card={x:1122,y:482,z:277,w:260,h:367.46,rot:-.064}
const slots=[null,null,card]
const old={head:8,cat:8,hand:8,ear:8,guard:8,strain:8}
const rest={fx:0,fy:0,px:1161,py:423}
const pose=(rift,time=1,extras={})=>acting(time,{...rest,rift,...extras},'',old).cat
test('The facial seam unzips at the nose, all spines start inside it, and tips retreat without a jump',()=>{
 const arms=emptyArms()
 assert.equal(arms.length,8)
 const still=pose(0),initial=pose(.201)
 assert.equal(cleave(still,.611),0)
 assert(cleave(initial,.611)>0&&cleave(initial,.252)<cleave(initial,.611))
 assert.equal(poseArms(arms,pose(.3),slots,rootOf),false)
 const prev=arms.map(()=>({u:0,dist:0}))
 for(let j=0;j<=180;j++){
   const rift=j/180
   const q=pose(rift)
   poseArms(arms,q,slots,rootOf)
   for(const arm of arms)if(arm.live){
     const {path,i}=arm,base=path[0],tip=path.at(-1)
     assert(path.length>60)
     assert(Math.hypot(base.x-q.x,base.y-(q.y+19))<57)
     // A fully extended arm can shorten slightly as the shoulders brace.
     assert(tip.u>=prev[i].u)
     if(tip.u<1)assert(tip.dist>prev[i].dist)
     Object.assign(prev[i],{u:tip.u,dist:tip.dist})
     for(const p of path)assert(p.r>0&&Number.isFinite(p.x+p.y+p.z+p.r))
   }
 }
 assert(arms.every(a=>a.live))
 assert(arms.flatMap(a=>a.eyes).length>=10)
 const all=arms.flatMap(a=>a.path)
 for(const [key,n] of [['x',830],['y',604]]){
   const v=all.map(p=>p[key])
   assert(Math.max(...v)-Math.min(...v)>n)
 }
 assert.equal(poseArms(arms,pose(0),slots,rootOf),false)
 assert(arms.every(a=>!a.live&&a.eyes.length===0))
})
test('One muscle passes across both sides of a live ticket without piercing the printed surface',()=>{
 const arms=emptyArms()
 poseArms(arms,pose(1),slots,rootOf)
 const local=p=>{
    const dx=p.x-card.x,dy=p.y-card.y,a=card.rot
    return {x:(dx*Math.cos(a)-dy*Math.sin(a))/card.w,y:(dx*Math.sin(a)+dy*Math.cos(a))/card.h,z:p.z-card.z}
 }
 const around=arms[0].path.map(local)
 const inside=around.filter(p=>Math.abs(p.x)<.48&&Math.abs(p.y)<.48)
 assert(inside.length>=38)
 assert(inside.every(p=>Math.abs(p.z)>16))
 assert(inside.some(p=>p.z<-23)&&inside.some(p=>p.z>23))
 assert(around.some(p=>p.x<-.55&&Math.abs(p.z)<21))
 assert(around.some(p=>p.x>.55&&Math.abs(p.z)<21))
 const tip=arms[0].path.at(-1)
 const moving={...card,x:card.x+73,y:card.y-19}
 const at=[tip.x,tip.y]
 poseArms(arms,pose(1),[null,null,moving],rootOf)
 assert(Math.abs(tip.x-at[0]-73)<2)
 assert(Math.abs(tip.y-at[1]+19)<2)
})
test('Saccades, head lag, slow release blink and reduced motion are independent',()=>{
 const c=pose(0,1,{cx:-1,chx:0})
 const d=pose(0,1,{cx:-1,chx:-1})
 assert(c.glance[0]<-15&&Math.abs(c.yaw)<.01&&d.yaw<-.15)
 const pet=t=>acting(1,rest,'cat',{...old,cat:t}).cat
 assert(pet(.17).blink>.9&&pet(.17).nod<-1)
 assert(pet(.245).blink>pet(.096).blink)
 const quiet=t=>acting(t,{...rest,cx:-1,chx:1,cy:.6,chy:-.7},'cat',{...old,cat:.2},true).cat
 assert.deepEqual(quiet(0),quiet(5.5))
 assert.equal(quiet(1).blink,0)
})
test('The anomalous departures board acknowledges the clock and the eight arms',()=>{
 const at=look=>[0,1,2,3].map(i=>reading(look,i).digit).join('')
 assert.equal(at({}),'0000')
 assert.equal(at({code:1}),'0079')
 assert.equal(at({grip:1,code:1}),'0808')
})


test('Soft coils stay alive around the card, with ventral pads, independent lids and opening mouths',()=>{
 const arms=emptyArms()
 let last=null
 const spans=arms.map(()=>({left:Infinity,right:-Infinity,small:Infinity,large:0,low:Infinity,high:0}))
 for(let i=0;i<=240;i++){
   const t=4+i/30
   poseArms(arms,pose(1,t,{grip:1,fx:.5*Math.cos(t),fy:.38*Math.sin(t)}),slots,rootOf)
   assert(arms[0].cups.some(p=>p.seal>.98))
   const count=arms.reduce((n,a)=>n+a.cups.length,0)
   assert(count>420&&count<960)
   const current=[]
   for(const arm of arms){
      const {i:id,path,cups,mouths,eyes}=arm
      const stat=spans[id]
      const tip=path.at(-1)
      stat.left=Math.min(stat.left,tip.x);stat.right=Math.max(stat.right,tip.x)
      assert(mouths.length&&eyes.length&&cups.length>22)
      for(const e of mouths){
         stat.small=Math.min(stat.small,e.open);stat.large=Math.max(stat.large,e.open)
         assert(e.mouth&&e.size>2&&e.open>0&&e.open<=1)
      }
      for(const e of eyes){
         stat.low=Math.min(stat.low,e.open);stat.high=Math.max(stat.high,e.open)
         assert(!e.mouth&&e.size>2&&e.open>0&&e.open<=1)
      }
      for(const c of cups)assert(c.idx>=0&&c.idx<path.length-1&&c.r>0&&c.size>0)
      let previous
      for(let j=1;j<path.length;j++){
         const p=path[j],b=path[j-1]
         const u=p.x-b.x,v=p.y-b.y
         // Preserve the pilot's sight line while the cat is fully open.
         assert(p.x<1295||p.x>1452||p.y<261||p.y>342)
         if(id&&previous&&Math.hypot(u,v)>.93&&Math.hypot(...previous)>.93){
            const [x,y]=previous
            const angle=Math.atan2(x*v-y*u,x*u+y*v)
            assert(Math.abs(angle)<.82,'excessive change in tangent direction')
         }
         previous=[u,v]
         const before=last?.[current.length]
         if(before)assert(Math.hypot(p.x-before.x,p.y-before.y)<9)
         current.push({x:p.x,y:p.y})
      }
   }
   last=current
 }
 for(const [id,s] of spans.entries()){
    assert(s.right-s.left>(id?22:6))
    assert(s.low<.18&&s.high>.9&&s.small<.51&&s.large>.93)
 }
})

