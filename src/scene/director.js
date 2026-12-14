import {hue} from './symbols.js'
import {company,arc,mix,smooth} from './layout.js'
import {sat,tween,spin} from './fx.js'
import {clamp,tribes,tribe,words,def,heroes} from '../logic/game.js'
import {axisBetween,planStrike,poseHit,settle,stillPose} from './action/motion.js'
import {inks} from './action/wake.js'
import {magicOf} from './action/magic.js'
import {dialPosition} from './action/finale.js'

const point=(a,b,t=.5)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z||0,b.z||0,t)})
const offset=(from,x=0,y=0,z=0)=>({x:from.x+x,y:from.y+y,z:(from.z||0)+z})
const get=(row,id)=>row.find(v=>v.c.uid===id)
const hitTint=(hit)=>hit.blocked?'#71ebff':hit.venom?'#9af847':'#ff6134'
const family=['beast','mech','undead','dragon','elf','demon','elemental','deep','anomaly','light','swarm','rally','welcome']
const unitColor=c=>c?.kind==='u'?'#'+tribes[tribe(c)][2]:c?.kind==='h'?'#ffc457':'#9d9aff'
const intro=1.27
const decay=(t,dur)=>t<0||t>=dur?0:(1-t/dur)**2
const timeKey=(type,act)=>{
 if(type==='start')return intro
 if(type==='hit'){
   // Only tape data can affect time, never travel distance or viewport size.
   const base=act.grand?1.18:act.double?.74:act.heavy?1.02:act.impacts.some(m=>m.blocked)?.931:.876
   return Math.max(.62,base*Math.max(.735,1-Math.max(0,act.attack-6)*.026))
 }
 if(type==='fall')return .372
 if(act.e.op&&hue[act.e.op])return act.e.op==='hatch'?.598:.509
 if(type==='end')return act.e.side<0?1.05:1.92
 if(type==='spell')return .765
 if(type==='reborn')return .535
 if(type==='summon')return .469
 if(type==='reward')return .375
 return .349
}
export const names=(card,l)=>card?def(card)?.name?.[l]||'':''
export const headline=(frame,l)=>{
 const e=frame.e,c=e.source
 const pick=(a,b)=>l?b:a
 if(e.op==='hatch')return words.hatch[l]
 if(e.type==='hit'){
    if(e.trail)return words.trail[l]
    if(e.hunt)return words.hunt[l]
    if(frame.impacts.some(m=>m.venom))return words.V[l]
    if(frame.impacts.some(m=>m.blocked))return pick('护盾破裂','Shield broken')
    if(frame.cleave)return words.X[l]
    if(frame.double)return words.D[l]
    return pick('交锋','Clash')
 }
 if(e.type==='start')return pick('战斗开始','Combat')
 if(e.type==='end')return pick('战斗结算','Outcome')
 if(e.type==='fall')return pick('阵亡','Fallen')+(e.uids.length>1?' ×'+e.uids.length:'')
 if(e.type==='summon')return pick('召唤','Summon')
 if(e.type==='reborn')return words.R[l]
 if(e.type==='army')return pick('亡灵军团','Undead army')
 if(e.type==='spell')return pick('法术伤害','Spell damage')
 if(e.type==='reward')return pick('获得法术','Spell earned')
 if(e.permanent)return pick('永久强化','Permanent')
 if(e.why&&words[e.why])return words[e.why][l]
 if(c?.kind==='h')return heroes[c.id].title[l]
 return pick('能力触发','Ability')
}
export function heroPoint(l,side){
 const {narrow,cy,cx,h}=l
 const y=narrow?side?Math.max(339,cy-462):Math.min(h-313,cy+408):side?Math.max(72,cy-366):Math.min(h-125,cy+319)
 return {x:cx,y,z:22,hud:true}
}
function geometry(frame,l){
 const {e,before,after}=frame
 const from=get(before,e.from),to=get(before,e.to)||get(after,e.to)
 const who=from||heroPoint(l,e.side)
 frame.src=from
 frame.who=who
 frame.to=to
 frame.tint=unitColor(e.source)
 if(e.type!=='hit')return
 const dx=to.x-who.x,dy=to.y-who.y,d=Math.max(.001,Math.hypot(dx,dy))
 // Even an extreme cross-table hit lands on the open side of a frame.
 // A near-horizontal landing would completely hide the adjacent target.
 const ux=clamp(dx/d,-.581,.581),uy=Math.sign(dy)*Math.sqrt(1-ux*ux)
 frame.dist=d
 frame.axis={x:ux,y:uy}
 frame.angle=Math.atan2(uy,ux)
 frame.cleave=who.c.k.includes('X')
 frame.strongest=Math.max(0,...frame.impacts.map(m=>m.d))
 frame.heavy=frame.strongest>=20||frame.cleave||frame.impacts.some(m=>m.venom)||who.c.gold
 const focus=frame.strongest>=37||frame.cleave
 frame.force=frame.grand?1.35:focus?1.13:frame.heavy?1:.76
 frame.signature=before.length<=4||frame.grand
}
function lens(l,frame,u,t,camera,quiet,vibration=0,hits=[]){
 const {cx,cy,narrow}=l,{e}=frame
 const cam={x:0,y:0,pitch:0,orbit:0,roll:0,zoom:1,z:0}
 if(!camera||quiet)return cam
 const amplitude=[0,.21,.78][vibration]??0
 // Steady tracking takes a weighted center over several successive
 // exchanges. It never rolls or zooms in and out with each attack.
 if(camera===1){
   const settle=smooth(t,.06,1.62)
   let sx=0,sy=0,weight=.14
   for(const q of hits){
      const dt=q.beat-t
      if(Math.abs(dt)>=2.45)continue
      const w=(1-(dt/2.45)**2)**3
      sx+=w*(q.center.x-cx);sy+=w*(q.center.y-cy);weight+=w
   }
   const zoom=narrow?.019:.031
   cam.zoom+=zoom*settle
   cam.x=sx/weight*settle*(narrow?.013:.026)
   cam.y=sy/weight*settle*.022
   if(amplitude&&(e.type==='hit'||e.type==='end'&&e.side>=0)){
      const dt=t-frame.beat
      const a=amplitude*decay(dt,.18)*(frame.force||1)
      cam.x+=Math.sin(dt*82)*a*6
      cam.y+=Math.sin(dt*98)*a*8
   }
   return cam
 }
 const power=1.18
 if(e.type==='start'){
   const f=1-smooth(u,.07,.96),scale=narrow?.55:1
   cam.zoom=1+.29*scale*f
   cam.y=42*f;cam.pitch=.178*f;cam.orbit=-.117*f;cam.roll=-.068*f
 }else if(e.type==='hit'){
   const approach=smooth(u,.01,.37),leave=1-smooth(u,.49,1)
   const {axis,force,center,who}=frame
   const energy=approach*leave
   const sign=e.side===0?1:-1
   const focus=point(who,center,mix(.64,1,approach))
   const detail=force*energy*power*(narrow?.68:1)
   const pitch=.125*detail
   const d=u-frame.bang
   const shake=amplitude*decay(d,.24)
   const range=sat(1.15-frame.dist/(l.field*2.7))
   cam.zoom=1+detail*(.39+.087*range)+shake*.094
   const local=sat(detail*.713)
   cam.x=clamp((focus.x-cx)*local,-l.field*.33,l.field*.33)+shake*Math.sin(d*137+.2)*7*force
   cam.y=(focus.y-cy)*(local*.91)+9*force*shake*Math.cos(d*104)+26*detail
   cam.z=33*detail
   cam.pitch=pitch
   cam.orbit=(-axis.x*.18+sign*.056)*detail
   cam.roll=((-axis.x*.086-sign*.032)*detail+shake*Math.sin(d*120)*.018)
   if(frame.signature){
     const shot=energy*(narrow?.72:1),sweep=sign*(.26+.083*smooth(u,.06,.78))
     const slice=Math.sign(Math.abs(axis.x)>.22?-axis.x:sweep)
     cam.orbit=mix(cam.orbit,slice*Math.abs(sweep)*power,shot)
     cam.pitch=mix(cam.pitch,.288*power,shot)
     cam.roll=mix(cam.roll,slice*.115*power+shake*Math.sin(d*113)*.027,shot)
     cam.zoom=mix(cam.zoom,1.395+(power-1)*.62+shake*.096+.052*force,shot)
     cam.x=mix(cam.x,focus.x-cx+Math.sin(d*122)*shake*9+slice*11,shot)
     cam.y=mix(cam.y,(focus.y-cy)*.73+6+Math.cos(d*115)*shake*13,shot)
     cam.z=mix(cam.z,53,shot)
   }
   if(frame.span){
      // Lead the whole row for an area attack. The first target may be
      // several slots away from the last burn or the far edge of a cleave.
      const {mid,width}=frame.span
      const coverage=smooth(width/l.step,.4,3.4)
      const field=mid-cx
      const limit=narrow?.33-.19*coverage:.53-.28*coverage
      cam.zoom=Math.min(cam.zoom,1+energy*limit+shake*.03)
      cam.x=mix(cam.x,field*energy*(narrow?.78:.85),narrow?.93:.78)
      cam.orbit*=1-.47*coverage
      cam.roll*=1-.28*coverage
   }
   if(narrow)cam.pitch*=.78
 }else if(e.type==='spell'||e.type==='reborn'){
    const f=arc(u)**2*power
    const core=frame.to||frame.who
    cam.zoom=1+.118*f;cam.x=(core.x-l.cx)*.14*f;cam.pitch=.034*f;cam.y=(core.y-l.cy)*.12*f
 }else if(e.type==='end'&&e.side>=0){
   const k=smooth(u,.06,.49)*(1-smooth(u,.54,.93))
   const shake=amplitude*decay(u-.52,.19)
   cam.zoom=1+.15*k+.12*shake
   cam.y=(e.side===0?-1:1)*(19*k+Math.cos((u-.52)*72)*shake*27)
   cam.roll=(e.side===0?-1:1)*(.029*k+.009*shake)
   cam.pitch=.056*k
 }
 return cam
}
function interpolate(frame,u,out){
 const {before,after,e}=frame,entry=e.type==='summon'||e.type==='reborn'
 const k=entry?smooth(u,0,.65):e.type==='fall'?smooth(u,.18,.98):smooth(u,.1,.82)
 for(const dst of after){
   const id=dst.c.uid,src=get(before,id)
   let q=src?tween(src,dst,k):{...dst}
   if(entry&&!src){
     const hatch=e.op==='hatch',reborn=e.type==='reborn'
     const h=smooth(u,hatch?.218:.05,.696)
     const lift=arc(sat((u-.17)/.83))
     q.size=h+.127*arc(sat((u-.44)/.54))
     q.z+=(1-h)*(hatch?13:reborn?45:125)+lift*(hatch?61:51)
     q.flip=(hatch?.41:reborn?-.6:Math.PI)*(1-h)
     q.rot=(hatch?-.29:reborn?.079:.48)*(1-h)
     q.flash=(1-h)*(hatch?.39:.7);q.tilt+=.23*arc(u)
     if(hatch||reborn){
       q.stretchX=1-.101*lift;q.stretchY=1/q.stretchX
       q.y+=(1-h)*(reborn?61:15)
     }
   }
   if(['buff','army','spell'].includes(e.type)){
     const touched=e.deltas?.some(p=>p.uid===id)||(e.type==='army'&&dst.side===e.side&&tribe(dst.c)===2)
     if(touched){
        const rise=arc(sat((u-.15)/.85))
        q.size=1+.096*rise
        q.z+=26*rise
        q.flash=.28*rise
        if(e.op==='slip'){
          q.x-=rise*q.w*.176;q.rot-=rise*.12
        }
     }
     if(e.op==='slip'&&id===e.from){
        q.y+=(q.side?-1:1)*43*arc(u);q.rot+=arc(u)*.216
        q.flip-=arc(u)*.286
     }
     if(e.beam?.includes(id)){
        const serial=e.op==='circuit'
        const start=serial?.52*e.beam.indexOf(id)/e.beam.length:0
        const pulse=arc(sat((u-start)/(serial?.424:.636)))
        q.z+=pulse*28;q.focus=pulse*.66
        q.tilt+=pulse*(e.op==='rally'?.23:.07)
     }
     if(e.type==='spell'){
       const hit=e.impacts?.find(m=>m.uid===id)
       if(hit){
         const at=u-frame.bang,axis=axisBetween(frame.who,dst)
         const lift=arc(sat((at-.045)/.433))*(hit.blocked?.55:1)
         q.axis=axis;q.brace=smooth(u,.1,frame.bang)*(1-smooth(at,0,.115))
         q.x+=axis.x*lift*21;q.y+=axis.y*lift*34
         q.z+=lift*43+q.brace*13
         q.flash=(hit.blocked?.19:.49)*decay(at,.266)
         q.size=1-.089*decay(at,.181)+.042*lift
         q.rot+=axis.x*.21*lift;q.tilt+=.236*lift;q.flip-=axis.x*.22*lift
         if(at<0)q={...q,c:src.c,damaged:src.damaged}
       }
     }
     if(id===e.from){q.z+=19*arc(u);q.selected=true;q.focus=.44*arc(u)}
   }
   if(e.type==='start'){
      const f=smooth(u,.24+.033*q.i,.68+.02*q.i)
      q.y+=(q.side?-1:1)*163*(1-f);q.size=.76+f*.24
      q.flip=(1-f)*Math.PI;q.z+=97*(1-f);q.rot+=.16*(1-f)*(q.i%2===0?-1:1)
   }
   if(e.type==='end'&&e.side!==-1&&q.side===e.side){
      const f=arc(sat((u-.05-q.i*.016)/.33))
      q.z+=57*f;q.size=1+.094*f;q.focus=.7*f;q.sheen=mix(-.37,1.86,sat(u*2.8));q.flash=.24*f
   }
   out.push(q)
 }
}


