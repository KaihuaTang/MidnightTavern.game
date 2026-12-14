import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import * as G from '../src/logic/game.js'
import {layout} from '../src/scene/layout.js'
import {cardLayout} from '../src/scene/market.js'
import {finish,makeGlints,scatter,sweep} from '../src/scene/gilt.js'
import {badgeH,cardH} from '../src/scene/prints.js'

const table=layout({w:1600,h:900,narrow:false})
function fixture(){
 const g=G.lobby({seed:'MT-089',hero:8,venue:0,tribes:[0,1,2,3,4]})
 assert(G.start(g))
 const p=g.players[0]
 const unit=(id,gold)=>G.blankMinion(id,p.serial++,gold)
 G.setShop(g,p,[0,0,5],5)
 return {g,p,unit}
}
const offers=(p,ghost)=>cardLayout(table,p,ghost).filter(s=>s.zone==='shop').map(finish)

test('A shop copy only sees ordinary owned minions, even with a frozen row and a drag gap',()=>{
 const {p,unit}=fixture()
 p.frozen=true
 p.hand.push(unit(0,true),G.spellCard(0,p.serial++))
 p.board.push(unit(5,true))
 assert.deepEqual(offers(p),['','','',''])
 p.hand.push(unit(0),unit(5))
 assert.deepEqual(offers(p),['pair','pair','pair',''])
 p.board.push(unit(0))
 p.hand.push(unit(5))
 const original=structuredClone(p)
 const triple=['triple','triple','triple','']
 assert.deepEqual(offers(p),triple)
 assert.deepEqual(offers(p,{zone:'board',c:p.board[1],i:1,at:0}),triple)
 assert.deepEqual(offers(p,{zone:'hand',c:p.hand[2],i:2,at:0}),triple)
 assert.deepEqual(p,original)
 p.shop[0].gold=true
 assert.deepEqual(offers(p),['gold','triple','triple',''])
})

test('Each purchase updates the remaining offer and the actual triple owns a single finish',()=>{
 const {g,p,unit}=fixture()
 p.gold=6;p.hand.push(unit(0))
 assert.deepEqual(offers(p),['pair','pair','',''])
 assert(G.buy(g,p,0))
 assert.deepEqual(offers(p),['triple','',''])
 assert(G.buy(g,p,0))
 assert.equal(p.hand.length,1)
 const slot=cardLayout(table,p).find(s=>s.zone==='hand')
 assert.equal(finish(slot),'gold')
 assert.equal(finish({...slot,zone:'battle'}),'gold')
 assert.equal(finish({...slot,zone:'battle',shatter:.01}),'')
 assert.equal(finish({...slot,zone:'show'}),'')
 G.setShop(g,p,[0],0)
 assert.deepEqual(offers(p),['',''])
})

test('The light batch is bounded, seekable and stationary with reduced motion',()=>{
 const {p,unit}=fixture()
 p.board.push(unit(0),unit(0),unit(5),unit(6,true))
 for(const s of cardLayout(table,p).filter(finish)){
   const style=finish(s),h=s.zone==='board'?badgeH:cardH
   const batch=makeGlints({root:new T.Group(),geo:{h}},new T.MeshBasicMaterial())
   const geo=batch.mesh.geometry
   const sample=(slot,t)=>{
     batch.draw(style,slot,t)
     assert(geo.drawRange.count>0&&geo.drawRange.count<=geo.index.count)
     for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite))
     return Array.from(geo.attributes.position.array.slice(0,geo.drawRange.count*2))
   }
   const initial=sample(s,3.754)
   for(let i=0;i<48;i++)assert.notDeepEqual(sample(s,i*.123),initial)
   assert.deepEqual(sample(s,3.754),initial)
   const quiet={...s,still:true}
   const shot=sample(quiet,2)
   const uploads=geo.attributes.position.version
   assert.deepEqual(sample(quiet,77),shot)
   assert.equal(geo.attributes.position.version,uploads)
   assert.equal(sweep(quiet,2),sweep(quiet,77))
   assert.notEqual(sweep(s,2),sweep(s,77))
   if(style==='gold'){
     assert(sweep({...s,polish:0},1)<0&&sweep({...s,polish:1},1)>300)
     assert(sweep({...s,polish:.5},1)>0&&sweep({...s,polish:.5},1)<300)
   }
   geo.dispose();batch.mesh.material.dispose()
 }
})

test('Third-copy sparks are denser and brighter while the central artwork stays unobstructed',()=>{
 const {unit}=fixture(),slot={zone:'shop',c:unit(0)}
 const lights=style=>{
   let n=0,area=0
   scatter((id,x,y,w,h,a,alpha)=>{
     assert(x<30||x>270||y<25||y>400)
     assert(w>0&&h>0&&alpha>=0&&alpha<=1)
     n++;area+=w*h*alpha
   },style,slot,cardH,1.7)
   return {n,area}
 }
 const pair=lights('pair'),third=lights('triple')
 assert(third.n>1.6*pair.n&&third.area>2*pair.area)
})
