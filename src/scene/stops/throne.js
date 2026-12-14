import {foundry} from './throneHeat.js'
import {works} from './throneWorks.js'
import {plinth} from './throneStone.js'
import {workshop} from './fairForge.js'
import {lion} from './throneLion.js'
import {cauldron,fountain} from './throneMetal.js'
export function build(ctx){
 const s=workshop(ctx)
 const rock=plinth(s)
 const beast=lion(s),pool=fountain(s,beast),pot=cauldron(s)
 const engines=works(s,rock,beast)
 const heat=foundry(s,rock,beast,pot)
 return {animate(t,a,b,event){
   const motion=beast.animate(t,a,event)
   const pour=pot.animate(t,b,event)
   pool(t,motion)
   rock.animate(t,motion)
   engines(t,motion)
   heat(t,a,motion,pour)
   s.lights(t,beast.spout,pot.lip,1.16+motion,1.3+pour)
 }}
}
