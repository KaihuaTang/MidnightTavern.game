import * as G from './logic/game.js'
import {AwardShow} from './scene/cup.js'
import {Photo} from './scene/photo.js'
import {Director} from './scene/director.js'
import {showFight,transport,outcomePanel} from './ui/fight.js'
import {$,$$,rect} from './ui/dom.js'
import {atPoint} from './scene/layout.js'
import {peekCard} from './ui/peek.js'
import {keysOf} from './scene/world.js'
import {preload,artKey} from './assets.js'
export const playbackActions=new Set(['cam','shake','playPause','stepBack','stepForward','skipFight','playSpeed','exitReplay','rewatch','nextTurn','spectate','combatHero','slot'])
const cap=(t,d)=>G.clamp(t,0,d)
const cameraModes=[['固定','Fixed'],['平稳','Steady'],['特写','Close-up']]
function ordered(g,card){
 const from=new Map(card.standings.map(x=>[x.i,x]))
 for(const pair of card.clashes)for(let n=0;n<2;n++){
   if(pair.ids[n]<0)continue
   const side=pair.input.sides[n]
   from.set(side.i,{i:side.i,hero:side.hero,place:0,hp:side.hp,armor:side.armor,tier:side.tier,opponent:pair.ids[1-n]})
 }
 return G.order({players:[...from.values()]})
}
export class Playback{
 constructor(a){
   this.a=a
   this.photo=new Photo(this)
   this.game=null;this.time=0;this.duration=0;this.done=false;this.paused=false
   this.bind()
 }
 reset(){
    this.photo.close(false)
    this.paused=false;this.done=false;this.hudId=null;this.seeking=false
    this.time=0;this.hover=null;this.last=-1
    this.a.table.reset()
 }
 get active(){return !!this.game&&this.a.place==='battle'&&!!this.dir}
 async start(){
    const a=this.a,g=a.g
    if(a.place!=='shop'||g.phase!=='shop'||a.busy||a.dialog)return false
    if(g.players[0].pending.length){a.table.pick();return false}
    if(a.lesson?.on&&!a.lesson.allow('battle'))return false
    if(a.frameEnabled&&!g.tutorial&&g.round===1&&!g.players[0].board.length&&this.warned!==g){
      this.warned=g
      a.sound.sound('back',.64)
      a.toast(a.tr('场上还没有随从。先上阵，或再点一次开战。','No minions in play. Deploy one or press Battle again.'),4100)
      const btn=$('.fight-button')
      if(btn){btn.classList.remove('empty-start');btn.querySelector('span').textContent=a.tr('仍要开战','Battle anyway')}
      return false
    }
    this.warned=null
    a.table.cancel()
    const closing=[]
    const match=G.battle(g,false,0,closing)
    if(!match)return false
    a.lesson?.progress('battle')
    a.save()
    // One simultaneous closing flourish. The serialized match has already
    // committed, so a reload here always continues at the first clash.
    if(a.frameEnabled&&!a.prefs.quiet&&closing.some(n=>n.type==='signature')){
       a.busy=true
       try{
         a.table.closing=true
         a.table.motion.plan(a.slots,a.slots,closing)
         await new Promise(done=>setTimeout(done,Math.min(809,1040/(a.prefs.speed||1))))
       }finally{a.table.closing=false;a.busy=false}
    }
    await this.open(match,g.last)
    return true
 }
 async open(value,round,replay=false){
   const a=this.a,g=a.g
   if(!value)return false
   a.busy=true
   try{
     this.reset()
     this.game=value;this.replay=replay;this.card=round;this.round=round.round;this.dir=null
     a.fx.clear()
     a.showRank=ordered(g,round)
     const cards=new Map()
     for(const e of value.f.seq)for(const q of e.boards.flat())cards.set(q.id,q)
     this.warm=[...cards.values(),...value.input.sides.map(s=>({kind:'h',id:s.hero}))]
     const world=a.makeWorld()
     // A rotation can finish while the previous screen is still visible.
     // Build the director only once the battle owns the current viewport.
     let viewport,ready
     do{
       viewport=a.v
       ready=await world.ready(viewport,g.venue,true,this.warm,a.prefs.quality??1)
       if(a.world!==world||this.game!==value||a.g!==g)return false
     }while(viewport!==a.v)
     if(!ready)return false
     this.make()
     a.slots=[]
     a.change('battle')
     this.draw(0,false,true)
     a.lesson?.draw()
     return true
   }finally{a.busy=false}
 }
 make(){
    const a=this.a
    this.dir=new Director(this.game,a.world.layout,a.l)
    this.duration=this.dir.duration
    this.dir.populate(a.fx)
    this.hudId=null
 }
 async resize(){
   if(!this.active)return
   const a=this.a,game=this.game
   const viewport=a.v, world=a.makeWorld()
   if(!await world.ready(viewport,a.g.venue,true,this.warm,a.prefs.quality??1))return
   if(this.game!==game||!this.active||a.v!==viewport||a.world!==world)return
   this.make()
   a.present()
   this.draw(this.time,false,true)
   a.lesson?.draw()
 }
 redraw(){
    if(!this.active)return
    if(this.a.l!==this.dir.language)this.make()
    this.draw(this.time,false,true)
    if(this.done&&this.a.dialog==='outcome')this.result(false)
 }
 tick(dt){
   const a=this.a
   if(this.done&&this.award&&a.dialog==='outcome'&&!a.prefs.quiet)this.award.paint(a.clock-this.award.start)
   if(!this.active||a.busy||a.dialog||this.seeking||this.paused||this.done)return
   const next=cap(this.time+dt*a.prefs.speed,this.duration)
   this.draw(next,true)
   if(next>=this.duration)this.finish()
 }
 draw(time,sound=false,force=false){
    if(!this.active)return
    const d=this.dir,a=this.a,old=this.last
    const pose=this.pose=d.pose(time,a.prefs.cam,a.prefs.quiet,a.prefs.shake)
    this.time=pose.t;this.last=pose.t
    if(sound&&pose.t>=old){
      for(const cue of d.cues){
        if(cue.time>pose.t)break
        if(cue.time>old)a.sound.sound(cue.name,cue.vol,cue.pan,cue.rate)
      }
    }
    const world=a.world,fx=a.fx
    const cam=this.photo.rig||(a.rig?{...pose.cam,...a.rig}:pose.cam)
    a.slots=pose.slots
    const timeAt=a.prefs.quiet?3.4:this.time
    if(world.real){
       let pick=null
       if(!a.prefs.quiet)for(let i=pose.f.i;i>=0;i--){
         const q=d.frames[i]
         if(q.beat>this.time)continue
         if(this.time-q.beat>4)break
         if(q.e.type==='hit'||q.e.type==='spell'){pick=q;break}
       }
       world.stage.cue(pick?.impacts.some(m=>m.blocked)?'breach':pick?'strike':'',pick?.beat??-Infinity)
    }
    world.render(timeAt,pose.slots,a.l,cam,pose.flash,a.prefs.quiet?null:fx.events,this.time)
    fx.paint(this.time,fx.events,false)
    showFight(a,pose,force)
    if((force||this.paused&&this.time!==old)&&!this.photo.active)a.paintSlots()
 }
 result(celebrate){
    const a=this.a
    $('#modals').innerHTML=outcomePanel(a)
    const target=$('.prize-cup')
    if(!target)return
    if(celebrate){
      a.sound.sound('gold',.48,0,1.3,.24)
      a.sound.sound('jackpot',.68,0,1.06,.96)
    }
    if(!a.world.real||a.prefs.quiet)return
    try{
      this.award??=new AwardShow()
      this.award.show(target,celebrate?a.clock:(this.award.start??a.clock-1.6))
      this.award.paint(a.clock-this.award.start)
    }catch(err){console.warn('Static trophy',err.message)}
 }
 finish(){
    const a=this.a
    if(!this.active||this.done)return
    this.done=true;this.paused=true
    this.unhover()
    a.dialog='outcome'
    a.sound.sound(this.game.f.winner===-1?'close':this.game.f.winner===0?'win':'lose',.73)
    this.result(true)
    showFight(a,this.pose,true)
    a.lesson?.draw()
 }
 async next(watch=false){
    const a=this.a,g=a.g
    if(!this.done||this.replay||g.phase!=='battle'||a.busy)return
    a.closeModal()
    const advanced=G.advance(g,watch)
    if(!advanced)return
    this.game=null
    this.dir=null
    this.reset()
    a.fx.clear();a.slots=null
    if(g.phase==='battle'){
       a.save()
       return this.open(advanced,g.last)
    }
    if(g.phase==='end'){
       a.historyId=a.ar.finish(g)
       a.saved=!!a.ar.active()
       a.change('end')
       return
    }
    a.lesson?.progress('next')
    a.save()
    a.busy=true
    try{
       a.place='shop';await a.board(true)
       a.change('shop')
       a.lesson?.draw()
    }finally{a.busy=false}
 }
 unhover(){
    this.hover=null;this.a.table.erase()
 }
 transport(){
   const el=$('.transport')
   if(el)el.outerHTML=transport(this.a)
 }
 pause(flag){
    this.paused=flag;this.unhover()
    if(flag)this.a.paintSlots()
    else $('.hits')?.replaceChildren()
    showFight(this.a,this.pose)
 }
 jump(to,play=false){
    const a=this.a
    if(a.dialog==='outcome')a.closeModal()
    this.done=false;this.paused=!play
    this.unhover()
    this.draw(cap(to,this.duration),false,true)
    if(play&&this.time<.01)this.last=-1
 }
 skip(){
    const a=this.a
    if(this.done||a.dialog)return
    this.jump(this.duration)
    this.finish()
 }
 step(inc){
    const fs=this.dir.frames
    let i=this.pose.f.i+inc
    if(i>=fs.length){this.skip();return}
    i=Math.max(i,0)
    const x=fs[i]
    this.jump(x.beat+(x.e.type==='hit'?.057:.014))
 }
 action(key,id){
    if(!this.active)return
    const a=this.a
    if(a.dialog&&!['rewatch','nextTurn','spectate','exitReplay'].includes(key))return
    switch(key){
      case 'shake':
        a.prefs.shake=a.prefs.shake?0:1;a.preferences();this.transport();this.redraw()
        a.toast(a.prefs.shake?a.tr('轻微震屏','Light screen shake'):a.tr('震屏已关闭','Screen shake off'),1150);break
      case 'cam':
        a.prefs.cam=(Number(a.prefs.cam)+1)%cameraModes.length
        a.preferences();this.transport();this.redraw()
        a.toast(a.tr('镜头','Camera')+' · '+cameraModes[a.prefs.cam][a.l],930);break
      case 'playPause':
        if(this.time>=this.duration)this.jump(0,true)
        else this.pause(!this.paused)
        break
      case 'skipFight':this.skip();break
      case 'nextTurn':return this.next(false)
      case 'spectate':return this.next(true)
      case 'rewatch':
        this.jump(0,true);a.lesson?.draw();break
      case 'playSpeed':{
        const options=[1,1.5,2,3,.5]
        a.prefs.speed=options[(options.indexOf(a.prefs.speed)+1)%options.length]
        a.preferences();this.transport();this.redraw();break
      }
      case 'stepBack':return this.step(-1)
      case 'stepForward':return this.step(1)
      case 'combatHero':{
        const player=this.game.input.sides[+id]
        if(player)a.openLibrary('h',player.hero)
        break
      }
      case 'exitReplay':return a.exitReplay?.()
      case 'slot':{
        if(!this.paused)return
        const c=this.a.slots.find(x=>x.c.uid===+id)?.c
        if(c)a.openLibrary(c.kind,c.id,c.gold)
      }
    }
 }
 bind(){
   const a=this.a
   document.addEventListener('pointerdown',e=>{
      if(!this.active||a.dialog||a.busy||this.photo.active||e.button!==0)return
      if(e.target.matches('.scrub')){
        this.seeking=true;this.unhover()
        return
      }
      if(e.target.closest('button, input,.transport'))return
      if(!e.target.closest('#view'))return
      const {x,y}=rect(a.v,e)
      const slot=atPoint(a.slots.map(q=>({...q,...a.world.screen(q.x,q.y,q.z)})),x,y)
      if(slot){
        if(!this.paused)this.pause(true)
        this.hover=slot
        peekCard(a,{...slot,...a.world.screen(slot.x,slot.y,slot.z)},false)
      }else this.pause(!this.paused)
   })
   document.addEventListener('input',e=>{
      if(this.active&&!this.photo.active&&!a.dialog&&e.target.matches('.scrub')){
        const time=this.duration*(e.target.value/1000)
        this.draw(time,false,true)
      }
   })
   const stop=()=>{if(this.seeking){this.seeking=false;this.redraw()}}
   addEventListener('pointerup',stop);addEventListener('pointercancel',stop);addEventListener('blur',stop)
   document.addEventListener('change',e=>{if(e.target.matches('.scrub'))stop()})
 }
 keyboard(e){
    const a=this.a
    if(!this.active||e.altKey||e.metaKey||e.ctrlKey)return
    if(this.photo.key(e))return
    if(a.dialog==='outcome'){
      if([' ','Enter'].includes(e.key)){
       e.preventDefault()
       if(!e.repeat)a.act(this.replay?'exitReplay':'nextTurn')
      }else if(e.key==='Escape'){e.preventDefault();this.jump(Math.max(0,this.duration-1.15))}
      return
    }
    if(a.dialog||e.target.matches('input,select'))return
    if(e.target.closest('button')&&['Enter',' '].includes(e.key))return
    const map={' ':'playPause',ArrowRight:'stepForward',ArrowLeft:'stepBack',Escape:this.replay?'exitReplay':'settings',Enter:'skipFight',p:'photo-open',v:'cam',b:'shake',s:'playSpeed',l:'openLog'}
    if(map[e.key]&&!e.repeat){a.act(map[e.key]);e.preventDefault()}
 }
}

