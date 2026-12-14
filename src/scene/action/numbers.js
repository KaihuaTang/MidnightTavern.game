import {smooth,ease,arc,mix} from '../layout.js'
import {clamp} from '../../logic/common.js'
import {drawSymbol} from '../symbols.js'
import {flight} from './motion.js'
import {gradient,fill} from './ink.js'

// Damage is painted last, once for each recorded impact. A short directional
// kick separates the two results from the bright contact seam. The positions
// stay in world coordinates until the last projection for free-orbit photos.
export function damage(c,q,u,project,zoom,quiet,placed,width){
 const age=u*q.duration
 const symbol=q.mark
 const accent=q.color
 const chinese=/[\u3400-\u9fff]/.test(q.text)
 const value=q.text
 const kick=quiet?0:arc(age/.145)
 const size=q.size*(quiet?1:(.63+.37*ease(age/.048)+.113*kick)*(1-.14*smooth(u,.64,1)))
 c.save()
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.font=chinese?'900 32px Noto,sans-serif':symbol?'400 34px Anton,Inter,sans-serif':'400 57px Anton,Inter,sans-serif'
 const limit=symbol?87:113
 const textWidth=Math.min(limit,c.measureText(value).width)
 const span=textWidth+(symbol?54:14)
 const fit=q.rest.w?q.rest.w*(q.multi?.92:1.02)/span:2
 const scale=Math.min(fit,size)*clamp(zoom**.42,.91,1.37)
 const w=span*scale,h=(symbol?51:63)*scale
 const direction=q.axis
 const offset=quiet?0:(.72+.28*ease(age/.103))*(q.spell?11:q.primary?19:11)
 const src=project(quiet?q.rest:q)
 const dst=project({...q,x:q.x+direction.x*offset,y:q.y+direction.y*offset})
 let x=quiet?src.x:dst.x
 let y=(quiet?src.y:dst.y)-13-(quiet?0:18*ease(age/.26)+22*smooth(u,.63,1))
 if(!quiet&&q.motion){
   const m=q.motion,actor=project(flight(m,m.bang+age/m.duration))
   const follow=mix(.65,.41,smooth(age,.14,.44))
   x+=(actor.x-src.x)*follow
   y+=(actor.y-src.y)*follow
 }
 if(symbol)y-=q.rest.side?22:14
 const x0=x,y0=y
 const candidates=[[0,0],[0,-.97],[0,.97],[-1,0],[1,0],[0,-1.93],[0,1.93]]
 for(const [ix,iy] of candidates){
   x=x0+ix*w;y=y0+iy*h
   if(zoom<=1.04&&x0>0&&x0<width)x=clamp(x,w*.5+4,width-w*.5-4)
   if(!placed.some(a=>Math.abs(x-a.x)<(w+a.w)*.47&&Math.abs(y-a.y)<(h+a.h)*.48))break
 }
 placed.push({x,y,w,h})
 c.globalAlpha=1-smooth(u,.67,1)
 c.translate(x,y);c.scale(scale,scale)
 if(symbol){
   const half=(textWidth+48)/2
   c.beginPath();c.moveTo(-half+4,-24);c.lineTo(half-2,-24);c.lineTo(half+3,-18)
   c.lineTo(half-3,24);c.lineTo(-half+2,24);c.lineTo(-half-3,18);c.closePath()
   fill(c,'#101223ef','#070710',5);fill(c,'#101223',accent,2.7)
   drawSymbol(c,symbol,-half+22,0,14,accent,2.15)
   c.translate(16,1)
   c.fillStyle=accent;c.fillText(value,0,0,limit)
 }else{
   c.transform(1,0,-.121,1,0,0)
   // A narrow enamel edge and a hard drop keep large values readable
   // against sparks without a full opaque background over either card.
   c.strokeStyle='#100a18';c.lineWidth=13;c.strokeText(value,0,4,limit)
   c.lineWidth=11;c.strokeText(value,0,0,limit)
   c.strokeStyle=accent;c.lineWidth=6.3;c.strokeText(value,0,1,limit)
   c.strokeStyle='#48172b';c.lineWidth=2.55;c.strokeText(value,0,0,limit)
   c.fillStyle=gradient(c,{x:0,y:-19},{x:0,y:30},[[0,'#ffffff'],[.44,'#ffffe7'],[1,q.rest.side?'#ffcf78':'#ffaea1']])
   c.fillText(value,0,0,limit)
 }
 c.restore()
}
