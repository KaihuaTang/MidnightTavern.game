// Twelve one-decision positions. Each call gets its own seats and RNGs.
// Stop at the decisive event rather than resolving the whole victory screen.
import {seat,makePool,setShop,play,move,recruitStart,recruitEnd,roll,freeze} from './tavern.js'
import {fight,enlist} from './combat.js'
import {blankMinion,spellCard} from './common.js'
import {bands} from '../data/marks.js'

export const drills=bands.flatMap((name,i)=>name?[i]:[])
const config=[
 [[4,3], [[1,16]]],
 [[24,26], []],
 [[48,49], [[4,16]]],
 [[72,73], [[1,4,'T'],[1,1]]],
 [[102,217], []],
 [[121,120], []],
 [[145], []],
 [[168], []],
 [[194,192], [[3,4],[1,2]]],
 null,
 [[253,252], [[3,3]]],
 [[276,277], [[2,5]]],
 [[300], []]
]
const snap=x=>x.map(o=>({...o}))
const get=(row,id)=>row.find(c=>c.id===id)
const check=v=>{if(!v)throw Error('Illegal training position')}
export function drill(index,option=null){
 check(drills.includes(index)&&[null,0,1].includes(option))
 const [home,targets]=config[index],op=bands[index]
 const p=seat(0,0,571),enemy=seat(1,0,889)
 const g={pool:makePool([0,3,4,6,12]),round:4,venue:0,notes:[]}
 p.powers=[];enemy.powers=[];p.round=4;p.gold=1
 // Opposing dummies are plain Drifters. Their custom practice stats are
 // printed next to the question and on the battlefield.
 p.board=home.map(id=>blankMinion(id,p.serial++))
 enemy.board=targets.map(([a,h,k=''])=>({...blankMinion(217,enemy.serial++),a,h,k}))
 if(index===3)p.hand.push(spellCard(72,p.serial++))
 if(index===4)p.hand.push(blankMinion(100,p.serial++))
 if(index===6)setShop(g,p,[146])
 if(index===7)p.hand.push(blankMinion(170,p.serial++))
 if(index===12){
   p.hand=[p.board.pop(),blankMinion(301,p.serial++)]
   check(play(g,p,0))
 }
 const field=board=>[...snap(board),...(index===6?snap(p.shop):[])]
 const before=field(p.board)
 if([4,7,12].includes(index))before.push({...p.hand[0],hand:true})
 const result={index,op,before,after:null,dummies:snap(enemy.board),choice:option,correct:null}
 if(option===null)return result
 const first=option===0
 const opening=()=>{
   const match=fight({sides:[enlist(p),enlist(enemy)],cap:5,seed:index===8?269:1},true)
   result.first=match.first
   return match.seq
 }
 const swap=()=>check(move(g,p,1,0))
 const set=(row,id,success,origin=id,metric='')=>{
   result.after=field(row)
   result.correct=!!success
   result.focus=get(result.after,id)?.uid
   result.from=get(result.after,origin)?.uid??result.focus
   result.metric=metric
   check(result.focus)
 }
 const mark=(id,source,condition)=>{
   const notes=g.notes.find(n=>n.type==='signature'&&n.op===op)
   set(p.board,id,notes&&condition(get(field(p.board),id)),source)
 }
 switch(index){
  case 0:{
    if(!first)swap()
    const event=opening().find(e=>e.type==='hit'&&e.source.id===4)
    result.dummies=snap(event.boards[1])
    set(event.boards[0],4,event.hunt>0,4,'−'+event.impacts[0].d)
    break
  }
  case 1:{
    if(first)swap()
    const seq=opening(),at=seq.find(e=>e.op==='circuit')||seq[0]
    set(at.boards[0],24,get(at.boards[0],24).a===4,26)
    break
  }
  case 2:{
    if(!first)swap()
    const seq=opening(),i=seq.findIndex(e=>e.type==='hit')
    const at=seq[i+1]?.op==='soul'?seq[i+1]:seq[i]
    result.dummies=snap(at.boards[1])
    set(at.boards[0],48,get(at.boards[0],48).a===5,49)
    break
  }
  case 3:{
    if(first)check(play(g,p,0))
    check(recruitEnd(g,p))
    const event=opening().find(e=>e.type==='hit'&&e.source.id===72)
    result.dummies=event.boards[1]
    const burned=event.impacts.filter(v=>v.burn).length
    set(event.boards[0],72,burned===1&&get(p.board,73).a===3,72,burned?'−1':'0')
    break
  }
  case 4:{
    check(play(g,p,0,first?1:2))
    check(recruitEnd(g,p))
    mark(217,102,c=>c.a===5)
    break
  }
  case 5:{
    if(first)check(roll(g,p))
    check(recruitEnd(g,p))
    mark(120,121,c=>c.h===5)
    break
  }
  case 6:{
    if(first)check(freeze(g,p))
    check(recruitEnd(g,p))
    mark(146,145,c=>c.a===5&&c.h===5)
    break
  }
  case 7:{
    check(play(g,p,0,first?0:1))
    check(play(g,p,0,0,get(p.board,168).uid))
    mark(168,168,c=>c.a===2&&c.h===5)
    break
  }
  case 8:{
    if(!first)swap()
    const seq=opening(),redirect=seq.find(e=>e.op==='slip')
    const hit=seq.find(e=>e.type==='hit')
    result.dummies=snap((redirect||hit).boards[1])
    set((redirect||hit).boards[0],192,hit.redirect&&hit.to===get(p.board,192).uid,194)
    break
  }
  case 10:{
    if(first)swap()
    const seq=opening(),i=seq.findIndex(e=>e.op==='hatch')
    const at=seq[seq[i+1].op==='buff'?i+1:i]
    result.dummies=snap(at.boards[1])
    set(at.boards[0],324,get(at.boards[0],253)?.a===2)
    break
  }
  case 11:{
    if(!first)swap()
    const seq=opening(),at=seq.find(e=>e.op==='rally'||e.type==='hit')
    result.dummies=snap(at.boards[1])
    set(at.boards[0],277,get(at.boards[0],277).a===4,276)
    break
  }
  case 12:{
    if(first){
       check(recruitEnd(g,p));g.round++
       recruitStart(g,p)
    }
    check(play(g,p,0))
    mark(301,300,c=>c.a===3)
    break
  }
 }
 return result
}
