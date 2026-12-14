import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { units } from '../../../src/logic/game.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const proof = root + 'art/proof/terminal/manga/'
const entries = []
const redraws = [[217,220], [226,233], [319,323]]
const requested = process.argv.slice(2).map(Number)
const selected = [9, 12].filter(t => !requested.length || requested.includes(t))
await mkdir(proof, {recursive:true})

for (const tribe of selected) {
  const cards = units.filter(u => u.tribe === tribe)
  const tiles = []
  const cols = tribe === 9 ? 6 : 5
  for (const [i,{id}] of cards.entries()) {
    const single = id === 329
    const pair = redraws.find(p => p.includes(id))
    const sheet = pair ? pair.join('-') : single ? id : id - id % 2
    const right = pair ? id === pair[1] : !single && id % 2 === 1
    const source = 'terminal/manga/' + sheet + '.png'
    const input = root + 'art/source/' + source
    const file = root + 'public/art/units/' + id + '.webp'
    const {width:w, height:h} = await sharp(input).metadata()
    const split = Math.round(w / 2)
    const left = right ? split + 8 : 0
    const width = single || right ? w - left : split - 8
    // Keep story details above the lower title plate in battle.
    const top = ({220:18,221:148,223:76,230:112,231:88,235:58,313:104,314:24,320:46,321:58,322:112})[id] ?? 0
    const height = h - top - (id === 304 ? 96 : 0)
    const box = [left, top, width, height]
    await readFile(input.replace(/png$/, 'txt'), 'utf8')
    await sharp(input).extract({left, top, width, height}).webp({quality:90}).toFile(file)
    entries.push({kind:'u', id, source, box})
    const x = i % cols * 188
    const y = Math.floor(i / cols) * 264
    tiles.push({input:await sharp(file).resize(180, 240, {fit:'contain',background:'#12171a'}).png().toBuffer(), left:x+4, top:y+4})
    tiles.push({input:Buffer.from('<svg width="180" height="18"><text x="90" y="14" font-size="13" fill="#ebdfd0" font-family="sans-serif" text-anchor="middle">' + id + '</text></svg>'), left:x+4, top:y+244})
  }
  await sharp({create:{width:188*cols,height:264*Math.ceil(cards.length/cols),channels:3,background:'#12171a'}})
    .composite(tiles).webp({quality:91}).toFile(proof + (tribe === 9 ? 'neutral' : 'human') + '.webp')
}
if (selected.length === 2) {
  if (entries.length !== 49) throw new Error('Unexpected number of cards')
  entries.sort((a,b) => a.id - b.id)
  await writeFile(proof+'index.json', JSON.stringify(entries,null,2)+'\n')
}
