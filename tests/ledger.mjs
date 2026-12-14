import assert from 'node:assert/strict'
import * as G from '../src/logic/game.js'
import {Archive} from '../src/archive.js'

const archive=new Archive(null)
function roundtrip(g){
 const text=archive.pack(g), restored=archive.unpack(text)
 assert.ok(archive.pack(restored)===text,'Archive changed on round trip')
 return restored
}

function checkClosing(){
 const g=G.lobby({seed:'ledger-closing',hero:0,tribes:[0,1,2,3,5]})
 assert.ok(G.start(g))
 const p=g.players[0]
 // Spend exactly three Gold on Glutton to trigger its closing attack gain.
 G.setShop(g,p,[121])
 assert.ok(G.buy(g,p,0)&&G.play(g,p,0))
 assert.ok(g.notes.some(n=>n.type==='play'))
 const {uid,a}=p.board[0], control=structuredClone(g), closing=[]
 const observed=G.battle(g,false,0,closing)
 assert.deepEqual(observed,G.battle(control))
 assert.deepEqual(g,control)
 assert.deepEqual(g.notes,[])
 assert.equal(p.board[0].a,a+1)
 assert.deepEqual(closing.map(n=>n.type),['buff','signature'])
 const signature=closing[1]
 assert.deepEqual([signature.op,signature.uid,signature.to,signature.a,signature.h],['dues',uid,uid,1,0])
 assert.deepEqual(G.replay(roundtrip(g).last),observed)
}

function checkPool(g,initial){
 const total=g.pool.slice()
 for(const p of g.players){
   for(const zone of [p.hand,p.board,p.shop,...p.pending.map(q=>q.options)]){
     for(const c of zone)if(c.kind==='u')total[c.id]+=c.held
   }
 }
 assert.deepEqual(total,initial)
}

checkClosing()
assert.equal(G.heroes.length,84)
assert.equal(G.venues.length,6)
assert.equal(G.types.length,12)
const tribes=new Set(), settings=new Set()
let rounds=0,fights=0
for(const hero of G.heroes.keys()){
 assert.equal(G.heroes[hero].id,hero)
 const g=G.lobby({seed:'ledger'+hero,hero,venue:hero%6,difficulty:Math.floor(hero/6)%3})
 assert.ok(G.start(g))
 assert.equal(g.players[0].hero,hero)
 settings.add(g.venue+'/'+g.difficulty)
 for(const tribe of g.tribes)tribes.add(tribe)
 const initial=G.makePool(g.tribes)
 try{
   let observed=G.battle(g,true)
   while(g.phase!=='end'){
     assert.ok(observed&&g.round<=120)
     const restored=roundtrip(g), turn=restored.last
     checkPool(restored,initial)
     for(const [k,clash] of turn.clashes.entries()){
       const replay=G.replay(turn,k)
       for(const field of ['winner','dmg','raw','first','attacks','halted']){
         assert.equal(replay.f[field],clash[field],`Fight ${k} ${field}`)
       }
       if(k===turn.view)assert.deepEqual(replay.f,observed.f)
       fights++
     }
     rounds++
     // Spectating after elimination immediately resolves the next fight.
     observed=G.advance(g,true)
     if(g.phase==='shop'){
       checkPool(g,initial)
       observed=G.battle(g,true)
     }
   }
   assert.equal(roundtrip(g).players[g.champion].place,1)
 }catch(error){
   throw new Error(`${g.seed} round ${g.round} (${g.phase})`,{cause:error})
 }
}
assert.equal(settings.size,G.venues.length*3)
assert.deepEqual(tribes,new Set(G.types))
console.log({heroes:G.heroes.length,venues:G.venues.length,tribes:tribes.size,settings:settings.size,rounds,fights})
