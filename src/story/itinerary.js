import {intro,lunch,packageScenes,reveal,ride,stops,endingPlate} from './script.js'
import {drill} from '../logic/drills.js'

const lists={intro,lunch,package:packageScenes,reveal}
const sizes=Object.fromEntries(Object.entries(lists).map(([k,v])=>[k,v.length]))
Object.assign(sizes,{wish:1,serve:1,arrive:2,food:1,escort:1,ride:ride(0,0).length,final:1})
const passages=new Set(['wish','serve','arrive'])
export const tripKey='mt.stop79.3'
const turn=(page,n=0,line=0)=>({page,n,line})
const fresh=()=>({at:turn('intro'),stamps:0,food:null,escort:null,endings:0,match:null})
const range=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
const binary=v=>range(v,0,1)
function restore(x){
 if(!x||!x.at||!range(x.stamps,0,12)||!range(x.endings,0,15))return fresh()
 const {page,n,line}=x.at
 if(!Object.hasOwn(sizes,page)||!range(line,0,sizes[page]-1)||!range(n,0,11))return fresh()
 if(passages.has(page)&&(n>x.stamps||n>3&&!binary(x.food)))return fresh()
 if(['ride','reveal','escort','final'].includes(page)&&x.stamps<12)return fresh()
 if(['food','lunch'].includes(page)&&x.stamps<4)return fresh()
 if(page==='package'&&x.stamps<8)return fresh()
 if((page==='ride'||page==='final')&&!(binary(x.food)&&binary(x.escort)))return fresh()
 if(x.endings&&x.stamps!==12)return fresh()
 const data={at:turn(page,n,line),stamps:x.stamps,endings:x.endings,
   food:binary(x.food)?x.food:null,escort:binary(x.escort)?x.escort:null,
   match:typeof x.match==='string'&&x.match.length<180?x.match:null}
 if(x.resume){
    try{data.resume=checkedResume(x.resume,data)}catch{}
 }
 return data
}
export function readTrip(){
 try{return restore(JSON.parse(localStorage.getItem(tripKey)))}catch{return fresh()}
}
export class Itinerary{
 constructor(value=readTrip(),save=true){
   this.data=restore(value)
   this.store=save
   this.reset()
 }
 get at(){return this.extra?.at||this.data.at}
 get n(){return this.at.n}
 get page(){return this.at.page}
 get stamp(){return this.data.stamps}
 get guest(){return stops[this.n]}
 get home(){return this.extra||this.data}
 get complete(){return !!this.data.endings}
 get solved(){return this.data.at.page==='arrive'}
 get mark(){return this.home.food*2+this.home.escort}
 get fresh(){return this.page==='intro'&&!this.at.line&&!this.stamp}
 reset(){this.extra=null}
 save(data=this.data){
   if(!this.store)return true
   try{
     const store=this.store===true?localStorage:this.store
     const text=JSON.stringify(data)
     store.setItem(tripKey,text)
     return store.getItem(tripKey)===text
   }catch{return false}
 }
 restart(){
   const next=fresh()
   if(this.store){
      let store,previous
      try{
        store=this.store===true?localStorage:this.store
        previous=store.getItem(tripKey)
      }catch{return false}
      if(!this.save(next)){
         // A denied readback can follow a successful write. Restore the
         // exact previous slot and keep the current hand in memory.
         try{
            if(previous===null)store.removeItem(tripKey)
            else store.setItem(tripKey,previous)
         }catch{}
         return false
      }
   }
   this.data=next
   this.reset()
   return true
 }
 // A transfer can capture a hand or a temporary replay between autosaves.
 // Recompute its report using local rules, never imported card operations.
 resume(hand){
   const pending=this.data.resume
   if(!pending)return false
   this.extra=pending.extra
   if(pending.hand){
      const {attempted,...input}=pending.hand
      Object.assign(hand,input)
      hand.report=attempted?drill(this.guest.tribe,input.choice):null
   }
   delete this.data.resume
   this.save()
   return true
 }
 // Replaying a stamp, intro or intermission never erases a ticket
 // still waiting to be punched in the primary playthrough.
 revisit(which){
   let at
   if(which==='intro')at=turn('intro')
   if(which==='lunch'&&this.stamp>=4)at=turn('lunch',3)
   if(which==='package'&&this.stamp>=8)at=turn('package',7)
   if(which==='reveal'&&this.complete)at=turn('reveal',11)
   if(which==='escort'&&this.complete)at=turn('escort',11)
   if(range(which,0,this.stamp-1))at=turn('wish',which)
   if(!at)return false
   this.extra={at,food:this.data.food,escort:this.data.escort}
   return true
 }
 point(page,n=this.n,line=0){
   this.home.at=turn(page,n,line)
   if(!this.extra)this.save()
   return page
 }
 length(){return sizes[this.page]}
 current(){
    const {n,line,page}=this.at
    const s=stops[n]
    if(page==='wish')return {who:'guest',line:s.wish,key:'shift'}
    if(page==='arrive')return line?{who:'note',line:s.receipt,key:s.key,prop:'stub',cue:'sign'}:
      {who:s.speaker,line:s.home,key:s.key,prop:'passage',cue:'arrive'}
    if(page==='ride')return ride(this.home.food,this.home.escort)[line]
    if(page==='final')return {key:endingPlate(this.home.food,this.home.escort)}
    return lists[page]?.[line]||{key:page==='food'?'boxes':'read'}
 }
 attempt(option){
   if(this.page!=='serve'||!binary(option))return
   const out=drill(this.guest.tribe,option)
   // Save an earned journey before its departure shot, so a refresh
   // can't demand the correct play twice or issue the receipt twice.
   if(out.correct)this.point('arrive')
   return out
 }
 choice(z){
   if(!binary(z))return
   if(this.page==='food'){
      this.home.food=z
      if(this.extra)return this.back()
      return this.point('wish',4)
   }
   if(this.page==='escort'){
      this.home.escort=z
      this.home.food??=0
      return this.point('ride',11)
   }
 }
 meal(){
    if(this.page!=='escort')return false
    this.home.food=this.home.food?0:1
    if(!this.extra)this.save()
    return true
 }
 back(){this.reset();return 'map'}
 advance(skip=false){
   const {n,page,line}=this.at
   if(!skip&&line+1<this.length())return this.point(page,n,line+1)
   switch(page){
     case 'intro':return this.extra?this.back():this.point('wish',0)
     case 'wish':return this.point('serve')
     case 'arrive':
       if(this.extra)return this.back()
       this.data.stamps=n+1
       return n===3?this.point('lunch'):n===7?this.point('package'):
              n===11?this.point('reveal'):this.point('wish',n+1)
     case 'lunch':return this.point('food')
     case 'package':return this.extra?this.back():this.point('wish',8)
     case 'reveal':return this.point('escort',11)
     case 'ride':
       this.data.endings|=1<<this.mark
       if(this.extra){
          this.data.food=this.extra.food;this.data.escort=this.extra.escort
          this.reset()
       }
       return this.point('final',11)
     case 'final':return this.back()
     default:return page
   }
 }
}

