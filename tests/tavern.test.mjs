import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as t from '../src/logic/tavern.js'
import {blankMinion,spellCard} from '../src/logic/common.js'
function table(hero=8,venue=0){
 const p=t.seat(0,hero,1804)
 const g={round:1,pool:t.makePool([0,1,2,3,4]),notes:[],venue}
 t.recruitStart(g,p)
 const add=(id,pos='hand',gold=false)=>{
   const c=blankMinion(id,p.serial++,gold)
   p[pos].push(c)
   return c
 }
 const spell=id=>p.hand.push(spellCard(id,p.serial++))
 const shop=(ids,s=5)=>t.setShop(g,p,ids,s)
 const next=()=>{g.round++;t.recruitEnd(g,p);t.recruitStart(g,p)}
 return {p,g,add,spell,shop,next}
}
test('Buy to hand, deploy, sell then roll. Bad indices leave the UI alone',()=>{
 const {p,g,shop}=table()
 shop([24,0,5])
 assert.equal(p.gold,3)
 assert(t.buy(g,p,0));assert.equal(p.gold,0)
 assert.equal(p.board.length,0)
 assert.equal(p.hand[0].id,24)
 assert.equal(t.roll(g,p),false)
 assert(t.play(g,p,0))
 assert.equal(p.board[0].k,'S')
 assert.equal(t.move(g,p,-1,0),false)
 assert(t.sell(g,p,0));assert.equal(p.gold,1)
 assert(t.roll(g,p));assert.equal(p.gold,0)
 assert.equal(p.hand.length+p.board.length,0)
})
test('Seven units and ten cards. A legal triple may clear a full hand.',()=>{
 const {p,g,add,shop}=table()
 for(let i=0;i<7;i++)add(i,'board')
 for(let i=0;i<9;i++)add(8+i)
 const last=add(1)
 shop([1,2,24])
 assert(!t.play(g,p,0))
 assert(!t.buy(g,p,1))
 assert(t.buy(g,p,0))
 assert.equal(p.hand.length,10)
 assert.equal(p.board.length,6)
 assert(!p.hand.includes(last))
 assert(p.hand.at(-1).gold)
 assert(t.play(g,p,9,3,p.board[0].uid));assert.equal(p.board[3].id,1)
})
test('Elapsed discount, on-level inventory, freeze holes, single thaw and free cancellation',()=>{
 const {p,g,shop,next}=table()
 shop([1,2,3])
 t.buy(g,p,0);t.freeze(g,p)
 const ids=p.shop.map(c=>c.uid)
 next()
 assert.equal(p.gold,4);assert.equal(p.upgrade,4)
 assert(!p.frozen)
 assert.equal(p.shop.length,4);assert(ids.every(id=>p.shop.some(c=>c.uid===id)))
 const copy=structuredClone(p.shop)
 assert(t.level(g,p));assert.equal(p.gold,0);assert.deepEqual(p.shop,copy)
 assert(t.freeze(g,p));next()
 assert.equal(p.shop.length,5)
 assert.equal(p.upgrade,6)
 assert(t.freeze(g,p));assert(t.freeze(g,p));assert.equal(p.gold,5)
 assert(t.freeze(g,p));assert(t.roll(g,p));assert(!p.frozen);assert.equal(p.gold,4)
})
test('Triple keeps enchants and keywords and pays once at deployment Tier',()=>{
 const {p,g,add,shop,next}=table()
 const a=add(1,'board'),b=add(1)
 a.a+=6;a.k+='X';b.h+=8;b.k+='R'
 shop([1,2,3]);assert(t.buy(g,p,0))
 const c=p.hand[0];assert.deepEqual([c.a,c.h,[...c.k].sort().join(''),c.gold],[8,14,'RX',true])
 assert.equal(p.pending.length,0)
 next();t.level(g,p);assert(t.play(g,p,0))
 assert.equal(p.pending[0].tier,3)
 assert.equal(new Set(p.pending[0].options.map(c=>c.id)).size,3)
 assert(!t.roll(g,p));assert(!t.sell(g,p,0));assert(t.choose(g,p,1))
 assert.equal(p.hand.length,1)
 t.sell(g,p,0)
 const x=add(17,'hand',true);x.claimed=true;t.play(g,p,1);assert.equal(p.pending.length,0)
})
test('Selection is transactional. Untargetable Battlecry minions are still playable.',()=>{
 const {p,g,add,spell}=table()
 add(1);assert(t.play(g,p,0))
 add(1)
 const snapshot=structuredClone(p)
 assert(!t.play(g,p,0))
 assert(!t.play(g,p,0,1,12345))
 assert.deepEqual(p,snapshot)
 assert(t.play(g,p,0,1,p.board[0].uid));assert.equal(p.board[0].a,3)
 spell(0);assert(!t.play(g,p,0));assert(t.play(g,p,0,0,p.board[1].uid))
 assert.equal(p.board[1].a,3)
 spell(26);assert(t.play(g,p,0,0,p.board[1].uid));assert.equal(p.hand[0].a,3)
})
test('Freeze is free but the first-freeze buff has no toggle exploit',()=>{
 const {p,g,shop}=table(42)
 shop([1,3,4])
 const a=p.shop[0].a
 for(let i=0;i<5;i++)t.freeze(g,p)
 assert.equal(p.shop[0].a,a+1)
})
test('Shop growth persists. Devour returns the exact stock to the pool.',()=>{
 const {p,g,add,shop}=table()
 add(148);t.play(g,p,0);assert.equal(p.shopA,1)
 t.roll(g,p);assert(p.shop.every(c=>c.kind==='s'||c.h>1))
 shop([24])
 const n=g.pool[24]
 add(120);t.play(g,p,0)
 assert.equal(g.pool[24],n+1);assert.equal(p.shop.length,1);assert.equal(p.board[1].a,4)
})
test('Drafts reserve real pool copies. Releasing a slot restores total count.',()=>{
 const {p,g,shop}=table(2)
 shop([24,0,1]);t.ability(g,p)
 assert.equal(p.pending.length,1)
 t.choose(g,p,1);t.releaseAll(g,p)
 assert.deepEqual(g.pool,t.makePool([0,1,2,3,4]))
})
test('All five optional night rules run without a separate currency',()=>{
 for(const v of [1,2,3,4,5]){
   const {p,g,next}=table(8,v)
   while(g.round<8){
    if(v===1&&g.round===5){
     assert.equal(p.pending[0].kind,'power')
     t.choose(g,p,1)
     assert.equal(p.powers.length,2)
    }
    if(v===2&&g.round===4){
     assert.equal(p.market.length,3)
     assert(t.market(g,p,2));assert.equal(p.gold,4);assert(!t.market(g,p,1))
    }
    if(v===3&&g.round%3===0){
     assert(p.pending[0]);t.choose(g,p,0)
    }
    if(v===4&&g.round===2){t.level(g,p);assert.equal(p.hand[0].kind,'s')}
    if(v===5&&g.round===7)assert.equal(t.rollPrice(p),0)
    next()
   }
 }
})
