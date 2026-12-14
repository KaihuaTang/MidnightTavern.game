import {vault,aquarium} from './oceanVault.js'
import {marquetry,saloon} from './oceanDining.js'
import {nautilus} from './oceanNautilus.js'
import {craft} from './oceanCourtKit.js'
import {whale} from './oceanWhale.js'

export function build(ctx){
 const kit=craft(ctx)
 const table=marquetry(ctx,kit),dim=saloon(ctx,kit,table)
 vault(ctx,kit,table)
 const sea=aquarium(ctx,kit)
 const swim=whale(ctx,kit),dive=nautilus(ctx,kit)
 return {
   animate(t,a,b,e){
     kit.time.value=t
     swim(t,a,e)
     dive(t,b,e)
     dim(t,a,b,e)
     sea(t,a,b,e)
   }
 }
}
