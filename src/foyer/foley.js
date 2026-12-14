import {asyncAsset} from '../assets.js'

// Seconds from the decoded start, duration, minimum replay interval.
// tools/music/foyer.py checks these against the stereo master.
export const FOLEY = {
  purr: [0.10, 1.18, 0.85],
  part: [1.38, 0.84, 0.53],
  unfurl: [2.32, 1.06, 0.56],
  snare: [3.48, 0.66, 0.44],
  strain: [4.24, 0.53, 0.26],
  guard: [4.87, 0.61, 0.35],
  fold: [5.58, 0.77, 0.53],
  foil: [6.45, 0.46, 0.13],
  ticket: [7.01, 0.28, 0.15],
  tick: [7.39, 0.15, 0.076]
}

function audible(app){
 const s=app.sound
 return app.place==='home'&&!document.hidden&&s?.ctx&&s.ctx.state!=='closed'&&
        !s.cinema&&!s.prefs.mute&&s.prefs.effects>0
}

// Sound.load puts anything other than the two existing effects banks in
// the score rotation. Keep this short reel independent of its two slots.
async function decode(ctx){
 const response=await fetch(await asyncAsset('audio/foyer.mp3'))
 if(!response.ok)throw Error('Foyer audio unavailable')
 return ctx.decodeAudioData(await response.arrayBuffer())
}

function fade({gain,source}){
 const t=source.context.currentTime
 gain.gain.setTargetAtTime(0,t,.009)
 source.stop(t+.05)
}

export class LobbySound{
 constructor(app){
  this.app=app
  this.last=new Map()
  this.voices=new Map()
  this.hide=()=>{if(document.hidden)this.stop()}
 }
 async cue(key,intensity=1,pan=0){
  if(!audible(this.app)||!Object.hasOwn(FOLEY,key)||!Number.isFinite(intensity)||intensity<=0)return
  const sound=this.app.sound,c=sound.ctx,t=c.currentTime
  const [at,duration,interval]=FOLEY[key]
  if(this.last.has(key)&&t-this.last.get(key)<interval)return
  this.last.set(key,t)
  if(this.last.size===1)document.addEventListener('visibilitychange',this.hide)
  const epoch=this.last
  if(!this.bank)this.bank=decode(c).catch(err=>{
    this.bank=null
    console.warn('Foyer audio unavailable',err.message)
  })
  const buffer=await this.bank
  // Discard an old gesture if the user left, scrubbed back, muted, or
  // finished the action while the first decode was in flight.
  if(!buffer||epoch!==this.last||epoch.get(key)!==t||!audible(this.app)||c.currentTime-t>interval)return
  if(this.voices.has(key))fade(this.voices.get(key))
  const source=c.createBufferSource(),gain=c.createGain()
  const position=Number.isFinite(pan)?Math.max(-1,Math.min(1,pan)):0
  const panner=position&&c.createStereoPanner?c.createStereoPanner():null
  source.buffer=buffer
  const level=Math.min(intensity,1.5)
  gain.gain.value=level
  source.connect(gain)
  if(panner){
   panner.pan.value=position
   gain.connect(panner)
   panner.connect(sound.fx)
  }else gain.connect(sound.fx)
  this.voices.set(key,{source,gain})
  source.onended=()=>{
   if(this.voices.get(key)?.source===source)this.voices.delete(key)
   source.disconnect()
   gain.disconnect()
   panner?.disconnect()
  }
  sound.cue(key,level,position,1,0)
  source.start(0,at,duration)
 }
 stop(){
  document.removeEventListener('visibilitychange',this.hide)
  this.last=new Map()
  for(const voice of this.voices.values())fade(voice)
  this.voices.clear()
 }
}
