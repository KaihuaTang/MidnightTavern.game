import test from 'node:test'
import assert from 'node:assert/strict'
import {panelTable,schedule,panelSize,combinations} from '../tools/lab/schedule.mjs'
import {heroes,units,types,venues,copies,blankMinion,spellCard,seat,makePool,recruitStart,recruitEnd,play,sell,ability,canPower,
        fight,enlist,award,lobby,hash,setShop} from '../src/logic/game.js'
import {draft,recruit} from '../src/logic/ai.js'

function table(hero=0){
 const g={round:10,venue:0,pool:makePool([0,2,4,7,8])}
 const p=seat(0,hero,43)
 recruitStart(g,p)
 const unit=(id,gold=false)=>blankMinion(id,p.serial++,gold)
 const spell=id=>spellCard(id,p.serial++)
 return {g,p,unit,spell}
}

test('Rain Check cannot replenish itself by replaying the Archive, even with a gold Archive',()=>{
 for(const gold of [false,true]){
  const {g,p,unit,spell}=table()
  const archive=unit(210,gold)
  archive.claimed=true
  p.board.push(archive)
  p.hand.push(spell(26))
  assert(play(g,p,0,1,archive.uid))
  assert.equal(p.hand[0],archive)
  assert(play(g,p,0))
  assert.equal(p.hand.length,0)
  assert(recruitEnd(g,p))
  assert.deepEqual(p.hand.map(c=>c.id),Array(gold?4:2).fill(26))
 }
})

test('Mirror World cannot be cast for free by copying and selling an Archive',()=>{
 const {g,p,unit,spell}=table()
 const archive=unit(210)
 p.board.push(archive)
 p.hand.push(spell(58))
 assert(play(g,p,0,1,archive.uid))
 assert.equal(p.hand[0].id,archive.id)
 assert(play(g,p,0))
 assert(sell(g,p,1))
 assert.equal(p.hand.length,0)
 p.hand.push(spell(72))
 assert(recruitEnd(g,p))
 assert.deepEqual(p.hand.map(c=>c.id),[72])
})

test('A free replay of a turn-end effect still costs the power use and respects hand conditions',()=>{
 const {g,p,unit}=table(57)
 const archive=unit(210)
 p.board.push(archive)
 p.lastCast=72
 p.gold=0
 assert(ability(g,p,0,archive.uid))
 assert(!canPower(p))
 assert(recruitEnd(g,p))
 assert.deepEqual(p.hand.map(c=>c.id),[72,72])
})

test('The pack grows only its own Beasts, even when another type is summoned',()=>{
 const {p,unit}=table()
 const foe=seat(1,0,213)
 p.board=[unit(49),unit(217),unit(18)]
 foe.board=[{...blankMinion(217,1000001),a:2,h:1}]
 const battle=fight({sides:[p,foe].map(enlist),seed:15})
 award(p,battle.settle[0])
 assert.deepEqual(p.board.map(c=>[c.a,c.h]),[[2,1],[3,3],[10,11]])
})

test('World Serpent grows in the tavern, then borrows its left neighbor only at the first allied attack',()=>{
 const {p,g,unit,spell}=table()
 const foe=seat(1,0,11)
 const serpent=unit(95)
 const ally={...unit(217),a:12,h:100}
 p.board=[ally,serpent]
 p.hand=Array.from({length:5},()=>spell(72))
 const base=[serpent.a,serpent.h]
 assert(recruitEnd(g,p))
 const permanent=[serpent.a,serpent.h]
 assert.deepEqual(permanent,base.map(n=>n+9))
 foe.board=[{...blankMinion(217,1000001),a:1,h:500}]
 const battle=fight({sides:[p,foe].map(enlist),seed:34},true)
 const echoes=battle.seq.filter(x=>x.op==='mirrorStats')
 assert.equal(echoes.length,1)
 assert.deepEqual(echoes[0].deltas.map(x=>[x.uid,x.a,x.h]),[[serpent.uid,12,100]])
 award(p,battle.settle[0])
 assert.deepEqual([serpent.a,serpent.h],permanent)
})

test('A death can charge Whale Mirror only once, even with multiple allied casualties',()=>{
 const {p,unit}=table()
 const foe=seat(1,0,90)
 const mirror=unit(205)
 p.board=[unit(217),unit(217),{...unit(217),a:30,h:32},mirror]
 foe.board=[{...blankMinion(217,1000001),a:100,h:500}]
 const battle=fight({sides:[p,foe].map(enlist),seed:12},true)
 const echoes=battle.seq.filter(x=>x.op==='mirrorStats')
 assert.equal(echoes.length,1)
 assert.deepEqual(echoes[0].deltas.map(x=>[x.uid,x.a,x.h]),[[mirror.uid,30,32]])
})