export class Director{
 constructor(outcome,layout,l=0){
  this.value=outcome
  this.l=layout;this.language=l
  this.frames=[];this.breaks=[];this.cues=[];this.fx=[];this.fatal=new Map()
  this.build()
 }
 build(){
  const {input,f}=this.value,seq=f.seq,l=this.l
  let before=company(l,input.sides.map(team=>team.board)),time=0,attack=0
  const baseHP=new Map(before.map(o=>[o.c.uid,o.c.h]))
  const ghosts=new Map()
  let secondSwing=-1
  const lastHit=seq.findLastIndex(e=>e.type==='hit')
  const compression=Math.max(.36,Math.min(1,30/seq.length))
  for(let i=0;i<seq.length;i++){
     const e=seq[i],after=company(l,e.boards)
     for(const s of after){
       const c=s.c
       if(!baseHP.has(c.uid))baseHP.set(c.uid,c.h)
       s.damaged=c.h<baseHP.get(c.uid)
     }
     const grand=i===lastHit&&f.winner!==-1
     if(e.type==='hit')attack++
     const frame={i,e,before,after,at:time,bang:e.type==='hit'?.391:e.type==='spell'?.448:e.type==='end'?.52:.5,grand,
       attack,double:e.type==='hit'&&secondSwing===e.from,impacts:e.impacts||[],strongest:0}
     geometry(frame,l)
     // A lone attacker can take consecutive turns against zero Attack.
     // Only the second swing of a Double counts as its quick follow-up.
     if(e.type==='hit')secondSwing=!frame.double&&frame.who.c.k.includes('D')?e.from:-1
     if(e.type==='fall'){
       for(const c of before)if(e.uids.includes(c.c.uid)){
          const card=settle({...c},this.fatal.get(c.c.uid))
          ghosts.set(c.c.uid,card)
          this.breaks.push({card,at:time,dur:.51})
       }
     }
     if(e.from!=null&&ghosts.has(e.from))frame.who=ghosts.get(e.from)
     const base=timeKey(e.type,frame)
     const repeat=e.type===seq[i-1]?.type&&e.source?.id===seq[i-1]?.source?.id
     if(['start','end','hit'].includes(e.type))frame.duration=base
     else frame.duration=Math.max(.113,base*compression*(repeat?.78:1))
     frame.beat=time+frame.duration*frame.bang
     if(e.type==='hit'){
       const m=frame.motion=planStrike(frame,l)
       frame.center=m.center;frame.strike=m.strike;frame.bend=m.bend
       if(frame.impacts.length>2){
          const xs=frame.impacts.filter(p=>p.side!==e.side).map(p=>get(before,p.uid)?.x).filter(Number.isFinite)
          if(xs.length>1){
             const a=Math.min(...xs),b=Math.max(...xs)
             frame.span={mid:(a+b)/2,width:b-a}
          }
       }
     }
     this.frames.push(frame)
     this.score(frame)
     time+=frame.duration;before=after
  }
  this.duration=time
  this.cues.sort((a,b)=>a.time-b.time)
 }
 score(F){
   const {e,i,at,after,before,who,to,center,axis,bang,force}=F
   const l=this.l,mid={x:l.cx,y:l.mid,z:50},lang=this.language
   const tr=(a,b)=>lang?b:a
   const time=k=>at+F.duration*k
   const cue=(name,pos,vol=.8,k=0,rate=1,delay=0)=>{
      const pan=pos?.x?clamp((pos.x-l.cx)/(.63*l.w),-.82,.82):0
      this.cues.push({name,time:time(k)+delay,vol,pan,rate})
   }
   const add=(type,k,pt,opt={})=>{
      if(!pt)return
      this.fx.push({type,t:time(k),pt,seed:this.fx.length*13+5,opt})
   }
   const emblem=(op,k,pt,to=pt,duration=.67,minor=false,extra={})=>{
      if(!pt||!to)return
      add('emblem',k,pt,{op,to,duration,minor,factor:Math.min(1.18,(to.w||l.step*.9)/150),color:hue[op],...extra})
   }
   // Resolve positions once at the exact instant of the board change.
   // Shield shell meshes, flashes, text and the returning blow all share it.
   const contacts=[]
   if(e.type==='hit')poseHit(F,bang,contacts)
   if(e.type==='spell')interpolate(F,bang,contacts)
   const hit=(impact,primary)=>{
     const id=impact.uid,pos=get(contacts,id),rest=get(before,id)
     if(!pos||!rest)return
     const col=hitTint(impact)
     const spell=e.type==='spell',counter=!spell&&who.c.uid===id
     const text=impact.blocked?tr('格挡','Block'):impact.venom?tr('剧毒','Venom'):'−'+impact.d
     const signature=impact.blocked?'S':impact.venom?'V':''
     const normal=pos.axis||axisBetween(who,pos)
     if(impact.lethal)this.fatal.set(id,normal)
     const factor=pos.w/150
     const multi=F.impacts.length>2
     const size=(primary?1:.87)*(l.narrow?.95:1)*(multi?.89:1)
     add('damage',bang,pos,{text,color:signature?hue[signature]:impact.side?'#ff952a':'#ff424d',size,
       mark:signature,rest,axis:normal,counter,primary,multi,spell,motion:counter?F.motion:null,
       duration:clamp(F.duration*(counter?.51:.62),.39,.72)})
     if(impact.blocked){
       emblem('S',bang,pos,pos,.422,false,{axis:normal})
       add('motif',bang,pos,{impact:'shield',group:13,uid:id,axis:normal,shell:{...pos},
         force:force||1,cyan:true,radius:196*factor,count:17,size:1.16,splash:true,duration:.749})
       // One dry attack and one ringing tail per simultaneous shatter.
       if(impact===F.impacts.find(m=>m.blocked)){
         cue('crack',pos,.95,bang,.93+spin(id,i)*.11)
         cue('shield',pos,.5,bang,1.1)
         cue('glass',pos,.54,bang,1.09,.042)
       }
     }else if(impact.venom){
       emblem('V',bang,pos,pos,.52,false,{axis:normal})
       add('glow',bang,pos,{color:col,radius:134*factor,duration:.34})
       if(impact===F.impacts.find(m=>m.venom))cue('poison',pos,.84,bang)
     }else if(!primary&&!spell){
       add('contact',bang,pos,{axis:normal,factor,force:.78,minor:true,color:impact.burn?'#ff501d':col,hot:'#ffdda1',duration:.275})
     }
   }
   switch(e.type){
     case 'start':{
       cue('battle',mid,.84,0)
       cue('deal',heroPoint(l,0),.8,.26,.91)
       cue('deal',heroPoint(l,1),.66,.32,1.08)
       add('spark',.38,mid,{color:'#ffbd44',radius:421,count:63,gravity:67})
       add('ring',.42,mid,{color:'#ffb83c',radius:383})
       break
     }
     case 'hit':{
       const critical=F.heavy||F.grand,swap=F.attack%2===1
       const m=F.motion,group=m.group
       const [tint,light]=inks[group]
       const guard=m.shield
       const color=guard?'#43ccff':F.impacts[0]?.venom?'#9aff5b':F.cleave?'#ff673a':F.grand?'#ffbc37':tint
       const hot=guard?'#ddffff':F.grand?'#fff4aa':light
       F.boom=color
       const direct=critical?(swap?'heavy':'heavy2'):['hit','hit2','hit3','hit4'][F.attack%4]
       cue('spring',who,critical?.56:.33,.014,F.double?1.19:1.025)
       cue(swap?'rush':'rush2',who,.7,m.launch*.91,F.double?1.22:critical?.95:1.1)
       cue(direct,center,guard?.58:critical?.96:.89,bang,.94+spin(e.from,i)*.18)
       if(critical&&!guard)cue('thud',center,.51,bang,.91)
       if(group===10)cue('swarm',who,.74,.009,.94+spin(i)*.16)
       else if((critical||F.signature)&&!e.trail&&!e.hunt)cue(family[group],who,.32,m.launch*.52,1.12)
       if(F.double)cue('double',center,.61,.055,.96)
       if(!F.impacts.some(m=>m.uid===e.from&&m.lethal))cue('land',who,critical?.5:.32,m.land,1.05+spin(i)*.12)
       add('wake',0,who,{motion:m,duration:F.duration})
       if(e.hunt){
         cue('hunt',to,.63,bang,1,-.12)
         emblem('hunt',bang-.118,to,to,.59)
       }
       if(e.trail){
         cue('trail',to,.6,bang)
         let tail=to,delay=0
         for(const m of F.impacts)if(m.burn){
           const next=get(before,m.uid)
           emblem('trail',bang-.07+delay,tail,next,Math.min(.55,F.duration*.71),!!delay)
           delay+=.043;tail=next
         }
       }
       if(F.cleave){
         cue('cleave',center,.8,bang-.064)
         const row=F.impacts.filter(v=>v.side!==e.side&&!v.burn).map(v=>get(before,v.uid)).sort((a,b)=>a.x-b.x)
         if(row.length>1)add('sweep',bang-.058,row[0],{to:row.at(-1),side:who.side?1:-1,duration:.36})
       }
       add('motif',bang,center,{impact:'strike',group,gold:who.c.gold,axis,force,uid:e.from,
         radius:246*force,count:guard?5:critical?16:10,size:critical?1:.86,splash:true,duration:.68})
       add('contact',bang,center,{axis,force,color,hot,guard,group,hunt:!!e.hunt,factor:m.scale,duration:critical?.418:.349})
       for(const impact of F.impacts)hit(impact,impact.uid===who.c.uid||impact.uid===to.c.uid)
       break
     }
     case 'fall':
       for(const id of e.uids){
        const q=settle({...get(before,id)},this.fatal.get(id))
        if(def(q.c)?.rules?.some(r=>r.when==='death'))emblem('death',.01,q,q,.695)
        add('glow',.019,q,{color:unitColor(q.c),radius:102,duration:.253,alpha:.53})
        add('chips',.02,q,{color:q.c.gold?'#ffe188':'#d9a57a',radius:102,count:9,duration:.55,liteOnly:true})
       }
       cue('death',get(before,e.uids[0]),.8,.02,.96+.12*spin(i))
       break
     case 'spell':{
       const magic=magicOf(e.source),{color,hot,group,sound}=magic
       const count=F.impacts.length
       cue(sound,who,.77,.023,.99)
       for(const [order,impact] of F.impacts.entries()){
         const pos=get(contacts,impact.uid)
         const axis=pos.axis,factor=pos.w/150
         const force=count===1?1:.76
         add('cast',0,who,{...magic,to:pos,count,order,duration:F.duration*bang/.74})
         if(!impact.blocked){
           add('contact',bang,pos,{axis,factor,force,group,minor:count>1,color,hot,duration:.297})
           add('motif',bang,pos,{impact:'spell',group,uid:impact.uid,axis,force,
             count:count>1?4:9,radius:149*factor,size:.76,splash:true,duration:.5})
         }
         hit(impact,true)
         if(!order)cue(['fire','meteor','foxfire','flare'].includes(magic.key)?'burn':'spark',pos,.72,bang)
       }
       F.boom=color
       break
     }
     case 'reborn':case 'summon':{
       const reborn=e.type==='reborn'
       const color=reborn?'#cb89ff':unitColor(to.c)
       if(reborn)emblem('R',0,to,to,.76)
       if(e.op==='hatch'){
         emblem('hatch',0,to,to,Math.max(.386,F.duration*1.21))
         cue('hatch',to,.66,0)
       }
       cue(reborn?'rebirth':'summon',to,.65,0,1+.028*(i%4))
       if(!reborn&&e.op!=='hatch')cue(family[tribe(to.c)],to,.34,.18,1.13)
       add('motif',.16,to,{impact:'arrival',group:reborn?2:tribe(to.c),uid:e.to,axis:{x:0,y:to.side?1:-1},
         force:.87,radius:134,count:9,duration:.61})
       if(e.op!=='hatch'){
         add('rune',0,to,{color,flatten:.58,radius:132,duration:.55})
         add('aura',.1,to,{color,radius:142,duration:.65})
       }else cue('swarm',to,.48,.31,1.19)
       if(reborn)add('label',.32,offset(to,0,-62),{color:'#e2b3ff',text:words.R[lang],size:.868,duration:.74})
       break
     }
     case 'reward':{
       cue('draw',who,.56)
       const hero=heroPoint(l,e.side)
       add('arc',0,who,{color:'#bd88ff',to:hero,duration:.4})
       add('shine',.67,hero,{color:'#cea1ff',radius:98})
       break
     }
     case 'army':case 'buff':{
       const targets=e.deltas||after.filter(s=>s.side===e.side&&tribe(s.c)===2).map(s=>({uid:s.c.uid,a:e.amount,h:0}))
       if(!targets.length)break
       const key=targets[0]?.key
       const mark=['soul','slip','circuit','rally'].includes(e.op)
       const color=mark?hue[e.op]:e.op==='stone'?'#ff6967':e.permanent?'#ffd172':key==='S'?'#8be9ff':'#6cfeaa'
       if(mark)cue(e.op,who,.63,0)
       else cue(key==='S'?'shield':e.op==='stone'?'debuff':'buff',who,.48,0,1.03+.1*spin(i))
       const multi=targets.length>3
       for(const target of targets){
         const q=get(after,target.uid)
         if(!q)continue
         if(mark){
           // Route a serialized Circuit through each contributor and a Rally
           // from all supporters. Soul originates from an actual lost unit.
           const sources=(e.beam||[]).map(u=>get(before,u)||heroPoint(l,e.side))
           if(e.op==='soul')sources.push(before.find(v=>v.side===e.side&&v.c.h<=0)||who)
           if(!sources.length)sources.push(who)
           for(const [j,source] of sources.entries()){
             const serial=e.op==='circuit'
             const dest=serial?(sources[j+1]||q):q
             const step=.52/(serial?sources.length:1)
             const duration=F.duration*step+(serial?.29:.366)
             emblem(e.op,serial?j*step:0,source,dest,duration,serial?dest!==q:j>0,{travel:step*F.duration/duration})
           }
         }else if(target.uid!==e.from){
           add('arc',0,who,{color,to:q,size:multi?.42:.71,bend:58,duration:Math.min(.37,F.duration*.795)})
         }
         if(!mark)add('aura',.2,q,{color,radius:127,duration:.56})
         if(e.permanent)add('spark',.32,q,{color,count:13,radius:124})
         const s=n=>(n>=0?'+':'')+n
         let text=target.a||target.h?s(target.a)+'/'+s(target.h):words[target.key]?.[lang]||''
         if(text)add('label',mark?.443:.28,offset(q,0,13),{text,color,recipient:q.c.uid,
           size:multi?.75:.86,duration:Math.min(.676,.27+F.duration*.86)})
       }
       break
     }
     case 'end':{
       if(e.side===-1){
         cue('round',mid,.79,.1)
         break
       }
       const home=heroPoint(l,e.side),loser=heroPoint(l,1-e.side)
       const axis={x:0,y:e.side?1:-1}
       const origin={...home,y:home.y+axis.y*(l.narrow?104:93)}
       const endPoint={...loser,y:loser.y-axis.y*(l.narrow?84:69)}
       F.origin=origin;F.to=endPoint;F.center=endPoint;F.boom='#ffad39'
       for(const q of before){
          if(q.side!==e.side)continue
          const start=.045+.021*q.i
          add('tribute',start,q,{color:unitColor(q.c),to:origin,duration:F.duration*(.291-start)})
          cue('coin',q,.34,start,.96+.112*q.i)
       }
       const weight=1+Math.min(.28,e.dmg*.009)
       add('finale',0,origin,{to:endPoint,factor:weight,duration:F.duration})
       add('contact',bang,endPoint,{axis,group:9,color:'#ff6e1f',hot:'#fff3ae',factor:1.19,force:1.27,duration:.53})
       add('motif',bang,endPoint,{impact:'end',group:9,force:1.35,uid:e.from,axis,
         radius:278,count:25,splash:true,duration:.86})
       const badge={...endPoint,y:endPoint.y-axis.y*113}
       if(this.value.input.ghost&&e.side===0)add('label',bang,badge,{text:tr('幻影消散','Ghost defeated'),color:'#bcd6fa',size:1.14,duration:1.07})
       else add('damage',bang,badge,{rest:badge,axis,text:'−'+e.dmg,color:'#ff6c28',size:1.62,duration:.93})
       cue('rush2',home,.91,.299,.87)
       cue(e.dmg>=15?'major':'hero',loser,.96,bang,.986)
       break
     }
   }
 }
 populate(fx){
   fx.clear()
   for(const {type,t,pt,opt,seed} of this.fx){
    fx.add(type,t,pt,{...opt,hud:!!pt.hud,seed})
   }
 }
 frameAt(time){
   return this.frames.find(f=>time<f.at+f.duration)||this.frames.at(-1)
 }
 pose(time,style=1,quiet=false,vibration=0){
    const t=clamp(time,0,this.duration),f=this.frameAt(t)
    // Avoid floating-point subtraction stepping to the old card snapshot
    // when the user seeks to the exact recorded time of an impact.
    const u=t===f.beat?f.bang:sat((t-f.at)/f.duration)
    const out=[]
    if(quiet)stillPose(f,u,out)
    else if(f.e.type==='hit')poseHit(f,u,out)
    else interpolate(f,u,out)
    if(!quiet)for(const q of out){
       if(q.c.h>0)continue
       const struck=f.impacts.some(h=>h.uid===q.c.uid&&h.lethal)
       settle(q,this.fatal.get(q.c.uid),struck?smooth(u,.592,.889):1)
    }
    for(const v of this.breaks){
       const age=(t-v.at)/v.dur
       if(age<0||age>=1)continue
       if(quiet)continue
       out.push({...v.card,shatter:Math.max(.0001,age),renderKey:'fall'+v.card.c.uid})
    }
    if(!style||quiet)for(const item of out)item.dim=0
    const cam=lens(this.l,f,u,t,style,quiet,vibration,this.follows??=this.frames.filter(q=>q.e.type==='hit'))
    const flashPoint=f.center||f.to||f.who
    const dt=t-f.beat
    const amount=decay(dt,.255)
    let flash
    if(!quiet&&f.boom&&flashPoint){
      if(f.origin&&dt<0){
        flash={...dialPosition(f.origin,f.to,u),value:.54*smooth(u,.05,.46),color:f.boom}
      }else if(dt<0){
        const lead=smooth(dt,-.225,0)
        if(lead>0){
           const slot=out.find(v=>v.c.uid===f.e.from)||f.who
           flash={...point(slot,flashPoint,lead**3),value:lead*.24,color:f.boom}
        }
      }else if(amount)flash={...flashPoint,value:amount*(f.force||1)*1.24,color:f.boom}
    }
    return {t,f,progress:t/this.duration,u,slots:out,cam,flash}
 }
}

