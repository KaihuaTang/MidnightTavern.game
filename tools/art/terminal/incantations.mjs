import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { spells } from '../../../src/data/spells.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const folder = 'terminal/incantations/'
const proof = root + 'art/proof/' + folder
const pad = id => String(id).padStart(3, '0')
const output = id => root + 'public/art/spells/' + pad(id) + '.webp'
const entries = []
await mkdir(proof, {recursive: true})
await mkdir(root + 'public/art/spells/', {recursive: true})

for (const {id} of spells) {
  const source = folder + pad(id - id % 2) + '.png'
  const input = root + 'art/source/' + source
  const prompt = await readFile(input.replace(/png$/, 'txt'), 'utf8')
  const {width:w, height} = await sharp(input).metadata()
  if (!prompt.trim() || w !== 1536 || height !== 1024) throw Error('Check source ' + source)
  // Leave a small bleed along the painted join.
  const left = id % 2 ? w / 2 + 8 : 0
  const width = w / 2 - 8
  await sharp(input).extract({left, top:0, width, height}).webp({quality:90}).toFile(output(id))
  entries.push({kind:'s', id, source, box:[left, 0, width, height]})
}
await writeFile(proof + 'index.json', JSON.stringify(entries, null, 2) + '\n')

async function contact(name, cards, cols, small = false) {
  const tiles = []
  const width = small ? 98 : 180
  const height = small ? 112 : 243
  const dx = width + 8, dy = height + 24
  for (const [i,{id, box}] of cards.entries()) {
    const left = i % cols * dx + 4, top = Math.floor(i / cols) * dy + 4
    const im = sharp(output(id))
    if (small) {
      // prints.js aligns the vertical overscan a quarter of the way down.
      const h = Math.round(box[2] * 320 / 280)
      const y = Math.round((box[3] - box[2] * 334 / 280) / 4)
      im.extract({left:0, top:y, width:box[2], height:h})
    }
    tiles.push({input:await im.resize(width, height).png().toBuffer(), left, top})
    const label = '<svg width="'+width+'" height="18"><text x="50%" y="14" font-size="13" fill="#ebdfd0" font-family="monospace" text-anchor="middle">'+pad(id)+'</text></svg>'
    tiles.push({input:Buffer.from(label), left, top:top+height})
  }
  const create = {width:cols*dx, height:Math.ceil(cards.length/cols)*dy, channels:3, background:'#181321'}
  await sharp({create}).composite(tiles).webp({quality:91}).toFile(proof + name + '.webp')
}

await contact('tiers-1-3', entries.slice(0,30), 5)
await contact('tiers-4-6', entries.slice(30,60), 5)
await contact('fair-and-tokens', entries.slice(60), 6)
await contact('card-scale', entries, 10, true)
