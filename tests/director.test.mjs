import test from 'node:test'
import assert from 'node:assert/strict'
import {lobby,start,battle,advance,replay} from '../src/logic/game.js'
import {layout} from '../src/scene/layout.js'
import {Director,headline} from '../src/scene/director.js'
import {ACCENTS} from '../src/data/accents.js'
import {SFX} from '../src/data/sounds.js'

test('Cinematic traces stay in lockstep with every venue and contain no invalid transforms',()=>{
 const kinds=new Set()
 for(let i=0;i<12;i++){
  const l=layout(i%2?{w:900,h:1710,narrow:true}:{w:1600,h:900,narrow:false},true)
  const g=lobby({seed:'MT-film-'+i,venue:i%6})
  start(g)
  while(g.phase!=='end'){
   battle(g,true)
   advance(g)
  }
  for(const card of g.tape){
    const r=replay(card),d=new Director(r,l,i%2)
    assert.equal(d.frames.filter(f=>f.e.type==='hit').length,r.f.attacks)
    for(const c of d.cues)assert.ok(SFX[c.name]||ACCENTS[c.name],c.name)
    for(const e of d.fx){
     assert.ok(Number.isFinite(e.pt.x)&&Number.isFinite(e.pt.y))
    }
    for(const F of d.frames){
     kinds.add(F.e.type)
     assert.ok(headline(F,0)&&headline(F,1))
     for(const t of [F.at+.001,F.beat,F.at+F.duration-.002]){
        const {slots,cam,f}=d.pose(t)
        assert.equal(f,F)
        assert.ok(Object.values(cam).every(Number.isFinite))
        for(const s of slots){
          for(const k of ['x','y','z','w','h','tilt','rot','flip'])assert.ok(Number.isFinite(s[k]),F.e.type+'/'+k)
        }
     }
    }
    const {slots}=d.pose(d.duration)
    assert.deepEqual(slots.map(s=>s.c.uid).sort(),r.f.boards.flat().map(c=>c.uid).sort())
  }
 }
 for(const type of ['start','hit','fall','summon','buff','spell','reborn','end'])assert.ok(kinds.has(type))
})


test('Steady is shake-free by default, fixed is static, reduced motion overrides every lens',()=>{
 const g=lobby({seed:'STILL'}),l=layout({w:1600,h:900,narrow:false},true)
 start(g)
 for(let i=1;i<8;i++){battle(g,true);advance(g)}
 const d=new Director(battle(g,true),l,1)
 let maxJump=0,tracked=0,clock=0,last=d.pose(0).cam,strong=0
 while(clock<d.duration){
   const neutral=d.pose(clock).cam,off=d.pose(clock,0,false,2).cam,q=d.pose(clock,2,true,2).cam
   assert.deepEqual(neutral,d.pose(clock,1,false,0).cam)
   assert.deepEqual(off,q)
   assert.equal(neutral.roll,0)
   assert.equal(neutral.orbit,0)
   assert.equal(off.zoom,1)
   assert.ok(neutral.zoom<=1.032)
   const shake=d.pose(clock,1,false,2).cam
   strong=Math.max(strong,Math.abs(neutral.y-shake.y))
   maxJump=Math.max(maxJump,Math.hypot(neutral.x-last.x,neutral.y-last.y))
   tracked=Math.max(tracked,Math.abs(neutral.x))
   last=neutral;clock+=1/60
 }
 assert.ok(tracked>.2)
 assert.ok(maxJump<.6)
 assert.ok(strong>2)
})