test('Every hero remains a plausible first pick across the three draft difficulties',()=>{
 // 1,050 lobbies give 100 selections per hero on average at each difficulty.
 // Leave room for personal preferences, venue synergies and sample variation.
 const picks=[0,1,2].map(()=>heroes.map(()=>0))
 for(let i=0;i<100*heroes.length/8;i++){
  const g=lobby({seed:'coverage-'+i,venue:i%6})
  for(let j=0;j<8;j++){
   const menu=g.mix.slice(j*4,j*4+4)
   for(let level=0;level<3;level++){
    const id=draft(g,menu,level,(Math.floor(i/6)+j)%7,hash(i+'-'+j))
    assert(menu.includes(id))
    picks[level][id]++
   }
  }
 }
 for(const row of picks){
  assert(Math.min(...row)>=40)
  assert(Math.max(...row)<=220)
 }
})

test('An expert with a refresh reward keeps enough starting Gold for a minion',()=>{
 const g={round:1,venue:0,pool:makePool([0,1,2,3,4]),scout:{}}
 const p=seat(1,6,21)
 recruitStart(g,p)
 setShop(g,p,[1,2,3])
 recruit(g,p,2)
 assert.equal(p.board.length,1)
 assert.equal(p.stats.rolled,0)
 assert.equal(p.gold,0)
})

test('All 792 lobbies have five distinct tribes plus neutral, no tokens and complete tier stock',()=>{
 assert.equal(types.length,12)
 assert.equal(combinations.length,792)
 assert.equal(new Set(combinations.map(String)).size,792)
 assert.equal(units.filter(u=>u.token).length,18)
 const deal=schedule('coverage')
 const byVenue=venues.map(()=>new Set())
 for(let k=0;k<combinations.length*venues.length;k++){
  const setup=deal(k)
  byVenue[setup.venue].add(setup.index)
  if(k>=combinations.length)continue
  const g=lobby(setup)
  assert.deepEqual(g.tribes,setup.tribes)
  assert.equal(new Set(g.tribes).size,5)
  assert(!g.tribes.includes(9))
  const tiers=Array(6).fill(0)
  for(const {id,token,tier,tribe} of units){
   const allowed=!token&&(tribe===9||g.tribes.includes(tribe))
   assert.equal(g.pool[id],allowed?copies[tier]:0)
   if(allowed)tiers[tier-1]++
  }
  assert.deepEqual(tiers,[24,24,24,24,24,24])
 }
 for(const seen of byVenue)assert.equal(seen.size,792)
})

test('The panel gives each hero every seat once at each venue and never drafts a duplicate',()=>{
 assert.equal(heroes.length,84)
 assert.equal(new Set(heroes.slice(72).map(h=>h.mark.op)).size,12)
 const seen=venues.map(()=>heroes.map(()=>new Set()))
 for(let k=0;k<4*panelSize;k++){
  const table=panelTable('fairness',k)
  assert.equal(new Set(table).size,8)
  table.forEach((id,i)=>seen[k%venues.length][id].add(i))
 }
 for(const venue of seen)for(const seats of venue)assert.equal(seats.size,8)
})

test('Welcome stacks host and hero rewards only on the first play of each non-neutral type',()=>{
 const {g,p,unit}=table(83)
 const host=unit(300)
 p.board=[host]
 for(const [id,first] of [[217,false],[252,true],[253,false],[276,true],[0,true]]){
  const c=unit(id),{a,h}=c
  p.hand.push(c)
  assert(play(g,p,0),String(id))
  const leader=heroes[p.hero].mark,guest=units[host.id].mark
  const times=Number(first),hostTimes=Number(first&&id!==0)
  assert.equal(c.a,a+times*leader.a+hostTimes*guest.a)
  assert.equal(c.h,h+times*leader.h+hostTimes*guest.h)
 }
})

test('Golden Hatch queues twice as many eggs, including deaths of the source and its offspring',()=>{
 for(const gold of [false,true]){
  const {p,unit}=table(81)
  const foe=seat(1,0,213)
  p.board=[unit(252,gold)]
  foe.board=[{...blankMinion(217,1000001),a:100,h:500}]
  const battle=fight({sides:[p,foe].map(enlist),seed:15},true)
  assert.equal(battle.seq.filter(x=>x.op==='hatch').length,
   heroes[p.hero].mark.n+units[252].mark.n*(gold?2:1))
  assert.equal(battle.halted,false)
 }
})

test('Rally stacks simultaneous bonuses, doubles golden stats and respects each source’s charges',()=>{
 const {p,unit}=table(82)
 const foe=seat(1,0,213)
 p.board=[{...unit(276,true),a:1,h:500}]
 foe.board=[{...blankMinion(217,1000001),a:30,h:500}]
 const battle=fight({sides:[p,foe].map(enlist),seed:15},true)
 const cheers=battle.seq.filter(x=>x.op==='rally')
 const {mark:h}=heroes[p.hero],{mark:u}=units[276]
 assert.equal(cheers.length,Math.max(h.charges,u.charges))
 for(const [i,x] of cheers.entries()){
  const expected=key=>Number(i<h.charges)*h[key]+Number(i<u.charges)*u[key]*2
  assert.equal(x.deltas[0].a,expected('a'))
  assert.equal(x.deltas[0].h,expected('h'))
 }
})
