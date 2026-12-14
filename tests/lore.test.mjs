import {test} from 'node:test'
import assert from 'node:assert/strict'
import {units,heroes,spells} from '../src/logic/common.js'
import {lore} from '../src/data/lore.js'

test('Every card has a unique compact story in both languages',()=>{
 const seen = new Set()
 for(const [kind,cards] of Object.entries({u:units,h:heroes,s:spells})){
  assert.equal(lore[kind].length,cards.length)
  for(const [index,card] of cards.entries()){
   const label = kind+index+' '+card.name[1]
   assert.equal(card.id,index,label)
   const pair = lore[kind][card.id]
   assert.equal(pair.length,2,label)
   assert.match(pair[0],/\p{Script=Han}/u,label)
   assert.match(pair[1],/[A-Za-z]/,label)
   assert.doesNotMatch(pair[1],/\p{Script=Han}/u,label)
   for(const [lang,line] of pair.entries()){
    assert.equal(line,line.trim(),label)
    assert.ok([...line].length <= (lang===0?44:116),label)
    assert.doesNotMatch(line,/[\r\n\t]/,label)
    assert.ok(!seen.has(line),label)
    seen.add(line)
   }
  }
 }
})
