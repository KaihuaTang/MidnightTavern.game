import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blankMinion,spellCard,units} from '../src/logic/common.js'
import {seat,recruitStart,setShop,makePool} from '../src/logic/tavern.js'
import {recruit} from '../src/logic/ai.js'
import {context,impact} from '../src/logic/ai/evaluate.js'

function table(ids,hero=17,difficulty=2){
 const tribes=[1,4,5,7,8]
 const g={round:9,venue:0,difficulty,pool:makePool(tribes),tribes,scout:{}}
 const p=seat(1,hero,707)
 recruitStart(g,p)
 p.opponent=3;p.tier=6;p.gold=0
 const card=id=>blankMinion(id,p.serial++)
 const spell=id=>spellCard(id,p.serial++)
 p.board=ids.map(card)
 setShop(g,p,[])
 const find=id=>p.board.find(c=>c.id===id)
 const run=()=>recruit(g,p)
 return {p,g,card,spell,find,run}
}

test('Buffs to the front, both ends and both neighbors reach the intended carries before combat',()=>{
 for(const d of [1,2])for(const [id,amount] of [[32,6],[49,6],[69,5],[9,2]]){
   const {p,find,spell,run}=table([217,43,24,216,218],id===9?9:17,d)
   if(id===9)p.gold=1
   else p.hand=[spell(id)]
   run()
   assert.equal(find(43).a,units[43].a+amount)
   assert.equal(find(24).a,units[24].a+(id===32?0:amount))
   assert.equal(find(217).a,units[217].a)
 }
})

test('Tides and a two-sided cast listener share a move. A two-card Red Thread chooses the other card as center',()=>{
 const {p,find,spell,run}=table([190,217,24,43])
 p.hand=[spell(72)]
 run()
 assert.equal(find(43).a,units[43].a+units[190].mark.a+3)
 assert.equal(find(24).a,units[24].a+3)
 assert.equal(p.turnCasts,1)
 const pair=table([43,217])
 pair.p.hand=[pair.spell(69)]
 pair.run()
 assert.equal(pair.find(43).a,units[43].a+5)
})

test('An opening volley frees the expert to lead with Venom into a previously shielded Taunt',()=>{
 for(const volley of [false,true]){
   const {p,g,card,spell,find,run}=table([217,43,24])
   find(24).k+='V'
   g.scout[3]={board:[{...card(221),k:'ST',h:70}]}
   const hidden=()=>assert.fail('read hidden information')
   for(const k of ['players','rng','pool','seed'])Object.defineProperty(g,k,{get:hidden})
   Object.defineProperty(g.scout[3],'hand',{get:hidden})
   Object.defineProperty(p,'rng',{get:hidden})
   if(volley)p.hand=[spell(29)]
   run()
   assert.equal(p.board[0],find(volley?24:217))
 }
})

test('Two matching shop cards form a triple before a competing level, including a gift plus a discount',()=>{
 for(const d of [1,2])for(const gift of [0,1]){
  const {g,p,find,run}=table([217,24,216,218],17,d)
  p.tier=4
  p.gift=gift;p.discount=1;p.gold=p.upgrade=gift?2:5
  setShop(g,p,[217,43,217])
  run()
  assert.equal(p.stats.triple,1)
  assert.equal(p.stats.discover,1)
  assert(find(217)?.gold)
 }
})

test('Selling a trader at zero Gold can fund a purchase and pay two Tides. A plain card cannot',()=>{
 for(const d of [1,2])for(const seller of [217,226]){
  const {g,p,find,run}=table([seller,24],79,d)
  setShop(g,p,[43])
  run()
  assert.equal(p.stats.sold,Number(seller===226))
  assert.equal(p.stats.spells,seller===226?2:0)
  assert.equal(find(24).a,units[24].a+(seller===226?3:0))
  assert.equal(find(24).h,units[24].h+(seller===226?3:0))
  assert.equal(Boolean(find(43)),seller===226)
  assert.equal(p.gold,0)
 }
})

test('A visible improvement at two Gold can replace a trained seventh unit without touching a pair',()=>{
 for(const d of [1,2]){
  const {p,g,find,run}=table([217,217,218,216,220,221,222],17,d)
  for(const c of p.board)if(c.id!==217)c.a=c.h=c.id===218?14:30
  p.gold=2
  setShop(g,p,[43])
  Object.assign(p.shop[0],{a:25,h:25})
  run()
  assert.equal(p.board.filter(o=>o.id===217).length,2)
  assert.equal(p.stats.sold,1)
  assert.equal(find(218),undefined)
  assert(find(43))
 }
})

