import {test} from 'node:test'
import assert from 'node:assert/strict'
import {heroes,units,spells,seat,blankMinion,spellCard,makePool,releaseAll,receive,
  ability,play,choose,targets,recruitStart,recruitEnd,enlist,fight,award} from '../src/logic/game.js'
import {describe,ruleText} from '../src/data/text.js'
import {isFight} from '../src/data/rules.js'

test('Bilingual cards agree on numbers and trigger reset periods, including gold variants',()=>{
 const cards=[...units,...spells,...heroes]
 const amounts=text=>(text.match(/\d+/g)||[]).sort()
 assert.equal(cards.length,492)
 for(const c of cards)for(const gold of c.kind==='u'&&!c.token?[false,true]:[false]){
   const tag=c.kind+c.id+(gold?' gold':'')
   const zh=describe(c,0,gold),en=describe(c,1,gold)
   assert.match(zh,/\p{Script=Han}/u,tag)
   assert.match(en,/[a-z]/i,tag)
   assert.doesNotMatch(en,/\p{Script=Han}/u,tag)
   // A count such as "trigger twice" uses a digit in Chinese. A multiplier
   // such as "twice the stats" is written out in both languages.
   assert.deepEqual(amounts(zh.replace('最高六星','6').replace('最低一星','1')),
     amounts(en.replace(/twice(?=\.| \()/g,'2')),tag)
   for(const e of c.rules){
     if(!e.limit&&!e.every)continue
     const combat=isFight(e.when)
     assert.match(ruleText(e,0,gold,c.kind==='h'),combat?/每场战斗/:/每回合/,tag)
     assert.match(ruleText(e,1,gold,c.kind==='h'),combat?/\bcombat\b/:/\bturn\b/,tag)
   }
 }
})

function table(hero,seed=7){
 const p=seat(0,hero,seed)
 const g={pool:makePool([0,1,2,3,4]),venue:0,round:1,notes:[]}
 return {g,p,unit:id=>blankMinion(id,p.serial++),spell:id=>spellCard(id,p.serial++)}
}

test('Passenger Zero cannot force an eleventh card, but can still complete a Triple with room',()=>{
 for(const hand of [9,10]){
   const {g,p,unit,spell}=table(63)
   p.board=[0,0,1].map(unit)
   p.hand=Array.from({length:hand},()=>spell(72))
   assert(ability(g,p,0,p.board[2].uid))
   assert.equal(p.hand.length,10)
   assert.equal(p.stats.triple,hand===9?1:0)
   assert.equal(p.board.length,hand===9?0:3)
   releaseAll(g,p)
   assert.deepEqual(g.pool,makePool([0,1,2,3,4]))
 }
})

test('Fox Mask keeps its buff on the chosen minion even if the kin draw merges it',()=>{
 const {g,p,unit,spell}=table(0)
 g.pool.fill(0)
 g.pool[0]=1
 p.board=[0,217].map(unit)
 p.hand=[unit(0),spell(60)]
 const other=structuredClone(p.board[1])
 assert(play(g,p,1,2,p.board[0].uid))
 assert.deepEqual(p.board,[other])
 assert.equal(p.hand.length,1)
 const [gold]=p.hand
 assert.deepEqual([gold.id,gold.gold,gold.a,gold.h],[0,true,2*units[0].a+2,2*units[0].h+2])
})

test('Cyber Loong gives an extra Discover on only the first Triple each turn',()=>{
 const {g,p,unit}=table(62)
 for(g.round=1;g.round<=2;g.round++){
   recruitStart(g,p)
   for(const id of g.round===1?[0,1]:[2,3]){
     for(let j=0;j<3;j++)assert(receive(g,p,unit(id)))
     assert.equal(p.pending.length,id%2?0:1)
     if(p.pending.length){
       assert.equal(p.pending[0].tier,2)
       assert(choose(g,p,0))
     }
   }
 }
 assert.equal(p.stats.triple,4)
 assert.equal(p.stats.discover,2)
})

test('Bounty Hunter earns coins for its first surviving kill only, despite Double Strike',()=>{
 for(const gold of [false,true]){
   const a=seat(0,0,7),b=seat(1,0,8)
   a.board=[{...blankMinion(230,a.serial++,gold),k:'D',h:40}]
   b.board=[0,1,2].map(()=>blankMinion(217,b.serial++))
   const result=fight({sides:[enlist(a),enlist(b)],seed:3},true)
   assert.equal(result.winner,0)
   const kills=result.seq.filter(e=>e.type==='hit'&&e.side===0&&e.impacts[0].lethal)
   assert.equal(kills.length,2)
   assert.deepEqual(result.settle[0].spells,gold?[72,72]:[72])
 }
})

test('Every recruit, gold recruit, spell and power can resolve in a match and return its stock',()=>{
 const cards=[...units.filter(u=>!u.token),...spells,...heroes]
 for(const d of cards)for(const gold of d.kind==='u'?[false,true]:[false]){
   const tag=d.kind+d.id+(gold?' gold':'')
   const {p,g,unit,spell}=table(d.kind==='h'?d.id:0,32)
   const types=[0,1,2,3,4]
   if(d.tribe>4&&d.tribe!==9)types[3]=d.tribe
   g.pool=makePool(types)
   g.round=4
   p.tier=5
   p.upgrade=7
   p.lastCast=72
   // Include a pair, a Battlecry, an end-of-turn effect and a Shield.
   const pair=d.kind==='u'&&d.id===218?216:218
   p.board=[pair,pair,37,24].map(unit)
   recruitStart(g,p)
   while(p.pending.length)assert(choose(g,p,0),tag)
   if(d.kind==='h'){
     if(d.cost>=0){
       const uid=targets(p,p.powers[0])[0]?.uid
       assert(ability(g,p,0,uid),tag)
     }
   }else{
     const c=d.kind==='u'?blankMinion(d.id,p.serial++,gold):spell(d.id)
     p.hand.unshift(c)
     assert(play(g,p,0,1,targets(p,c)[0]?.uid),tag)
   }
   while(p.pending.length)assert(choose(g,p,0),tag)
   assert(recruitEnd(g,p),tag)
   const foe=seat(1,44,34)
   foe.board=[61,16,46,45,66,0,22].map(id=>blankMinion(id,foe.serial++))
   const f=fight({sides:[enlist(p),enlist(foe)],seed:33})
   assert(!f.halted,tag)
   assert(f.boards.every(b=>b.length<=7&&b.every(c=>c.h>0&&Number.isFinite(c.a))),tag)
   award(p,f.settle[0])
   assert(p.hand.length<=10,tag)
   releaseAll(g,p)
   assert.deepEqual(g.pool,makePool(types),tag)
 }
})
