import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recruit} from '../src/logic/ai.js'
import {enlist,fight} from '../src/logic/combat.js'
import {context,unit} from '../src/logic/ai/evaluate.js'
import {blankMinion,spellCard,heroCard,units,heroes} from '../src/logic/common.js'
import {seat,makePool,setShop,recruitStart,recruitEnd} from '../src/logic/tavern.js'
import {receiver} from '../src/logic/specialties.js'

function table(ids,hero=17){
 const tribes=[0,1,3,10,12],p=seat(1,hero,787)
 const g={round:8,venue:0,difficulty:2,pool:makePool(tribes),tribes,scout:{}}
 recruitStart(g,p)
 p.tier=6;p.gold=0;p.opponent=2
 const card=id=>blankMinion(id,p.serial++)
 const spell=id=>spellCard(id,p.serial++)
 p.board=ids.map(card)
 setShop(g,p,[])
 const find=id=>p.board.find(c=>c.id===id)
 const evaluate=()=>context(g,p,2)
 const scout=foe=>g.scout[2]={board:foe.map(card)}
 const run=()=>recruit(g,p)
 return {p,g,card,spell,find,evaluate,scout,run}
}

test('A Circuit chain, including the hero, reaches one shielded cleaver',()=>{
 const {p,run,find}=table([25,30,43,217],73)
 run()
 for(const host of [p.powers[0],find(25),find(30)]){
  assert.equal(receiver(p.board,p.board.indexOf(host)),find(43))
 }
})

test('Graft places a high tier donor and a cleaver around the host',()=>{
 const {g,p,find,run}=table([217,112,236,43])
 run()
 const i=p.board.indexOf(find(112))
 assert.equal(p.board[i-1],find(236))
 assert.equal(p.board[i+1],find(43))
 assert(recruitEnd(g,p))
 assert.equal(find(43).a,units[43].a+units[112].mark.cap+2)
})

test('Dues banks the last coin for a neighbor and still spends on a better offer',()=>{
 for(const spell of [0,9]){
  const {g,p,find,run}=table([217,138,43])
  p.gold=1
  setShop(g,p,[],spell)
  run()
  assert.equal(p.gold,Number(spell===0))
  if(!spell){
   assert.equal(p.board[p.board.indexOf(find(138))+1],find(43))
   assert(recruitEnd(g,p))
   assert.equal(find(43).a,units[43].a+units[138].mark.otherA)
  }else assert.equal(p.bank,2)
 }
})

test('Crystallize freezes a weak offer and allows the tavern to apply the buff',()=>{
 for(const hero of [17,78]){
  const {p,g,run}=table([43],hero)
  setShop(g,p,[1])
  const target=p.shop[0]
  run()
  assert.equal(p.frozen,hero===78)
  assert.equal(target.a,units[1].a)
  assert(recruitEnd(g,p))
  assert.equal(target.a,units[1].a+(hero===78?heroes[78].mark.n:0))
 }
})

test('Tides sends the next cast to a suitable edge and stops after four',()=>{
 for(const casts of [0,1,3,4]){
  const {p,run,find,spell,evaluate}=table([217,43,221],79)
  p.turnCasts=p.casts=casts
  p.hand.push(spell(72))
  const e=heroes[79].mark
  assert.equal(evaluate().wave,casts>=4?0:casts%2?e.h:e.a)
  run()
  assert.equal(find(43).a,units[43].a+(casts===0?e.a:0))
  assert.equal(find(43).h,units[43].h+(casts%2?e.h:0))
  assert.equal(p.turnCasts,casts+1)
 }
})

test('Only visible Taunt order changes the value of holding three spells for Firetrail',()=>{
 for(const hero of [17,75])for(const front of [true,false]){
  const {p,g,run,scout,spell}=table(hero===75?[217]:[217,85],hero)
  const line=[221,3,3,3]
  scout(front?line:line.reverse())
  const trap=()=>assert.fail('private information accessed')
  for(const key of ['players','pool','seed','rng'])Object.defineProperty(g,key,{get:trap})
  Object.defineProperty(g.scout[2],'hand',{get:trap})
  Object.defineProperty(p,'rng',{get:trap})
  p.hand=[spell(73),spell(73),spell(73)]
  run()
  assert.equal(p.hand.length,front?3:0)
 }
})

