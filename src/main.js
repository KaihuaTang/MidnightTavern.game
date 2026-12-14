import './ui/base.css'
import {Hall} from './foyer/hall.js'
import './ui/landing.css'
import {typeset,preload,art,artKey,waitingFor} from './assets.js'
import {Sound} from './audio.js'
import {Lesson} from './lesson.js'
import {Playback,playbackActions} from './playback.js'
import {combatHUD,showFight} from './ui/fight.js'
import {Table,actions as trading} from './table.js'
import {Effects} from './scene/fx.js'
import {Archive} from './archive.js'
import {World} from './scene/world.js'
import {lobby,start,heroes,venues,cost,replay} from './logic/game.js'
import {$,$$,btn,esc,rect} from './ui/dom.js'
import {endcard,resultFlip} from './ui/end.js'
import {home,draft,hud,wireDraft,draftKeys} from './ui/landing.js'
import {menus} from './menus.js'
import {lore} from './data/lore.js'
import {headsUp,hits,showTarget} from './ui/arena.js'
import {Weather} from './ui/weather.js'
import './ui/draft.css'
import {setting} from './logic/location.js'
import {Shift} from './story/shift.js'
import {Turnstile} from './ui/turnstile.js'

const query=new URLSearchParams(location.search)
const get=(key,def)=>{try{return JSON.parse(localStorage.getItem('mt.1.'+key))??def}catch{return def}}
const put=(key,value)=>{try{if(value==null)localStorage.removeItem('mt.1.'+key);else localStorage.setItem('mt.1.'+key,JSON.stringify(value));return true}catch{return false}}
const randomSeed=()=>Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(36).slice(-4).padStart(4,'0')).join('-').toUpperCase()
const app={
  ...menus,
  prefs:{language:0,difficulty:1,mute:false,music:38,effects:74,quiet:matchMedia('(prefers-reduced-motion: reduce)').matches,speed:1,cam:1,shake:0,rays:1,...get('prefs',{})},
  lore,place:'home',choice:null,dialog:'',ready:false,clock:0,frameEnabled:true,seed:query.get('seed'),hintEl:null,
  tr(zh,en){return this.l?en:zh},
  canReturn(){return !!this.saved},
  save(){
    if(this.g&&this.ar.save(this.g)){
      if(!this.g.tutorial)this.saved=true
      if(!this.ar.stored&&!this.warned&&!this.sessionOnly){
         this.warned=true
         this.toast(this.tr('浏览器未允许存档。请在设置里保存全部进度。','Browser storage is unavailable. Export your save in Settings.'),4200)
      }
    }
  },
  preferences(){if(!this.sessionOnly)put('prefs',this.prefs);this.sound.gains()},
  uid(){return this.seed||randomSeed()},
  resize(){
    const W=innerWidth,H=innerHeight,narrow=W/H<1.07
    const s=narrow?Math.min(W/900,H/1470):Math.min(W/1600,H/900)
    const w=W/s,h=H/s
    this.v={s,w,h,narrow,W,H}
    const el=$('#stage')
    Object.assign(el.style,{width:w+'px',height:h+'px',transform:'scale('+s+')'})
    el.style.setProperty('--poster-w',Math.ceil(Math.max(w,h*.92*2/3))+'px')
    this.weather.resize(this.v)
    const cv=$('#overlay'),ratio=Math.min(1.6,Math.max(.65,s*devicePixelRatio))
    cv.width=w*ratio;cv.height=h*ratio
    this.hintEl=null
    if(this.ready){
      this.draw()
      // Battle loading can still have the shop on screen.
      if(this.place==='shop'&&this.g.phase==='shop')this.board()
      if(this.place==='battle')this.combat.resize()
    }
  },
  toast(text,delay=2000){
    clearTimeout(this.notice)
    $('#toast').innerHTML='<div class="toast-body">'+esc(text)+'</div>'
    this.notice=setTimeout(()=>$('#toast').replaceChildren(),delay)
  },
  tip(target){
    if(this.table?.pin&&!target)return
    if(this.hintEl===target)return
    this.hintEl=target
    const hover=$('#hover')
    hover.replaceChildren()
    if(!target)return
    hover.innerHTML='<div class="poptext">'+esc(target.dataset.hint)+'</div>'
    const el=hover.firstChild,{s,w,h}=this.v,b=target.getBoundingClientRect()
    const x=Math.max(8,Math.min(w-el.offsetWidth-8,b.left/s+(b.width/s-el.offsetWidth)/2))
    const y=b.top/s>el.offsetHeight+22?b.top/s-el.offsetHeight-10:b.bottom/s+12
    el.style.left=x+'px';el.style.top=y+'px'
  },
  present(){
    $('#hud').innerHTML=['shop','battle'].includes(this.place)&&this.world?.key?headsUp(this)+(this.place==='battle'?combatHUD(this):''):hud(this)
    const c=this.combat
    if(c?.active&&c.pose&&c.dir.frames[c.pose.f.i]===c.pose.f)showFight(this,c.pose,true)
  },
  redrawControls(){
    this.present()
    if(this.lesson?.on)this.lesson.draw()
  },
  paintSlots(){
    const cards=this.place==='battle'?this.combat.paused?this.slots.filter(q=>!q.shatter).map(q=>({...q,...this.world.screen(q.x,q.y,q.z)})):[]:this.slots
    $('#view').innerHTML='<div class="hits">'+hits(this,cards)+'</div><div class="slot-tools">'+showTarget(this)+'</div>'
  },
  async enterLobby(){
    if(this.place!=='draft'||this.choice==null)return
    this.closeModal(true)
    const g=this.g
    if(!start(g,this.choice))return
    const reveal=this.gate.launch()
    this.busy=true
    try{
      this.lesson?.progress('confirm')
      this.save()
      this.change('shop')
      await this.board(true)
      this.lesson?.draw()
    }finally{this.busy=false;reveal?.()}
  },
  draw(){
    this.l=this.prefs.language
    document.documentElement.lang=this.l?'en':'zh-Hans'
    document.title=this.l?'Midnight Tavern · 零时酒馆':'零时酒馆 · MIDNIGHT TAVERN'
    const stage=$('#stage'),place=this.place
    stage.className=place+(this.v.narrow?' narrow':'')+(this.prefs.quiet?' quiet':'')+(this.g&&['shop','battle'].includes(place)?' table':'')
    const view=$('#view'),vista=$('#vista')
    this.table.erase()
    this.tip(null)
    const sky=place==='home'||place==='story'?'foyer/concourse':'vista-'+(this.g?.venue??0)
    vista.style.backgroundImage='url("'+art(sky)+'")'
    this.present()
    view.innerHTML=place==='home'?home(this):place==='draft'?draft(this):place==='end'?endcard(this):''
    if(!['shop','battle'].includes(place)){
      this.table.reset()
      this.fx.clear()
      this.world?.leave();this.slots=null
    }else if(this.world?.key&&this.slots)this.paintSlots()
    if(place==='battle'&&this.combat.active&&this.world?.key)this.combat.redraw()
    if(place==='story')this.story.layout()
    this.foyer.setup()
    if(place!=='home')vista.style.transform=''
    this.renderModal()
    this.lesson?.draw()
    this.weather.draw(this.clock,place,this.g?.venue||0,this.prefs.quiet)
  },
  temporaryLite:query.has('low'),
  fallbackMessage(){
    this.toast(this.tr('当前使用流畅画质。可在设置中重试高清 3D。','Using Light graphics. Retry Full 3D in Settings.'),4600)
  },
  makeWorld(){
    const low=this.temporaryLite||this.prefs.quality===0
    let id=low?'lite':'full'
    if(this.world&&this.rendererId===id&&!this.world.lost){this.world.rays=this.prefs.rays!==0;return this.world}
    if(this.world)this.world.leave()
    this.renderers??={}
    let world=this.renderers[id]
    if(!world||world.lost){
      if(world){world.dispose();delete this.renderers[id]}
      world=new World($('#theatre'),low)
      if(!low&&!world.real){
        id='lite'
        this.temporaryLite=true
        this.fallbackMessage()
        if(this.renderers.lite){world.dispose();world=this.renderers.lite}
      }
      if(world.real)world.canvas.addEventListener('webglcontextlost',()=>{
        // Restoring GL may take minutes on a mobile tab. Preserve the match
        // and the playback head, replacing only the rendering surface.
        setTimeout(()=>this.recoverWorld(world),120)
      })
      this.renderers[id]=world
    }
    this.rendererId=id;this.world=world;world.rays=this.prefs.rays!==0
    $('#theatre').replaceChildren(world.canvas)
    return world
  },
  async recoverWorld(old){
    if(this.world!==old||!old.lost)return
    if(this.busy||this.combat.photo.saving)return setTimeout(()=>this.recoverWorld(old),120)
    this.temporaryLite=true
    if(this.combat.photo.active)this.combat.photo.close(false)
    const active=this.place==='shop'||this.place==='battle'
    this.busy=true
    try{
      if(this.place==='shop')await this.board()
      else if(this.place==='battle')await this.combat.resize()
      else{old.leave();this.world=null}
      if(old!==this.world&&old===this.renderers.full){
        delete this.renderers.full;old.dispose()
      }
      if(active){this.renderModal();this.fallbackMessage()}
    }finally{this.busy=false}
  },
  async resumeFight(){return this.combat.open(replay(this.g.last),this.g.last)},
  async board(enter=false){
    const p=this.g.players[0]
    const world=this.makeWorld()
    const g=this.g
    const viewport=this.v
    if(!await world.ready(viewport,g.venue,false,p.shop.concat(p.board,p.hand),this.prefs.quality??1))return
    if(this.place!=='shop'||g!==this.g||viewport!==this.v||world!==this.world)return
    this.table.onReady(enter)
  },
  change(place){
    this.drafting=null
    if(place!=='shop'||this.place!=='draft')this.gate.clear()
    this.place=place
    if(place==='end')this.resultOpen=false
    this.draw()
    if(place==='story')return
    if(place==='end')this.gate.ticket()
    this.sound.playMusic(['home','draft'].includes(place)?'title':place==='battle'?(this.combat.card.count<=4?'final':'combat'):place==='end'?(this.g.players[0].place<=4?'win':'lose'):'shop')
  },
  async newGame(options={}){
    this.closeModal(true)
    const seed=options.seed??this.uid()
    const pick=setting(seed,options.venue)
    // Keep the displayed heroes and their game together until the new art is ready.
    const g=this.drafting=lobby({...options,seed,difficulty:options.difficulty??this.prefs.difficulty,venue:pick.number})
    try{
      await preload(['vista-'+g.venue,...g.choices.flatMap(id=>[artKey('h',id),artKey('p',id)])])
      if(this.drafting!==g)return
      this.g=g;this.venuePick=pick;this.choice=null
      this.change('draft')
    }finally{if(this.drafting===g)this.drafting=null}
  },
  async act(act,id,button){
    if(this.busy||this.drafting&&!['home','code','audio','screen','language'].includes(act))return
    const wait=waitingFor(act)
    if(wait){
       const phase=act==='trailer'?this.tr('载入宣传片','Loading the trailer'):act==='manual'?this.tr('载入说明书','Loading the manual'):this.tr('载入卡牌','Loading the deck')
       const key=this.queued=Symbol()
       const note=$('#in-transit')
       note.textContent=phase
       note.hidden=false
       await wait
       if(this.queued!==key)return
    }
    this.queued=null;$('#in-transit').hidden=true
    if(this.place==='battle'&&act.startsWith('photo-'))return this.combat.photo.action(act.slice(6))
    if(this.combat.photo.active)return
    if(this.place==='battle'&&playbackActions.has(act))return this.combat.action(act,id)
    if(this.place==='shop'&&trading.has(act))return this.table.action(act,id,button)
    if(this.table.active&&!this.dialog)this.table.cancel()
    this.tip(null)
    if(act!=='audio')this.sound.sound(({home:'back',select:'pick',new:'open',language:'swap',confirm:'battle'})[act]||'click',.68)
    const g=this.g
    if(this.lesson.on&&this.place==='draft'&&['code','difficulty','venue'].includes(act))return this.lesson.wrong()
    if(this.isMenu(act))return this.driveMenu(act,id,button)
    if(act.startsWith('st-'))return this.story.action(act.slice(3),id)
    if(act.startsWith('lib-'))return this.library.action(act,id,button)
    switch(act){
     case 'postcard':if(this.place==='end')resultFlip(this);return
     case 'story':return this.story.enter()
     case 'spread':return this.foyer.trigger('hand',Number(id))
     case 'learn':return this.ar.active(true)?this.openDialog('resumeLesson'):this.lesson.start()
     case 'freshLesson':return this.lesson.start()
     case 'endLesson':return this.lesson.skip()
     case 'freePractice':this.lesson.congrats=false;this.lesson.draw();return
     case 'battle':return this.combat.start()
     case 'close':return this.closeModal()
     case 'library':return this.openLibrary()
     case 'resume':
       this.closeModal(true)
       this.lesson.congrats=false
       this.g=this.ar.active(id==='tutorial')
       if(!this.g){this.saved=false;this.draw();return}
       if(this.g.phase==='shop'){this.change('shop');await this.board();this.lesson.draw()}
       else await this.resumeFight?.()
       return
     case 'audio':this.prefs.mute=!this.prefs.mute;this.preferences();this.redrawControls();return
     case 'screen':
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      this.redrawControls();return
     case 'language':this.prefs.language=1-this.l;this.preferences();this.draw();return
     case 'new':return this.newGame()
     case 'code':return this.newGame({seed:randomSeed(),venue:this.venuePick?.manual?g.venue:undefined})
     case 'home':
       this.closeModal(true)
       this.returnScreen=null;this.combat.replay=false;this.lesson.congrats=false;this.g=null;this.change('home');return
     case 'difficulty':
      this.prefs.difficulty=g.difficulty=+id;this.preferences()
      $$('.diff-choose button').forEach(b=>{const on=b.dataset.id===id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})
      return
     case 'select':
      if(this.lesson.on&&this.lesson.step!==1&&!this.lesson.allow('select',id))return
      if(this.lesson.on&&+id!==32)return this.lesson.wrong()
      this.choice=+id
      $$('.hero-card').forEach(b=>{const on=b.dataset.id===id;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)})
      $('.draft-go').disabled=false
      this.lesson.progress('select');this.lesson.draw()
      return
     case 'confirm':
      if(this.lesson.on&&!this.lesson.allow('confirm'))return
      if(this.saved&&!g.tutorial)return this.openDialog('swapMatch')
      return this.enterLobby()
    }
  },
  loop(t){
    const dt=Math.min((t-(this.prev||t))/1000,.195)
    this.prev=t
    if(!this.frameEnabled||document.hidden)return
    // While the optional film and print edition stream in, give HTML
    // parsing priority over idle animation. Pointer work stays live.
    if(document.readyState==='loading'&&this.place==='home'&&!(performance.now()<this.foyer.activeTo))return
    this.clock+=dt
    if(this.place==='home')this.foyer.draw()
    if(this.place==='story'){this.story.step();return}
    if(this.place==='shop'&&this.slots)this.table.tick()
    if(this.place==='battle')this.combat.tick(dt)
    if(!this.prefs.quiet&&(!this.fxTime||t-this.fxTime>32)){
      this.weather.draw(this.clock,this.place,this.g?.venue,this.prefs.quiet)
      this.fxTime=t
    }
  },
  listeners(){
    wireDraft(this)
    const unlock=()=>this.sound.unlock()
    addEventListener('resize',()=>this.resize())
    addEventListener('pointerdown',unlock,{capture:true})
    addEventListener('keydown',unlock,{capture:true})
    document.addEventListener('visibilitychange',()=>this.sound.silence(document.hidden))
    document.addEventListener('fullscreenchange',()=>this.redrawControls())
    document.addEventListener('click',e=>{
      const b=e.target.closest('button[data-act]')
      if(!b||b.disabled)return
      this.act(b.dataset.act,b.dataset.id,b).catch(e=>{console.error(e);this.toast(e.message)})
    })
    document.addEventListener('pointerover',e=>{
      if(e.pointerType==='touch'||this.table.pin||this.table.drag)return
      if(this.table.active){
        if(this.table.tip(e))return
        this.table.blur()
      }
      this.tip(e.target.closest('[data-hint]'))
      const button=e.target.closest('button')
      if(button&&!button.contains(e.relatedTarget)){
         if(this.place==='home'&&button.closest('.cinema-links'))this.foyer.foley.cue('ticket',.55,-.46)
         else this.sound.sound('hover',.19)
      }
    })
    document.addEventListener('pointerout',e=>{if(!e.relatedTarget){this.table.blur();this.tip(null)}})
    document.addEventListener('keydown',e=>{
      if(this.lesson.congrats){if(['Escape','Enter',' '].includes(e.key))this.act('freePractice');e.preventDefault();return}
      if(this.menuKey(e))return
      if(this.place==='story')return this.story.key(e)
      if(this.place==='shop')return this.table.keyboard(e)
      if(this.place==='battle')return this.combat.keyboard(e)
      if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
      if(this.place==='draft'&&draftKeys(this,e))return
      if(e.key==='Escape'&&this.place!=='home')this.act('home')
      if(e.key.toLowerCase()==='g')this.act('guide')
      if(e.key.toLowerCase()==='c')this.act('library')
    })
  },
  async boot(){
   if(query.has('lang'))this.prefs.language=Number(query.get('lang')==='en')
   this.weather=new Weather($('#weather'))
   this.foyer=new Hall(this)
   this.ar=new Archive()
   this.saved=!!this.ar.active()
   if(this.seed)this.seed=this.seed.replace(/[\x00-\x1F\x7F]/g,'').slice(0,128)
   this.table=new Table(this)
   this.combat=new Playback(this)
   this.fx=new Effects(this,$('#overlay'))
   this.initMenus()
   this.lesson=new Lesson(this)
   this.story=new Shift(this)
   this.gate=new Turnstile(this)
   this.sound=new Sound(this.prefs)
   this.resize()
   await Promise.all([typeset(),this.foyer.load()])
   this.listeners()
   this.ready=true;this.change('home')
   $('#boot').remove()
   const cycle=t=>{requestAnimationFrame(cycle);this.loop(t)}
   requestAnimationFrame(cycle)
  }
}
window.midnight=app
app.boot().catch(e=>{console.error(e);$('#boot').textContent=e.message})
