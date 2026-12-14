import {asyncAsset} from './assets.js'
import {ACCENTS} from './data/accents.js'
import {SFX} from './data/sounds.js'

// A foreground reply to the common arrival chime, timed to the crossing of
// each passenger's window. Arguments match sound(key, gain, pan, rate, delay).
const windows=[
 // The page held open, then the ticket slips between the leaves.
 [['deal',.54,-.25,.84,.33],['swap',.36,.17,.8,.69],['land',.24,.17,.84,1.09]],
 // A cradle rocking on the escapement.
 [['watch',.58,-.18,.79,.29],['watch',.49,.21,.86,.91]],
 // Two oar strokes, three lights.
 [['oar',.39,-.13,1.34,.15],['focus',.3,-.32,1,.43],['focus',.28,0,1.125,.68],['focus',.34,.32,1.5,.93]],
 // Lift the lid, serve the bowl.
 [['lid',.39,-.17,1.16,.25],['bowl',.4,.21,1.18,.72]],
 // Two saplings and the cup left on the sill.
 [['graft',.26,-.29,1.18,.21],['graft',.26,.23,1.31,.47],['keeper',.5,.12,.95,1.03]],
 // The door sign swings, a low stool settles on two feet.
 [['rail',.38,-.17,.77,.19],['land',.39,.17,.71,.94],['land',.33,.28,.83,1.03]],
 // Ice opens and the two stone brothers touch.
 [['crack',.28,-.26,.73,.31],['tide',.24,-.14,1,.39],['land',.37,.18,1.31,.98],['click',.4,.2,.94,.994]],
 // Twelve sealed envelopes clear the water.
 [['tide',.32,-.16,1.19,.17],['shuffle',.4,.19,1.24,.62]],
 // A paper wing opens and a walking street lamp finds its feet.
 [['deal',.49,-.26,1.16,.26],['spark',.21,.17,1.18,.52],['click',.37,.24,.63,.93],['click',.3,.32,.72,1.12]],
 // Two knocks from inside the shell. A smaller light answers.
 [['land',.29,-.14,1.51,.44],['land',.29,-.11,1.58,.61],['hatch',.31,.22,1.19,.81]],
 // The horns turn together, then the crowd applauds in silence.
 [['rail',.32,-.28,.93,.14],['rail',.31,.29,1.04,.18]],
 // A newspaper, then the hand of the station clock finally moves.
 [['swap',.41,-.21,.84,.27],['watch',.76,.09,.71,.89]]
]

// The compressor lets the first few milliseconds of a hit through.
// Catch only coincident transients. The curve stays linear up to 0.70
// and reserves room for intersample peaks above its rounded shoulder.
function output(c,comp){
 if(!c.createWaveShaper){comp.connect(c.destination);return}
 const trim=c.createGain(),limiter=c.createWaveShaper()
 trim.gain.value=.25
 limiter.curve=Float32Array.from({length:4097},(_,i)=>{
   const x=(i-2048)/512,a=Math.abs(x)
   return a<=.7?x:Math.sign(x)*(.7+.17*Math.tanh((a-.7)/.17))
 })
 limiter.oversample='2x'
 comp.connect(trim);trim.connect(limiter);limiter.connect(c.destination)
}

