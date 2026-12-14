import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { heroes } from '../../../src/logic/game.js'
import { focal } from '../../../src/data/focal.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const proof = root + 'art/proof/terminal/headliners/'
const entries = []
const requested = process.argv.slice(2).map(Number)
const starts = [0, 18, 36, 54, 72]
await mkdir(proof, { recursive:true })

for (const start of starts) {
  if (requested.length && !requested.includes(start)) continue
  const group = heroes.filter(({id}) => id >= start && id < start + 18)
  const tiles = []
  for (const [i, {id, name}] of group.entries()) {
    const sheet = [42, 46].includes(id) ? '42-alt' : id - id % 2
    const source = 'terminal/headliners/' + sheet + '.png'
    const input = root + 'art/source/' + source
    const file = root + 'public/art/heroes/' + String(id).padStart(3, '0') + '.webp'
    const {width:w, height} = await sharp(input).metadata()
    // Omit 8px along the common edge to remove any bleed.
    const split = Math.round(w/2)
    const right = id % 2 || id === 46
    const left = right ? split + 8 : 0
    const width = right ? w - left : split - 8
    const box = [left, 0, width, height]
    await readFile(input.replace(/png$/, 'txt'), 'utf8')
    await sharp(input).extract({left, top:0, width, height}).webp({quality:90}).toFile(file)
    entries.push({kind:'h', id, source, box})
    const x = i % 6 * 208
    const y = Math.floor(i / 6) * 300
    const caption = '<svg width="200" height="22"><text x="100" y="16" font-size="14" fill="#ebdfd0" font-family="sans-serif" text-anchor="middle">' + String(id).padStart(3,'0') + '  ' + name[1] + '</text></svg>'
    tiles.push({input:await sharp(file).resize(200, 270, {fit:'contain',background:'#12171a'}).png().toBuffer(), left:x+4, top:y+4})
    tiles.push({input:Buffer.from(caption), left:x+4, top:y+274})
  }
  await sharp({create:{width:208*6,height:300*Math.ceil(group.length/6),channels:3,background:'#12171a'}})
    .composite(tiles).webp({quality:91}).toFile(proof + start + '.webp')
}
if (!requested.length) {
  if (entries.length !== 84 || focal.length !== 84) throw new Error('Unexpected number of heroes')
  // Verify portraits and silhouettes in compact and wide cards at a glance.
  const checks = []
  for (const {id} of entries) {
    const file = root + 'public/art/heroes/' + String(id).padStart(3, '0') + '.webp'
    const {width, height} = await sharp(file).metadata()
    const x = id % 7 * 178 + 4
    const y = Math.floor(id / 7) * 66 + 3
    for (const [w, h, offset] of [[48,48,0],[112,56,52]]) {
      const crop = Math.round(width*h/w)
      const top = Math.round((height-crop)*focal[id]/100)
      const input = await sharp(file).extract({left:0,top,width,height:crop}).resize(w,h).png().toBuffer()
      checks.push({input,left:x+offset,top:y+Math.floor((60-h)/2)})
    }
  }
  await sharp({create:{width:178*7,height:66*12,channels:3,background:'#12171a'}})
    .composite(checks).webp({quality:93}).toFile(proof + 'small.webp')
  await writeFile(proof+'index.json', JSON.stringify(entries,null,2)+'\n')
}
