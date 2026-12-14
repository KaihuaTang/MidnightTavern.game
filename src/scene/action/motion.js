// All coordinates live in the same layout space as the cards. The director
// and the painted wake sample this one path, including in reverse scrubs.
import {arc,ease,mix,smooth} from '../layout.js'
import {clamp,tribe} from '../../logic/common.js'

const sat=t=>clamp(t,0,1)
export function axisBetween(a,b){
 const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)
 return d>.001?{x:x/d,y:y/d}:{x:0,y:a.side?1:-1}
}
export function moved(p,axis,d,h=0,z=p.z){
 return {x:p.x+d*axis.x-h*axis.y,y:p.y+d*axis.y+h*axis.x,z}
}
// Radial distance to a clipped rectangular brass frame. Rounding near the
// four corners prevents two diagonal cards from touching at just one pixel.
function reach(q,n){
 const x=Math.abs(n.x)/q.w,y=Math.abs(n.y)/q.h
 return .5/Math.hypot(x*x*x,y*y*y)**(1/3)
}
// Each school has its own physical delivery independent of trail graphics.
// Values are pull-back in card widths, bank, apex and proportion of windup.
const actions=[
 [.31,.36,.79,.42], // pounce
 [.23,.06,.34,.50], // piston
 [.20,.45,.84,.30], // drift
 [.35,.47,.93,.45], // swoop
 [.22,.50,.62,.33], // curved dash
 [.37,.22,.85,.51], // downward slam
 [.24,.13,.58,.46], // thrust
 [.22,.42,.61,.32], // surge
 [.19,.09,.38,.50], // slip
 [.27,.18,.61,.41], // neutral
 [.22,.41,.77,.30], // dart
 [.35,.17,.56,.47], // shoulder
 [.28,.33,.58,.40]  // charge
]
export function planStrike(frame,l){
 const {who,to,bang,force,dist,axis,heavy,grand}=frame
 const group=tribe(who.c)
 const [pull,bank,jump,load]=actions[group]||actions[9]
 const left=axis.x<0?-1:1
 const side=(frame.double?-1:1)*(Math.abs(axis.x)<.24?(who.x<l.cx?-1:1)*(who.side?1:-1):left)
 const scale=who.w/150
 const shield=frame.impacts.some(m=>m.blocked&&(m.uid===who.c.uid||m.uid===to.c.uid))
 const stop=(grand?.094:heavy?.076:shield?.067:.054)
 const gap=Math.min(dist*.632,(reach(who,axis)+reach(to,axis))*(shield?.892:.835))
 const ordinal=q=>q.i-(frame.before.filter(v=>v.side===q.side).length-1)*.5
 const crossing=Math.abs(ordinal(who)-ordinal(to))/6
 const launch=bang*(frame.double?.25:load-crossing*.112)
 const bend=side*bank*Math.min(1,dist/410)*who.w*(1-.6*crossing)
 // An attacker at the edge of a full row can't wind up off the table.
 const clearance=axis.x>0?who.x-l.cx+l.field*.5:l.cx+l.field*.5-who.x
 const room=Math.max(19,(clearance-who.w*.36)/Math.max(.15,Math.abs(axis.x)))
 const draw=Math.min(room,who.w*pull*(frame.double?.72:1)*(heavy?1.13:1))
 const strike=moved(to,axis,-gap,0,who.z+34*scale)
 const center=moved(to,axis,-gap*.49,0,who.z+29*scale)
 const apex=who.w*(jump+(1-jump)*crossing*.56)*(heavy?1.14:1)
 const approach=axisBetween(who,strike)
 const loaded=moved(who,approach,-draw,bend*.27)
 const length=Math.hypot(strike.x-loaded.x,strike.y-loaded.y)
 // Match the last velocity to the contact normal even on a long diagonal.
 // This correction vanishes at the two endpoints of the swing.
 const correction={x:strike.x-loaded.x-length*axis.x,y:strike.y-loaded.y-length*axis.y}
 const mid=l.cx
 const land=frame.double?.841:.875
 return {axis,approach,correction,mid,group,scale,from:who,to,bang,strike,center,apex,bend,bank,side,draw,launch,land,
   duration:frame.duration,stop,force,shield,release:bang+stop/frame.duration}
}

