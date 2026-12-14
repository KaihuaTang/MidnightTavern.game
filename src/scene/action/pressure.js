import {arc,ease,smooth,mix} from '../layout.js'
import {fill,gradient,ribbon,seed} from './ink.js'

// Curl and shear enter the silhouette itself. A cold plume is thin and
// angular. The broad base of a flame rolls up into a narrow white tongue.
export function plume(c,x,y,length,width,bend,time,col,hot,ice=false){
 if(length<.1||width<.1)return
 c.save();c.translate(x,y)
 const at=(t,w=1)=>{
   const f=ice?1-Math.abs(t*1.9-.9):arc(t**.737)**.81
   const twist=ice?0:Math.sin(t*7-time*9)*width*.41*arc(t)
   return {x:t*length,y:bend*t*t+twist,width:f*w*width}
 }
 const gradientAlong=stops=>gradient(c,at(0),at(1),stops)
 if(ice){
   const tip=at(1),root=at(0)
   c.beginPath();c.moveTo(root.x,root.y);c.lineTo(length*.56,bend*.41-width)
   c.lineTo(tip.x,tip.y);c.lineTo(length*.43,bend*.15+width);c.closePath()
   fill(c,gradientAlong([[0,col+'00'],[.6,col],[1,hot]]),hot,1)
   c.beginPath();c.moveTo(length*.56,bend*.41-width);c.lineTo(tip.x,tip.y);c.lineTo(length*.36,bend*.26)
   fill(c,'#ebffffbd')
 }else{
   ribbon(c,17,at,gradientAlong([[0,col+'00'],[.42,col+'ab'],[.74,col],[1,col+'5a']]))
   ribbon(c,17,t=>at(t*.86,.64),gradientAlong([[0,hot+'18'],[.3,hot],[1,hot+'88']]))
   ribbon(c,12,t=>at(t*.61,.29),gradientAlong([[0,'#fff9c93b'],[.35,'#fffdce'],[1,'#fff8de00']]))
 }
 c.restore()
}

// A little space is left on the normal for the two portraits and numbers.
// Each family changes the shape of this wave, never the damage area.
function crest(c,q,u,col,hot,form){
 const spread=ease(u*2.67),release=ease((u-.107)/.89)
 const r=(56+113*spread+71*release)*q.force
 const metal=form==='steel'||form==='glass'
 const water=form==='surf'
 const green=form==='rally'
 for(const side of [1,-1]){
   const a=release*.96
   const path=(i,f=0)=>{
     const t=mix(a,1,i),s=arc(i)
     const kink=green?(t>.53?13:-1):0
     const curl=water?21*Math.sin(t*8-u*11):form==='silk'?17*Math.sin(t*5):0
     const sweep=metal?-.4*side*r*t*t:-.51*r*t*t
     const x=33*release+curl+sweep+kink+side*r*t*.23
     const width=(11+23*spread)*(1-u)**2*(.01+.99*s**.82)
     return {x:x+width*f,y:r*t*side,width}
   }
   c.save();c.globalAlpha*=1-smooth(u,.17,.63)
   const dye=gradient(c,path(0),path(1),[[0,hot+'4d'],[.38,col],[.88,col+'88'],[1,col+'00']])
   ribbon(c,21,i=>({...path(i,-.66),width:path(i).width*1.54}),dye)
   ribbon(c,21,i=>({...path(i),width:path(i).width*.29}),'#fffef1')
   ribbon(c,21,i=>({...path(i,1.18),width:path(i).width*.09}),hot)
   if(metal){
     const x=t=>path(t,-1.57)
     ribbon(c,12,i=>{
       const p=x(i)
       return {...p,x:p.x+(seed(Math.floor(i*12),q.seed)-.5)*29*arc(i),width:arc(i)*3.5*(1-u)}
     },hot)
   }else if(green||water){
     ribbon(c,19,i=>({...path(i,-2.57),width:8*arc(i)*(1-u)}),dye)
   }
   c.restore()
 }
}

function rush(c,q,u,col,hot,ice){
 const burst=ease(u*3.1),fade=1-smooth(u,.11,.77)
 c.save();c.globalAlpha*=fade
 for(const side of [1,-1]){
   c.save();c.rotate(side*1.49-.37);c.scale(1,side)
   for(let j=-1;j<2;j++){
     c.save();c.rotate(j*.29)
     const f=seed(7*j+side,q.seed)
     const length=(.47+.44*f+(j===0?.29:0))*q.force*(side===1?1.03:.74)
     const push=(20+98*burst)*length,shift=46*smooth(u,.08,.62)
     const width=(ice?16:25)*(1-u)*(1-.38*Math.abs(j))
     plume(c,shift,0,push,width,(13+38*f)*burst*(ice?-.23:side),u+f,col,hot,ice)
     c.restore()
   }
   c.restore()
 }
 c.restore()
}

function slash(c,q,u,col,hot,form){
 const phase=ease(u*3.11)
 const displace=form==='slip'
 const organic=form==='vine'||form==='soul'
 const count=form==='claw'||displace?3:2
 c.save();c.globalAlpha*=1-smooth(u,.159,.57)
 c.rotate(displace?-.64:form==='blood'?.51:-.37)
 for(let j=0;j<count;j++){
    const side=j%2===0?-1:1
    const dye=displace&&j===1?'#41ffe6':col
    const forward=(j-(count-1)*.5)*(displace?29:33)
    const path=k=>{
      const i=mix(smooth(u,.13,.57),1,k)
      const span=(93+93*phase)*q.force
      const y=(i*2-1)*span
      const dx=displace?Math.floor(k*6)%2*9:organic?Math.sin(i*6+u*11)*22*side:0
      const x=forward+dx+span*arc(i)*.226-26
      return {x,y,width:(organic?15:11)*arc(k)**.81*(1-u)}
    }
    const ink=gradient(c,path(0),path(1),[[0,dye+'00'],[.31,dye],[.84,dye+'b8'],[1,dye+'00']])
    const n=displace?12:21
    ribbon(c,n,path,ink)
    ribbon(c,n,i=>({...path(i),offset:path(i).width*.84,width:path(i).width*.226}),hot)
 }
 c.restore()
}

const kind=['claw','steel','soul','fire','vine','blood','frost','surf','slip','brass','silk','rally','brass']
export function pressure(c,q,u){
 const {color,hot}=q
 const form=q.guard?'glass':kind[q.group]||'brass'
 if(form==='fire'||form==='frost')rush(c,q,u,color,hot,form==='frost')
 else if(['claw','slip','soul','vine','blood'].includes(form))slash(c,q,u,color,hot,form)
 else crest(c,q,u,color,hot,form)
}
