import {rain} from './roofRain.js'
import {city} from './roofCity.js'
import {terminal} from './roofDeck.js'
import {observatory} from './roofObservatory.js'
import {mill} from './roofMill.js'
import {express} from './roofExpress.js'
export function build(ctx){
 const m=mill(ctx,['NIGHT LINE 79','79','CITY','00:00'])
 const train=express(ctx,m)
 const scan=observatory(ctx,m)
 const plan=terminal(ctx,m)
 const nightlife=city(ctx,m)
 const weather=rain(ctx,m,plan)
 m.weld()
 return {animate(t,a,b,event){
  nightlife(t)
  const lamp=train(t,a,event)
  weather(t,lamp)
  const sweep=scan(t,b,event)
  const impact=event.name==='strike'||event.name==='breach'?Math.exp(-event.age*4):0
  const headlight=Math.exp(-a*1.68)
  m.lightAt(t,lamp,Math.max(impact,headlight),sweep)
 }}
}
