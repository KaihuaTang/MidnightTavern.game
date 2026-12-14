// Only numeric report sections are regenerated. Keep the surrounding
// player-facing explanations and the historical samples under version control.
import {combinations} from './schedule.mjs'
import {heroes,units,tribes,venues} from '../../src/logic/game.js'

const num=n=>n.toLocaleString('en-US')
const mean=(s,key='rank')=>s[key]/s.n
const rank=s=>mean(s).toFixed(2)
const pc=(s,key='win',digits=1)=>(100*mean(s,key)).toFixed(digits)+'%'
const row=(...items)=>'| '+items.join(' | ')+' |'
const sum=(rows,k)=>rows.reduce((n,x)=>n+x[k],0)
const spread=(a,f=x=>x)=>[f(Math.min(...a)),f(Math.max(...a))]
const range=rows=>spread(rows.map(x=>mean(x)),v=>v.toFixed(2)).join('–')
const rms=rows=>Math.sqrt(rows.reduce((n,x)=>n+(mean(x)-4.5)**2,0)/rows.length).toFixed(3)
const list=a=>a.slice(0,-1).join(', ')+' and '+a.at(-1)
const lines=rows=>rows.join('\n')
function table(labels,rows){
 return lines([row(...labels),row('---',...labels.slice(1).map(()=> '---:')),...rows.map(cols=>row(...cols))])
}
function skillTable(group,zh=false){
 const labels=zh?['难度','平均名次','前四率','夺冠率']:['Difficulty','Mean finish ↓','Top four','First']
 const names=zh?['休闲','标准','专家']:['Casual','Standard','Expert']
 return table(labels,group.difficulty.map((s,i)=>[names[i],rank(s),pc(s,'top',2),pc(s,'win',2)]))
}
function ordered(rows){
 return ['rank','top','win'].every(k=>rows.slice(1).every((s,i)=>
   (mean(rows[i],k)-mean(s,k))*(k==='rank'?1:-1)>0))
}