test('Welcome plays a host first, respects fresh types and skips neutral arrivals',()=>{
 const {p,run,card,find}=table([217])
 p.hand=[card(3),card(304)]
 run()
 assert.equal(find(3).a,units[3].a+units[304].mark.a)
 assert.equal(find(304).a,units[304].a)
 for(const greeted of [0,1]){
  const state=table([217,43,312])
  state.p.greeted=greeted
  state.p.gold=3
  setShop(state.g,state.p,[216,3])
  state.run()
  assert(state.find(greeted?216:3))
 }
})

test('Slip covers a taunt with a shield, Soul Catch waits, earlier eggs are stronger',()=>{
 const slip=table([217,194,43])
 slip.run()
 assert.equal(slip.p.board[slip.p.board.indexOf(slip.find(194))+1],slip.find(43))
 const soul=table([68,217,24])
 soul.run()
 assert.equal(soul.p.board.at(-1),soul.find(68))
 const hatch=table([217,255,275,268])
 hatch.run()
 assert.deepEqual(hatch.p.board.map(c=>units[c.id].mark?.id).filter(Boolean),[327,326,324])
})

test('Hunt, Rally and spawn support react to wound sources, attack and eggs',()=>{
 const {p,card,evaluate,scout}=table([217,217])
 const value=id=>unit(evaluate(),card(id))
 const hunt=value(10),spawn=value(7)
 p.board[1]=card(88)
 assert(value(10)>hunt)
 p.board[1]=card(261)
 assert(value(7)>spawn)
 scout([277])
 const rally=value(293)
 scout([236])
 assert(value(293)>rally)
})

test('Second powers and simultaneous marks share the normal choice and casting path',()=>{
 const {p,card,spell,run}=table([217,43])
 p.pending.push({kind:'power',options:[heroCard(79,1)]},{kind:'discover',options:[card(172)]})
 p.hand.push(spell(72))
 run()
 assert.equal(p.pending.length,0)
 assert.equal(p.powers[1].id,79)
 assert.equal(p.board.find(o=>o.id===43).a,units[43].a+heroes[79].mark.a+units[172].mark.a)
})

test('A public shielded Taunt leads the expert to strip Shield before committing Venom',()=>{
 const {p,g,run,scout,find}=table([217,43,24])
 find(24).k+='V'
 scout([221])
 Object.assign(g.scout[2].board[0],{k:'ST',h:70})
 run()
 assert.deepEqual(p.board.map(c=>c.id),[217,24,43])
})

test('Welcome counts the hero meter and uses both adjacent slots on a new arrival',()=>{
 const {p,find,run,card,evaluate}=table([312,43],83)
 p.meters[-8]=heroes[83].mark.charges
 assert.equal(evaluate().greets,units[312].mark.a*2)
 p.hand=[card(3)]
 run()
 assert.equal(find(43).a,units[43].a+units[312].mark.a)
 assert.equal(find(3).a,units[3].a+units[312].mark.a)
})

test('A free repeat uses a live end effect instead of a Graft at the edge',()=>{
 const {p,run,find}=table([117,217,83],57)
 run()
 assert.equal(p.stats.powers,1)
 assert.equal(find(117).a,units[117].a+units[83].rules[0].a)
})

test('An affordable triple survives a competing upgrade and a random meal',()=>{
 const {p,g,run,spell}=table([217,217,43])
 p.tier=4;p.gold=p.upgrade=3
 p.hand=[spell(15)]
 setShop(g,p,[217,216])
 run()
 assert.equal(p.stats.triple,1)
 assert.equal(p.stats.discover,1)
 assert(p.board.some(c=>c.id===217&&c.gold))
})

