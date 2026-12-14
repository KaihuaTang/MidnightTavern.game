// Six ordinary full simulations. The film and book reconstruct the same draws & combats.
// No hand-authored formations, modified RNG, inventory edits or staged winners.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Archive} from '../../src/archive.js'
import * as G from '../../src/logic/game.js'
import {recruit} from '../../src/logic/ai.js'
import {Director} from '../../src/scene/director.js'
import {layout} from '../../src/scene/layout.js'

export const sessions=[
 ['Roof',3635,'BossCat'],['Ocean',3272,'LadyWhiteSnake'],['Fair',3762,'GlassHart'],
 ['Station',2322,'PortEngineer'],['Court',3433,'CrimsonLong'],['Throne',4464,'Roarbugle']
]
const archive=new Archive(null)
const records=new Map()
export const sha=b=>createHash('sha256').update(b).digest('hex')
export function playthrough(venue=0){
 if(records.has(venue))return records.get(venue)
 const [label,key,star]=sessions[venue],seed='MT-'+key
 const filename='MidnightTavern-'+(venue+1)+'-'+label+'-'+star+'.json'
 const g=G.lobby({seed,venue})
 const draft=structuredClone(g)
 const matches=[]
 G.start(g)
 const names=c=>G.def(c).name[0]+(c.gold?'*':'')+'@'+c.uid
 const chosen=g.players[0].hero
 while(g.phase==='shop'){
    // The simulation shuffles the order of the eight shoppers. Record the
    // shared pool at seat zero's actual decision, after earlier shoppers,
    // so a Discover offer in the browser has the identical three candidates.
    let shop
    const p=g.players[0]
    Object.defineProperty(p,'level',{configurable:true,get(){
      shop??=structuredClone(g)
      return g.difficulty
    }})
    const match=G.battle(g,true)
    delete p.level
    const check=structuredClone(shop)
    recruit(check,check.players[0]);G.recruitEnd(check,check.players[0])
    assert.deepEqual(check.players[0].board.map(c=>[c.id,c.uid]),match.input.sides[0].board.map(c=>[c.id,c.uid]))
    const snap=structuredClone(g)
    const fight=G.replay(g.last)
    assert.deepEqual(match,fight)
    matches.push({round:g.round,venue,shop,match,snap,names:p.board.map(names)})
    G.advance(g)
 }
 assert.equal(g.champion,0)
 const text=archive.pack(g)
 const result=archive.unpack(text)
 let clashes=0,hits=0,effects=0
 for(const card of result.tape)for(const [i,duel] of card.clashes.entries()){
   const r=G.replay(card,i)
   for(const prop of ['winner','dmg','raw','first','attacks','halted'])assert.equal(r.f[prop],duel[prop])
   hits+=r.f.attacks;effects+=r.f.seq.length;clashes++
 }
 const hero=G.heroes[chosen].name
 const report={venue,table:G.venues[venue].slice(0,2),seed,hero,rounds:g.round,triples:g.players[0].stats.triple,clashes,hits,effects,
  file:filename,bytes:Buffer.byteLength(text),sha256:sha(text)}
 const all={draft,matches,final:g,report,text}
 records.set(venue,all)
 return all
}
export function board(venue,round,which='shop'){
 const d=playthrough(venue)
 if(which==='draft'||which==='final')return structuredClone(d[which])
 const turn=d.matches[round-1]
 assert.ok(turn,venue+' '+round)
 return structuredClone(turn[which])
}
export function timeline(venue,round){
 const game=playthrough(venue).matches[round-1].match
 const l=layout({w:1600,h:900,narrow:false,s:1.2},true)
 return new Director(game,l,0)
}
export function moves(venue,round){
 const g=board(venue,round)
 const logs=[]
 Object.defineProperty(g.notes,'push',{value:(...notes)=>{
    logs.push(...notes)
    return Array.prototype.push.call(g.notes,...notes)
 }})
 recruit(g,g.players[0])
 return logs
}
function dump(venue,round){
 const t=timeline(venue,round)
 const g=board(venue,round),p=g.players[0]
 const card=c=>c?G.def(c).name[0]+(c.gold?'*':'')+'@'+c.uid:''
 const name=q=>q?.c?G.def(q.c).name[0]:''
 console.log(g.seed,venue,'T'+round,'Gold',p.gold,'Level',p.tier,'Price',p.upgrade)
 for(const topic of ['shop','hand','board','market'])if(p[topic].length)console.log(topic,p[topic].map(card).join(', '))
 console.log('plan',moves(venue,round).map(n=>[n.type,n.uid,n.target,n.pos].filter(x=>x!=null).join(':')).join(', '))
 for(const f of t.frames){
   const n=f.e.type==='hit'?[name(f.who),f.who.side,name(f.to),f.impacts.map(i=>i.blocked?'B':i.venom?'V':i.d).join('/'),f.cleave?'X':'',f.grand?'G':''].join(' '):f.e.source?G.def(f.e.source)?.name?.[0]:''
   console.log(f.i+' '+f.e.type+' '+f.at.toFixed(2)+'/'+f.beat.toFixed(2)+'/'+(f.at+f.duration).toFixed(2)+' '+n)
 }
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 const a=process.argv.slice(2)
 if(a[0]==='dump')dump(+a[1],+a[2])
 else{
  const reports=sessions.map((s,i)=>{
    const {text,report}=playthrough(i)
    const path='dist/Replays/'+report.file
    if(a.includes('--write')){
       mkdirSync('dist/Replays',{recursive:true})
       writeFileSync(path,text)
    }else if(existsSync(path))assert.equal(readFileSync(path,'utf8'),text)
    console.log(report.seed,report.hero.join(' / '),report.rounds,report.clashes,report.hits,report.effects,report.bytes)
    return report
  })
  if(a.includes('--write'))writeFileSync('docs/verification/showcase.json',JSON.stringify(reports,null,2)+'\n')
  else if(existsSync('docs/verification/showcase.json'))assert.deepEqual(reports,JSON.parse(readFileSync('docs/verification/showcase.json','utf8')))
 }
}
