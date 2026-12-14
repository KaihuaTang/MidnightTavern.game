import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {playthrough} from '../tools/cinema/sessions.mjs'
import {Director} from '../src/scene/director.js'
import {World} from '../src/scene/world.js'
import {projection,layout,roster,dropIndex,offers} from '../src/scene/layout.js'
import {shopSize} from '../src/data/glossary.js'

test('The lens keeps every extra target visible, including the last flame in a row',()=>{
 for(const [w,h,narrow] of [[1600,900,false],[900,1640,true],[900,2070,true]]){
   const v={w,h,narrow,s:1.2}
   const world=Object.assign(Object.create(World.prototype),{
     camera:new PerspectiveCamera(32,1,8,8000),v,proj:projection(v,true)
   })
   world.camera.up.set(0,0,1)
   let sweeps=0
   for(let i=0;i<6;i++)for(const r of playthrough(i).matches){
      const d=new Director(r.match,layout(v,true))
      for(const f of d.frames)if(f.e.type==='hit'&&f.impacts.length>2){
         sweeps++
         for(let j=0;j<7;j++){
            const at=f.beat+j*.059
            const pose=d.pose(at,2,false,0)
            world.begin(at,pose.cam)
            for(const p of f.impacts)if(p.uid!==f.e.from){
               const pos=f.before.find(c=>c.c.uid===p.uid)
               const {x,y}=world.screen(pos.x,pos.y,pos.z)
               const gap=Math.min(x-(narrow?0:147),w-x)
               assert.ok(gap>=60&&y>=81&&y<h-95,`${i}/${r.round}/${f.i} @ ${w}x${h} • ${Math.round(x)},${Math.round(y)}`)
            }
         }
      }
   }
   assert.ok(sweeps>=20)
 }
})

test('Portrait cards use available space without obscuring controls or changing the drop targets',()=>{
 for(const [w,h] of [[900,1470],[900,1948],[900,2045],[1059,1470],[1500,1470]]){
   const l=layout({w,h,narrow:true})
   const items=n=>Array.from({length:n},(_,uid)=>({uid,kind:'u'}))
   for(let tier=1;tier<=6;tier++){
      const p={shop:items(shopSize[tier]+1),hand:[],board:[],tier}
      const u=offers(l,p)
      if(h>1800&&tier===1)assert.ok(u.k>1.6)
      assert.ok(u.y-u.h/2-128>=235)
      assert.ok(u.y+u.h/2<=l.lineY-20)
      for(let i=1;i<=7;i++){
         p.board=items(i)
         const s=roster(l,p)
         for(const c of s){
           assert.ok(c.x>=c.w/2&&w-c.x>=c.w/2)
           if(c.zone==='board')assert.equal(dropIndex(l,p,c,c.x,c.y),c.i)
         }
      }
      p.shop.pop()
      assert.deepEqual(offers(l,p),u)
   }
 }
})
