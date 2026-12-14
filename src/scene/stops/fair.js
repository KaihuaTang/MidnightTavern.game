import {breeze} from './fairBreeze.js'
import {timber,street} from './fairStreet.js'
import {workshop} from './fairForge.js'
import {kitsune} from './fairMask.js'
import {bonbori,shrine} from './fairLantern.js'
export function build(ctx){
 const s=workshop(ctx)
 const layout=timber(s),walk=street(s,layout)
 const fox=kitsune(s),light=bonbori(s)
 shrine(s,fox.shrine)
 const air=breeze(s,layout,fox)
 return {animate(t,a,b,event){
    const power=fox.animate(t,a,event)
    walk(t,power)
    air(t,a,power)
    const warm=light.animate(t,b,event)
    s.lights(t,fox.light,light.heart,.56+power*2,1.42+warm*3)
 }}
}
