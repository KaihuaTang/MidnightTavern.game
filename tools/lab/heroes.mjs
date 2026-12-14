// Export one row for every hero. Keep balanced and drafted populations apart.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {heroes,venues,lobby,start} from '../../src/logic/game.js'
import {schedule} from './schedule.mjs'
import {pathToFileURL} from 'node:url'

export function heroSummary(panel,draft){
 assert.equal(panel.hash,draft.hash)
 const data=panel.stats

 // Human players only meet seven opponents. Recreate the ordinary lobby
 // draws, ignoring seat zero. Its choice never changes the other menus.
 const {seed,n,difficulty}=draft.options
 const deal=schedule(seed)
 const botPicks=heroes.map(()=>0)
 const blocks=[20,50,100].map(size=>({size,seen:new Set(),counts:[]}))
 for(let i=0;i<n;i++){
  const g=lobby({...deal(i),difficulty,sim:true})
  start(g)
  for(const p of g.players.slice(1)){
   botPicks[p.hero]++
   for(const b of blocks)b.seen.add(p.hero)
  }
  for(const b of blocks)if((i+1)%b.size===0){
   b.counts.push(b.seen.size)
   b.seen.clear()
  }
 }
 const coverage=blocks.map(({size,counts})=>{
  const all=counts.filter(n=>n===heroes.length).length
  const mean=counts.reduce((x,y)=>x+y,0)/counts.length
  return {size,mean,all,total:counts.length}
 })
 const pct=(h,key)=>(100*h[key]/h.n).toFixed(2)
 const rank=h=>(h.rank/h.n).toFixed(3)
 const table=[['ID','英雄','Hero','护甲','技能费用','轮换出场','平均名次','前四率(%)','夺冠率(%)',
  ...venues.map(v=>v[0]+'名次'),'电脑四选一出场','七位对手出场']]
 for(const hero of heroes){
  const i=hero.id,h=data.hero[i]
  assert.equal(h.n,8*panel.options.n/heroes.length)
  table.push([i,...hero.name,hero.armor,hero.cost<0?'被动':hero.cost,h.n,rank(h),pct(h,'top'),pct(h,'win'),
   ...data.byVenue.map(v=>rank(v[i])),draft.stats.hero[i].n,botPicks[i]])
 }
 const escape=x=>typeof x==='number'?x:'"'+x.replaceAll('"','""')+'"'
 const csv='\uFEFF'+table.map(row=>row.map(escape).join(',')).join('\r\n')+'\r\n'
 return {coverage,botPicks,csv}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const folder='docs/verification/balance-'
 const read=key=>JSON.parse(readFileSync(folder+key+'.json'))
 const {coverage,csv}=heroSummary(read('panel'),read('draft'))
 for(const {size,mean,all,total} of coverage)
  console.log(size,'games per block',mean.toFixed(2),'heroes seen on average, all seen in',all,'of',total)
 writeFileSync(folder+'heroes.csv',csv)
}
