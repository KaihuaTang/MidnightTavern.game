import {hash,shuffle,types,heroes,venues} from '../../src/logic/game.js'

function choose(list,n){
 if(!n)return [[]]
 return list.flatMap((t,i)=>choose(list.slice(i+1),n-1).map(rest=>[t,...rest]))
}
export const combinations=choose(types,5)
export const venueCount=venues.length
export const panelSize=heroes.length/4*venueCount
const ids=heroes.map(h=>h.id)
const shuffled=(seed,list)=>shuffle({rng:hash(seed)},list)

// Every block visits every combination. Rotate the venue of each combination
// once per block and reshuffle game order inside each venue independently.
export function schedule(seed){
 const order=shuffled(seed+' types',combinations.map((_,i)=>i))
 let block,rows
 return k=>{
  const cycle=Math.floor(k/order.length),venue=k%venueCount
  if(block!==cycle){
   rows=venues.map((_,v)=>shuffled(seed+' table '+cycle+' '+v,
    order.filter((_,i)=>(i+cycle)%venueCount===v)))
   block=cycle
  }
  const index=rows[venue][Math.floor(k%order.length/venueCount)]
  return {seed:seed+'-'+k,venue,tribes:combinations[index],index}
 }
}

// 84 heroes form four groups of 21. Each group takes two seats, with
// different permutations in each seat and no hero facing itself. Over
// four panels the groups visit every seat, then we draw new groups.
export function panelTable(seed,k){
 const cycle=Math.floor(k/panelSize),venue=k%venueCount
 const size=heroes.length/4,row=Math.floor(k/venueCount)%size
 const key=seed+' panel '+venue+' '+Math.floor(cycle/4)
 const deck=shuffled(key,ids)
 const table=[]
 for(let i=0;i<4;i++){
  const group=deck.slice(i*size,(i+1)*size)
  const name=key+' '+cycle+' '+i
  const first=shuffled(name,group)
  let second,attempt=0
  do second=shuffled(name+' next '+attempt++,group)
  while(second.some((id,j)=>id===first[j]))
  const slot=(i+cycle)%4
  table[slot]=first[row]
  table[slot+4]=second[row]
 }
 return table
}