export class Sound{
 constructor(prefs){
  this.prefs=prefs
  this.files={}
  this.musicCache=[]
  this.scenes={}
  this.current=''
  this.track=null
  this.last={}
  this.cue=()=>{}
 }
 unlock(){
  if(!this.ctx){
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    try{this.ctx=new Audio()}catch{return}
    const c=this.ctx,master=this.master=c.createGain(),comp=c.createDynamicsCompressor()
    this.bgm=c.createGain();this.fx=c.createGain()
    this.bgm.connect(master);this.fx.connect(master);master.connect(comp);output(c,comp)
    comp.threshold.value=-12;comp.knee.value=10;comp.ratio.value=3.8;comp.attack.value=.006;comp.release.value=.17
    this.gains()
    this.load('accents').catch(err=>console.warn('Sound unavailable',err.message))
    this.load('sfx').catch(err=>console.warn('Sound unavailable',err.message))
  }
  if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
  if(!this.playing&&this.current)this.playMusic(this.current)
 }
 gains(){
   if(!this.ctx)return
   const t=this.ctx.currentTime
   this.master.gain.setTargetAtTime(this.prefs.mute||this.cinema?0:.97,t,.03)
   this.fx.gain.setTargetAtTime(this.prefs.effects/100,t,.05)
   this.bgm.gain.setTargetAtTime(this.prefs.music/100,t,.1)
 }
 async load(key){
  // Keep the active pair (usually shop and battle) and both cue banks.
  // Release long decoded scores when the player leaves the story.
  if(key!=='sfx'&&key!=='accents'){
   this.musicCache=[key,...this.musicCache.filter(k=>k!==key)]
   if(this.musicCache.length>2)delete this.files[this.musicCache.pop()]
  }
  if(this.files[key])return this.files[key]
  const pending=(async()=>{
   const res=await fetch(await asyncAsset('audio/'+key+'.mp3'))
   if(!res.ok)throw Error('Sound failed: '+key)
   return this.ctx.decodeAudioData(await res.arrayBuffer())
  })()
  this.files[key]=pending
  try{return await pending}
  catch(e){
   if(this.files[key]===pending)delete this.files[key]
   throw e
  }
 }
 async playMusic(next,restart=false){
   this.current=next
   if(!this.ctx||this.playing===next&&!restart)return
   this.playing=next
   const id=this.version=(this.version||0)+1
   const old=this.track
   if(old){
    const t=this.ctx.currentTime
    const level=old.gain.gain,value=level.value
    level.cancelScheduledValues(t);level.setValueAtTime(value,t)
    level.setTargetAtTime(0,t,.22)
    old.src.stop(t+1.5)
   }
   this.track=null
   if(!next)return
   try{
    const buf=await this.load(next)
    if(id!==this.version)return
    const c=this.ctx,t=c.currentTime
    const src=c.createBufferSource(),gain=c.createGain()
    src.buffer=buf
    src.loop=!['win','lose','dawn'].includes(next)
    gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(1,t+(src.loop?.64:.05))
    src.connect(gain);gain.connect(this.bgm)
    src.onended=()=>{src.disconnect();gain.disconnect()}
    src.start()
    this.track={src,gain}
   }catch(e){
    if(id===this.version)this.playing=''
    console.warn('Unable to play',next,e.message)
   }
 }
 atStop(index){
  return Promise.all((windows[index]||[]).map(args=>this.sound(...args)))
 }
 async sound(name,v=1,pan=0,rate=1,delay=0){
  const cut=SFX[name]||ACCENTS[name];if(!cut)return
  this.cue(name,v,pan,rate,delay)
  if(!this.ctx||this.prefs.mute||!this.prefs.effects)return
  const c=this.ctx,t=c.currentTime
  if(name==='hover'&&this.last.hover+.075>t)return
  this.last[name]=t
  try{
   const buf=await this.load(ACCENTS[name]?'accents':'sfx')
   const node=c.createBufferSource(),g=c.createGain()
   node.buffer=buf;node.playbackRate.value=rate
   const at=Math.max(c.currentTime,t+Math.max(0,delay)),dur=cut[1]/rate
   g.gain.value=v
   g.gain.setValueAtTime(v,at+dur-.015)
   g.gain.linearRampToValueAtTime(0,at+dur)
   node.connect(g)
   if(c.createStereoPanner&&pan){
    const p=c.createStereoPanner();g.connect(p);p.pan.value=Math.max(-1,Math.min(1,pan));p.connect(this.fx)
   }else g.connect(this.fx)
   // On a repeated tap, restart just that stage prop. Keep independent
   // simultaneous attacks and the separate channels of the railway open.
   if(ACCENTS[name]&&cut[1]>2){
    const prev=this.scenes[name]
    if(prev){
     prev.g.gain.cancelScheduledValues(at)
     prev.g.gain.setTargetAtTime(0,at,.033)
     prev.node.stop(at+.19)
    }
    this.scenes[name]={node,g}
   }
   node.onended=()=>{
    if(this.scenes[name]?.node===node)delete this.scenes[name]
    node.disconnect();g.disconnect()
   }
   node.start(at,cut[0],cut[1])
  }catch(e){console.warn('Sound unavailable',name,e.message)}
 }
 silence(quiet){
  if(this.ctx)this.master.gain.setTargetAtTime(quiet||this.prefs.mute||this.cinema?0:.97,this.ctx.currentTime,.055)
 }
}
