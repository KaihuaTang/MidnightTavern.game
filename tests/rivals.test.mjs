import {test} from 'node:test'
import assert from 'node:assert/strict'
import {draft,recruit} from '../src/logic/ai.js'
import {blankMinion,heroCard,spellCard,units,heroes} from '../src/logic/common.js'
import {seat,makePool,setShop,recruitStart} from '../src/logic/tavern.js'
import {simulate} from '../src/logic/league.js'

function table(hero=17,venue=0){
 const tribes=[0,1,5,7,8]
 const g={round:1,difficulty:2,venue,tribes,pool:makePool(tribes),scout:{}}
 const p=seat(2,hero,707)
 p.opponent=3
 recruitStart(g,p)
 const unit=id=>blankMinion(id,p.serial++)
 const spell=id=>spellCard(id,p.serial++)
 const set=(ids,gold,stock=[],magic)=>{
   p.board=ids.map(unit)
   p.gold=gold
   setShop(g,p,stock,magic)
 }
 return {g,p,set,unit,spell}
}
test('Draft uses only public setup. Recruitment does not consult another seat or predict rolls.',()=>{
 const {g,p,set}=table()
 set([],3,[217,216,2],9)
 const hidden=()=>assert.fail('hidden data accessed')
 for(const key of ['players','mix','seed','choices','rng'])Object.defineProperty(g,key,{get:hidden})
 Object.defineProperty(g.scout,1,{get:hidden})
 Object.defineProperty(p,'rng',{get:hidden})
 for(let i=0;i<7;i++){
  const choices=[i,i+15,i+28,i+57]
  const pick=draft(g,choices,2,i,917)
  assert(choices.includes(pick))
  assert.equal(pick,draft(g,choices,2,i,917))
 }
 recruit(g,p)
 assert.equal(p.board.length,1)
 assert.equal(p.gold,0)
})
test('An affordable triple is bought. Without funds, protect a third copy even with a free roll.',()=>{
 for(const gold of [0,3]){
  const {g,p,set}=table()
  set([217,217],gold,[217,2,24])
  if(!gold)p.free=1
  recruit(g,p)
  assert.equal(p.stats.triple,Number(gold>0))
  assert.equal(p.pending.length,0)
  if(gold){
   assert.equal(p.stats.discover,1)
   assert(p.board.some(c=>c.id===217&&c.gold))
  }else{
   assert(p.frozen)
   assert.equal(p.stats.rolled,0)
  }
 }
})
test('A pending second power and discoveries are resolved before any purchases',()=>{
 const {g,p,set,unit}=table(17,1)
 set([217],0)
 p.pending.push({kind:'power',options:[36,16,22].map(i=>heroCard(i,1))},{kind:'discover',options:[7,41,127].map(unit)})
 recruit(g,p)
 assert.equal(p.powers.length,2)
 assert.equal(p.board.length,2)
 assert.equal(p.pending.length,0)
})
test('Full board keeps invested units over a weak card. Formation links a mirror to the largest unit.',()=>{
 const {g,p,set,unit}=table()
 set([95,217,24,50,3,36,44],0,[216])
 p.hand.push(unit(1))
 for(const c of p.board){c.a=30;c.h=30}
 const best=p.board[4]
 best.a=150;best.h=150
 recruit(g,p)
 assert.equal(p.stats.sold,0)
 assert.equal(p.board[p.board.findIndex(c=>c.id===95)-1],best)
})
test('Targeted buffs and market choices can be used in one turn',()=>{
 const {g,p,set,spell}=table(17,2)
 set([217,43,221],2)
 p.market=[61,63,66].map(spell)
 p.hand.push(spell(73))
 recruit(g,p)
 assert.equal(p.market.length,0)
 assert.equal(p.stats.spells,2)
 assert(p.board.find(c=>c.id===43).a>units[43].a)
})
test('Every venue and difficulty finishes deterministically with legal bounds',()=>{
 for(let venue=0;venue<6;venue++){
  const opts={venue,difficulty:venue%3,seed:'rivals-test-'+venue}
  const g=simulate({...opts,onRound:({players,round})=>{
   for(const p of players){
    assert(p.board.length<=7&&p.hand.length<=10&&p.gold>=0)
    if(round===1)assert(p.board.length)
   }
  }})
  assert.deepEqual(g.players.map(p=>p.place).sort(),[1,2,3,4,5,6,7,8])
  assert.deepEqual(g.players,simulate(opts).players)
 }
})
test('A Dragon holding several spells takes the hand bonus. A spell engine spends the same hand.',()=>{
 for(const engine of [90,188]){
  const {g,p,set,spell}=table()
  set([engine,79,93],0)
  if(engine===188)set([engine,7,24],0)
  p.hand.push(spell(73),spell(74),spell(75))
  recruit(g,p)
  assert.equal(p.hand.length,engine===90?3:0)
 }
})
test('Every recruit, spell and hero has a finite, bounded recruit turn',()=>{
 for(const {id:i,token} of units){
  if(token)continue
  const {g,p,set,unit,spell}=table(i%heroes.length,i%6)
  set([24,25,217,127,44],5,[1,2,3,4],i%60)
  p.hand.push(unit(i),spell(i%78))
  p.round=g.round=7
  p.tier=4
  p.upgrade=8
  recruit(g,p)
  assert.equal(p.pending.length,0)
  assert(p.gold>=0&&p.board.length<=7&&p.hand.length<=10)
  assert(p.board.every(c=>Number.isFinite(c.a)&&Number.isFinite(c.h)))
 }
})
