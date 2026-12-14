import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Archive} from '../src/archive.js'
import {lobby,start,battle,advance,choose,blankMinion,heroCard,seat,enlist,fight,rand,pick,units,heroes,play,spellCard,freeze,recruitEnd,spells,targets,ability,hash} from '../src/logic/game.js'

function side(i,hero,ids){
 const p=seat(i,hero,99)
 p.board=ids.map(id=>blankMinion(id,p.serial++))
 return enlist(p)
}

test('Rally charges belong to each fight, as a primary or secondary power',()=>{
 for(const extra of [false,true]){
   const a=side(0,extra?78:82,[216,216]),b=side(1,78,[216])
   if(extra)a.powers.push(heroCard(82,1))
   for(const c of a.board)Object.assign(c,{a:1,h:3,k:''})
   Object.assign(b.board[0],{a:4,h:5,k:''})
   const input={seed:1,sides:[a,b]},before=structuredClone(input)
   const f=fight(input,true)
   assert.equal(f.winner,0)
   assert.equal(f.seq.filter(e=>e.op==='rally').length,1)
   assert.deepEqual(input,before)
   assert.deepEqual(fight(input,false),{...f,seq:[]})
   assert.deepEqual(fight(input,true),f)
 }
})

test('Turn-end Wishing Lamp choices survive a save while playing and release their pool slots on elimination or victory',()=>{
 for(const survive of [false,true]){
   const g=lobby({tribes:[0,1,2,3,4],hero:72}),ar=new Archive(null)
   start(g)
   const p=g.players[0]
   p.board=[116,237].map(id=>({...blankMinion(id,p.serial++),a:survive?9999:1,h:survive?9999:1}))
   if(!survive){
     p.hp=1;p.armor=0
     const enemy=g.players[p.opponent]
     enemy.board.push({...blankMinion(216,enemy.serial++),a:500,h:500})
   }
   do{
     battle(g)
     if(p.place){
       assert.equal(p.place,survive?1:8)
       assert.equal(p.pending.length,0)
     }else{
       assert.ok(survive)
       assert.equal(p.pending[0].kind,'discover')
     }
     const loaded=ar.unpack(ar.pack(g))
     assert.deepEqual(loaded.players[0].pending,p.pending)
     advance(g)
     while(!p.place&&p.pending.length)assert.ok(choose(g,p,0))
   }while(g.phase!=='end')
   assert.equal(ar.unpack(ar.pack(g)).champion,g.champion)
 }
})

test('Archive preserves Welcome limits, Tides parity, and the exact frozen stock through closing',()=>{
 const g=lobby({tribes:[0,6,7,10,12],hero:83}),ar=new Archive(null)
 start(g)
 const p=g.players[0]
 p.board=[145,168,300].map(id=>blankMinion(id,p.serial++))
 p.hand=[blankMinion(252,p.serial++),spellCard(72,p.serial++),blankMinion(255,p.serial++),spellCard(72,p.serial++)]
 assert.ok(play(g,p,0)&&play(g,p,0)&&freeze(g,p))
 const saved=ar.unpack(ar.pack(g)),q=saved.players[0]
 assert.equal(q.turnCasts,1)
 assert.ok(q.greeted&(1<<10))
 assert.ok(Object.keys(q.meters).length)
 assert.ok(q.frozen)
 for(const [game,player] of [[g,p],[saved,q]]){
   assert.ok(play(game,player,0)&&play(game,player,0)&&recruitEnd(game,player))
 }
 assert.deepEqual(q,p)
})

test('Mixed specialty battles stay bounded, deterministic and independent of recording',()=>{
 const r={rng:528347},pool=units.filter(u=>!u.token)
 for(let seed=0;seed<128;seed++){
   const sides=[0,1].map(i=>{
     const p=side(i,72+(seed+i)%12,Array.from({length:7},()=>pick(r,pool).id))
     p.hand=seed%11
     p.powers.push(heroCard(pick(r,heroes.slice(0,72)).id,1))
     for(const c of p.board){
       if(rand(r)<.4)Object.assign(c,blankMinion(c.id,c.uid,true))
       if(rand(r)<.25&&!c.k.includes('R'))c.k+='R'
     }
     return p
   })
   const input={seed,sides},before=structuredClone(input),f=fight(input,true)
   assert.equal(f.halted,false,'seed '+seed)
   assert.deepEqual(input,before)
   assert.deepEqual(fight(input,false),{...f,seq:[]})
   for(const {boards} of f.seq)for(const board of boards){
     assert.ok(board.length<=7)
     assert.equal(new Set(board.map(c=>c.uid)).size,board.length)
     for(const c of board)assert.ok(Number.isInteger(c.a)&&Number.isInteger(c.h)&&c.a>=0&&c.a<=9999&&c.h<=9999)
   }
 }
})

