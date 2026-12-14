// Two independent routes through a turn. Auto play continued from the file must
// give exactly the championship record. Interactive moves have to use the same
// API as the human player. Each branch is saved and restored before combat.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import * as G from '../../src/logic/game.js'
import {Archive} from '../../src/archive.js'
import {playthrough,sha} from '../cinema/sessions.mjs'
import {cases} from './lines.mjs'
const archive=new Archive(null)
const file=(filename,text)=>({filename,text,hash:sha(text)})
const start=(v,t)=>{
 const a=playthrough(v),g=G.lobby({seed:a.report.seed,venue:v})
 G.start(g)
 while(g.round<t){G.battle(g,true);G.advance(g)}
 const text=archive.pack(g),h=archive.unpack(text)
 assert.equal(archive.pack(h),text)
 while(h.phase==='shop'){
    const m=G.battle(h,true)
    const scene=a.matches[h.round-1].match
    assert.deepEqual(m.input,scene.input)
    assert.equal(m.f.dmg,scene.f.dmg)
    assert.equal(m.f.attacks,scene.f.attacks)
    assert.equal(m.f.winner,scene.f.winner)
    G.advance(h)
 }
 assert.equal(archive.pack(h),a.text)
 assert.equal(readFileSync('dist/Replays/'+a.report.file,'utf8'),a.text)
 return {before:file('MT79-'+g.seed+'-T'+t+'-Start.json',text),replay:file(a.report.file,a.text)}
}
const face=c=>({
 key:c.kind+c.id,uid:c.uid,a:c.a,h:c.h,k:c.k,gold:!!c.gold
})
function play(g,commands){
 const p=g.players[0],steps=[],i=(list,uid)=>p[list].findIndex(o=>o.uid===uid)
 for(const token of commands.split(' ')){
  const [x,y,z]=token.slice(1).split('/').map(Number)
  const chosen=token.startsWith('c')?p.pending[0]?.options[x]:token.startsWith('h')?p.powers[x]:
         [...p.board,...p.shop,...p.hand,...p.market].find(c=>c.uid===x)
  const [key,...args]={
    b:['buy',i('shop',x)],s:['sell',i('board',x)],l:['level'],c:['choose',x],r:['roll'],
    p:['play',i('hand',x),z??p.board.length,y||null],h:['ability',x,y],k:['market',i('market',x)],m:['move',i('board',x),y]
  }[token[0]]
  const affected=['ability','play'].includes(key)&&y
  const target=affected?[...p.board,...p.shop].find(c=>c.uid===y):undefined
  const pos=key==='move'?y+1:key==='play'&&chosen.kind==='u'?args[1]+1:null
  const names=[0,1].map(l=>{
    const who=chosen?((chosen.gold?['金色','Gold '][l]:'')+G.def(chosen).name[l]):''
    let s={
      level:['升级酒馆','Upgrade tavern'],roll:['刷新','Refresh'],
      sell:['卖出','Sell '],buy:['购买','Buy '],choose:['选择','Choose '],ability:['使用','Use '],
      play:chosen?.kind==='s'?['施放','Cast ']:['打出','Play '],market:['夜市买','Market · '],move:['移动','Move ']
    }[key][l]+who
    if(target)s+=' → '+G.def(target).name[l]+(target.uid===12?['（队首）',' (first)'][l]:'')
    if(pos)s+=l?' → slot '+pos:' → 第 '+pos+' 位'
    return s
  })
  const old=p.gold
  assert.ok(G[key](g,p,...args),token+' in '+g.seed+' turn '+g.round)
  steps.push({names,delta:p.gold-old,balance:p.gold})
 }
 assert.equal(p.pending.length,0)
 return steps
}
function resolveBranch(g,line,v,index){
 const [card,zh,en,commands]=line
 const steps=play(g,commands)
 const filename='MT79-'+g.seed+'-T'+g.round+'-'+('ABC'[index])+'.json'
 const saved=file(filename,archive.pack(g))
 const restored=archive.unpack(saved.text)
 const formation=restored.players[0].board.map(face)
 const b=G.battle(restored)
 const original=G.battle(g)
 assert.deepEqual(b.input,original.input)
 assert.deepEqual(b.f,original.f)
 const army=b.input.sides[0].board
 const damage=(b.f.winner===1?-1:1)*b.f.dmg
 const metric=cases[v].metric
 const total=metric==='permanent'?Object.values(b.f.settle[0].gains).reduce((s,b)=>s+b[0],0):
    metric==='health'?army.reduce((s,c)=>s+c.h,0):
    metric==='attack'?army.reduce((s,c)=>s+(c.id===127?c.a:0),0):damage
 const check=(label,value,t)=>assert.equal(value,t,g.seed+' · '+label+' · '+commands+' · '+value+' vs '+t)
 check('damage',damage,cases[v].damage[index])
 check('score',total,cases[v].expected[index])
 if(v===5){
    const mirror=b.f.seq.find(e=>e.type==='hit').boards[0].find(c=>c.uid===197)
    check('Mannequin',mirror.a+'/'+mirror.h,['296/324','73/74','166/164'][index])
 }
 G.advance(restored)
 if(v===3&&total===0){assert.equal(restored.round,11);assert.equal(restored.players[0].hp,6)}
 if(v===5&&total>0){assert.equal(restored.champion,0);assert.equal(restored.players[0].hp,2)}
 return {card,label:[zh,en],steps,formation,score:total,damage,attacks:b.f.attacks,saved}
}
export function packCase(v){
 const {turn,aim,title,brief,topic,why,foot,tip,choices,metric}=cases[v]
 const {before,replay}=start(v,turn)
 const g=archive.unpack(before.text),p=g.players[0]
 const options=choices.map((c,j)=>resolveBranch(archive.unpack(before.text),c,v,j))
 const best=Math.max(...options.map(o=>o.score))
 assert.equal(options.filter(o=>o.score===best).length,1)
 const winner=options.findIndex(o=>o.score===best)
 return {v,turn,aim,title,brief,topic,why,tip,foot,metric,options,winner,
   seed:g.seed,table:G.venues[v],hero:p.hero,facing:g.players[p.opponent].hero,
   hp:p.hp,armor:p.armor,gold:p.gold,tier:p.tier,
   board:p.board.map(face),hand:p.hand.map(face),offers:p.shop.map(face),market:p.market.map(face),
   before,replay}
}
export function packAll(){
 return cases.map((_,v)=>packCase(v))
}
if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 for(const c of packAll())console.log(c.seed,c.turn,c.options.map(o=>[o.score,o.damage,o.attacks]),'ABC'[c.winner])
}