test('A held card must not make a trained copy overwrite 80/80 with 3/3',()=>{
 for(const difficulty of [1,2]){
  const {g,p,find,spell,run}=table([217,197],78)
  g.difficulty=difficulty
  Object.assign(find(197),{a:80,h:80})
  p.hand=[spell(25)]
  const foe=seat(2,78,123)
  foe.board=[{...blankMinion(217,foe.serial++),a:9,h:9}]
  const battle=()=>fight({sides:[enlist(p),enlist(foe)],seed:123}).winner
  assert.equal(battle(),1)
  run()
  assert.equal(p.hand.length,1)
  assert.equal(p.board[0],find(197))
  assert.equal(battle(),0)
 }
})

test('A profitable overwrite requires a held card, an additive mirror can use a smaller donor',()=>{
 for(const held of [false,true]){
  const {p,find,spell,run}=table([217,197])
  Object.assign(find(217),{a:60,h:60})
  Object.assign(find(197),{a:10,h:10,k:'X'})
  if(held)p.hand=[spell(25)]
  run()
  assert.equal(p.board[0],find(held?217:197))
 }
 const {p,run,find}=table([95,217])
 Object.assign(find(95),{a:80,h:80,k:'X'})
 Object.assign(find(217),{a:26,h:26})
 run()
 assert.equal(p.board[0],find(217))
})

function crowded(size,hero=17){
 const state=table([43,24,25,26,27,28,29],hero)
 const {p,card}=state
 for(const c of p.board)c.a=c.h=100
 p.hand=[217,0,1,2,3,4,72,73,74,75].slice(0,size).map(card)
 return state
}

test('A free pair that would sit below the replacement threshold leaves trading space',()=>{
 for(const n of [8,9]){
  const {g,p,run}=crowded(n)
  setShop(g,p,[217])
  p.gift=1
  run()
  assert.equal(p.stats.bought,0)
  assert.equal(p.hand.length,n)
  assert.equal(p.stats.sold,0)
 }
})

test('A locked hand preserves a strong board and avoids futile refreshes',()=>{
 const {g,p,run}=crowded(10)
 p.gold=10
 setShop(g,p,[217,1,3])
 run()
 assert.equal(p.stats.rolled,0)
 assert.equal(p.stats.sold,0)
 assert.equal(p.stats.bought,0)
 assert(p.board.every(c=>c.a===100&&c.h===100))
})

test('A full hand can still buy a third copy, or trade a close substitute into a weak slot',()=>{
 const triple=crowded(10)
 triple.p.hand[9]=triple.card(217)
 triple.p.gold=3
 setShop(triple.g,triple.p,[217])
 triple.run()
 assert.equal(triple.p.stats.triple,1)
 assert.equal(triple.p.stats.discover,1)
 const {p,find,spell,card,run}=crowded(10)
 Object.assign(find(25),{id:217,a:3,h:3})
 p.hand=[card(0),...Array.from({length:9},()=>spell(25))]
 run()
 assert.equal(p.hand.length,9)
 assert.equal(p.stats.sold,1)
 assert(find(0))
})

test('An overfull delivery waits for a normal spell to open a second slot',()=>{
 const {p,g,run,spell}=crowded(8)
 p.hand.push(spell(22),spell(73))
 setShop(g,p,[216,218])
 run()
 assert.equal(p.stats.spells,2)
 assert(p.hand.some(o=>o.kind==='u'&&o.id===216))
 assert(p.hand.some(o=>o.kind==='u'&&o.id===218))
})

test('A full board with eight cards skips a random minion power and an unusable upgrade coupon',()=>{
 const {p,g,run}=crowded(8,61)
 p.gold=2
 setShop(g,p,[],25)
 run()
 assert.equal(p.stats.powers,0)
 assert(!p.hand.some(o=>o.kind==='s'&&o.id===25))
})

test('A two-card meal holds a pair of cheap spells but spends a stranded single',()=>{
 for(const n of [1,2]){
  const {p,g,run,spell,find}=table([127])
  p.hand=Array.from({length:n},()=>spell(73))
  setShop(g,p,[43])
  run()
  assert.equal(p.hand.length,n===1?0:2)
  assert(recruitEnd(g,p))
  assert.equal(p.stats.meals,Number(n===2))
  assert(find(127).a>units[127].a)
 }
})
