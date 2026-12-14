import test from 'node:test'
import assert from 'node:assert/strict'
import {drawVenue,setting,changeVenue} from '../src/logic/location.js'
import {lobby,venues} from '../src/logic/game.js'

test('Venue • regular games distribute across six venues without changing the draft or pool',()=>{
 const seen=new Array(venues.length).fill(0)
 for(let i=0;i<12000;i++){
  const seed='Railway '+i
  const v=setting(seed)
  assert.equal(v.number,drawVenue(seed))
  assert(!v.manual)
  seen[v.number]++
  if(i%301===0){
    const a=lobby({seed,venue:v.number}),b=lobby({seed,venue:0})
    assert.deepEqual({...a,venue:0},b)
  }
 }
 for(const n of seen)assert(n>=1750&&n<=2250,String(seen))
})
test('Venue • explicit venue survives hero reroll and the separate shuffle draws a new destination',()=>{
 for(let i=0;i<6;i++){
   let now=setting('MT-522',i)
   assert.deepEqual(now,{number:i,manual:true,times:0})
   for(let j=0;j<40;j++){
     let next=changeVenue('MT-522',now,'shuffle')
     assert.notEqual(next.number,now.number)
     assert(venues[next.number])
     assert(!next.manual)
     assert.equal(next.times,j+1)
     now=next
   }
   const picked=changeVenue('MT-522',now,String(i))
   assert(picked.manual)
   assert.equal(picked.number,i)
   assert.equal(setting('next',picked.number).number,i)
   for(const str of ['99',null,-1,undefined,'e',''])assert.equal(changeVenue('',picked,str),picked)
 }
})

