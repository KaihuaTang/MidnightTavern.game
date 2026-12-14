import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { units } from '../../../src/logic/game.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const proof = root + 'art/proof/terminal/clay/'
const entries = []
const requested = process.argv.slice(2).map(Number)
const groups = [
  { tribe:10, name:'swarm', cols:7, first:252, token:324, count:28 },
  { tribe:11, name:'green', cols:5, first:276, token:328, count:25 }
]
await mkdir(proof, {recursive:true})
for (const { tribe, name, cols, first, token, count } of groups) {
  if (requested.length && !requested.includes(tribe)) continue
  const cards = units.filter(u => u.tribe === tribe &&
    ((u.id >= first && u.id < first + 24) || (u.id >= token && u.id < token + count - 24)))
  if (cards.length !== count) throw Error('Unexpected card count in ' + name)
  const tiles = []
  for (const [i, { id }] of cards.entries()) {
    const repaint = [261,265,275,293,299].includes(id)
    const single = id === 328 || repaint
    const source = 'terminal/clay/' + (repaint ? id + '-solo' : id - id % 2) + '.png'
    const input = root + 'art/source/' + source
    const file = root + 'public/art/units/' + id + '.webp'
    await readFile(input.replace(/png$/, 'txt'), 'utf8')
    const { width:w, height } = await sharp(input).metadata()
    if (single ? w >= height : w <= height) throw Error('Wrong orientation for ' + id)
    // Leave eight pixels of bleed on each side of the join.
    const split = Math.round(w / 2)
    const left = single || !(id % 2) ? 0 : split + 8
    const width = single || left ? w - left : split - 8
    await sharp(input).extract({left, top:0, width, height}).webp({quality:90}).toFile(file)
    entries.push({kind:'u', id, source, box:[left,0,width,height]})
    const x = i % cols * 188 + 4
    const y = Math.floor(i / cols) * 264 + 4
    const thumbnail = await sharp(file).resize(180,240,{fit:'contain',background:'#12171a'}).png().toBuffer()
    const label = Buffer.from('<svg width="180" height="18"><text x="90" y="14" font-size="13" fill="#ebdfd0" font-family="sans-serif" text-anchor="middle">' + id + '</text></svg>')
    tiles.push({input:thumbnail, left:x, top:y},{input:label, left:x, top:y+240})
  }
  await sharp({create:{width:188*cols,height:264*Math.ceil(count/cols),channels:3,background:'#12171a'}})
    .composite(tiles).webp({quality:91}).toFile(proof + name + '.webp')
}
if (entries.length === 53) {
  entries.sort((a,b) => a.id - b.id)
  await writeFile(proof+'index.json', JSON.stringify(entries,null,2)+'\n')
}
