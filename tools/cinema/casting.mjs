// node tools/cinema/casting.mjs <venue> <first key> <count> [hero ids separated by commas]
// Every row is a seat-zero win. Venue affects both rules and drafting.
import * as G from '../../src/logic/game.js'
import {bands} from '../../src/data/marks.js'
const [v,start,count,filter='']=process.argv.slice(2)
const heroes=filter?filter.split(',').map(Number):[]
if(!G.venues[v]||!Number.isSafeInteger(+start)||!Number.isSafeInteger(+count)||+count<1||heroes.some(id=>!G.heroes[id]))throw Error("Expected venue 0..5, integer first key, positive count and optional hero IDs")
for(let k=+start;k<+start+ +count;k++){
 const g=G.lobby({venue:+v,seed:'MT-'+k}),hero=g.choices[0]
 if(heroes.length&&!heroes.includes(hero))continue
 G.start(g)
 const p=g.players[0],ops={},tags={},notes=[]
 const add=(key,n=1)=>tags[key]=Math.max(n,tags[key]||0)
 const record=op=>{if(bands.includes(op)&&op)ops[op]??=g.round}
 Object.defineProperty(g.notes,'push',{value:(...items)=>{
    notes.push(...items)
    return Array.prototype.push.call(g.notes,...items)
 }})
 let hp=Infinity,short=Infinity
 while(g.phase==='shop'&&!p.place){
   notes.length=0
   const {f}=G.battle(g,true)
   hp=Math.min(hp,p.hp+p.armor)
   let steps=0,breaks=0,rebirth=0,death=0,wires=0,eggs=0
   for(const n of notes){
     if(n.type==='signature')record(n.op)
     if(['buy','sell','spell','move','skill','choose','roll','play','freeze','thaw','level','special','power'].includes(n.type))steps++
     if(n.type==='triple')short=Math.min(short,steps)
   }
   for(const e of f.seq){
     if(e.impacts?.some(i=>i.blocked))breaks++
     if(e.type==='reborn')rebirth++
     if(e.why==="death"||(e.type==="summon"&&!e.op&&G.def(e.source).rules.some(rule=>rule.when==="death")))death++
     if(e.side!==0)continue
     record(e.op)
     if(e.hunt)record('hunt')
     if(e.trail){record('trail');add('fire',e.impacts.filter(i=>i.burn).length)}
     if(e.op==='circuit'){wires++;add('chain',e.beam.length)}
     if(e.op==='hatch')eggs++
   }
   if(breaks&&rebirth&&death)add('combo')
   if(wires)add('wires',wires)
   if(eggs)add('eggs',eggs)
   if(g.champion===0)add('finish',f.dmg)
   G.advance(g)
 }
 if(g.champion===0)console.log(JSON.stringify({v:+v,k,hero,name:G.heroes[hero].name[0],r:g.round,hp,t:p.stats.triple,short,skill:p.stats.powers,ops,...tags,team:p.board.map(c=>G.tribe(c))}))
}
