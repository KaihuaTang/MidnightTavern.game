// All positions are sampled from tape time. No integration from the last
// rendered frame, including during the first rebound and final slide.
import * as T from 'three'
import {CW} from '../prints.js'

const rotation=new T.Euler()
export function placeCard(root,slot,h,proj){
 const {x,y,z,tilt=0,flip=0,rot=0,size=1,stretchX=1,stretchY=1}=slot
 const at=proj.surface(x,y,z)
 const sx=slot.w*at.r*size/CW,sy=slot.h*at.r*size/(h*Math.cos(proj.angle-Math.max(0,Math.min(.3,tilt))))
 root.position.set(at.x,at.y,z)
 root.quaternion.setFromEuler(rotation.set(tilt,flip,rot,'ZXY'))
 root.scale.set(sx*stretchX,sy*stretchY,sx)
}

export function landing(z,v,g){
 return (v+Math.sqrt(v*v+2*g*Math.max(0,z)))/g
}
export function arcAt(z,v,t,g=2250,b=.28,hit=landing(z,v,g)){
 if(t<hit)return z+v*t-g*t*t*.5
 const post=t-hit
 return Math.max(0,post*((g*hit-v)*b-g*post*.5))
}
// A piece loses most of its lateral velocity to friction on contact.
// Air resistance is stronger for large, light surfaces.
export function drift(t,hit,drag=2){
 const air=Math.min(hit,t)
 const slide=Math.max(0,t-hit)
 return (1-Math.exp(-air*drag)*(1-.048*drag*(1-Math.exp(-10*slide))))/drag
}

const axisZ=new T.Vector3(),support=new T.Vector3(),align=new T.Quaternion(),flat=new T.Quaternion()
// On the rebound, turn the nearest broad face towards the felt. Use the
// orientation at first contact to prevent a change of side during a seek.
export function settle(turn,post){
 if(post<=0)return
 support.set(0,0,1).applyQuaternion(turn)
 axisZ.set(0,0,support.z<0?-1:1)
 align.setFromUnitVectors(support,axisZ)
 flat.copy(align).multiply(turn)
 turn.slerp(flat,1-Math.max(0,1-post/.127)**2)
}
// Shift the entire rigid cell so that its lowest corner follows the rebound.
// Clamping individual vertices would flatten and stretch the painted print.
export function touchdown(pos,start,end,minZ,post,height){
 const blend=Math.min(1,Math.max(0,1+post/.068))
 const shift=Math.max(2.9-minZ,(2.9+height-minZ)*blend)
 if(shift)for(let j=start;j<end;j++)pos.setZ(j,pos.getZ(j)+shift)
}
