// Compare the illustrated challenge book to current replays and fresh simulation.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {sha} from '../cinema/sessions.mjs'
import {packAll} from './practice.mjs'
const file='dist/MidnightTavern_PlayTheTurn.html',path='docs/verification/play-the-turn.json'
const text=readFileSync(file,'utf8')
const {cases,deck,heroArt}=JSON.parse(text.match(/<script type="application\/json" id="table">(.+?)<\/script>/s)[1])
assert.deepEqual(cases,JSON.parse(JSON.stringify(packAll())))
const images=Object.values(deck).map(o=>o.art).concat(Object.values(heroArt))
assert.equal(new Set(images).size,images.length)
for(const s of images)assert.ok(s.startsWith('data:image/webp;base64,UklGR'))
const manifest={sha256:sha(text),bytes:Buffer.byteLength(text),images:images.length,seats:cases.map(c=>({
  seed:c.seed,turn:c.turn,venue:c.v,before:c.before.hash,replay:c.replay.hash,
  metric:c.metric,branches:c.options.map(({score,damage,attacks,saved,steps})=>({
    filename:saved.filename,sha256:saved.hash,actions:steps.length,score,damage,attacks
  }))
}))}
if(process.argv.includes('--write'))writeFileSync(path,JSON.stringify(manifest,null,2)+'\n')
else assert.deepEqual(manifest,JSON.parse(readFileSync(path,'utf8')))
console.log(manifest.sha256,manifest.bytes,'bytes',images.length,'images',cases.length*5,'exports verified')

