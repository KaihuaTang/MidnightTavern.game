import {hash} from './common.js'
import {venues} from '../data/glossary.js'

// The station chooses a table before the hero decision. Drawing locations
// never touches the match RNG, including rerolls from the venue panel.
export function drawVenue(seed,pass=0,avoid=-1){
 const count=venues.length
 const skip=Number.isInteger(avoid)&&avoid>=0&&avoid<count
 const x=hash(String(seed)+' / last train / '+pass)%(count-(skip?1:0))
 return skip&&x>=avoid?x+1:x
}
export function setting(seed,specific){
 return typeof specific==='number'&&Number.isInteger(specific)&&venues[specific] ?
   {number:specific,manual:true,times:0} : {number:drawVenue(seed),manual:false,times:0}
}
export function changeVenue(seed,prior,request){
 if(request==='shuffle'){
  const times=(prior?.times||0)+1
  return {number:drawVenue(seed,times,prior?.number),manual:false,times}
 }
 if(!/^[0-9]+$/.test(String(request))||!venues[+request])return prior
 return {number:+request,manual:true,times:prior.times}
}

