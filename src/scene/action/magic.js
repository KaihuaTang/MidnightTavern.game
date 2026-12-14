import {arc,mix,smooth} from '../layout.js'
import {sat,fill,gradient,shine,ribbon,line,shard,seed} from './ink.js'

// IDs refer to existing prints, including casts stored in a previous turn.
// Mapping the actual card distinguishes two spells of the same faction.
const cast={
 u:{3:'spark',21:'spark',47:'arc',59:'soul',65:'soul',77:'storm',85:'frost',88:'fire',94:'fire'},
 h:{4:'foxfire',8:'storm',35:'dawn',70:'flare',72:'moon'},
 s:{19:'meteor',29:'arc',45:'spark',59:'flare',70:'flare'}
}
const schools={
 spark:['#ffe654','#fffac9','lightning',0],
 arc:['#2abfff','#c8ffff','mech',1],
 storm:['#7e7dff','#b1feff','lightning',6],
 soul:['#8b64ff','#b8ffab','undead',2],
 frost:['#43aaff','#d6feff','ice',6],
 fire:['#ff5925','#ffe985','dragon',3],
 meteor:['#ff5628','#ffe36a','fire',3],
 foxfire:['#ec45cb','#ffbbfb','fire',5],
 dawn:['#ffce54','#ffffbf','light',9],
 flare:['#ff5940','#ffee8f','fire',12],
 moon:['#a397ff','#d0ffff','beast',6]
}
export function magicOf(source){
 const key=cast[source?.kind]?.[source?.id]||'spark'
 const [color,hot,sound,group]=schools[key]
 return {key,color,hot,sound,group}
}

function bolt(c,at,start,end,q,u,w){
 const {color,hot,seed:key}=q
 const n=Math.ceil(12+q.span/48)
 const step=Math.floor(u*9)
 const focus=smooth(u,.64,.98)
 const shake=21+6*focus
 c.save();c.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
   const k=j?j===1?.27:.56:start,b=j?Math.min(end,k+.32):end
   if(b<=k)continue
   const first=at(k)
   c.beginPath();c.moveTo(first.x,first.y)
   for(let i=1;i<=n;i++){
     const t=i/n,p=at(mix(k,b,t))
     const offset=shake*(seed(i*37+j,key+step)-.5)*arc(t)**.34
     const h=j?(j===1?1:-1)*t*45:0
     c.lineTo(p.x,p.y+(offset+h)*w)
   }
   for(const [weight,col] of [[23,color+'29'],[9,color+'89'],[3,hot]]){
     line(c,col,weight*w*(j?.47:1)*(.6+focus))
   }
 }
 c.restore()
}
function spirit(c,p,w,t,col,hot){
 c.save();c.translate(p.x,p.y);c.scale(w,w)
 c.rotate(Math.sin(t*7)*.22)
 c.beginPath();c.moveTo(-38,29)
 c.bezierCurveTo(-2,17,-27,-23,4,-23)
 c.bezierCurveTo(41,-18,28,18,3,19)
 c.quadraticCurveTo(-8,18,-38,29)
 fill(c,'#180e42',hot,3)
 c.beginPath();c.moveTo(0,-5);c.quadraticCurveTo(5,7,10,-2);c.lineTo(1,-9)
 c.moveTo(14,-2);c.lineTo(20,-9);c.quadraticCurveTo(21,4,14,-2)
 fill(c,hot)
 shine(c,10,-8,23,13,col,.67)
 c.restore()
}
function ice(c,p,w,t,col,hot){
 c.save();c.translate(p.x,p.y);c.scale(w,w)
 for(let j=-1;j<=1;j++){
   c.save();c.translate(j?-47:3,j*18);c.scale(j?.56:1,j?.66:1);c.rotate(j*.09)
   const a=9*Math.sin(t*13+j)
   c.beginPath();c.moveTo(31,0);c.lineTo(-24,-17);c.lineTo(-76,0);c.lineTo(-21,17);c.closePath()
   fill(c,col,hot,2.3)
   c.beginPath();c.moveTo(-24,-17);c.lineTo(-15,a);c.lineTo(31,0)
   fill(c,'#ecfffe')
   c.beginPath();c.moveTo(-76,0);c.lineTo(-15,a);c.lineTo(-21,17);c.closePath()
   fill(c,'#5555b6')
   c.restore()
 }
 c.restore()
}
function comet(c,at,a,b,q,w,t){
 const {color,hot,key}=q
 const head=at(b),base=at(a)
 const flame=['fire','meteor','foxfire'].includes(key)
 const center=gradient(c,base,head,[[0,color+'00'],[.45,color+'80'],[.86,color],[1,hot]])
 const outer=q.count===1?2:1
 for(let i=-outer;i<=outer;i++){
   const phase=i*2.2+q.seed
   const front=b-(b-a)*.052*Math.abs(i)
   const path=k=>{
      const s=Math.sin((k*2.2-t*4)*Math.PI+phase)
      const width=(flame?22:13)*w*(1-Math.abs(i)*.29)*k**1.28
      const offset=(i*(flame?17:11)+s*(flame?16:7))*w*arc(k*.94)
      return {...at(mix(a,front,k)),width,offset}
   }
   ribbon(c,21,path,center)
   ribbon(c,21,k=>({...path(k),width:path(k).width*.36}),gradient(c,base,head,[[0,hot+'00'],[1,hot+'ed']]))
 }
 const previous=at(Math.max(0,b-.021))
 c.save();c.translate(head.x,head.y);c.rotate(Math.atan2(head.y-previous.y,head.x-previous.x))
 c.translate(-head.x,-head.y)
 if(key==='soul')spirit(c,head,w*1.37,t,color,hot)
 else if(key==='frost')ice(c,head,w,t,color,hot)
 else if(key==='moon'){
   c.save();c.translate(head.x,head.y);c.scale(w,w)
   c.beginPath();c.moveTo(-21,-75);c.quadraticCurveTo(69,0,-21,75);c.quadraticCurveTo(18,0,-21,-75)
   fill(c,hot,'#7569f5',4);c.restore()
 }else if(key==='flare'||key==='dawn'){
   shard(c,head.x,head.y,42*w,t*5,hot)
   shine(c,head.x,head.y,143*w,6*w,hot,.95)
 }else{
   c.save();c.translate(head.x,head.y);c.scale(w*1.31,w*1.31)
   c.beginPath();c.moveTo(-66,-12);c.bezierCurveTo(-30,-8,1,-37,18,-12)
   c.bezierCurveTo(45,23,-35,34,-48,5);c.quadraticCurveTo(-24,11,-66,-12)
   const ember=c.createRadialGradient(6,-7,1,0,0,39)
   ember.addColorStop(0,'#fffef0');ember.addColorStop(.38,hot);ember.addColorStop(.91,color)
   fill(c,ember,color,3)
   shine(c,0,0,33,25,'#ffffe9',.51)
   c.restore()
 }
 c.restore()
}

