// Exercise both common hardware rates with no network or release build.
// The second check renders through the same Web Audio graph as the table.
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { SFX } from '../../src/data/sounds.js'
import { ACCENTS } from '../../src/data/accents.js'

const expected={
  title:48*240/108, story:192, dawn:48, shop:56*240/94, combat:96,
  final:56*240/156, win:12, lose:12, sfx:78.041, accents:76.54
}
const browser=await chromium.launch()
const files={}
for(const name of Object.keys(expected)){
  const path='public/audio/'+name+'.mp3'
  files[path]=await readFile(new URL('../../'+path,import.meta.url))
}
const warnings=[]
try{
  const page=await browser.newPage({offline:true})
  page.on('console',msg=>{if(['warning','error'].includes(msg.type()))warnings.push(msg.text())})
  for(const [name,duration] of Object.entries(expected)){
    const url='data:audio/mpeg;base64,'+files['public/audio/'+name+'.mp3'].toString('base64')
    for(const rate of [44100,48000]){
      const table=name==='accents'?ACCENTS:name==='sfx'?SFX:{}
      const result=await page.evaluate(async({rate,url,table})=>{
        const ctx=new OfflineAudioContext(2,rate,rate)
        const bytes=await (await fetch(url)).arrayBuffer()
        const buf=await ctx.decodeAudioData(bytes)
        const x=buf.getChannelData(0),y=buf.getChannelData(1)
        let weakest=1,latest=0,fastestGroup=0
        for(const [key,[at,len]] of Object.entries(table)){
          const start=Math.round(at*rate),end=start+Math.round(len*rate)
          let peak=0,onset=Infinity
          for(let i=start;i<end;i++){
            const v=Math.max(Math.abs(x[i]),Math.abs(y[i]))
            peak=Math.max(v,peak)
            if(v>.01&&onset===Infinity)onset=(i-start)/rate
          }
          weakest=Math.min(weakest,peak)
          latest=Math.max(latest,onset)
          if(['land','spring','swarm','crack'].includes(key))fastestGroup=Math.max(fastestGroup,onset)
        }
        return {
          seconds:buf.duration,channels:buf.numberOfChannels,weakest,latest,fastestGroup,
          seam:Math.max(Math.abs(x[0]-x.at(-1)),Math.abs(y[0]-y.at(-1)))
        }
      },{rate,url,table})
      console.log(name,rate,JSON.stringify(result))
      assert.equal(result.channels,2)
      assert.ok(Math.abs(result.seconds-duration)<.0001)
      assert.ok(result.weakest>.075&&result.latest<.06)
      assert.ok(result.fastestGroup<.003)
      assert.ok(result.seam<.012)
    }
  }

  // All requests are intercepted and fulfilled from the local workspace.
  for(const path of ['src/audio.js','src/assets.js','src/data/sounds.js','src/data/accents.js']){
    files[path]=await readFile(new URL('../../'+path,import.meta.url))
  }
  await page.route('https://station.invalid/**',route=>{
    const path=new URL(route.request().url()).pathname.slice(1)
    if(!path)return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Sound check</title>'})
    if(!files[path])return route.abort()
    return route.fulfill({contentType:path.endsWith('.js')?'text/javascript':'audio/mpeg',body:files[path]})
  })
  await page.goto('https://station.invalid/')
  const score=await page.evaluate(async()=>{
    const {Sound}=await import('./src/audio.js')
    const rate=48000
    window.AudioContext=class extends OfflineAudioContext{
      constructor(){super(2,34*rate,rate)}
    }
    const s=new Sound({mute:false,music:38,effects:74})
    const cues=[]
    s.cue=(name,vol,pan,speed,delay)=>cues.push([name,vol,pan,speed,delay])
    s.unlock()
    await s.playMusic('title')
    await s.playMusic('story')
    const loop=s.track.src.loop
    await s.playMusic('dawn')
    const once=!s.track.src.loop
    await s.playMusic('')
    // Exercise same-prop fades and the dry/metal/glass shield stack.
    for(const cue of [
      ['spring',.81,-.26,1.08,.1],['rush',.63,-.18,.95,.19],['hit',.79,0,1,.31],
      ['crack',.95,.12,1,.31],['shield',.5,.12,1.1,.31],['glass',.54,.12,1.09,.352],
      ['land',.61,-.26,1,.68],['swarm',.69,.28,1,.85],
      ['whale',.52,-.08,1,1.6],['whale',.54,-.08,1,1.73],['dish',.52,.27,1,2.22]
    ])await s.sound(...cue)
    const count=cues.length
    // Schedule twelve passenger windows with the same offsets and gains
    // as the story. Keep an empty gap between visits for the decay.
    const schedule=s.sound.bind(s)
    const passages=[]
    for(let i=0;i<12;i++){
      const start=4+i*2.5
      s.sound=(key,g,p,r,dt=0)=>schedule(key,g,p,r,start+dt)
      await s.sound('arrive',.58)
      const before=cues.length
      await s.atStop(i)
      passages.push(cues.length-before)
    }
    const buf=await s.ctx.startRendering()
    const x=buf.getChannelData(0),y=buf.getChannelData(1)
    const bins=[]
    let peak=0
    for(let j=0;j<4;j++){
      let sum=0
      for(let i=j*rate;i<(j+1)*rate;i++){
        sum+=x[i]**2+y[i]**2
        peak=Math.max(peak,Math.abs(x[i]),Math.abs(y[i]))
      }
      bins.push(Math.sqrt(sum/(2*rate)))
    }
    const stops=[]
    for(let j=0;j<12;j++){
      let sum=0
      const start=(4+2.5*j)*rate
      for(let i=start;i<start+rate*2;i++){
        sum+=x[i]**2+y[i]**2
        peak=Math.max(peak,Math.abs(x[i]),Math.abs(y[i]))
      }
      stops.push(Math.sqrt(sum/(4*rate)))
    }
    return {loop,once,cache:Object.keys(s.files).sort(),count,passages,peak,bins,stops}
  })
  console.log('Game graph',score)
  assert.equal(score.count,11)
  assert.deepEqual(score.passages,[3,2,4,2,3,3,4,2,4,3,2,2])
  assert.ok(score.stops.every(v=>v>.01&&v<.11))
  assert.ok(score.loop&&score.once)
  assert.deepEqual(score.cache,['accents','dawn','sfx','story'])
  assert.ok(score.peak>.18&&score.peak<.95)
  assert.ok(score.bins.every(v=>v>.004))
  // The wide master bus must retain headroom through a crowded late game.
  const stress=await page.evaluate(async()=>{
    const {Sound}=await import('./src/audio.js')
    const s=new Sound({mute:false,music:100,effects:100})
    s.unlock()
    await s.playMusic('final')
    const moves=[
      ['swarm',.74,.86,0],['spring',.56,.96,0],['rush2',.7,1.1,.066],['double',.61,.96,.087],
      ['cleave',.8,.94,.109],['heavy2',.58,1,.184],['crack',.95,.94,.184],
      ['shield',.5,1.1,.184],['glass',.54,1.09,.226],['death',.8,1,.291],['land',.5,1.1,.378]
    ]
    for(let i=0;i<70;i++){
      const pan=.67*Math.sin(i*3.66),pitch=1+Math.sin(i*7.52)*.065
      for(const [key,g,p,d] of moves)await s.sound(key,g,pan,p*pitch,.5+i*.44+d)
    }
    const out=await s.ctx.startRendering()
    let peak=0
    for(let c=0;c<2;c++){
      const x=out.getChannelData(c)
      for(let i=0;i<x.length;i++)peak=Math.max(peak,Math.abs(x[i]))
    }
    return {peak,frames:out.length}
  })
  console.log('Maximum volume, 70 shield contacts',stress)
  assert.ok(stress.peak>.7&&stress.peak<.95)
  assert.deepEqual(warnings,[])
}finally{
  await browser.close()
}