test('Play an ally listener before its trigger and let a late boardwide Battlecry cover both',()=>{
 for(const d of [1,2]){
  const {p,card,find,run}=table([217],17,d)
  p.hand=[card(117),card(97),card(216)]
  run()
  assert.equal(find(97).h,units[97].h+2+6)
  assert.equal(find(216).h,units[216].h+6)
 }
})

test('Spend one held Coin after buying a visible caster. It counts once even though it pays no price',()=>{
 const {g,p,find,spell,run}=table([217])
 p.hand=[spell(72)];p.gold=3;p.tier=2;p.upgrade=6
 setShop(g,p,[173])
 run()
 assert.equal(p.stats.bought,1)
 assert.equal(p.turnCasts,1)
 assert.equal(find(173).h,units[173].h+1)
})

test('A held invitation discovers at the new tavern tier when a level is already planned',()=>{
 for(const d of [1,2]){
  const {p,spell,run}=table([217,218,219,220],17,d)
  p.tier=3;p.gold=p.upgrade=2
  p.hand=[spell(36)]
  run()
  assert.equal(p.tier,4)
  assert.equal(p.stats.discover,1)
  assert(p.board.some(c=>units[c.id].tier===4))
 }
})

test('An active end echo remembers the large buff instead of a spare part',()=>{
 for(const d of [1,2]){
  const {p,spell,run}=table([187,217],17,d)
  p.hand=[spell(42),spell(73)]
  run()
  assert.equal(p.stats.spells,2)
  assert.equal(p.lastCast,42)
 }
})

test('Place the next-combat shield on a fresh recruit when the earlier target would be sold',()=>{
 const {p,g,find,run}=table([217,24,25,26,27,28,29],32)
 for(const c of p.board)if(c.id!==217)c.k='S'
 p.gold=3
 setShop(g,p,[216])
 Object.assign(p.shop[0],{a:50,h:50})
 run()
 assert.equal(p.stats.powers,1)
 assert.equal(p.ahead[0].uid,find(216).uid)
 assert.equal(find(217),undefined)
})

test('An exhausted refund or a sale that would eat the third copy leaves the triple frozen',()=>{
 for(const seller of [129,216])for(const spent of [false,true]){
  const {p,g,run}=table([217,217,seller],71)
  if(spent)p.meters[-8]=2
  p.gold=1
  setShop(g,p,[217])
  run()
  const safe=seller!==129&&!spent
  assert.equal(p.stats.triple,Number(safe))
  assert.equal(p.stats.sold,Number(safe))
  assert.equal(p.stats.meals,0)
  if(!safe)assert(p.frozen)
 }
})

test('Only the first of two purchases can consume a single discount',()=>{
 const {g,p,run}=table([217,24,216,218])
 p.tier=4;p.gold=p.upgrade=4;p.discount=1
 setShop(g,p,[217,217])
 run()
 assert.equal(p.tier,5)
 assert.equal(p.stats.bought,0)
 assert.equal(p.stats.triple,0)
})

test('A pending front Double Strike favors a shielded attacker over duplicating the keyword',()=>{
 const {p,find,run}=table([217,24,216],18)
 Object.assign(find(217),{k:'D',a:12,h:12})
 Object.assign(find(24),{a:10,h:10})
 run()
 assert.equal(p.ahead[0].action.key,'D')
 assert.equal(p.board[0],find(24))
})

test('At two Gold a shop voucher can secure a third copy without sacrificing a teammate',()=>{
 const {p,g,run}=table([217,217,216])
 p.gold=2
 setShop(g,p,[217],17)
 run()
 assert.equal(p.stats.sold,0)
 assert.equal(p.stats.bought,2)
 assert.equal(p.stats.spells,1)
 assert.equal(p.stats.triple,1)
})

test('A guaranteed copy power can complete a pair before a competing paid level',()=>{
 for(const hero of [1,19]){
  const {p,find,run}=table([217,217,216,218],hero)
  p.gold=p.upgrade=3;p.tier=4
  run()
  assert.equal(p.stats.triple,1)
  assert.equal(p.stats.powers,1)
  assert.equal(p.stats.discover,1)
  assert(find(217)?.gold)
 }
})

test('The prospective buyer is absent from the menu of its own Battlecry',()=>{
 const {p,g}=table([217])
 for(const ids of [[128],[128,217]]){
  setShop(g,p,ids)
  const dog=p.shop[0]
  dog.a=dog.h=50
  assert.equal(impact(context(g,p,2),units[128].rules[0],dog),ids.length===1?0:3)
 }
})
