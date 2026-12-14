import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lobby,start,advance,battle,simulate,replay,order,damageCap,pairing} from '../src/logic/league.js'
import {units,heroes,spells} from '../src/logic/common.js'
import {makePool,owned,buy,play,choose} from '../src/logic/tavern.js'
import {describe,lexicon} from '../src/data/text.js'
import {words} from '../src/data/glossary.js'
export function audit(g){
 const total=g.pool.slice()
 assert.equal(g.players.length,8)
 const ids=new Set()
 for(const p of g.players){
   assert(p.gold>=0&&p.tier>=1&&p.tier<=6&&p.upgrade>=0)
   assert(p.hand.length<=10&&p.board.length<=7)
   assert(!p.shop.filter(c=>c.kind==='s').slice(1).length)
   for(const c of p.hand.concat(p.board))if(c.kind==='u'&&!c.gold)assert(owned(p,c.id).length<=2)
   for(const c of p.hand.concat(p.board,p.shop,...p.pending.map(q=>q.options))){
     if(c.kind==='h')continue
     assert(!ids.has(c.uid),'Duplicate runtime identity')
     ids.add(c.uid)
     if(c.kind==='s')continue
     assert(Number.isInteger(c.h)&&c.h>0&&Number.isInteger(c.a)&&c.a>=0)
     assert(!units[c.id].token)
     total[c.id]+=c.held
   }
 }
 assert.deepEqual(total,makePool(g.tribes))
 assert(g.pool.every(n=>Number.isInteger(n)&&n>=0))
}
test('Bilingual description coverage and complete gold effects',()=>{
 assert.equal(units.length,330)
 assert.equal(units.filter(d=>!d.token).length,312)
 assert.equal(heroes.length,84)
 assert.equal(spells.length,78)
 for(const list of [units,heroes,spells])for(const l of [0,1]){
   assert.equal(new Set(list.map(o=>o.name[l])).size,list.length)
   for(const d of list){
    for(const gold of d.kind==='u'?[false,true]:[false]){
     const text=describe(d,l,gold)
     assert(text.trim().length&&!/undefined|NaN|null|…/.test(text),text)
     assert(text.length<140,text)
    }
    for(const k of lexicon(d))assert(words[k][l])
   }
 }
})
test('Five types and four heroes on the menu. Eight different heroes in play.',()=>{
 const g=lobby({seed:'A',hero:31})
 assert.equal(g.choices[0],31);assert.equal(new Set(g.choices).size,4)
 assert.equal(new Set(g.tribes).size,5)
 assert(!start(g,199));assert.equal(g.phase,'draft')
 assert(start(g));assert(!start(g));assert.equal(new Set(g.players.map(p=>p.hero)).size,8)
 assert.equal(g.pairs.length,4);assert.equal(new Set(g.pairs.flat()).size,8)
 audit(g)
})
test('Protection ends with four. No repeat within the first four rotations.',()=>{
 assert.deepEqual([1,4,8].map(r=>damageCap(r,8)),[5,10,15]);assert.equal(damageCap(2,4),99)
 for(let i=0;i<20;i++){
   const g=lobby({seed:'RR-'+i});start(g)
   for(let r=1;r<=4;r++){
     if(r>1)g.pairs=pairing(g)
     for(const [a,b] of g.pairs){
       assert(!g.players[a].recent.includes(b))
       g.players[a].recent.unshift(b);g.players[b].recent.unshift(a)
     }
   }
 }
})
test('Identical seeds survive JSON transfer. Observed combat matches replay.',()=>{
 const g=lobby({seed:'24:00',venue:1,difficulty:0})
 start(g);const p=g.players[0]
 buy(g,p,0);play(g,p,0)
 let restored=JSON.parse(JSON.stringify(g))
 const a=battle(g),b=battle(restored)
 assert.deepEqual(a,b);assert.deepEqual(replay(g.last),a)
 assert(!battle(g))
 advance(g);advance(restored)
 assert.deepEqual(JSON.parse(JSON.stringify(g)),JSON.parse(JSON.stringify(restored)))
})
test('A player leaving their board empty still sees the last survivor. Watching does not change the pairs.',()=>{
 for(let i=0;i<3;i++){
  const g=lobby({seed:'spectator'+i,venue:i});start(g)
  while(!g.players[0].place){
   while(g.players[0].pending.length)choose(g,g.players[0],0)
   battle(g)
   if(!g.players[0].place)advance(g)
  }
  const copy=structuredClone(g)
  advance(g)
  while(copy.phase!=='end')advance(copy,true)
  assert.equal(g.phase,'end')
  assert.equal(copy.champion,g.champion)
  assert.deepEqual(g.players.map(p=>p.place),copy.players.map(p=>p.place))
  assert.deepEqual(g.tape,copy.tape)
  assert.equal(order(g)[0].place,1)
 }
})
test('All venue formats conserve stock across recruitment, trades, triples, elimination and ghost fights',()=>{
 let ghosts=0,triple=0
 for(let i=0;i<36;i++){
   const g=simulate({seed:'AUDIT-'+i,venue:i%6,difficulty:Math.floor(i/6)%3,onRound(g){
     audit(g)
     const ids=g.pairs.flat()
     assert.equal(ids.length,new Set(ids).size)
     if(ids.includes(-1))ghosts++
     for(const m of g.last.clashes)assert(!m.halted)
   }})
   assert(g.players[g.champion].hp>0);assert.equal(g.phase,'end')
   assert.equal(g.players.filter(p=>p.hp>0).length,1)
   assert.deepEqual(order(g).map(p=>p.place),[1,2,3,4,5,6,7,8])
   for(const p of g.players)triple+=p.stats.triple
 }
 assert(ghosts>0&&triple>0)
})


test('Track actual hero damage without credit for hitting a ghost or overkill',()=>{
 let ghostWins=0,overkill=0
 for(let n=0;n<13;n++){
  const g=lobby({seed:'DAMAGE-'+n,venue:n%6})
  start(g)
  const actual=Array(8).fill(0)
  while(g.phase==='shop'){
   battle(g,true)
   for(const {ids,winner,dmg,input} of g.last.clashes){
    if(winner<0)continue
    if(ids[1-winner]===-1){ghostWins++;continue}
    if(ids[winner]===-1)continue
    const loser=input.sides[1-winner],hp=loser.armor+loser.hp
    if(hp<dmg)overkill++
    actual[ids[winner]]+=Math.min(hp,dmg)
   }
   assert.deepEqual(g.players.map(p=>p.stats.damage),actual)
   if(g.champion!==-1)break
   advance(g,true)
  }
  for(const p of g.players){
   const {wins,losses,ties}=p.stats
   assert.equal(wins+losses+ties,p.eliminated||g.round)
  }
 }
 assert(ghostWins>0&&overkill>0)
})

