import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fight,enlist} from '../src/logic/combat.js'
import {blankMinion,tribe,units} from '../src/logic/common.js'
import {seat} from '../src/logic/tavern.js'
import {layout} from '../src/scene/layout.js'
import {Director} from '../src/scene/director.js'
import {flight} from '../src/scene/action/motion.js'
import {dialPosition} from '../src/scene/action/finale.js'
import {magicOf} from '../src/scene/action/magic.js'

const wide=layout({w:1600,h:900,narrow:false},true)
const tall=layout({w:900,h:1820,narrow:true},true)
const unit=(k='',id=217,a=8,h=16)=>({...blankMinion(id,0),a,h,k})
function roll(attack,defend){
 const sides=[attack,defend].map((team,i)=>{
   const p=seat(i,0,0)
   p.board=team.map((c,j)=>({...c,uid:i*10+j+1}))
   return enlist(p)
 })
 const input={sides,seed:12,cap:100}
 return {input,f:fight(input,true)}
}
const find=(slots,uid)=>slots.find(q=>q.c.uid===uid)
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' / '+b)
const fields=['x','y','z','rot','flip','tilt','size','stretchX','stretchY']

test('The dent, sound, double shell and board change all share a single contact time',()=>{
 const tape=roll([unit('SDX'),unit(),unit(),unit()],[unit(),unit('TS'),unit()])
 const saved=structuredClone(tape)
 const dir=new Director(tape,wide)
 const [hit,next]=dir.frames.filter(f=>f.e.type==='hit')
 assert.equal(hit.impacts.length,4)
 assert.ok(next.double)
 const on=dir.pose(hit.beat),before=dir.pose(hit.beat-.00001)
 const held=dir.pose(hit.beat+hit.motion.stop*.95)
 const shells=dir.fx.filter(q=>q.t===hit.beat&&q.opt.impact==='shield')
 assert.equal(shells.length,2)
 assert.equal(dir.cues.filter(c=>c.time===hit.beat&&c.name==='crack').length,1)
 assert.equal(dir.cues.filter(c=>c.time===hit.beat&&/^heavy/.test(c.name)).length,1)
 assert.equal(dir.fx.filter(q=>q.t===hit.beat&&q.type==='damage').length,4)
 for(const event of shells){
   const uid=event.opt.uid,slot=find(on.slots,uid)
   assert.ok(find(before.slots,uid).c.k.includes('S'))
   assert.ok(!slot.c.k.includes('S'))
   assert.deepEqual(event.opt.shell,slot)
   assert.ok(slot.brace>.99)
   for(const field of fields)close(slot[field],find(held.slots,uid)[field])
   close(slot.stretchX*slot.stretchY,1)
   close(Math.hypot(slot.axis.x,slot.axis.y),1)
 }
 const [n,m]=shells.map(e=>e.opt.axis)
 close(n.x,-m.x);close(n.y,-m.y)
 assert.deepEqual(tape,saved)
})