export function castRay(c,q,a,b,u,z){
 const {key,color,hot,order,count}=q
 const k=sat(u/.74),charge=smooth(k,0,.43)
 const electric=['spark','arc','storm'].includes(key)
 const dx=b.x-a.x,dy=b.y-a.y,span=Math.hypot(dx,dy)
 if(span<1)return
 c.globalCompositeOperation='source-over'
 c.translate(a.x,a.y);c.rotate(Math.atan2(dy,dx))
 const w=z*(count>3?.647:count>1?.82:1)
 const fan=(order-(count-1)*.5)
 const bend=Math.min(span*.24,(electric?31:77)*z)*(fan?Math.sign(fan)*(.76+.16*Math.abs(fan)):dx<0?-1:1)
 const at=p=>{
   if(count===1||electric)return {x:p*span,y:bend*4*p*(1-p)}
   // Offset a fan in screen space, so the paths share an apex and never
   // cross each other before reaching their individual cards.
   const lift=(57+Math.abs(fan)*9)*z*4*p*(1-p)
   return {x:p*span-dy/span*lift,y:-dx/span*lift}
 }
 if(order===0){
   const f=arc(k**.86)
   shine(c,0,0,113*z,113*z,color,f)
   shard(c,0,0,z*54*f,k*2.2,hot)
 }
 if(k<.12)return
 // One arrival for a simultaneous multi-target cast. The tail keeps
 // feeding the hit for a short interval after the snapshot has switched.
 const t=sat((k-.12)/.88),head=electric?t**.83:t**1.46
 const tail=electric?smooth(u,.74,1):Math.max(0,head-(count>2?.384:.57),smooth(u,.68,1))
 const p=at(head)
 const opacity=charge*(1-smooth(u,.728,.96))
 c.globalAlpha*=opacity
 if(electric)bolt(c,at,tail,head,{...q,span},k,w)
 else comet(c,at,tail,head,q,w,u)
 shine(c,p.x,p.y,79*w,62*w,color,.77)
 if(electric)shard(c,p.x,p.y,29*w,k*4,hot)
}
