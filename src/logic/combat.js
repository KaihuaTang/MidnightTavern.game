import {units,def,blankMinion,rand,pick,shuffle,tribe,rank,allowed,select,incr,plus,remove,gate,scale,caps} from './common.js'

import {oath,circuits,collect,engage} from './clash.js'
// Combat is a pure function of the signed-up teams and a private roll seed.
// It never mutates a shop player. Only the explicit settlement ledger survives.
export function enlist(p){
 return {i:p.i,hero:p.hero,powers:p.powers.map(c=>({...c})),tier:p.tier,hp:p.hp,armor:p.armor,
  army:p.army,casts:p.casts,round:p.round,hand:p.hand.length,ahead:p.ahead.map(a=>({...a})),
  board:p.board.map(visible),nick:p.nick}
}
function visible(c){
 const v={kind:'u',id:c.id,uid:c.uid,a:c.a,h:c.h,k:c.k,gold:c.gold||false}
 if(c.wounded)v.wounded=true
 if(c.fired)v.fired=true
 if(c.slipped)v.slipped=true
 if(c.caught)v.caught=c.caught
 if(c.cheers)v.cheers=c.cheers
 if(c.drySoul)v.drySoul=true
 if(c.vow)v.vow=Object.keys(c.vow)
 return v
}
const book=()=>({gains:{},army:0,spells:[]})
const active=c=>c.h>0
const echoOps=new Set(['echoDeath','repeatOpen'])
export function fight(input,record=false){
 const rng={rng:input.seed}
 const teams=input.sides.map(t=>({...t,powers:t.powers.map(c=>({...c})),hand:{length:t.hand},meters:{},grave:[],
   board:t.board.map(c=>({...c,root:c.uid})),cursor:0}))
 let serial=20000000
 let first=teams[0].board.length===teams[1].board.length?+(rand(rng)<.5):+(teams[1].board.length>teams[0].board.length)
 let turn=first,attacks=0,guard=0,halted=false
 const sides=[first,1-first],seq=[],settle=[book(),book()]
 for(const t of teams)oath(t)
 const shot=()=>teams.map(t=>t.board.map(visible))
 const trace=(type,side,from,misc={})=>{
   if(record)seq.push({type,side,from:from?.uid,source:from?{kind:from.kind,id:from.id}:null,...misc,boards:shot()})
 }
 const valid=(s,c)=>c.kind!=='u'||(c.h>0&&teams[s].board.includes(c))
 const store=(s,c,a,h)=>{
  if(!c.root)return
  const b=settle[s].gains[c.root]??=[0,0]
  b[0]+=a;b[1]+=h
 }
 const room=s=>teams[s].board.length<7
 function insert(s,newborn,pos,c,mode='summon',op){
   const t=teams[s]
   if(!room(s))return false
   const i=Math.max(0,Math.min(pos,t.board.length))
   if(tribe(newborn)===2)newborn.a=caps(newborn.a+t.army)
   if(i<t.cursor)t.cursor++
   t.board.splice(i,0,newborn)
   trace(mode,s,c,{to:newborn.uid,op})
   signal(s,'spawn',newborn)
   if(mode==='reborn')signal(s,'reborn',newborn)
   return true
 }
 function invoke(s,c,when,ev={}){
   if(halted||!c)return
   const list=def(c).rules,t=teams[s]
   for(let j=0;j<list.length;j++){
     const rule=list[j]
     if(rule.when!==when||!allowed(rule,t,ev.source))continue
     if(ev.repeated&&echoOps.has(rule.op))continue
     if(c.echo&&rule.op==='echoFallen')continue
     if(!gate(t.meters,rule,c,j))continue
     apply(s,c,rule,ev)
   }
 }
 function signal(s,when,source,more){
   const t=teams[s]
   for(const c of t.powers.concat(t.board)){
     if(!valid(s,c))continue
     if(c===source&&(when==='spawn'||when==='allyAttack'))continue
     invoke(s,c,when,{source,...more})
   }
 }
 function apply(s,c,e,ev={}){
   const t=teams[s],enemy=teams[1-s].board
   const n=scale(e,t,c)
   if(!n||halted)return
   if(++guard>1200){halted=true;return}
   const amt=(e.n||1)*n,at=ev.pos??t.board.indexOf(c)
   const to=select(rng,e.to,t.board,c,ev.source,ev.picked,at,enemy.filter(active))
   const alive=to.filter(o=>o&&o.h>0)
   const deltas=[]
   function give(o,a,h,key=''){
      if(!o||o.h<=0)return
      const changes=incr(o,a,h)
      if(key)plus(o,key)
      if(e.permanent)store(s,o,...changes)
      deltas.push({uid:o.uid,a:changes[0],h:changes[1],key})
   }
   const anchor=typeof ev.pos==='number'?ev.pos:(t.board.indexOf(c)>=0?t.board.indexOf(c)+1:t.board.length)
   switch(e.op){
     case 'buff':case 'grant':
       for(const x of alive)give(x,(e.a||0)*n,(e.h||0)*n,e.key)
       break
     case 'blast':
       if(alive.length)damage('spell',s,c,alive.map(target=>({target,side:1-s,d:amt})))
       break
     case 'stone':
       for(const x of alive){const prev=x.a;x.a=Math.max(1,Math.floor(prev*.5));deltas.push({uid:x.uid,a:x.a-prev,h:0})}
       break
     case 'copyStats':
       if(alive.length&&c.h>0){
         const a=c.a,h=c.h
         c.a=caps(alive[0].a*n);c.h=caps(alive[0].h*n)
         deltas.push({uid:c.uid,a:c.a-a,h:c.h-h})
       }
       break
     case 'mirrorStats':
       if(alive.length)give(c,alive[0].a*n,alive[0].h*n)
       break
     case 'copyKey':{
       const before=c.k
       for(const x of alive)for(const k of x.k)plus(c,k)
       if(before!==c.k||n>1)give(c,n>1?5:0,n>1?5:0)
       break
     }
     case 'inherit':
       if(ev.source)give(c,Math.ceil(ev.source.a*.5)*n,0)
       break
     case 'summon':
       for(let i=0;i<amt&&room(s);i++)insert(s,blankMinion(e.id,serial++),anchor+i,c)
       break
     case 'haunt':{
       const target=to[0]
       if(!target)break
       for(let i=0;i<amt&&room(s);i++){
         const x=blankMinion(target.id,serial++)
         x.h=1;x.echo=true
         remove(x,'R')
         insert(s,x,anchor+i,c,'summon')
       }
       break
     }
     case 'echoFallen':{
       const past=t.grave.filter(o=>!o.echo&&o.id!==c.id).slice(-amt)
       let i=0
       for(const x of past){
          if(!room(s))break
          const ghost=blankMinion(x.id,serial++,x.gold)
          ghost.echo=true
          insert(s,ghost,anchor+i++,c)
       }
       break
     }
     case 'echoDeath':case 'repeatOpen':
       for(const x of alive){
        if(x===c)continue
        for(let i=0;i<amt;i++)invoke(s,x,e.op==='echoDeath'?'death':'open',{repeated:true})
       }
       break
     case 'army':
       t.army+=amt;settle[s].army+=amt
       for(const x of t.board)if(tribe(x)===2)give(x,amt,0)
       break
     case 'spell':
       for(let i=0;i<amt;i++)settle[s].spells.push(e.id)
       trace('reward',s,c,{id:e.id,n:amt})
       break
     default:throw Error('Unknown combat effect '+e.op)
   }
   if(deltas.length)trace('buff',s,c,{why:e.when,op:e.op,deltas,permanent:!!e.permanent})
 }
 // A full strike, including retaliation and both Cleave neighbors, is recorded
 // in one simultaneous event. Shields break before on-damage reactions.
 function damage(type,s,c,shots,meta){
   const impacts=[],over=[0,0]
   const hurt=[],shields=[]
   for(const {target,side,d,attacker,burn} of shots){
     if(d<=0||target.h<=0)continue
     const blocked=target.k.includes('S')
     let venom=false
     if(blocked){
       remove(target,'S');shields.push([side,target])
     }else{
       over[side]+=Math.max(0,d-target.h)
       target.h-=d
       target.wounded=true
       if(attacker?.k.includes('V')){
        remove(attacker,'V');target.h=Math.min(0,target.h);venom=true
       }
       if(target.h>0)hurt.push([side,target])
     }
     impacts.push({uid:target.uid,side,d:blocked?0:d,blocked,venom,lethal:target.h<=0,burn:!!burn})
   }
   trace(type,s,c,{to:shots[0]?.target.uid,impacts,...meta})
   if(over[s])collect(teams[s],s,over[s],trace)
   if(over[1-s])collect(teams[1-s],1-s,over[1-s],trace)
   for(const [side,x] of shields)signal(side,'shield',x)
   for(const [side,x] of hurt){
     if(!valid(side,x))continue
     invoke(side,x,'hurt')
     signal(side,'hurtAlly',x)
   }
   if(type==='hit'&&c.h>0&&shots[0].target.h<=0)invoke(s,c,'kill')
 }
 // The cursor is a boundary between slots. Closures to the left move that
 // boundary. A new summon in the attacker's vacated position is ready next.
 function resolve(s){
   let wave=0
   while(!halted&&teams.some(t=>t.board.some(c=>!active(c)))){
     if(++wave>64){halted=true;return}
     const dropped=[]
     for(const side of [s,1-s]){
       const t=teams[side]
       for(let j=0;j<t.board.length;){
         const c=t.board[j]
         if(active(c)){j++;continue}
         t.board.splice(j,1)
         if(j<t.cursor)t.cursor--
         dropped.push({side,c,pos:j})
       }
     }
     trace('fall',s,null,{uids:dropped.map(x=>x.c.uid)})
     const offsets=[0,0]
     for(const {side,c,pos} of dropped){
       const t=teams[side],idx=pos+offsets[side],len=t.board.length
       signal(side,'alliedDeath',c,{pos:idx})
       invoke(side,c,'death',{pos:idx})
       if(c.k.includes('R')&&room(side)){
         const reborn=blankMinion(c.id,serial++,c.gold)
         reborn.h=1;reborn.root=c.root;reborn.echo=c.echo
         remove(reborn,'R')
         insert(side,reborn,idx+(t.board.length-len),c,'reborn')
       }
       t.grave.push(c)
       offsets[side]+=t.board.length-len
     }
     // Last Breath and Reborn get first use of every space in this wave.
     const filled=[0,0]
     for(const {side,pos} of dropped){
       const t=teams[side]
       if(!t.eggs.length||!room(side))continue
       const egg=t.eggs.shift()
       const place=pos+filled[side]++
       insert(side,blankMinion(egg.id,serial++),place,egg.c,'summon','hatch')
     }
   }
 }
 trace('start',first,null,{first,eggs:teams.map(t=>t.eggs.length)})
 for(const s of sides)circuits(teams[s],s,trace)
 for(const s of sides){
   const t=teams[s]
   if(t.army){
    for(const x of t.board)if(tribe(x)===2)incr(x,t.army,0)
    trace('army',s,null,{amount:t.army})
   }
 }
 for(const s of sides){
   const t=teams[s]
   for(const a of t.ahead)apply(s,a.source,a.action,{picked:t.board.find(o=>o.uid===a.uid)})
 }
 resolve(first)
 // Lock the opening order before the first trigger. A replacement may fight
 // but cannot start the same combat again.
 const openings=teams.map(t=>t.powers.concat(t.board))
 for(let i=0;i<Math.max(...openings.map(a=>a.length));i++)for(const s of sides){
    const x=openings[s][i]
    if(!x||!valid(s,x))continue
    invoke(s,x,'open');resolve(s)
 }
 function next(s){
   const t=teams[s],l=t.board.length
   for(let k=0;k<l;k++){
     const i=(t.cursor+k)%l,c=t.board[i]
     if(c.a>0&&c.h>0){t.cursor=i+1;return c}
   }
 }
 while(teams.every(t=>t.board.length)&&attacks<200&&!halted){
   let c=next(turn)
   if(!c){turn=1-turn;c=next(turn);if(!c)break}
   const swings=c.k.includes('D')?2:1
   for(let strike=0;strike<swings&&attacks<200;strike++){
     if(!valid(turn,c)||c.a<=0)break
     const foe=1-turn,line=teams[foe].board
     if(!line.length)break
     signal(turn,'allyAttack',c)
     invoke(turn,c,'attack')
     resolve(turn)
     if(!line.length||!valid(turn,c))break
     const {shots,meta}=engage(teams[turn],turn,c,line,rng,trace)
     attacks++
     damage('hit',turn,c,shots,meta)
     resolve(turn)
   }
   turn=1-turn
 }
 const boards=shot(),alive=boards.map(a=>!!a.length)
 const winner=halted||alive[0]===alive[1]?-1:alive[0]?0:1
 const raw=winner<0?0:teams[winner].tier+boards[winner].reduce((s,c)=>s+rank(c),0)
 const dmg=Math.min(input.cap??99,raw)
 trace('end',winner,null,{raw,dmg})
 return {winner,first,raw,dmg,boards,settle,seq,attacks,halted:halted||attacks===200}
}
export function award(p,ledger){
 for(const c of p.board){
    const gains=ledger.gains[c.uid]
    if(gains)incr(c,...gains)
 }
 p.army+=ledger.army
 p.after.push(...ledger.spells)
 p.ahead=[]
}