test('Every faction shares an analytic flight path with its wake and comes home cleanly',()=>{
 const seen=new Set()
 for(const c of units){
   if(seen.has(c.tribe)||c.rules.some(r=>['open','attack','allyAttack'].includes(r.when)))continue
   const tape=roll([unit('',c.id,4,99),unit()],[unit('T',217,5,12)])
   const dir=new Director(tape,wide)
   const hit=dir.frames.find(f=>f.e.type==='hit')
   const {motion:m,who,at,duration,beat}=hit
   assert.equal(m.group,tribe(who.c))
   assert.equal(dir.fx.find(q=>q.t===at&&q.type==='wake').opt.motion,m)
   seen.add(m.group)
   if(m.group===10)assert.ok(dir.cues.some(c=>c.name==='swarm'&&c.time<beat))
   const pull=flight(m,m.launch)
   const dist=p=>Math.hypot(p.x-m.to.x,p.y-m.to.y)
   assert.ok(dist(pull)>dist(who))
   assert.ok(dist(m.strike)<dist(who))
   assert.ok(pull.z>who.z)
   for(const u of [0,.12,.28,m.bang,.55,.79,.93,1-1e-8]){
     const p=flight(m,u)
     const slot=find(dir.pose(at+duration*u).slots,who.c.uid)
     for(const field of ['x','y','z','size'])close(slot[field],p[field])
     for(const field of fields)assert.ok(Number.isFinite(slot[field]),field)
     assert.ok(slot.size>.81&&slot.size<1.31)
   }
   const sample=flight(m,m.bang-1e-7)
   const vx=m.strike.x-sample.x,vy=m.strike.y-sample.y
   const speed=Math.hypot(vx,vy)
   close(vx/speed,m.axis.x);close(vy/speed,m.axis.y)
   const end=flight(m,1)
   for(const field of ['x','y','z'])close(who[field],end[field])
   assert.ok(dir.cues.some(c=>c.name==='land'&&c.time===at+duration*m.land))
 }
 assert.equal(seen.size,13)
})

test('The longest diagonal stays on the open side of the row, including after resize',()=>{
 const tape=roll(Array.from({length:7},()=>unit()),Array.from({length:6},(_,i)=>unit(i===5?'T':'')))
 const a=new Director(tape,wide,0),b=new Director(tape,tall,1)
 assert.equal(a.duration,b.duration)
 assert.deepEqual(a.cues.map(c=>[c.name,c.time]),b.cues.map(c=>[c.name,c.time]))
 for(const dir of [a,b]){
   const hit=dir.frames.find(f=>f.e.type==='hit')
   const slot=find(dir.pose(hit.beat).slots,hit.e.from)
   assert.ok(Math.abs(slot.y-hit.to.y)>hit.to.h*.59)
   const still=dir.pose(hit.beat,2,true,2)
   assert.equal(still.flash,undefined)
   for(const q of still.slots){
     const rest=find(hit.after,q.c.uid)
     for(const field of ['x','y','z','rot','tilt','flip'])assert.equal(q[field],rest[field])
     assert.equal(q.c.h,rest.c.h)
   }
   const saved=structuredClone(dir.pose(hit.beat+.085))
   dir.pose(dir.duration)
   dir.pose(.1,2,false,2)
   assert.deepEqual(dir.pose(hit.beat+.085),saved)
 }
})

test('Simultaneous spell rays, shield and fresh hit points arrive together',()=>{
 const tape=roll([unit('',88),unit()],[unit('S'),unit(),unit()])
 const d=new Director(tape,wide)
 const spell=d.frames.find(f=>f.e.type==='spell'&&f.e.source?.id===88)
 assert.ok(spell)
 const casts=d.fx.filter(q=>q.type==='cast'&&q.t===spell.at)
 assert.equal(casts.length,3)
 const prior=d.pose(spell.beat-.001),hit=d.pose(spell.beat)
 for(const {opt,t} of casts){
   close(t+opt.duration*.74,spell.beat)
   assert.equal(opt.key,'fire')
   const id=opt.to.c.uid
   assert.equal(find(prior.slots,id).c.h,16)
   assert.equal(find(hit.slots,id).c.h,id===11?16:14)
 }
 assert.ok(d.fx.some(q=>q.t===spell.beat&&q.opt.impact==='shield'&&q.opt.uid===11))
 assert.equal(magicOf({kind:'u',id:85}).key,'frost')
 assert.equal(magicOf({kind:'u',id:77}).key,'storm')
 assert.equal(magicOf({kind:'h',id:70}).key,'flare')
 assert.equal(magicOf({kind:'s',id:70}).key,'flare')
})

