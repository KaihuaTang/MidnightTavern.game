// Standalone. No server or game bundle required.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const [mp3,script]=await Promise.all([
 readFile('public/audio/foyer.mp3'),
 build({stdin:{contents:`export * from './src/foyer/foley.js'
   export {Sound} from './src/audio.js'`,resolveDir:process.cwd()},
   bundle:true,format:'iife',globalName:'game',write:false})
])
assert.ok(mp3.length<1e6)
const browser=await chromium.launch()
try{
 const page=await browser.newPage({offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(!r.url().startsWith('blob:'))errors.push(r.url())})
 await page.setContent('<script type="audio/mpeg" data-mt-file="audio/foyer.mp3">'+mp3.toString('base64')+'</script>')
 await page.addScriptTag({content:script.outputFiles[0].text})
 for(const rate of [44100,48000]){
  const result=await page.evaluate(async rate=>{
   const {LobbySound,FOLEY,Sound}=game
   const prefs={effects:74,music:38,mute:false}
   const app={place:'home'},lobby=new LobbySound(app)
   await lobby.cue('ticket') // Hall exists before Sound
   const sound=app.sound=new Sound(prefs)
   const calls=[]
   sound.cue=(key,gain,pan)=>calls.push([key,gain,pan])
   const c=sound.ctx=new OfflineAudioContext(2,rate,rate)
   sound.bgm=c.createGain()
   sound.master=c.createGain()
   sound.fx=c.createGain()
   sound.fx.connect(sound.master).connect(c.destination)
   sound.gains()
   prefs.mute=true
   await lobby.cue('ticket')
   prefs.mute=false
   prefs.effects=0
   await lobby.cue('ticket')
   prefs.effects=74
   sound.cinema=true
   await lobby.cue('ticket')
   sound.cinema=false
   app.place='draft'
   await lobby.cue('ticket')
   app.place='home'
   const loadedBefore=!!lobby.bank
   const first=lobby.cue('part')
   lobby.stop()
   await first
   await Promise.all([lobby.cue('purr',.9,.5),lobby.cue('purr',1,-.2)])
   const decoded=await lobby.bank
   const x=decoded.getChannelData(0),y=decoded.getChannelData(1)
   let last=0,bleed=0,weakest=1,latest=0
   for(const [at,d] of Object.values(FOLEY)){
    const start=Math.round(at*rate),end=start+Math.round(d*rate)
    let peak=0,onset=Infinity
    for(let i=last+.03*rate;i<start-.03*rate;i++)
       bleed=Math.max(bleed,Math.abs(x[i]),Math.abs(y[i]))
    for(let i=start;i<end;i++){
       const v=Math.max(Math.abs(x[i]),Math.abs(y[i]))
       peak=Math.max(v,peak)
       if(v>.01&&onset===Infinity)onset=(i-start)/rate
    }
    weakest=Math.min(peak,weakest)
    latest=Math.max(onset,latest)
    last=end
   }
   // Hide a running voice, then try to trigger another while hidden.
   const paused=c.suspend(.21)
   const rendering=c.startRendering()
   await paused
   Object.defineProperty(document,'hidden',{value:true,configurable:true})
   document.dispatchEvent(new Event('visibilitychange'))
   await lobby.cue('ticket')
   delete document.hidden
   await c.resume()
   const out=await rendering
   const power=ch=>out.getChannelData(ch).reduce((sum,v)=>sum+v*v,0)
   return {loadedBefore,calls,weakest,latest,bleed,duration:decoded.duration,
       left:power(0),right:power(1),voices:lobby.voices.size,cache:sound.musicCache,
       silent:[0,1].every(ch=>out.getChannelData(ch).slice(.3*rate).every(v=>v===0))}
  },rate)
  assert.equal(result.loadedBefore,false)
  assert.deepEqual(result.cache,[])
  assert.deepEqual(result.calls,[['purr',.9,.5]])
  assert.ok(result.weakest>.1&&result.latest<.02&&result.bleed<.001)
  assert.ok(Math.abs(result.duration-7.64)<.0001)
  assert.ok(result.left>.1&&result.right>result.left*2)
  assert.ok(result.silent&&result.voices===0)
  console.log(rate,result)
 }
 assert.deepEqual(errors,[])
}finally{
 await browser.close()
}
