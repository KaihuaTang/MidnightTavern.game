import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { units } from '../../../src/logic/game.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const proof = root + 'art/proof/terminal/reliquary/'
const entries = []
const requested = process.argv.slice(2).map(Number)
const selected = [6, 7, 8].filter(t => !requested.length || requested.includes(t))
await mkdir(proof, {recursive:true})

for (const tribe of selected) {
  const cards = units.filter(u => u.tribe === tribe && (u.id === 251 || (u.id >= 144 && u.id <= 215)))
  const tiles = []
  const cols = tribe === 6 ? 5 : 6
  for (const [i,{id}] of cards.entries()) {
    const repaint = [146, 152, 156, 214].includes(id)
    const single = id === 251 || repaint
    const sheet = repaint ? id + '-solo' : single ? id : id - (id % 2)
    const source = 'terminal/reliquary/' + sheet + '.png'
    const input = root + 'art/source/' + source
    const file = root + 'public/art/units/' + id + '.webp'
    const {width:w, height} = await sharp(input).metadata()
    // Discard eight pixels either side of each painted join.
    const split = Math.round(w / 2)
    const left = single || !(id % 2) ? 0 : split + 8
    const width = single || id % 2 ? w - left : split - 8
    const box = [left, 0, width, height]
    await readFile(input.replace(/png$/, 'txt'), 'utf8')
    await sharp(input).extract({left, top:0, width, height}).webp({quality:90}).toFile(file)
    entries.push({kind:'u', id, source, box})
    const x = i % cols * 188
    const y = Math.floor(i / cols) * 264
    tiles.push({input:await sharp(file).resize(180, 240, {fit:'contain',background:'#12171a'}).png().toBuffer(), left:x+4, top:y+4})
    tiles.push({input:Buffer.from('<svg width="180" height="18"><text x="90" y="14" font-size="13" fill="#ebdfd0" font-family="sans-serif" text-anchor="middle">' + id + '</text></svg>'), left:x+4, top:y+244})
  }
  await sharp({create:{width:188*cols,height:264*Math.ceil(cards.length/cols),channels:3,background:'#12171a'}})
    .composite(tiles).webp({quality:91}).toFile(proof + ['elementals','deep','anomalies'][tribe-6] + '.webp')
}
if (selected.length === 3) {
  if (entries.length !== 73) throw new Error('Unexpected number of cards')
  entries.sort((a,b) => a.id - b.id)
  await writeFile(proof+'index.json', JSON.stringify(entries,null,2)+'\n')
}
