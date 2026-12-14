// One timing, one verb, one selector. The two rulebooks and both simulators
// share these descriptors and numeric values. Amounts are per regular card.
export const on=(when,action,mod)=>({when,...action,...mod})
export const buff=(to,a=0,h=0,options)=>({op:'buff',to,a,h,...options})
export const grant=(to,key,a=0,h=0)=>({op:'grant',to,key,a,h})
export const blast=(to,n)=>({op:'blast',to,n})
export const money=(n=1)=>({op:'money',n})
export const conjure=(id,n=1)=>({op:'spell',id,n})
export const add=(type=-1,n=1,options)=>({op:'unit',type,n,...options})
export const summon=(id,n=1)=>({op:'summon',id,n})
export const eat=(to='self',n=1)=>({op:'eat',to,n})
export const shop=(a,h,lasting=true)=>({op:'shop',a,h,lasting})
export const fx=(op,n=1,to,more)=>({op,n,to,...more})
export const play=(a,m)=>on('play',a,m),end=(a,m)=>on('end',a,m),death=(a,m)=>on('death',a,m),open=(a,m)=>on('open',a,m)
export const sell=(a,m)=>on('sell',a,m),roll=(a,m)=>on('roll',a,m)
export const cast=(a,m)=>on('cast',a,m),attack=(a,m)=>on('attack',a,m)
export const grow=(to,a,h,extra)=>buff(to,a,h,{permanent:true,...extra})
export const count=(field,cap)=>({count:field,cap})
export const same=tribe=>({tribe})
export const once=(limit=1)=>({limit})
export const isFight=x=>['open','attack','hit','hurt','hurtAlly','death','kill','alliedDeath','spawn','allyAttack','shield','reborn','targeted','defend','survived','before','clash'].includes(x)
export const isTarget=e=>e?.to==='pick'||e?.to==='otherPick'||e?.to==='stock'||e?.to==='sidesOfPick'
export const bonus=(e,gold)=>gold?(e.mult??2):1
export const has=(def,when)=>def?.rules.some(e=>e.when===when)