export function render({runs,summary,reference:old,stress}){
 const balance={},ai={}
 const stats=k=>runs[k].stats
 const s=stats('panel'),draft=stats('draft'),mixed=stats('mixed'),trial=stats('draft-mixed')
 const ids=[0,14,16,26,30,46,48,57,60,63,64,69,...heroes.slice(old.hero.length).map(h=>h.id)]
 balance.heroes=`旧版 ${old.hero.length} 位英雄的平均名次范围为 **${range(old.hero)}**，本版 ${s.hero.length} 位英雄的范围为 **${range(s.hero)}**。两组平均名次相对 4.5 的均方根偏差分别为 ${rms(old.hero)} 和 ${rms(s.hero)}。新版英雄没有旧版数据，标作「—」。两个版本的牌池和策略均有差异。每位英雄在定稿样本中有 ${num(s.hero[0].n)} 次出场。若按均匀名次近似，单个英雄的平均名次标准误约 ${Math.sqrt(5.25/s.hero[0].n).toFixed(3)}。一两个百分点的前四率差距不宜直接当作强弱顺序。

${table(['英雄','原平均名次','现平均名次','前四率','夺冠率'],ids.map(i=>{
 const h=s.hero[i]
 return [heroes[i].name[0],old.hero[i]?rank(old.hero[i]):'—',rank(h),pc(h,'top'),pc(h)]
}))}`

 const raven=s.hero[46],undead=s.withTribe[2][46]
 const absent=(raven.rank-undead.rank)/(raven.n-undead.n)
 balance.venues=`场馆和种族会影响选角。人鱼歌后能重复夜市的限定法术，在狐火夜市平均第 ${rank(s.byVenue[2][43])}，在熔金王座平均第 ${rank(s.byVenue[5][43])}。摩根勒菲能补齐对子，在三连返金的熔金王座平均第 ${rank(s.byVenue[5][19])}。开放亡灵时黑羽天使平均第 ${rank(undead)}，未开放时约第 ${absent.toFixed(2)}。各场馆单独统计时，每位英雄只有 ${s.byVenue[0][0].n} 次出场。`

 const grouped=s.cohorts[8]
 const cohortTable=table(['第 8 回合分组','席位','原名次','现名次','原夺冠','现夺冠','留到最后','终局夺冠'],grouped.map((group,i)=>{
  const ref=old.cohorts[8][i]
  const stay=(100*s.transitions[i][i].n/group.n).toFixed(1)+'%'
  return [i===9?'混合或中立':tribes[i][0],num(group.n),ref?rank(ref):'—',rank(group),ref?pc(ref):'—',pc(group),stay,pc(s.cohorts.last[i])]
 }))
 const presence=(data,id)=>(100*data.unit[id].last.win/data.games).toFixed(1)+'%'
 const common=s.unit.reduce((best,x,i)=>!units[i].token&&x.last.win>s.unit[best].last.win?i:best,0)
 const changes=[95,205,42].map(i=>units[i].name[0]+'从 '+presence(old,i)+' 变为 '+presence(s,i)).join('，')
 balance.cohorts=`第 6 回合记录到 ${num(sum(s.cohorts[6],'n'))} 席。第 8 回合记录到 ${num(sum(grouped,'n'))} 席，保留当轮出局者。「留到最后」表示第 8 回合在该组的席位中，最后一战仍归入同组的比例。「终局夺冠」另按最后一战的分组计算。

${cohortTable}

野兽按最后一战分组，调整前仅有 ${pc(old.cohorts.last[0])} 夺冠。新版这一比例为 ${pc(s.cohorts.last[0])}。第 8 回合就走野兽的玩家，夺冠率从 ${pc(old.cohorts[8][0])} 变为 ${pc(grouped[0])}。深潜者同期从 ${pc(old.cohorts[8][7])} 变为 ${pc(grouped[7])}。单按最后一战分类，容易漏掉转型前的投入。

[全部 ${units.filter(u=>!u.token).length} 张随从明细](verification/balance-cards.csv) 列出各牌的开放局数和三个时间点的表现。看单卡在全部冠军阵容中的出现率，${changes}。${units[common].name[0]}最常见，占 ${presence(s,common)}。电脑对复制身材、攻击顺序和保留手牌的估值会影响这些数字。真人若主动安排手牌和站位，可能更常用世界之蛇。`

 const chosen=spread(draft.hero.map(h=>h.n),num),rivals=spread(summary.botPicks,num)
 const oldDraft='[the earlier draft policy](verification/balance-draft-before.json)'
 const [,fifty,hundred]=summary.coverage
 ai.coverage=`Across [${num(draft.games)} standard drafts](verification/balance-draft.json), the eight seats chose every hero between ${chosen.join(' and ')} times. The range was 2 to 2,015 under ${oldDraft}, with a smaller roster and different offers. Looking only at the seven opponents, the new range was ${rivals.join(' to ')}. In ${fifty.total} nonoverlapping blocks of 50 games, those seven opponents showed ${fifty.mean.toFixed(2)} different heroes on average. All ${heroes.length} appeared in ${fifty.all} blocks. At 100 games per block, all appeared in ${hundred.all} of ${hundred.total} blocks. These measurements describe these seeds and policies. Individual players may meet repeats sooner or later.`

 const sorted=trial.venueDifficulty.every(ordered)
 const venueTable=table(['Venue','Casual mean','Standard mean','Expert mean','Casual first','Standard first','Expert first'],
  trial.venueDifficulty.map((rows,i)=>[venues[i][1],...rows.map(rank),...rows.map(x=>pc(x,'win',2))]))
 ai.difficulties=`${skillTable(trial)}

Each venue contributes ${num(trial.venueDifficulty[0][0].n)} seats per difficulty. ${sorted?'The ordering holds for all three measures at each venue.':'The ordering varies by venue.'} There is still substantial overlap between individual finishes.

${venueTable}

A [second trial](verification/balance-mixed.json) assigned each hero equally often within each venue and rotated recruit difficulty across seats. Mean finishes were ${list(mixed.difficulty.map(rank))}. First-place rates were ${list(mixed.difficulty.map(x=>pc(x,'win',2)))}. The [earlier policy](verification/balance-mixed-before.json) with a smaller roster scored 4.96, 4.05 and 4.49. These are computer matches and do not predict human win rates.`

 const keys=['panel','random','draft','casual','expert','mixed','draft-mixed']
 const groups=keys.map(stats)
 const mode={panel:'均衡轮换',random:'随机首选',draft:'电脑四选一'}
 const difficulty={0:'休闲',1:'标准',2:'专家',mixed:'三档同桌'}
 const matches=table(['选角','招募难度','局数','平均回合'],keys.map(k=>{
  const {stats:g,options:o}=runs[k]
  return ['['+mode[o.mode]+'](verification/balance-'+k+'.json)',difficulty[o.difficulty],num(g.games),(g.rounds/g.games).toFixed(2)]
 }))
 const longest=Math.max(...groups.map(g=>g.duration.findLastIndex(x=>x>0)))
 const superiors=sorted&&ordered(trial.difficulty)&&ordered(mixed.difficulty)
 balance.health=`定稿各组共 ${num(sum(groups,'games'))} 局，${num(sum(groups,'clashes'))} 场战斗，未触发战斗中止保护。${sum(groups,'extra')} 局进入第 24 回合，最长 ${longest} 回合。标准难度均衡轮换平均第 ${(s.firstOut/s.games).toFixed(2)} 回合首次淘汰，平均第 ${(s.rounds/s.games).toFixed(2)} 回合结束。每席平均 ${(sum(s.hero,'triples')/s.games/8).toFixed(2)} 次三连、${(sum(s.hero,'spells')/s.games/8).toFixed(2)} 次施法。八个座位的平均名次分布在 ${range(s.seat)}。

七组都覆盖了 ${combinations.length} 种五族组合。标准难度均衡轮换中，每种组合出现 ${s.games/combinations.length} 次，每位英雄在每个座位上出场 ${s.heroSeats[0][0]} 次。其余各组每种组合出现 ${draft.games/combinations.length} 次。每组内同一组合在六个场馆的出场数最多相差一局。

${matches}

[全英雄明细](verification/balance-heroes.csv) 给出各英雄的护甲、技能费用、六个场馆的平均名次和四选一入选数。本版 ${num(draft.games)} 局标准难度四选一中，每位英雄出场 ${chosen.join('–')} 次。只看玩家面对的七席，每位英雄出现 ${rivals.join('–')} 次。

下表来自四选一的三档同桌试验。每档 ${num(trial.difficulty[0].n)} 席，难度按座位和场次轮换。${superiors?'六个场馆分别统计时，三项指标都保持同样的难度顺序。均衡分配英雄后只比较招募决策，也得到相同的顺序。':'不同场馆或选角方式下的难度顺序存在差异。'}详见[对手策略与分场馆结果](ai.md)。

${skillTable(trial,true)}

另做 [${num(stress.count)} 场战斗压力测试](verification/balance-stress.json)。双方均满场，抽取召唤、护盾、复制、亡语、孵化、助威和混合专长七类阵容，允许超过共享库存的金色牌和额外关键词。这批测试只检查结算。最长 ${stress.maxAttacks} 次攻击，未触发保护上限。每隔 97 场抽查一次回放，共 ${stress.replays} 场，记录回放与关闭回放时的战斗结果和结算一致。`
 return {balance,ai}
}
