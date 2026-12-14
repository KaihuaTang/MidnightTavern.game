import {winch} from './shaftWinch.js'
import {abyss} from './shaftDepth.js'
import {chasm} from './shaftChasm.js'
import {carrier} from './shaftDeck.js'
import {lift} from './shaftLift.js'
import {mill} from './roofMill.js'
import {eclipse} from './shaftEclipse.js'
export function build(ctx){
 const m=mill(ctx,['79','-079','C-7','MT-79'])
 const eye=eclipse(ctx,m)
 const elevator=lift(ctx,m)
 carrier(ctx,m)
 chasm(ctx,m)
 const atmosphere=abyss(ctx,m)
 const drive=winch(ctx,m)
 m.weld()
 return {animate(t,a,b,event){
   const {lamp,activity}=eye(t,a,event)
   const {opening,platform}=elevator(t,b,event)
   drive(t,b,event)
   atmosphere(t,activity)
   m.lightAt(t,lamp,activity,opening,platform)
 }}
}