test('A lethal card passes its impulse and resting orientation into the fracture',()=>{
 const dir=new Director(roll([unit(),unit()],[unit('',217,2,1)]),wide)
 const fall=dir.frames.find(f=>f.e.type==='fall')
 const uid=fall.e.uids[0]
 const before=find(dir.pose(fall.at-.00001).slots,uid)
 const shatter=find(dir.pose(fall.at).slots,uid)
 assert.ok(shatter.shatter)
 assert.ok(Math.abs(shatter.rot)>.08)
 for(const k of ['x','y','z','rot','flip','tilt'])close(shatter[k],before[k])
 assert.deepEqual(before.axis,shatter.axis)
 assert.equal(find(dir.pose(fall.at,1,true).slots,uid),undefined)
})

test('A shield that takes zero retaliation remains intact with no fracture preview',()=>{
 const dir=new Director(roll([unit('S'),unit()],[unit('',217,0,1)]),wide)
 const frame=dir.frames.find(f=>f.e.type==='hit')
 const actor=find(dir.pose(frame.beat-.004).slots,frame.e.from)
 assert.ok(actor.c.k.includes('S'))
 assert.equal(actor.brace,0)
 assert.equal(dir.fx.some(q=>q.opt.impact==='shield'),false)
})

test('A circuit reaches each producer in order and finishes at the buffed minion',()=>{
 const dir=new Director(roll([unit('',25),unit('',26),unit('',31),unit()],[unit()]),wide)
 const f=dir.frames.find(f=>f.e.op==='circuit')
 const arcs=dir.fx.filter(q=>q.opt.op==='circuit'&&q.t>=f.at&&q.t<f.at+f.duration)
 assert.equal(arcs.length,3)
 assert.equal(arcs[0].t,f.at)
 for(let i=0;i<arcs.length;i++){
   const {t,pt,opt}=arcs[i],next=arcs[i+1]
   assert.equal(pt.c.uid,f.e.beam[i])
   assert.equal(opt.to.c.uid,next?next.pt.c.uid:f.e.deltas[0].uid)
   close(t+opt.travel*opt.duration,next?next.t:f.at+.52*f.duration)
 }
})

test('Only winning minions wind the clock, and it reaches either hero on the final beat',()=>{
 const strong=[unit('',217,20,40),unit()],weak=[unit('',217,1,1)]
 for(const l of [wide,tall]){
   for(const winner of [0,1,-1]){
     const d=new Director(roll(winner===0?strong:weak,winner===1?strong:weak),l)
     const f=d.frames.at(-1)
     assert.equal(f.e.side,winner)
     const clocks=d.fx.filter(q=>q.type==='finale')
     const arcs=d.fx.filter(q=>q.type==='tribute')
     assert.equal(clocks.length,winner===-1?0:1)
     assert.equal(arcs.length,winner===-1?0:2)
     if(winner===-1)continue
     const {pt,opt}=clocks[0]
     for(const arc of arcs){
       assert.equal(arc.pt.side,winner)
       assert.equal(arc.opt.to,pt)
       close(arc.t+arc.opt.duration,f.at+f.duration*.291)
     }
     const stop=dialPosition(pt,opt.to,f.bang)
     close(stop.x,f.to.x);close(stop.y,f.to.y)
     assert.ok(d.cues.some(c=>c.time===f.beat&&['hero','major'].includes(c.name)))
     assert.ok(d.fx.some(q=>q.t===f.beat&&q.opt.impact==='end'))
     assert.equal(d.pose(f.beat,2,true,2).flash,undefined)
   }
 }
})

test('Only the second swing of a Double gets a faster follow-up and cue',()=>{
 for(const k of ['','D']){
   const dir=new Director(roll([unit(k,217,3,11)],[unit('',217,0,12)]),wide)
   const frames=dir.frames.filter(f=>f.e.type==='hit')
   assert.deepEqual(frames.map(f=>f.double),[false,!!k,false,!!k])
   assert.equal(dir.cues.filter(q=>q.name==='double').length,k?2:0)
   if(k)assert.ok(frames[1].duration<frames[0].duration)
 }
})
