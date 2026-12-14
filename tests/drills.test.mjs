import {test} from 'node:test'
import assert from 'node:assert/strict'
import {drill,drills} from '../src/logic/drills.js'
import {units} from '../src/logic/common.js'
import {exercises} from '../src/ui/drillCopy.js'

test('Each practice decision has exactly one solution in the live engine',()=>{
 const order=[1,0,1,1,0,1,0,1,0,null,0,1,0]
 const focus=[4,24,48,72,217,120,146,168,192,0,324,277,301]
 const stats=['3/2','4/1','5/2','2/1','5/3','2/5','5/5','2/5','2/3','','2/1','4/5','3/2']
 assert.equal(drills.length,12)
 for(const i of drills){
   const start=drill(i),ok=drill(i,order[i]),bad=drill(i,1-order[i])
   assert.deepEqual(ok.before,start.before)
   assert.deepEqual(ok,drill(i,order[i]))
   assert(ok.correct,ok.op)
   assert.equal(bad.correct,false,ok.op)
   assert.notDeepEqual(ok.after,bad.after)
   assert.equal(ok.before.length,ok.after.length+(i===0?1:0))
   const card=ok.after.find(q=>q.uid===ok.focus)
   assert.equal(card.id,focus[i])
   assert.equal(card.a+'/'+card.h,stats[i])
   for(const c of start.before){
     assert.equal(c.a,units[c.id].a)
     assert.equal(c.h,units[c.id].h)
   }
   for(const text of exercises[i]){
     assert.equal(text.length,2)
     assert.match(text[0],/[\u3400-\u9fff]/)
     assert.match(text[1],/[a-zA-Z]/)
   }
 }
 // The table freezes on the very same effect for both rows, including
 // return damage. The golden value is outgoing damage, not self-damage.
 assert.equal(drill(0,1).metric,'−6')
 assert.equal(drill(0,0).dummies[0].h,13)
 assert.equal(drill(0,1).dummies[0].h,3)
 assert.equal(drill(2,1).dummies[0].h,14)
 assert.equal(drill(3,1).after[0].h,1)
 assert.equal(drill(8,1).dummies[0].h,2)
 assert.equal(drill(10,0).dummies[0].h,1)
 assert.equal(drill(11,0).dummies[0].h,3)
 assert.equal(drill(3,1).dummies.at(-1).h,0)
 assert.equal(drill(3,0).dummies.at(-1).h,1)
 assert.equal(drill(3,1).after[1].a,3)
 assert.equal(drill(10,0).after.find(c=>c.id===253).h,4)
 assert.throws(()=>drill(9))
})
test('The exercises use independent hands, seats, credits and counters',()=>{
 const first=drill(12,0)
 first.after[0].a=500
 first.before.shift()
 for(const id of drills.slice().reverse())drill(id,1)
 assert.equal(drill(12,0).before.length,2)
 assert.equal(drill(12,0).after[0].a,2)
 assert.equal(drill(12,1).after[1].a,2)
 assert.equal(drill(12,0).after[1].a,3)
})