// The path accelerates through the last frame before contact. On a long
// cross-table dash, bias it toward constant velocity to preserve travel time.
export function flight(m,u){
 const {from,strike,launch,land,release,bang,draw,bend,axis,side,scale,apex,force}=m
 const charge=smooth(u,0,launch)
 const t=sat((u-launch)/(bang-launch))
 const drive=t*t*(1.53-.53*t)
 const wind=charge*(1-drive)
 const after=sat((u-release)/(land-release))
 const retreat=1-(1-after)**1.6
 const rebound=arc(sat(after*1.61))
 const fly=arc(t)
 const k=drive*(1-retreat)
 const loft=arc(after)
 const settle=sat((u-land)/(1-land)),tap=arc(settle)
 const h=wind*bend*.27+bend*(fly*(1-drive**2)-.67*loft)
 const travel=draw*wind+rebound*force*28*scale+6*scale*tap
 const z=from.z+(strike.z-from.z)*k+apex*(wind*.71+fly*.55+loft*.79)+tap*8
 const p=moved({x:mix(from.x,strike.x,k),y:mix(from.y,strike.y,k)},m.approach,-travel,h,z)
 const curve=(1-drive)*drive**3
 p.x+=m.correction.x*curve
 p.y+=m.correction.y*curve
 const press=smooth(u,bang-.026,bang)*(1-smooth(after,0,.25))
 const roll=side*(wind*(.122+m.bank*.53)-k*.118+fly*.077+loft*.218-tap*.047)
 const tilt=wind*.286+fly*.19+rebound*.331+loft*.12-tap*.089-.105*k*axis.y
 const flip=axis.x*(.207*k-.35*wind-.29*loft)+side*m.bank*(.37*wind+.43*fly-.64*rebound)
 const size=1+wind*.171+fly*.122+loft*.088-.053*press-.04*tap
 return {...p,roll,tilt,flip,size,wind,fly,press,tap,drive,retreat}
}
// Area-preserving squeeze, resolved onto the card's two local axes.
function compress(q,n,strength){
 const x=n.x*Math.cos(q.rot)-n.y*Math.sin(q.rot)
 const s=(1-2*x*x)*strength
 q.stretchX=1+s
 q.stretchY=1/q.stretchX
}
export function poseHit(frame,u,out){
 const {before,after,who,to,axis,center,bang,force,impacts,motion:m}=frame
 const elapsed=(u-bang)*m.duration,pressed=elapsed>=0
 const v=flight(m,u)
 const energy=pressed?1-smooth(elapsed,.008,m.stop+.094):0
 const brace=smooth(u,m.launch*.79,bang)*(1-smooth(u,m.release,m.release+.099))
 const active=smooth(u,0,m.launch)*(1-smooth(u,m.release,.93))
 const path=pressed?after:before
 for(const slot of path){
   const q={...slot},id=slot.c.uid
   const hit=impacts.find(impact=>impact.uid===id)
   if(id===who.c.uid){
     q.x=v.x;q.y=v.y;q.z=v.z
     q.tilt+=v.tilt;q.flip+=v.flip;q.rot+=v.roll;q.size=v.size
     q.axis={x:-axis.x,y:-axis.y};q.brace=hit?.blocked?brace:0
     compress(q,axis,.106*v.press-.063*v.fly+.056*v.tap)
     q.selected=active>.025;q.focus=.69*active;q.sheen=u/bang
     q.flash=energy*(hit?.blocked?.14:hit?.lethal?.41:.27)
   }else if(hit){
     const primary=id===to.c.uid,side=primary?0:Math.sign(q.x-to.x)
     const amount=force*(primary?1:.71)*(hit.blocked?.59:hit.lethal?1.16:1)
     const age=sat((u-m.release-side*side*.024)/(.962-m.release))
     // Fast initial impulse, ballistic lift and brief opposite bounce.
     const throwOut=ease(age*3.9)*(1-smooth(age,.26,.84))
     const lift=arc(age*1.36),bounce=arc(sat((age-.736)/.264))
     const wave=amount*(throwOut-.125*bounce)
     const n=primary?axis:axisBetween(center,q)
     const push=wave*m.scale
     q.axis=n;q.brace=brace*(primary?1:.5)
     q.x+=(n.x*42+side*13)*push
     // Near the hero strip transfer momentum into height. A lethal knockback
     // must leave the health badge above the lower duelist overlay.
     const inside=1-smooth(Math.abs(q.x-m.mid),168*m.scale,356*m.scale)
     q.y+=n.y*(53-31*inside)*push
     q.z+=m.scale*(16*q.brace+amount*(lift*(64+inside*23)+9*bounce))
     q.rot+=(n.x*.258+m.side*.144+side*.162)*wave
     q.flip+=n.x*(wave*.41-.103*q.brace)+side*.18*lift
     q.tilt+=n.y*(.13*q.brace-.235*wave)+.12*lift
     q.size=1-.064*v.press+.053*lift-.041*bounce
     compress(q,n,(.138*v.press-.056*lift+.055*bounce)*(hit.blocked?.6:1))
     q.hot=active>.3&&u<m.release
     q.flash=energy*(hit.blocked?.17:hit.venom?.31:.52)
   }else{
     // A delayed pressure wave reaches bystanders only after the collision.
     const r=Math.hypot(q.x-center.x,q.y-center.y)
     const wave=arc(sat((elapsed-.012-r/2500)/.184))*sat(1-r/497)*force
     q.z+=wave*28;q.x+=Math.sign(q.x-center.x)*wave*12
     q.rot+=wave*.066*Math.sign(center.x-q.x)
     q.dim=active*.365
   }
   out.push(q)
 }
}

// Reduced motion keeps participants in their actual slots. The same recorded
// snapshots switch at the hit, so guard, venom, health and clicked IDs agree.
export function stillPose(frame,u,out){
 const {before,after,e,impacts,who,bang}=frame
 const damage=e.type==='hit'||e.type==='spell'
 const row=damage&&u<bang?before:after
 for(const slot of row){
   const q={...slot}
   if(damage){
     q.selected=slot.c.uid===who.c?.uid
     q.hot=!q.selected&&impacts.some(m=>m.uid===slot.c.uid)
   }
   out.push(q)
 }
}

// A defeated piece lands crooked. Its footprint and direction survive any
// intervening Last Breath or Soul reactions and become the fracture origin.
export function settle(q,axis,k=1){
 if(!axis||!k)return q
 q.axis=axis
 const scale=q.w/150
 q.x+=axis.x*14*scale*k
 q.y+=axis.y*11*scale*k
 q.rot+=(axis.x<0?-1:1)*.122*k
 q.dim=.39*k
 return q
}