// Local reads can fall back to a fresh journey. A transfer must instead
// reject an impossible journey before changing anything on the other device.
function check(ok){if(!ok)throw Error('Invalid Station 79 checkpoint')}
function shape(x,keys){
 check(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length)
 check(keys.every(k=>Object.hasOwn(x,k)))
}
function checkedTurn(at,data,replay){
 shape(at,['page','n','line'])
 const {page,n,line}=at
 check(typeof page==='string'&&Object.hasOwn(sizes,page)&&range(line,0,sizes[page]-1)&&range(n,0,11))
 if(passages.has(page))check(replay?n<data.stamps:n===data.stamps)
 else{
    const station=page==='intro'?0:['food','lunch'].includes(page)?4:page==='package'?8:12
    check(n===Math.max(0,station-1))
    check(replay?data.stamps>=station:data.stamps===station)
    if(replay&&station===12)check(data.endings&&page!=='final')
 }
 return turn(page,n,line)
}
function checkedResume(value,data){
 shape(value,['extra','hand'])
 const {extra,hand}=value
 check(extra!==null||hand!==null)
 if(extra!==null){
    shape(extra,['at','food','escort'])
    checkedTurn(extra.at,data,true)
    check(extra.food===data.food||['escort','ride'].includes(extra.at.page)&&binary(extra.food))
    check(extra.escort===data.escort||extra.at.page==='ride'&&binary(extra.escort))
 }
 if(hand!==null){
    const {page,n,line}=extra?.at||data.at
    shape(hand,['choice','attempted','hints','errors','inspect'])
    const {choice,attempted,hints,errors,inspect}=hand
    check((page==='serve'||page==='arrive')&&line===0)
    check(typeof attempted==='boolean'&&typeof hints==='boolean'&&range(errors,0,999999))
    check(binary(choice)||!attempted&&choice===null)
    const result=drill(stops[n].tribe,attempted?choice:null)
    check(!!result.correct===(page==='arrive'))
    const coin=stops[n].tribe===3&&choice!==0
    const count=attempted?result.after.length:result.before.length+Number(coin)
    check(inspect===null||range(inspect,0,count-1))
 }
 return {extra,hand}
}
export function validateTrip(data){
 const pending=Object.hasOwn(data,'resume')
 shape(data,['at','stamps','endings','food','escort','match',...(pending?['resume']:[])])
 const {stamps,endings,food,escort,match}=data
 check(range(stamps,0,12)&&range(endings,0,15))
 const {page,n}=checkedTurn(data.at,data,false)
 check(match===null||typeof match==='string'&&match.length<180&&!/[\u0000-\u001f\u007f]/.test(match))
 check(n>=4?binary(food):food===null)
 check(['ride','final'].includes(page)?binary(escort):escort===null)
 check(page==='final'?(endings&(1<<(food*2+escort))):endings===0)
 if(pending)checkedResume(data.resume,data)
 return data
}
export function snapshotTrip(story){
 const {trip,hand}=story
 const data={...trip.data}
 if(data.resume)return validateTrip(data)
 if(!story.map&&(trip.extra||hand&&(trip.page==='serve'||hand.report))){
    const pending=hand&&(trip.page==='serve'||hand.report)?
       {choice:hand.choice,attempted:!!hand.report,hints:hand.hints,errors:hand.errors,inspect:hand.inspect}:null
    data.resume={extra:trip.extra,hand:pending}
 }
 return validateTrip(data)
}

