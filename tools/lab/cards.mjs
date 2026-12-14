// Snapshot associations, not causal estimates. Count each card ID once per seat.
import {units,tribes} from '../../src/logic/game.js'
import {markWords} from '../../src/data/marks.js'

export function cardSummary(s){
 const headings=['ID','随从','Minion','种族','星级','专长','开放局数']
 for(const turn of ['第8回合','第10回合','终局'])
  for(const metric of ['席数','平均名次','前四率(%)','夺冠率(%)'])headings.push(turn+metric)
 headings.push('冠军阵容出现率(%)')
 const rows=[headings]
 for(const {id,name,tribe,tier,token,mark} of units){
  if(token)continue
  const record=s.unit[id]
  const row=[id,...name,tribes[tribe][0],tier,mark?markWords[mark.op][0]:'',tribe===9?s.games:s.tribes[tribe]]
  for(const {n,rank,top,win} of [record.early,record.late,record.last]){
   row.push(n,n?(rank/n).toFixed(3):'',n?(100*top/n).toFixed(2):'',n?(100*win/n).toFixed(2):'')
  }
  row.push((100*record.last.win/s.games).toFixed(3))
  rows.push(row)
 }
 const quote=x=>typeof x==='number'?x:'"'+x.replaceAll('"','""')+'"'
 return '\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n'
}
