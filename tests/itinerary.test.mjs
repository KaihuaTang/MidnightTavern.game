import test from 'node:test'
import assert from 'node:assert/strict'
import {Itinerary as Trip} from '../src/story/itinerary.js'
import {intro,stops} from '../src/story/script.js'
import {drill,drills} from '../src/logic/drills.js'

function visit(c){
 assert.equal(c.page,'wish')
 const n=c.n
 c.advance()
 assert.equal(c.page,'serve')
 const answer=+!drill(c.guest.tribe,0).correct
 assert(!c.attempt(1-answer).correct)
 assert.equal(c.page,'serve')
 assert(c.attempt(answer).correct)
 assert.equal(c.page,'arrive')
 assert.equal(c.n,n)
}
function newCopy(c){return new Trip(JSON.parse(JSON.stringify(c.data)),false)}
function reachChoice(food){
 let c=new Trip(null,false)
 assert.equal(c.fresh,true)
 for(const beat of intro){assert.equal(c.current(),beat);c.advance()}
 for(let i=0;i<12;i++){
   assert.equal(c.guest.tribe,drills[i])
   assert.equal(c.guest.hero,72+i)
   assert(!c.revisit(i))
   visit(c);assert(c.solved)
   c=newCopy(c)
   assert.equal(c.current().key,stops[i].key)
   assert.equal(c.stamp,i)
   assert.equal(c.page,'arrive')
   c.advance();assert.equal(c.at.line,1)
   c=newCopy(c)
   assert.equal(c.current().who,'note')
   c.advance();assert.equal(c.stamp,i+1)
   if(i===3){
      assert.equal(c.page,'lunch')
      c.advance(true);assert.equal(c.page,'food')
      c.choice(food);assert.equal(c.data.food,food)
   }
   if(i===7){assert.equal(c.page,'package');c.advance(true)}
   const pending=JSON.stringify(c.data)
   assert(c.revisit(i));visit(c)
   assert.equal(c.advance(true),'map')
   assert.equal(pending,JSON.stringify(c.data))
 }
 assert.equal(c.page,'reveal')
 assert.equal(c.complete,false)
 c.advance(true)
 assert.equal(c.page,'escort')
 return c
}

test('Tickets: all 12 engine branches, checkpoint recovery, earlier replays and four separate ending flags',()=>{
 for(let k=0;k<2;k++)for(let day=0;day<2;day++){
    let c=reachChoice(k)
    assert.equal(c.home.food,k)
    c.meal();assert.equal(c.home.food,1-k)
    c.meal();c.choice(day)
    c=newCopy(c)
    const end=c.length()
    assert.equal(c.page,'ride')
    for(let i=0;i<end-1;i++){c.advance();c=newCopy(c)}
    assert.equal(c.current().key,(k?'bridge':'noodles')+(day?'-two':'-cat'))
    c.advance()
    assert(c.complete);assert.equal(c.stamp,12)
    assert.equal(c.data.endings,1<<(2*k+day))
    for(let j=0;j<4;j++){
       assert(c.revisit('escort'))
       if(c.home.food!==j>>1)c.meal()
       c.choice(j%2)
       c.advance(true)
       assert.equal(c.page,'final')
    }
    assert.equal(c.data.endings,15)
 }
})

test('Skip never solves a hand and an invalid or partial saved journey is safe',()=>{
 for(const v of [null,{},[],{at:{page:'ghost',n:1,line:4}},{at:{page:'final',line:0,n:0},stamps:1,endings:8}]){
  const c=new Trip(v,false)
  assert(c.fresh)
  c.advance(true);c.advance(true)
  assert.equal(c.advance(true),'serve')
  assert.equal(c.stamp,0)
  for(const k of [NaN,null,undefined,'1',-1,2])assert.equal(c.attempt(k),undefined)
  assert.equal(c.page,'serve')
 }
})

