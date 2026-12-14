import {atmosphere} from './courtAir.js'
import {grove} from './courtArbor.js'
import {ruins} from './courtGarden.js'
import {reservoirs} from './courtWater.js'
import {terrace} from './courtStone.js'
import {lily} from './courtLily.js'
import {craft} from './oceanCourtKit.js'
import {armillary} from './courtCelestial.js'

export function build(ctx){
 const kit=craft(ctx)
 const turn=armillary(ctx,kit),grow=lily(ctx,kit)
 const field=terrace(ctx,kit),ripple=reservoirs(ctx,kit,field)
 const plants=ruins(ctx,kit,field),blossom=grove(ctx,kit,field,plants)
 const light=atmosphere(ctx,kit,field,plants)
 return {
   animate(t,a,b,e){
     kit.time.value=t
     turn(t,a,e)
     grow(t,b,e)
     ripple(t,a,b,e)
     blossom(t,a,b,e)
     light(t,a,b,e)
   }
 }
}
