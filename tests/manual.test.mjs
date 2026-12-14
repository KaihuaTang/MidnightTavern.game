import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as G from '../src/logic/game.js'

const stats=c=>[c.a,c.h]
function opening(ids,count,attack){
 const home=G.seat(0,0,33),away=G.seat(1,0,33)
 home.board=ids.map(id=>G.blankMinion(id,home.serial++))
 // Plain Drifters. The longer row attacks first.
 away.board=Array.from({length:count},()=>G.blankMinion(217,away.serial++))
 Object.assign(away.board[0],{a:attack,h:30})
 return G.fight({sides:[G.enlist(home),G.enlist(away)],seed:700,cap:10},true).seq
}

test('Manual • Repair Bee powers Courier Falcon and wounds its prey for an 8-damage strike',()=>{
 const seq=opening([26,4],1,1)
 const [bee,falcon]=seq[0].boards[0]
 assert.deepEqual(stats(falcon),[3,4])
 const circuit=seq.find(e=>e.op==='circuit')
 assert.equal(circuit.from,bee.uid)
 assert.deepEqual(stats(circuit.boards[0][1]),[5,4])
 const [lead,strike]=seq.filter(e=>e.type==='hit'&&e.side===0)
 assert.equal(lead.from,bee.uid)
 assert.ok(lead.boards[1][0].wounded)
 assert.equal(strike.from,falcon.uid)
 assert.equal(strike.to,lead.to)
 assert.equal(strike.hunt,3)
 assert.equal(strike.impacts[0].d,8)
 assert.equal(strike.boards[0][1].a,5)
})

test('Manual • Walking Streetlight redirects 6 to Lost Ghost. Grave Raven catches 3 before Reborn',()=>{
 const seq=opening([194,49,48],4,6)
 const [light,ghost,raven]=seq[0].boards[0]
 const slip=seq.find(e=>e.op==='slip'),hit=seq.find(e=>e.type==='hit')
 const soul=seq.find(e=>e.op==='soul'),reborn=seq.find(e=>e.type==='reborn')
 assert.ok(seq.indexOf(slip)<seq.indexOf(hit))
 assert.ok(seq.indexOf(hit)<seq.indexOf(soul))
 assert.ok(seq.indexOf(soul)<seq.indexOf(reborn))
 assert.equal(slip.from,light.uid)
 assert.deepEqual(stats(slip.boards[0][1]),[2,3])
 assert.equal(hit.side,1)
 assert.equal(hit.redirect,light.uid)
 assert.equal(hit.to,ghost.uid)
 assert.equal(hit.impacts[0].d,6)
 assert.equal(soul.deltas[0].uid,raven.uid)
 assert.equal(soul.deltas[0].a,3)
 assert.equal(soul.boards[0][2].a,5)
 assert.equal(reborn.from,ghost.uid)
 const returned=reborn.boards[0].find(c=>c.uid===reborn.to)
 assert.equal(returned.id,49)
 assert.equal(returned.h,1)
})

test('Manual • Ticket Clerk welcomes Paperboy. His sale supplies Foam Fry’s first Bubble',()=>{
 const match={round:3,venue:0,pool:G.makePool([0,1,2,7,12]),notes:[]}
 const p=G.seat(0,0,7)
 p.board=[168,300].map(id=>G.blankMinion(id,p.serial++))
 G.recruitStart(match,p)
 const fry=p.board[0]
 p.hand.push(G.blankMinion(301,p.serial++))
 assert.ok(G.play(match,p,0,2))
 assert.deepEqual(stats(p.board[2]),[3,2])
 assert.ok(G.sell(match,p,2))
 assert.equal(p.hand[0].kind,'s')
 assert.equal(p.hand[0].id,75)
 assert.deepEqual(stats(fry),[1,3])
 assert.ok(G.play(match,p,0,0,fry.uid))
 assert.equal(p.turnCasts,1)
 assert.deepEqual(stats(fry),[2,5])
})
