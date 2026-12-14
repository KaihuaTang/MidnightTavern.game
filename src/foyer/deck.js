import * as T from 'three'
import {backKey,peek,preload,artKey,retain} from '../assets.js'
import {blankMinion} from '../logic/common.js'
import {Mint,lightPrint} from '../scene/mint.js'
import {cardH,CW} from '../scene/prints.js'
import {laminate,finishUniforms} from '../scene/rays.js'
import {house,clamp,mix,smooth,residentAssets} from './actors.js'
import {BossCat} from './cat.js'
import {SignalOfficer} from './kinu.js'
import {Mechanism} from './clock.js'
import {foilOn} from './foil.js'
import {Bench} from './bench.js'
import {ConcourseLight} from './cast.js'
import {Matinee} from './matinee.js'
const {cos,sin,PI}=Math
const mod=(i,n)=>(i+n)%n
import {packs} from './stock.js'
export const count=packs.length
const backs=n=>[backKey((n+1)%6),backKey(n%6),backKey((n+5)%6)]
const pack=n=>packs[n].map(id=>artKey('u',id))
const hold=(index,prev=index)=>retain('lobby',[...residentAssets,...pack(index),...pack(prev),...backs(index),...backs(prev)])
export const stockShelf=(index=0)=>{hold(index);return preload([...pack(index),...backs(index)])}
export const D=1830
export const projection={angle:0,surface(x,y,z){
 const r=(D-z)/D
 return {x:(x-800)*r,y:(450-y)*r,r}
}}
const reset=(c)=>{
 c.opened=false;c.turn=0;c.tx=c.ty=c.dx=c.dy=c.vx=c.vy=c.lift=c.raise=0
 c.hover=false;c.start=-10;c.gone=true;c.swing=0;c.face=null;c.spin=0
 c.lean=c.outer=c.near=0;c.sheen=-10;c.repeat=true;c.chimed=false
}
// Exact spring step, stable even after a long frame in software rendering.
function settle(c,key,dt){
 const x='d'+key,v='v'+key
 const a=17.2,b=12
 const damp=Math.exp(-dt*b)
 const q=c[x],dq=c[v]
 const e=(dq+b*q)/a
 c[x]=(q*cos(a*dt)+e*sin(a*dt))*damp
 c[v]=(-q*a*sin(a*dt)+e*a*cos(a*dt))*damp-b*c[x]
 if(Math.abs(c[x])<.09&&Math.abs(c[v])<2)c[x]=c[v]=0
}
const portrait=(n,i)=>blankMinion(packs[n][i],i+1)
const origin=[[744,458,256,.175,30,.097],[922,405,317,.002,141,.029],[1090,457,252,-.169,47,-.149]]
export class Deck{
 constructor(host,a){
   this.host=host;this.a=a;this.pack=0;this.page=0;this.start=-100
   this.cards=origin.map((_,i)=>{const c={i};reset(c);return c})
   this.cabinet=new Map();this.bound=false
 }
 fit(v,r){
    this.x=r.x;this.y=r.y;this.s=r.s
    const low=this.a.temporaryLite||this.a.prefs.quality===0
    let mode=this.cabinet.get(!low)
    if(!mode&&!low){
       try{
          const canvas=document.createElement('canvas')
          mode=new Orbit(canvas)
          canvas.addEventListener('webglcontextlost',e=>{
             e.preventDefault()
             this.a.temporaryLite=true
             this.cabinet.delete(true)
             if(this.a.place==='home')this.a.foyer.setup()
          })
          this.cabinet.set(true,mode)
       }catch(e){console.warn('Title fallback',e.message)}
    }
    if(!mode){
       if(!this.cabinet.has(false))this.cabinet.set(false,new Matinee(document.createElement('canvas')))
       mode=this.cabinet.get(false)
    }
    this.mode=mode;this.real=mode instanceof Orbit
    this.host.replaceChildren(mode.canvas)
    mode.fit(v,r)
 }
 reset(){
   this.drag=null;this.cards.forEach(reset)
 }
 async change(step=1){
   const next=this.page=mod(this.page+step,count)
   await preload([...pack(next),...backs(next)])
   if(this.page!==next||this.a.place!=='home')return
   this.reset()
   this.last=this.pack;this.pack=next;this.start=this.a.clock;hold(next,this.last)
   this.mode?.keep?.()
   this.a.foyer.updatePage()
   preload([...pack(mod(next+step,count)),...backs(mod(next+step,count))])
 }
 startTurn(c,t){
   if(c.opened||this.drag||!c.repeat||this.bound&&c.i===2||this.a.prefs.quiet)return
   // Continue the angle acquired on approach. Starting the automatic
   // turn at zero here would make the piece swing backwards on entry.
   const k=.5-Math.sin(Math.asin(1-2*clamp(c.swing))/3)
   c.start=t-(c.swing>.01?.064+.417*k:0)
   c.gone=false;c.repeat=false
   if(t-c.sheen>.52){c.sheen=t;c.chimed=false}
 }
 hover(active,t){
   for(const c of this.cards){
     if(c.hover===(active===c.i))continue
     c.hover=active===c.i
     if(c.hover)this.startTurn(c,t)
   }
 }
 near(p,t,quiet){
    let best=-1,high=0
    if(this.bound&&this.cards[2].hover)p=null
    for(const c of this.cards){
       c.outer=0
       if(!p||quiet||!c.slot||this.drag||t-this.start<.85||(c.i===2&&this.bound))continue
       const [x,y,w,rot]=origin[c.i]
       const u=(p.x-x)*cos(rot)-(p.y-y)*sin(rot)
       const v=(p.x-x)*sin(rot)+(p.y-y)*cos(rot)
       const d=Math.hypot(Math.max(0,Math.abs(u)-w*.47),Math.max(0,Math.abs(v)-w*.67))
       const strength=c.hover?1.001:smooth(d,141,5)
       if(strength>high){best=c.i;high=strength}
    }
    if(best<0)return
    const c=this.cards[best]
    c.outer=clamp(high)
    if(c.outer>.14&&c.near<.14&&!c.hover&&t-c.sheen>1.45){c.sheen=t;c.chimed=false}
 }
 pin(i){
   const c=this.cards[i]
   for(const z of this.cards)if(z!==c)z.opened=false
   c.opened=!c.opened;c.gone=true;c.repeat=false;c.start=-100;c.sheen=this.a.clock;c.chimed=false
   if(c.opened)c.turn=Math.max(c.swing,c.turn)
 }
 grab(i,p,pointerType='mouse'){
   // The desk is drawn at 1600×900. A touch can drift several screen
   // pixels even on a deliberate tap. Keep the threshold in CSS pixels
   // through both the viewport and portrait-compensation transforms.
   const slop=pointerType==='touch'?8:pointerType==='pen'?4:0
   const start=slop?Math.max(7,slop/(this.a.v.s*this.s)):7
   this.drag={i,x:p.x,y:p.y,start,moved:false}
 }
 pull(p){
   if(!this.drag)return
   const d=this.drag,c=this.cards[d.i]
   const dx=p.x-d.x,dy=p.y-d.y
   const reach=Math.hypot(dx,dy)
   if(!d.moved&&reach<d.start)return
   d.moved=true
   c.start=-100;c.gone=true;c.repeat=false
   // Ease through finger take-up, then keep the card under the finger.
   const f=d.start>7?smooth(reach,d.start*.68,d.start*1.86):1
   c.dx=clamp(dx*f,-340,330);c.dy=clamp(dy*f,-190,133)
   c.vx=c.vy=0
 }
 release(){
   const d=this.drag;this.drag=null
   return d&&!d.moved?d.i:-1
 }
 hit(x,y){
   const sorted=this.cards.slice().sort((a,b)=>b.slot.z-a.slot.z)
   for(const c of sorted){
     const p=c.slot
     const k=cos(p.rot),m=sin(p.rot),dx=x-p.x,dy=y-p.y
     const at=[dx*k-dy*m,dx*m+dy*k]
     if(Math.abs(at[0])<.483*p.w&&Math.abs(at[1])<.49*p.h)return c.i
     if(c.hover&&Math.abs(x-origin[c.i][0])<p.w*.48&&Math.abs(y-origin[c.i][1])<p.h*.48)return c.i
   }
   return -1
 }
 frame(t,dt,pose,look,quiet){
    const time=quiet?0:t,pulse=quiet?1:smooth(t-this.start,0,.93)
    const slots=this.cards.map((c,i)=>{
       const deal=quiet?1:smooth(t-this.start-i*.057,0,.75)
       const hop=sin(deal*PI),unfold=smooth(deal,.11,.89)
       const from=deal<.5?this.last:this.pack
       if(c.face!==from){
         c.face=from;c.c=portrait(from,i);c.back=backs(from)[i]
       }
       const drag=this.drag?.i===i&&this.drag.moved
       const k=(rate)=>quiet?1:1-Math.exp(-dt*rate)
       const caught=i===2?smooth(look.rift,.373,.531):0
       c.near=mix(c.near,c.outer,k(11.3))
       // A deliberate approach starts the turn before the pointer crosses
       // the cut edge. A straight click still flips and pins immediately.
       if(c.near<.064&&!c.hover&&!drag){
          c.gone=true
          if(t-c.start>.56)c.repeat=true
       }
       if(c.near>.694&&c.repeat&&!c.hover&&!quiet)this.startTurn(c,t)
       const ready=!drag&&!c.opened&&!quiet&&c.gone&&!c.hover&&c.repeat
       const lead=ready?.31*smooth(c.near,.211,.761):0
       const automatic=quiet||c.gone?0:smooth(t-c.start,.054,.471)*(1-smooth(t-c.start,.714,1.147))
       const auto=Math.max(lead,automatic)
       const target=(c.opened||c.hover||drag?1:Math.max(c.near*.575,automatic*.905))*(1-caught)
       c.turn=quiet?+c.opened:mix(c.turn,+c.opened,k(12.5))
       if(Math.abs(c.turn- (+c.opened))<.002)c.turn=+c.opened
       c.lift=mix(c.lift,target,k(target>c.lift?12.4:8))
       c.swing=mix(c.swing,auto,k(auto>c.swing?31:15))
       if(!quiet&&!c.chimed&&!caught&&t-c.sheen>.094&&t-c.sheen<1.03&&(auto>.164||c.hover||c.opened)){
          c.chimed=true;this.a.foyer.foley.cue('foil',.64,(i-1)*.26)
       }
       if(!drag){
          settle(c,'x',dt);settle(c,'y',dt)
          if(quiet)c.dx=c.dy=0
       }
       const lift=smooth(c.lift)*.96*(1-caught)
       const [cx,cy,bw,angle,z,base]=origin[i]
       const sway=quiet?0:sin(1.36*time+1.25*i)
       const s=quiet?0:1
       const w=(bw+(i===1?18:57)*lift)*(1-hop*.38)
       const x=cx+lift*(i===0?13:i===2?-8:0)+hop*(919-cx)*.95+c.dx+look.dx*(i===1?12:7)*s+1.84*sway
       const y=cy-(i===1?21:39)*lift+hop*131+c.dy+look.dy*(i===1?9:5)*s+3.55*sway
       const yaw=base*(1-.85*lift)+.019*sway
       const face=PI*Math.max(c.turn,c.swing*(1-caught))
       const flip=yaw+face+2*PI*unfold+look.dx*.113*s+(lift*.15*s)*clamp((look.px-x)/135,-1,1)+clamp(c.dx*.00052,-.26,.26)
       // Lift a travelling card above the muzzle and its nearest coils.
       // Use displacement so the spring also clears them on the way back.
       const clearance=smooth(Math.hypot(c.dx,c.dy),4,59)
       const height=mix(z+(417-z)*lift+(c.hover||drag?85:0)*lift+167*hop,905,clearance)
       const offset=look.strain||0,snag=(look.grip||0)*caught
       const width=mix(w,bw+8,caught)
       const age=t-c.sheen
       const shine=quiet?0:smooth(age,0,.119)*(1-smooth(age,.959,1.26))
       const glow=clamp((shine+c.near*.39+lift*.088)*(1-caught))
       const beam=shine>.005?mix(-.24,1.29,smooth(age,0,1.18)):.51+.27*sin(t*2.1)+clamp((look.px-x)/359,-.45,.45)
       c.slot={zone:'show',c:c.c,back:c.back,i,w:width,h:width*cardH/CW,
         x:mix(x,cx+24+14*snag+offset*11+2.8*sway,caught),
         y:mix(y,cy+19+snag*8+2.37*sway+3.7*offset,caught),z:mix(height,277+8*snag,caught),
         rot:mix(angle*(1-lift*.89)+sway*.012+sin(i-1)*hop*.21-clamp(c.dx*.00037,-.17,.17),-.064+.012*sway+.028*offset,caught),
         tilt:mix((.039+look.dy*.085+lift*.102*clamp((look.py-y)/174,-1,1))*s+.11*hop,.005,caught),
         focus:lift,flip:mix(flip-PI*2,c.turn*PI+.021*sway,caught),beam,gloss:glow,grip:snag,guard:(look.guard||0)*caught}
       return c.slot
    })
    this.mode.paint(slots,time,this.a.l,pose,look,sin(pulse*PI),pulse,this.a.prefs.rays!==0)
 }
}
export class Orbit{
 constructor(canvas){
   this.canvas=canvas
   const opts={alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true}
   const gl=canvas.getContext('webgl2',opts)
   if(!gl)throw new Error('WebGL2')
   const gpu=this.gpu=new T.WebGLRenderer({...opts,context:gl,canvas})
   gpu.setClearColor(0x000000,0)
   const scene=this.scene=new T.Scene()
   const cam=this.cam=new T.PerspectiveCamera(34,1,10,6000)
   cam.position.z=D
   const ambient=new T.HemisphereLight(0xffeded,0x5d798b,1.12)
   this.key=new T.DirectionalLight(0xf3f8ff,2.52)
   const red=new T.DirectionalLight(0xff2818,2.49);red.position.set(-3,-1,-2)
   const edge=new T.DirectionalLight(0xffcca0,.86);edge.position.set(2,1,2)
   scene.add(ambient,this.key,red,edge)
   this.gear=new Mechanism(scene,projection)
   this.surface=new Bench(scene,projection)
   this.host=new SignalOfficer(house.host);this.cat=new BossCat()
   scene.add(this.host.mesh,this.cat.mesh)
   this.light=new ConcourseLight(this.cat.arms,this.surface)
   for(const layer of [this.host.mesh,...this.host.layers,...this.cat.halves,...this.cat.body,this.cat.inside])this.light.receive(layer.material)
   this.mint=new Mint(2.35);this.mint.ceiling.select(6)
   this.pieces=Array.from({length:3},()=>this.mint.newPiece('card',scene))
   this.reverse=new Map()
 }
 keep(){if(this.mint.cache.size>=21)this.mint.clear()}
 fit(v,r){
   const px=clamp(v.s*devicePixelRatio,.46,2.22)
   const w=v.w/r.s,h=v.h/r.s
   this.gpu.setSize(Math.round(v.w*px),Math.round(v.h*px),false)
   this.cam.fov=2*Math.atan(h/2/D)*180/PI
   this.cam.setViewOffset(w,h,w/2-(r.x/r.s+800),h/2-(r.y/r.s+450),w,h)
   this.cam.updateProjectionMatrix()
 }
 back(key){
   if(!this.reverse.has(key)){
      const kit=finishUniforms(this.mint.phase,this.mint.ceiling,cardH)
      kit.roughCoat.value=.23;kit.foil.value=.28
      const m=laminate(kit,true);m.map=lightPrint(peek(key))
      this.reverse.set(key,m)
   }
   return this.reverse.get(key)
 }
 paint(slots,t,l,pose,look,signal,flaps,rays){
   this.key.position.set(-1.2+look.hx,2.8+look.hy,2.4)
   this.gear.update(t,look,signal)
   this.host.pose(pose.host,projection);this.cat.pose(pose.cat,projection,slots)
   this.mint.phase.value=t
   this.mint.ceiling.enabled=rays
   this.mint.ceiling.update(t,look.dx,look.dy)
   for(let i=0;i<3;i++){
      const p=this.pieces[i],slot=slots[i]
      p.back.material=this.back(slot.back)
      for(const face of [p.front,p.back]){
         foilOn(face.material).value.set(slot.beam,slot.gloss,slot.grip,slot.guard)
         this.light.receive(face.material)
      }
      this.mint.set(p,slot,l,projection,t)
      p.guard.visible=p.shade.visible=p.dome.visible=false
   }
   this.surface.update(this.pieces,this.host,this.cat,signal,rays,t,flaps,look)
   this.light.paint(this.gpu,this.cam,pose.cat,rays)
   this.gpu.render(this.scene,this.cam)
 }
}



