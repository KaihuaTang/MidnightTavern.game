// Run from midnight with node --test tests/linguist.test.mjs.
// Exercise the actual collection and hover copy, including compact English.
// Each rule is checked separately so a number in a second ability cannot mask an error.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {heroes,units,spells} from '../src/logic/common.js'
import {words} from '../src/data/glossary.js'
import {describe,lexicon,ruleText} from '../src/data/text.js'

function* printed(){
 for(const d of [...heroes,...units,...spells]){
  for(const gold of d.kind==='u'&&!d.token?[false,true]:[false]){
   for(const l of [0,1]){
    const rows=describe(d,l,gold).split('\n')
    if(d.k)rows.shift()
    if(!d.rules.length)continue
    const label=d.kind+d.id+' '+d.name[l]+(gold?' gold':'')
    assert.equal(rows.length,d.rules.length,label)
    for(const [i,e] of d.rules.entries()){
     const full=ruleText(e,l,gold,d.kind==='h')
     for(const line of new Set([rows[i],full])){
      const m=gold?(e.mult??2):1
      yield {d,e,line,m,l,label:label+' / '+e.op+' / '+line}
     }
    }
   }
  }
 }
}

const stats=(a,h,m)=>'+'+a*m+'/+'+h*m
const pairs=line=>line.match(/\+\d+\/\+\d+/g)??[]
const amounts=line=>(line.match(/\d+/g)??[]).map(Number)

test('Stat gains retain Attack/Health order, Gold scaling and permanent combat rewards',()=>{
 for(const {e,line,m,l,label} of printed()){
  if(['buff','grant','shop','circuit','slip','rally','welcome','crystal','dues'].includes(e.op)){
   const expected=e.op==='crystal'?[stats(e.n,e.n,m)]:e.a||e.h?[stats(e.a,e.h,m)]:[]
   if(e.op==='dues')expected.push(stats(e.otherA,e.otherH,m))
   assert.deepEqual(pairs(line),expected,label)
  }
  if(e.key)assert.ok(line.includes(words[e.key][l]),label)
  if(e.permanent)assert.match(line,l?/permanent|rest of the game/i:/永久|本局/,label)
 }
})

test('Created cards retain their identity, printed base stats and keywords when the host turns Gold',()=>{
 for(const {d,e,line,m,l,label} of printed()){
  if(!['summon','hatch','spell'].includes(e.op))continue
  const child=e.op==='spell'?spells[e.id]:units[e.id]
  assert.ok(line.includes(child.name[l]),label)
  const effect=amounts(line.split(' · ').at(-1))
  assert.equal(effect[0],e.n*m,label)
  if(child.kind==='s')continue
  assert.deepEqual(effect.slice(1,3),[child.a,child.h],label)
  for(const k of child.k){
   assert.ok(lexicon(d).includes(k),label)
   assert.ok(line.includes(words[k][l]),label)
  }
 }
})

test('Combat triggers with counters reset in combat, including damage survived by an ally',()=>{
 // Keep this classification independent of isFight, which drives the UI itself.
 const inBattle=new Set(['attack','allyAttack','alliedDeath','hurt','hurtAlly','kill','reborn','shield','spawn'])
 for(const {e,line,l,label} of printed()){
  if(!e.limit&&!e.every)continue
  const period=inBattle.has(e.when)?[/每场|每次战斗/,/\bcombat\b|\bfight\b/i]:[/每回合/,/\bturn\b/i]
  assert.match(line,period[l],label)
 }
})

test('Signature caps distinguish doubled benefits from fixed charges and board reach',()=>{
 for(const {e,line,m,l,label} of printed()){
  if(!e.mark)continue
  const values=amounts(line)
  switch(e.op){
   case 'hunt':case 'soul':
    assert.deepEqual(values,[e.n*m],label)
    break
   case 'trail':
    assert.equal(values.at(-1),3,label)
    assert.deepEqual(values.slice(0,-1).filter(n=>n!==1),e.n*m===1?[]:[e.n*m],label)
    assert.ok(values.length>=2,label)
    break
   case 'graft':
    assert.equal(values.at(-1),e.cap*m,label)
    assert.match(line,({a:[/攻击/,/Attack/i],h:[/生命/,/Health/i],both:[/攻击和生命|双属性/,/both stats|Attack and Health/i]})[e.axis][l],label)
    break
   case 'dues':
    assert.deepEqual(values,[0,e.a*m,e.h*m,1,e.otherA*m,e.otherH*m],label)
    break
   case 'tide':
    assert.deepEqual(values,[1,3,e.a*m,2,4,e.h*m],label)
    break
   case 'rally':case 'welcome':
    assert.equal(values.at(-1),e.charges,label)
    break
  }
 }
})

test('Board edges, adjacent targets and frozen shop minions stay distinct in both languages',()=>{
 for(const {d,e,line,l,label} of printed()){
  if(!e.mark)continue
  const hero=d.kind==='h'
  const first=[/队首|最左/,/leftmost|first ally|opening leader/i]
  const last=[/队尾|最右/,/rightmost|last ally/i]
  const left=[/左邻/,/\bleft\b/i]
  const right=[/右邻/,/\bright\b/i]
  const check=(...roles)=>roles.forEach(role=>assert.match(line,role[l],label))
  switch(e.op){
   case 'graft':hero?check(first,last):check(left,right);break
   case 'dues':hero?check(first,last):check([/自身|自己/,/self|this minion/i],right);break
   case 'slip':check(right);if(hero)check(first);break
   case 'hunt':case 'trail':if(hero)check(first);break
   case 'soul':if(hero)check(last);break
   case 'crystal':{
    check([/冻/,/froz|freez/i],[/随从/,/minion/i])
    const edge={left:[/最左/,/leftmost/i],right:[/最右/,/rightmost/i],ends:[/两端/,/outer|both ends/i]}
    if(e.edge in edge)check(edge[e.edge])
    break
   }
   case 'welcome':
    if(e.to==='different')check([/随机/,/random/i])
    if(e.to==='sides')check([/自身两侧|自身相邻/,/host’s neighbors|this minion’s neighbors/i])
    break
  }
 }
})
