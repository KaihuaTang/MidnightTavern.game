// Minimal public positions that explain all twelve types. No UI fixtures.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as g from '../src/logic/game.js'
import {markWords,bands} from '../src/data/marks.js'
import {describe,lexicon} from '../src/data/text.js'
import {Archive} from '../src/archive.js'

const u=(id,a,h,k,gold=false)=>{const c=g.blankMinion(id,0,gold)
 if(a!=null)c.a=a;if(h!=null)c.h=h;if(k!=null)c.k=k;return c}
const plain=(a=3,h=3,k='')=>u(217,a,h,k)
function duel(a,b,opts={}){
 const sides=[a,b].map((row,s)=>{
   const p=g.seat(s,opts.heroes?.[s]||0,33)
   p.board=row.map((o,i)=>({...o,uid:10*s+i+1}))
   p.hand=Array(opts.hands?.[s]||0)
   return g.enlist(p)
 })
 const input={sides,seed:opts.seed??700,cap:10}
 const backup=structuredClone(input)
 const result=g.fight(input,true)
 const seq=result.seq
 assert.deepEqual(input,backup)
 assert.equal(result.halted,false)
 assert(seq.every(e=>e.boards.every(b=>b.length<=7)))
 assert.deepEqual({...result,seq:[]},g.fight(input))
 return {seq,result,hits:seq.filter(e=>e.type==='hit'),marks:k=>seq.filter(e=>e.op===k)}
}
function bar(board,hero=0){
 const match={round:3,venue:0,pool:g.makePool([0,1,2,4,6]),notes:[]},p=g.seat(0,hero,7)
 const next=(id,gold)=>g.blankMinion(id,p.serial++,gold)
 p.board=board.map(x=>Array.isArray(x)?next(...x):next(x))
 const arrive=id=>{
    const c=next(id);p.hand.push(c)
    assert(g.play(match,p,p.hand.length-1,p.board.length,g.targets(p,c)[0]?.uid));return c
 }
 const cast=id=>{
    const c=g.spellCard(id,p.serial++);p.hand.push(c)
    assert(g.play(match,p,p.hand.length-1,p.board.length,g.targets(p,c)[0]?.uid));return c
 }
 g.recruitStart(match,p)
 return {p,match,arrive,cast,end:()=>g.recruitEnd(match,p),start:()=>{match.round++;g.recruitStart(match,p)}}
}
const stats=c=>[c.a,c.h]
test('Twelve types, each with 4 recruits per Tier and an opening-to-finale signature',()=>{
 assert.equal(Object.keys(markWords).length,12)
 const titles=new Set()
 for(const i of g.types){
    const all=g.units.filter(o=>!o.token&&o.tribe===i)
    assert.equal(all.length,24)
    for(let j=1;j<=6;j++){
       const members=all.filter(c=>c.tier===j)
       assert.equal(members.length,4)
       assert(members.some(d=>d.mark?.op===bands[i]),bands[i]+' / '+j)
       for(const d of members){
         if(!d.mark)continue
         titles.add(d.mark.op)
         assert(lexicon(d).includes(d.mark.op))
         for(const l of [0,1])assert(describe(d,l).includes(g.words[d.mark.op][l]))
       }
    }
 }
 assert.equal(titles.size,12)
 assert.deepEqual([...new Set(g.heroes.slice(72).map(h=>h.mark.op))].sort(),[...titles].sort())
 assert(g.units.filter(d=>d.mark).length>=156)
})
test('Hunt only wounds legal targets. A blocked wound earns nothing and the strike bonus wears off.',()=>{
 const path=duel([u(4,2,30,'D'),plain(),plain()],[plain(1,20,'T'),plain(1,30)])
 assert.deepEqual(path.hits.slice(0,2).map(e=>[e.to,e.hunt,e.impacts[0].d]),[[11,0,2],[11,g.units[4].mark.n,2+g.units[4].mark.n]])
 assert.equal(path.hits[1].boards[0][0].a,2)
 const guarded=duel([u(4,2,30,'D'),plain()],[plain(1,20,'ST')])
 assert.equal(guarded.hits[1].hunt,0)
 assert(!guarded.hits[0].boards[1][0].wounded)
 const legal=duel([u(4,2,30,'D'),plain(),plain()],[plain(4,20,'T'),plain(1,30)],{heroes:[8,0]})
 assert.equal(legal.hits[0].to,11)
})
test('Circuit skips every consecutive conductor, stops once, and leaves unconnected bus silent',()=>{
 const {marks}=duel([u(25),u(28,null,null,null,true),plain(),u(25),plain()],[plain()])
 const buses=marks('circuit')
 assert.deepEqual(buses.map(e=>e.beam),[[1,2],[4]])
 assert.deepEqual(stats(buses[0].boards[0][2]),[6,10])
 assert.deepEqual(stats(buses[1].boards[0][4]),[4,4])
 assert.equal(duel(Array.from({length:7},()=>u(25)),[plain()]).marks('circuit').length,0)
})
test('Soul Catch sums actual excess after simultaneous Cleave, respects shields, no credit for Venom alone',()=>{
 const variant=k=>duel(Array.from({length:5},(_,i)=>plain(i===0?7:0,20,i===0?k:'')),[plain(1,3),plain(1,4,'T'),plain(1,1,'S'),u(48)])
 const {seq,marks}=variant('X')
 const first=marks('soul')[0]
 assert.equal(first.deltas[0].a,3)
 assert.equal(first.boards[1][3].caught,3)
 assert.equal(seq.findIndex(e=>e.type==='fall'),seq.indexOf(first)+1)
 const poison=duel([plain(1,1,'V'),plain(0),plain(0)],[plain(5,99,'T'),u(48)])
 assert.equal(poison.marks('soul').length,0)
})
test('Slip resolves exactly once. Firetrail starts at the new target and respects a three-slot limit.',()=>{
 const row=[u(200,2,18,'T'),u(194,3,13,''),plain(2,12),plain(2,12),plain(2,12),plain(2,12)]
 const {hits,marks}=duel([u(76,3,90,'D'),...Array.from({length:6},()=>plain())],row,{hands:[8,0]})
 assert.equal(marks('slip')[0].deltas[0].h,4)
 assert.equal(hits[0].to,12)
 assert.equal(hits[0].redirect,11)
 assert.equal(hits[0].boards[1][0].slipped,true)
 assert.equal(hits[0].boards[1][1].slipped,undefined)
 assert.deepEqual(hits[0].impacts.filter(x=>x.burn).map(x=>x.uid),[13,14,15])
 assert.equal(hits[1].to,11)
 assert.equal(hits[1].trail,0)
 assert.equal(duel([u(76),plain()],[plain()],{hands:[1,0]}).hits[0].trail,0)
 const scald=duel([u(76,1,16,'XV'),plain(),plain()],[plain(3,31,'ST'),plain(2,6)],{hands:[1,0]})
 assert.deepEqual(scald.hits[0].impacts.map(x=>x.d),[0,3,2])
 assert(!scald.hits[0].impacts.at(-1).venom)
})
test('Graft uses the donor Tier, doubles after the printed cap, requires both neighbors',()=>{
 const {p,end}=bar([236,[102,true],217])
 end()
 assert.deepEqual(stats(p.board[2]),[3,9])
 const missing=bar([102,217])
 missing.end()
 assert.deepEqual(stats(missing.p.board[1]),[3,3])
})
test('Dues locks the final balance once. A manual repeat cannot close the till early.',()=>{
 for(const n of [0,1,2]){
    const {p,end}=bar([125,217])
    p.gold=n;end()
    assert.deepEqual(p.board.map(stats),[[[5,4],[3,3]],[[3,3],[4,6]],[[3,3],[3,3]]][n])
 }
})
test('Crystallize pays at closing, only on a frozen offer. A Triple carries it with the physical copy.',()=>{
 const {p,match,end,start}=bar([148,217,217])
 g.setShop(match,p,[217,216],0)
 const card=p.shop[0]
 for(let i=0;i<11;i++)assert(g.freeze(match,p))
 assert.deepEqual(stats(card),[3,3])
 end()
 assert.deepEqual(stats(card),[6,6])
 assert.deepEqual(stats(p.shop[1]),[2,3])
 start()
 assert.equal(p.shop[0],card);assert(g.buy(match,p,0))
 assert(p.hand[0].gold);assert.deepEqual(stats(p.hand[0]),[9,9])
})
test('Tides reads the turn spell number, including coins, across mid-turn arrivals and moves',()=>{
 const {p,cast,arrive,end,start}=bar([217])
 cast(72)
 const u=arrive(172)
 cast(72);assert.deepEqual(stats(u),[3,5])
 cast(72);assert.deepEqual(stats(p.board[0]),[5,3])
 cast(72);cast(72);assert.deepEqual(stats(u),[3,7])
 assert.equal(p.turnCasts,5)
 end();start();assert.equal(p.turnCasts,0)
 cast(72);assert.deepEqual(stats(p.board[0]),[7,3])
})
test('Hatch lays eggs before any casualties. They outlive the host and cannot steal a Reborn slot.',()=>{
 const full=[u(252,1,1,'R'),...Array.from({length:6},()=>plain(1,3))]
 const {seq,marks}=duel(full,[plain(20,40)])
 assert.equal(seq[0].eggs[0],1)
 const born=marks('hatch')[0]
 assert(seq.indexOf(born)>seq.findIndex(e=>e.type==='reborn'))
 assert.equal(born.boards[0].find(c=>c.uid===born.to).id,324)
 assert(seq.slice(0,seq.indexOf(born)).filter(e=>e.type==='fall').length>=2)
 const single=duel([u(252,3,1)],[plain(4,3)])
 assert.equal(single.result.winner,0)
 assert.equal(single.result.boards[0][0].id,324)
})
test('Rally locks relative Attack once for all supporters. No boost while retaliating or at parity.',()=>{
 const {hits,marks}=duel([plain(3,20,'D'),u(276),u(277)],[plain(4,80)])
 assert.equal(marks('rally').length,1)
 assert.deepEqual(marks('rally')[0].beam,[2,3])
 assert.equal(hits[0].impacts[0].d,6)
 assert.equal(duel([u(276,2,3),plain(0)],[plain(2,3)]).marks('rally').length,0)
})
test('Welcome counts first plays per type and turn, including before a host arrives. Neutral never counts.',()=>{
 const {p,arrive,end,start}=bar([304])
 const first=arrive(217),second=arrive(217)
 assert.deepEqual(stats(first),[3,3]);assert.deepEqual(stats(second),[3,3])
 assert.deepEqual(stats(arrive(24)),[3,2])
 assert.deepEqual(stats(arrive(24)),[2,1])
 assert.deepEqual(stats(arrive(252)),[3,2])
 end();start()
 assert.deepEqual(stats(arrive(252)),[3,2])
 assert.equal(p.greeted,1<<10)
})
test('Twelve leaders run in any lineup. No dormant type is required for a passive power.',()=>{
 const neutral=[plain(1,2),plain(2,14),plain(3,10)]
 for(let i=72;i<84;i++){
   const input={heroes:[i,0],hands:[2,0]}
   const front=i===80?[plain(1,20,'T'),...neutral.slice(1)]:neutral
   const {seq}=duel(front,[plain(8,30,'T'),plain(2,16)],input)
   const start=seq[0].boards[0]
   if([72,75,80].includes(i))assert.deepEqual(start[0].vow,[g.heroes[i].mark.op])
   if(i===74)assert.deepEqual(start[2].vow,['soul'])
   if([73,74,80,81,82].includes(i))assert(seq.some(e=>e.op===g.heroes[i].mark.op),String(i))
   if([76,77,78,79,83].includes(i)){
     const {p,match,arrive,cast,end}=bar([217,217],i)
     arrive(24);cast(72);p.gold=1
     assert(g.freeze(match,p));end()
     assert(match.notes.some(e=>e.op===g.heroes[i].mark.op)||i===79||i===83)
     if(i===79)assert.equal(p.board[0].a,6)
     if(i===83)assert.deepEqual(stats(p.board[2]),[3,2])
   }
 }
})
test('Archive v2 roundtrips all three new tribes, recruit counters, all tables and combat traces',()=>{
 const store=new Archive(null)
 const match=g.lobby({tribes:[1,7,10,11,12],hero:83,seed:'MT-TACTIC'})
 g.start(match)
 const p=match.players[0]
 p.greeted=1<<10|1<<12;p.turnCasts=p.casts=p.stats.spells=3
 assert.deepEqual(store.unpack(store.pack(match)).players[0],p)
 while(match.phase!=='end'){
   g.battle(match,true)
   const copy=store.unpack(store.pack(match))
   assert.deepEqual(g.replay(copy.last),g.replay(match.last))
   g.advance(match)
 }
 assert.equal(store.unpack(store.pack(match)).champion,match.champion)
})

