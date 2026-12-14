import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fight,enlist,award} from '../src/logic/combat.js'
import {seat} from '../src/logic/tavern.js'
import {blankMinion,rand,units,heroes} from '../src/logic/common.js'
const m=(a,h,k='',id=217)=>({...blankMinion(id,0),a,h,k})
const u=(id,g=false)=>blankMinion(id,0,g)
function setup(left,right,heroes=[0,0],seed=12,cap=100){
 const players=[left,right].map((row,i)=>{
   const p=seat(i,heroes[i],0);p.tier=4
   p.board=row.map((c,j)=>({...c,uid:i*10+j+1}));return p
 })
 const input={sides:players.map(enlist),seed,cap}
 const f=fight(input,true)
 const hits=f.seq.filter(v=>v.type==='hit')
 return {input,players,f,hits}
}
test('More minions attack first. Equal sizes flip a coin. Taunt intercepts.',()=>{
 const {f,hits}=setup([m(3,7),m(3,7),m(3,7)],[m(8,5),m(1,5,'T')])
 assert.equal(f.first,0);assert.equal(hits[0].to,12);assert.equal(hits[0].from,1)
 assert.equal(hits[1].from,11)
 const first=new Set()
 for(let i=0;i<40;i++)first.add(setup([u(0)],[u(0)],[0,0],i).f.first)
 assert.equal(first.size,2)
})
test('Left-to-right independent cursors cycle after deaths',()=>{
 const {hits}=setup([m(1,1),m(1,20),m(1,15)],[m(1,15),m(1,12)])
 assert.deepEqual(hits.slice(0,6).map(x=>x.from),[1,11,2,12,3,11])
 const {hits:b}=setup([m(1,2,'T'),m(1,20),m(1,15)],[m(1,15),m(1,12)])
 assert.deepEqual(b.slice(0,5).map(x=>x.from),[1,11,2,12,3])
})
test('Attack and retaliation happen together, both can fall',()=>{
 const {f,hits}=setup([m(7,3)],[m(3,7)])
 assert.equal(hits.length,1)
 assert.equal(hits[0].impacts.filter(x=>x.lethal).length,2)
 assert.equal(f.winner,-1)
 assert.equal(f.dmg,0)
})
test('Shield blocks a full hit and preserves Venom until it deals damage',()=>{
 const {hits}=setup([m(1,17,'V'),m(1,8)],[m(2,40,'S')])
 assert(hits[0].impacts[0].blocked)
 assert(hits[0].boards[0][0].k.includes('V'))
 assert(hits.some(e=>e.impacts.some(x=>x.venom&&x.lethal)))
})
test('Double Strike follows the same attacker. Cleave does not provoke two extra counters.',()=>{
 const {hits}=setup([m(3,15,'DX'),m(5,2),m(2,4),m(3,3)],[m(1,10),m(2,10,'T'),m(5,10)])
 assert.deepEqual(hits.slice(0,2).map(x=>x.from),[1,1])
 assert.equal(hits[0].impacts.length,4)
 assert.equal(hits[0].boards[0][0].h,13)
 assert.deepEqual(hits[1].boards[1].map(c=>c.h),[4,4,4])
})
test('Battlecry never fires on summons. A summoned unit may take the next attack.',()=>{
 const {f,hits}=setup([u(0),m(1,10,'T')],[m(2,12)])
 const born=f.seq.find(e=>e.type==='summon')
 assert.equal(born.boards[0][0].id,240)
 assert.equal(hits[2].from,born.to)
})
test('Reborn counts as summoned and receives Beacon Fish buffs. Tribe and base card stay intact.',()=>{
 const {f}=setup([m(2,1,'R',49),u(7)],[m(1,10)])
 const i=f.seq.findIndex(x=>x.type==='reborn')
 assert(i>0)
 const c=f.seq[i+1].boards[0][0]
 assert.equal(c.id,49)
 assert.deepEqual([c.a,c.h,c.k],[5,3,''])
})
test('Full board restricts a three-part Last Breath to its single open seat',()=>{
 const {f}=setup([u(9),...Array.from({length:6},()=>m(1,10))],[m(units[9].h,4)])
 assert.equal(f.seq.filter(x=>x.type==='summon').length,1)
 assert(f.seq.every(x=>x.boards.every(b=>b.length<=7)))
})
test('Permanent changes use a ledger and ordinary combat damage never reaches the shop',()=>{
 const {f,players,input}=setup([u(0),u(15)],[m(2,1)])
 const saved=structuredClone(input)
 assert.deepEqual(f,fight(input,true));assert.deepEqual(saved,input)
 award(players[0],f.settle[0])
 assert.deepEqual(players[0].board.map(c=>[c.a,c.h]),[[2,2],[9,8]])
})
test('Two idle boards draw. Survivor damage uses Tiers and applies cap last.',()=>{
 assert.equal(setup([m(0,3)],[m(0,1)]).f.winner,-1)
 const {f}=setup([u(232),u(236)],[],[0,0],0,5)
 assert.equal(f.raw,15);assert.equal(f.dmg,5)
})
test('A repeated Last Breath cannot recursively invoke adjacent repeaters',()=>{
 const {f}=setup([u(209),u(203),u(209)],[m(20,30,'X')])
 assert(!f.halted)
 assert(f.seq.length<100)
})
test('Replay and headless simulation agree, including the two settlement ledgers',()=>{
 const r={rng:9},recruits=units.filter(d=>!d.token)
 for(let i=0;i<500;i++){
  const make=()=>Array.from({length:7},()=>u(recruits[~~(rand(r)*recruits.length)].id,rand(r)<.3))
  const {input,f}=setup(make(),make(),[~~(rand(r)*heroes.length),~~(rand(r)*heroes.length)],i)
  const head=fight(input,false)
  assert.deepEqual({...f,seq:[]},head)
  assert(!f.halted)
  for(const b of head.boards){
    assert(b.length<=7)
    assert(b.every(c=>c.h>0))
  }
 }
})
