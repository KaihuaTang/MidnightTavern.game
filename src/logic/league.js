import {heroes,hash,shuffle,rand,power,clamp} from './common.js'
import {types,rivals,venues} from '../data/glossary.js'
import {makePool,seat,release,releaseAll,recruitStart,recruitEnd,worth,choose} from './tavern.js'
import {enlist,fight,award} from './combat.js'
import {draft,recruit} from './ai.js'

export const order=g=>g.players.slice().sort((a,b)=>a.place&&b.place?a.place-b.place:a.place?1:b.place?-1:worth(b)-worth(a)||a.i-b.i)
export const living=g=>g.players.filter(p=>!p.place)
export const damageCap=(round,count)=>count<=4?99:round<=3?5:round<=7?10:15
export function lobby({seed='MIDNIGHT',difficulty=1,venue=0,hero,sim=false,tribes,tutorial=false}={}){
 const rng={rng:hash(seed+' · guestbook')},mix=shuffle(rng,heroes.map(h=>h.id))
 const accepted=tribes&&new Set(tribes).size===5&&tribes.length===5&&tribes.every(t=>types.includes(t))
 const deal=accepted?tribes.slice():shuffle(rng,types).slice(0,5).sort((a,b)=>a-b)
 if(Number.isInteger(hero)&&heroes[hero]){
  const idx=mix.indexOf(hero)
  ;[mix[idx],mix[0]]=[mix[0],mix[idx]]
 }
 return {schema:2,seed:String(seed),rng:hash(seed+' · city'),difficulty:clamp(difficulty|0,0,2),venue:venues[venue]?Number(venue):0,
    phase:'draft',sim,round:0,tribes:deal,pool:makePool(deal),choices:mix.slice(0,4),mix,scout:{},
    players:[],pairs:[],notes:sim?null:[],ghost:null,tape:[],last:null,champion:-1,tutorial}
}
export function start(g,hero=g.choices[0]){
 if(g.phase!=='draft'||!g.choices.includes(hero))return false
 const nicks=shuffle(g,rivals.map((v,i)=>i)),styles=shuffle(g,[0,1,2,3,4,5,6])
 for(let i=0;i<8;i++){
  const list=g.mix.slice(i*4,i*4+4)
  const style=i?styles[i-1]:hash(g.seed+' · lead')%7
  const choice=i?(g.randomHeroes?list[0]:draft(g,list,g.difficulty,style,hash(g.seed+' · draft '+i))):hero
  const p=seat(i,list.includes(choice)?choice:list[0],hash(g.seed+' · seat '+i),nicks[i],style)
  p.aiState=hash(g.seed+' · style '+i)
  g.players.push(p)
 }
 delete g.mix
 enter(g)
 return true
}
// Even with eight seats there are just 105 possible complete pairings. Score
// them all so an early greedy pairing cannot force repeat opponents later.
export function pairing(g){
 const list=shuffle(g,living(g).map(p=>p.i))
 if(list.length%2)list.push(-1)
 const leaders=order(g).filter(p=>!p.place).map(p=>p.i)
 function penalty(i,k){
   if(i<0)return penalty(k,i)
   const p=g.players[i],recent=p.recent.indexOf(k)
   const repeat=recent<0?0:[100000,10000,1000][recent]||0
   const weight=k<0?Math.max(0,leaders.length-3-leaders.indexOf(i))*80:0
   return repeat+weight+4*(p.history.filter(n=>n===k).length)
 }
 let best=Infinity,result=[]
 function visit(rest,pairs,score){
   if(score>=best)return
   if(rest.length===0){best=score;result=pairs;return}
   const a=rest[0]
   for(let j=1;j<rest.length;j++){
     const b=rest[j]
     const cost=score+penalty(a,b)
     if(cost>=best)continue
     visit(rest.slice(1,j).concat(rest.slice(j+1)),pairs.concat([a<0?[b,a]:[a,b]]),cost)
   }
 }
 visit(list,[],0)
 return result
}
function enter(g){
 g.phase='shop'
 g.round++
 g.last=null
 g.pairs=pairing(g)
 for(const [a,b] of g.pairs){
  g.players[a].opponent=b
  if(b!==-1)g.players[b].opponent=a
 }
 for(const p of shuffle(g,living(g)))recruitStart(g,p)
 if(g.notes)g.notes.length=0
}
function hurt(p,d){
 const armor=Math.min(p.armor,d)
 p.armor-=armor;p.hp-=d-armor
}
function track(p,other,result,damage){
 p.outcome=result
 p.history.push(other)
 p.recent=[other,...p.recent.slice(0,2)]
 if(result>0){p.stats.wins++;p.stats.damage+=damage}
 else if(result<0){p.stats.losses++;hurt(p,damage)}
 else p.stats.ties++
}
function powerScore(p){return p.board.reduce((n,c)=>n+power(c),0)}
function emitRank(g,active){
 const out=active.filter(p=>worth(p)<=0).sort((a,b)=>worth(a)-worth(b)||a.pre-b.pre||powerScore(a)-powerScore(b)||a.i-b.i)
 // Failsafe when all remaining living players happened to lose to a ghost
 // or fatigue simultaneously. Keep precisely one standing on the last point.
 if(active.length===out.length){const last=out.pop();last.hp=1;last.armor=0}
 let place=active.length
 for(const p of out){
    p.place=place--
    p.eliminated=g.round
    releaseAll(g,p)
    p.pending.length=0
    g.ghost=g.scout[p.i]
 }
 if(g.ghost)g.scout[-1]=g.ghost
 if(place===1){
   const champ=active.find(p=>!p.place)
   for(const offer of champ.pending)for(const c of offer.options)release(g,c)
   champ.pending.length=0
   g.champion=champ.i;champ.place=1
 }
 return out.map(x=>x.i)
}
export function battle(g,auto=false,watch=0,closing=null){
 if(g.phase!=='shop'||(!auto&&g.players[0].pending.length&&!g.players[0].place))return null
 const active=living(g)
 for(const p of shuffle(g,active)){
    if(auto||p.i!==0)recruit(g,p,p.level??g.difficulty)
    while(p.pending.length)choose(g,p,0)
    p.pre=worth(p)
 }
 // All recruitment decisions are finished before any new board is public.
 for(const p of active){
    const report=closing&&p.i===0&&g.notes
    if(report)g.notes.length=0
    recruitEnd(g,p)
    if(report)closing.push(...g.notes)
    p.stats.peak=Math.max(p.stats.peak,...p.board.map(c=>c.a))
    g.scout[p.i]=enlist(p)
 }
 if(g.players[watch]?.place||!g.players[watch])watch=order(g)[0].i
 const cap=damageCap(g.round,active.length)
 const card={round:g.round,count:active.length,cap,watch,clashes:[],view:0}
 let observed=null
 for(const pair of g.pairs){
   const [a,b]=pair[1]===0?[pair[1],pair[0]]:pair
   const seats=[a,b],sideA=g.scout[a],sideB=g.scout[b]
   const seed=hash(g.seed+' · '+g.round+' · '+pair.join('/'))
   const input={seed,cap,sides:[sideA,sideB],ghost:b===-1}
   const capture=pair.includes(watch)
   const f=fight(input,capture&&!g.sim)
   const overtime=f.winner===-1&&g.round>=24?Math.min(60,2**(g.round-23)):0
   for(let j=0;j<2;j++){
     const seat=seats[j]
     if(seat<0)continue
     const p=g.players[seat]
     award(p,f.settle[j])
     // Defeating a ghost earns a win, but it has no hero to hurt. Count
     // only armor and health actually removed. Keep lethal math for placing.
     const result=f.winner<0?0:f.winner===j?1:-1
     const target=seats[1-j]
     const impact=result>0?target<0?0:Math.min(f.dmg,worth(input.sides[1-j])):f.dmg
     track(p,target,result,impact)
     if(overtime)hurt(p,overtime)
   }
   if(capture){
     card.view=card.clashes.length
     card.watch=a
     observed={input,f,watch:a,opponent:b,overtime}
   }
   card.clashes.push({ids:seats,winner:f.winner,dmg:f.dmg,raw:f.raw,first:f.first,attacks:f.attacks,
    overtime,halted:f.halted,...g.sim?{}:{input}})
 }
 card.out=emitRank(g,active)
 card.standings=order(g).map(p=>({i:p.i,hp:p.hp,armor:p.armor,tier:p.tier,place:p.place,dir:p.outcome}))
 g.last=card
 if(!g.sim)g.tape.push(card)
 g.phase='battle'
 if(g.notes)g.notes.length=0
 return observed
}
export function advance(g,spectate=false){
 if(g.phase!=='battle')return false
 if(g.champion!==-1){g.phase='end';return true}
 enter(g)
 if(g.players[0].place&&!g.sim){
   if(spectate)return battle(g,true)
   // A complete final table without forcing the eliminated player to wait.
   do{
    battle(g,true)
    if(g.champion!==-1){g.phase='end';return true}
    enter(g)
   }while(g.round<120)
   throw Error('League failed to converge')
 }
 return true
}
export function replay(card,which=card.view){
 const m=card.clashes[which]
 if(!m?.input)return null
 return {input:m.input,f:fight(m.input,true),watch:m.ids[0],opponent:m.ids[1],overtime:m.overtime}
}
export function simulate(options={}){
 const g=lobby({...options,sim:true})
 g.randomHeroes=!!options.randomHeroes
 const hero=options.hero??(g.randomHeroes?g.choices[0]:draft(g,g.choices,options.level??g.difficulty,options.style??hash(g.seed+' · lead')%7,hash(g.seed+' · draft 0')))
 start(g,hero)
 const p=g.players[0]
 if(options.style!=null)p.style=options.style
 if(options.level!=null)p.level=options.level
 while(g.phase!=='end'){
  if(g.round>120)throw Error('No champion')
  battle(g,true)
  options.onRound?.(g)
  advance(g)
 }
 return g
}