test('Hunt only adds damage to the wounded main target when Cleave and Firetrail overlap',()=>{
 const a=side(0,75,[22,216,216,216,216]),b=side(1,78,[216,216,216,216])
 a.hand=10
 a.ahead.push({action:spells[29].rules[0],source:spellCard(29,99)})
 for(const c of b.board)c.h=50
 b.board[1].k='T'
 const hit=fight({seed:1,sides:[a,b]},true).seq.find(e=>e.type==='hit')
 assert.equal(hit.hunt,18)
 assert.deepEqual(hit.impacts.filter(x=>x.side===1).map(x=>[x.uid,x.d,x.burn]),[
   [b.board[1].uid,27,false],[b.board[0].uid,9,false],[b.board[2].uid,9,false],[b.board[3].uid,heroes[75].mark.n,true]
 ])
})

test('Repeating a turn-end effect cannot pay Dues or Crystallize early',()=>{
 const g=lobby({hero:57,tribes:[0,4,5,6,12]})
 start(g)
 const p=g.players[0]
 p.board=[121,145,167,136].map(id=>blankMinion(id,p.serial++))
 p.gold=0
 assert.ok(freeze(g,p))
 assert.deepEqual(targets(p,p.powers[0]),p.board.slice(2))
 const outer=p.shop.filter(c=>c.kind==='u'),startA=outer.map(c=>c.a)
 assert.ok(ability(g,p,0,p.board[2].uid))
 assert.deepEqual(outer.map(c=>c.a),startA.map(n=>n+2))
 assert.ok(recruitEnd(g,p))
 assert.deepEqual(outer.map(c=>c.a),startA.map((n,i)=>n+4+(outer[i]===p.shop[0]?2:0)+(p.shop.includes(outer[i])?6:0)))
})

test('Archive rejects out-of-range specialty counters even when a checksum matches',()=>{
 const ar=new Archive(null),g=lobby({hero:83})
 start(g)
 const file=ar.pack(g)
 for(const [field,value] of [[32,-1],[33,8192]]){
   const envelope=JSON.parse(file),p=envelope[3][12][0]
   assert.equal(p[field],0)
   p[field]=value
   envelope[2]=hash(JSON.stringify(envelope[3]))
   assert.throws(()=>ar.unpack(JSON.stringify(envelope)),/Invalid Midnight Tavern archive/)
 }
})

test('An oversized Hatch queue drains once per death and survives the last parent',()=>{
 // Synthetic upper bound. The live pool has fewer than seven gold copies.
 const a=side(0,81,Array(7).fill(275)),b=side(1,78,[216])
 a.board=a.board.map(c=>({...blankMinion(c.id,c.uid,true),h:1}))
 b.ahead.push({action:spells[29].rules[0],source:spellCard(29,1000099)})
 Object.assign(b.board[0],{a:9999,h:9999})
 const f=fight({seed:1,sides:[a,b]},true)
 const total=heroes[81].mark.n+14*units[275].mark.n
 assert.ok(total>=21)
 assert.deepEqual(f.seq[0].eggs,[total,0])
 const births=f.seq.filter(e=>e.op==='hatch')
 assert.equal(births.length,total)
 assert.equal(new Set(births.map(e=>e.to)).size,total)
 assert.equal(births[0].boards[0].find(c=>c.uid===births[0].to).id,325)
 assert.ok(births.at(-1).boards[0].every(c=>c.id===327))
 assert.ok(f.seq.every(e=>e.boards[0].length<=7))
 assert.equal(f.halted,false)
 assert.equal(f.winner,1)
})
