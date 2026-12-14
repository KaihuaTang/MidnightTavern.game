import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {schedule,combinations,venueCount,panelSize} from './schedule.mjs'
import {heroes,units,tribes} from '../../src/logic/game.js'

const [file,extra='']=process.argv.slice(2)
const {options,stats:s}=JSON.parse(readFileSync(file))
const rate=(x,y,places=2)=>y?(x/y).toFixed(places):'-'
const line=x=>[x.n,rate(x.rank,x.n),rate(100*x.top,x.n,1),rate(100*x.win,x.n,1)].join('/')
const sum=(list,key)=>list.reduce((n,row)=>n+row[key],0)

assert.equal(options.n,s.games)
for(const rows of [s.hero,s.style,s.seat,s.difficulty,s.cohorts.last]){
 assert.equal(sum(rows,'n'),8*s.games)
 assert.equal(sum(rows,'rank'),36*s.games)
 assert.equal(sum(rows,'square'),204*s.games)
 assert.equal(sum(rows,'top'),4*s.games)
 assert.equal(sum(rows,'win'),s.games)
}
assert.equal(s.hero.length,heroes.length)
assert.equal(s.unit.length,units.length)
assert.equal(s.cohorts.last.length,tribes.length)
const expected=combinations.map(()=>Array(venueCount).fill(0))
const deal=schedule(options.seed)
for(let k=0;k<s.games;k++){
 const {index,venue}=deal(k)
 expected[index][venue]++
}
assert.deepEqual(s.combos,expected)
const totals=s.combos.map(row=>row.reduce((a,b)=>a+b,0))
assert(Math.max(...totals)-Math.min(...totals)<=1)
for(const row of s.combos)assert(Math.max(...row)-Math.min(...row)<=1)
for(const i of tribes.keys()){
 const active=totals.reduce((n,count,j)=>n+(combinations[j].includes(i)?count:0),0)
 assert.equal(s.tribes[i],active)
 assert.equal(sum(s.withTribe[i],'n'),active*8)
}
for(const [i,rows] of s.venueDifficulty.entries()){
 assert.equal(sum(rows,'n'),s.venues[i].n*8)
 assert.equal(sum(rows,'win'),s.venues[i].n)
 if(options.difficulty==='mixed'&&s.venues[i].n%3===0)
  for(const row of rows)assert.equal(row.n,s.venues[i].n*8/3)
}
for(const [id,row] of s.heroSeats.entries()){
 assert.equal(row.reduce((a,b)=>a+b,0),s.hero[id].n)
 if(options.mode==='panel'&&s.games%(4*panelSize)===0)
  for(const count of row)assert.equal(count,s.games/heroes.length)
}
if(options.mode==='panel')for(const rows of s.byVenue)for(const row of rows)
 assert.equal(row.n,s.games*8/venueCount/heroes.length)
console.log(totals.filter(Boolean).length,'of',combinations.length,'combinations, games per combination',Math.min(...totals),Math.max(...totals))
for(const [i,rows] of s.transitions.entries())
 for(const key of ['n','rank','top','win'])assert.equal(sum(rows,key),s.cohorts[8][i][key])

console.log(options,s.games,'games',rate(s.rounds,s.games),'rounds',rate(s.firstOut,s.games),'first elimination')
console.log(s.clashes,'fights',s.halted,'guards',s.extra,'games reaching round 24')
console.log('n/mean place/top4%/1st%')
for(const t of ['difficulty','style','seat'])console.log(t,s[t].filter(x=>x.n).map(line).join(' '))
if(options.difficulty==='mixed')for(const [id,rows] of s.venueDifficulty.entries()){
 console.log('venue',id,...rows.map(line))
}
console.log('Tribe cohorts at 6, 8, 10 and last. Final column shows % of round 8 seats retaining the same label.')
for(let i=0;i<tribes.length;i++){
 const data=[6,8,10,'last'].map(t=>line(s.cohorts[t][i]))
 const retained=s.transitions?rate(100*s.transitions[i][i].n,s.cohorts[8][i].n,1):''
 console.log(i,i===9?'Mixed':tribes[i][0],...data,retained)
}
const best=s.hero.map((h,i)=>({i,...h})).filter(x=>x.n).sort((a,b)=>a.rank/a.n-b.rank/b.n)
const rms=Math.sqrt(best.reduce((n,x)=>n+(x.rank/x.n-4.5)**2,0)/best.length)
console.log('Hero RMS deviation from 4.5',rms.toFixed(3))
console.log('Hero, finish stats, triples per seat, spells per seat',extra.includes('v')?'and mean placement in each venue':'')
for(const h of (extra.includes('h')?best:[...best.slice(0,5),...best.slice(-5)])){
 const means=extra.includes('v')?s.byVenue.map(x=>rate(x[h.i].rank,x[h.i].n)):[]
 console.log(h.i,heroes[h.i].name[0],line(h),rate(h.triples,h.n),rate(h.spells,h.n),...means)
}
const filter=extra.replace(/[hv]/g,'')
const selected=filter.includes(',')||['10','11','12'].includes(filter)?filter.split(','):Array.from(filter)
if(filter)console.log('Units at 8, 10 and last, then share of all winning boards (%)')
for(const {id,tribe,name,token} of units)if(!token&&(filter==='*'||selected.includes(String(tribe)))){
 const rows=s.unit[id]
 console.log(id,name[0],line(rows.early),line(rows.late),line(rows.last),rate(100*rows.last.win,s.games))
}
