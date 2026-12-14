// Adversarial combat fixtures, separate from full games and balance estimates.
// Deliberately skip the economy and allow duplicate gold cards on both sides.
import assert from 'node:assert/strict'
import {fingerprint} from './fingerprint.mjs'
import {writeFileSync} from 'node:fs'
import {units,heroes,blankMinion,heroCard,enlist,fight,hash,pick,rand,seat,shuffle} from '../../src/logic/game.js'

const [file,seed='firefly',n='20000']=process.argv.slice(2)
const count=Number(n)
if(!file||!Number.isInteger(count)||count<1)throw Error('Expected output file, optional seed and case count')
const marked=op=>units.filter(u=>u.mark?.op===op).map(u=>u.id)
const sets={
 swarm:[0,5,7,8,9,13,14,15,16,17,18,19,20,23,49,55,61,62,63,66,69,70,71,198,203,209,215],
 shields:[24,28,30,32,33,36,39,40,41,42,43,44,45,46,47,69,70,198,205,211,215],
 mirrors:[17,44,69,71,76,84,88,89,91,92,95,191,197,198,200,202,203,205,209,211,212,215],
 echoes:[17,23,39,45,61,67,69,70,71,198,198,203,209,209,215,215],
 hatch:marked('hatch'),
 rally:marked('rally'),
 signatures:units.filter(u=>u.mark).map(u=>u.id)
}
const kinds=Object.keys(sets)
const result={hash:fingerprint(),seed,count,draws:0,halts:0,maxAttacks:0,replays:0,most:null}
function side(r,i,kind,powers){
 const p=seat(i,powers[i],r.rng)
 p.tier=6;p.round=15;p.army=Math.floor(rand(r)*16)
 p.hand=Array(Math.floor(rand(r)*8));p.casts=Math.floor(rand(r)*40)
 p.powers.push(heroCard(powers[i+2],1))
 for(let j=0;j<7;j++){
  const c=blankMinion(pick(r,sets[kind]),p.serial++,rand(r)<.6)
  const key=pick(r,['R','R','D','T','X','S','V',''])
  if(!c.k.includes(key))c.k+=key
  c.a+=Math.floor(rand(r)*12)
  c.h+=Math.floor(rand(r)*12)
  p.board.push(c)
 }
 return enlist(p)
}
for(let k=0;k<count;k++){
 const rng={rng:hash(seed+'-'+k)},left=kinds[k%kinds.length],right=kinds[Math.floor(k/kinds.length)%kinds.length]
 const powers=shuffle(rng,[3,7,8,10,14,15,17,22,32,33,35,36,39,40,44,45,46,51,67,70,...heroes.filter(h=>h.mark?.when==='clash').map(h=>h.id)])
 const input={sides:[side(rng,0,left,powers),side(rng,1,right,powers)],seed:rng.rng,cap:99}
 const f=fight(input)
 if(f.halted){
  result.halts++
  if(result.halts===1)result.firstHalt={k,left,right}
 }
 if(f.winner<0)result.draws++
 if(f.attacks>result.maxAttacks){
  result.maxAttacks=f.attacks
  result.most={k,left,right}
 }
 for(const b of f.boards){
  assert(b.length<=7)
  for(const c of b)assert(c.a>=0&&c.a<=9999&&c.h>0&&c.h<=9999)
 }
 if(k%97===0){
  const replay=fight(input,true)
  assert.deepEqual({...replay,seq:[]},f)
  result.replays++
 }
}
writeFileSync(file,JSON.stringify(result)+'\n')
console.log(result)
if(result.halts)process.exitCode=1
