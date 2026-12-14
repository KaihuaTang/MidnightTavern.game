import sharp from 'sharp'
import { access, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { units } from '../../../src/logic/game.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const studio = 'terminal/shadowshow'
const proof = root + 'art/proof/' + studio
const destination = root + 'public/art/units/'
const partial = process.argv.includes('--partial')
const index = []
const groups = [[72, 'dragons'], [96, 'elves'], [120, 'demons']]
const layers = [[], [], []]
await mkdir(proof, { recursive: true })
await mkdir(destination, { recursive: true })
// These subjects received a second sitting to clear the market price and tier stamps.
const revisions = ['83-87', '85-91', '112-114', '123-126', '142-143']
const replaced = new Set(revisions.flatMap(pair => pair.split('-').map(Number)))
const plates = [...Array.from({ length: 35 }, (_, i) => i * 2 + 72), 250, ...revisions]
for (const n of plates) {
  const source = studio + '/' + n + '.png'
  const file = root + 'art/source/' + source
  try {
    await access(file)
    await access(file.replace('.png', '.txt'))
  } catch (error) {
    if (partial && error.code === 'ENOENT') continue
    throw error
  }
  const { width, height } = await sharp(file).metadata()
  // Leave five pixels clear of the join to remove bleed from the neighboring print.
  const seam = Math.round(width / 2)
  const boxes = n === 250
    ? [[0, 0, width, height]]
    : [[0, 0, seam - 5, height], [seam + 5, 0, width - seam - 5, height]]
  for (const [offset, box] of boxes.entries()) {
    const revision = typeof n === 'string'
    const id = revision ? Number(n.split('-')[offset]) : n + offset
    if (!revision && replaced.has(id)) continue
    const unit = units[id]
    const group = unit.tribe - 3
    if (unit.kind !== 'u' || unit.id !== id || !groups[group]) throw Error('Wrong unit ' + id)
    const [left, top, w, h] = box
    if (w < 700 || h < 930) throw Error('Review size of ' + file)
    const filename = destination + String(id).padStart(3, '0') + '.webp'
    await sharp(file).extract({ left, top, width: w, height: h }).webp({ quality: 90 }).toFile(filename)
    index.push({ kind: 'u', id, source, box })
    const slot = id === 250 ? 24 : id - groups[group][0]
    const x = slot % 6 * 204 + 8
    const y = Math.floor(slot / 6) * 284 + 8
    const thumb = await sharp(filename).resize(188, 248, { fit: 'contain', background: '#18181c' }).png().toBuffer()
    const caption = Buffer.from(`<svg width="188" height="25"><text x="0" y="18" font-family="sans-serif" font-size="14" fill="#eadfca">${id}  ${unit.name[1]}</text></svg>`)
    layers[group].push({ input: thumb, left: x, top: y }, { input: caption, left: x, top: y + 248 })
  }
}
for (const [i, [, name]] of groups.entries()) {
  if (layers[i].length) {
    await sharp({ create: { width: 1224, height: i === 2 ? 1420 : 1136, channels: 3, background: '#18181c' } })
      .composite(layers[i]).webp({ quality: 93 }).toFile(proof + '/' + name + '.webp')
  }
}
index.sort((a, b) => a.id - b.id)
if (!partial) {
  if (new Set(index.map(entry => entry.id)).size !== 73) throw Error('Incomplete print run')
  await writeFile(proof + '/index.json', JSON.stringify(index, null, 2) + '\n')
}
console.log(index.length + ' portraits packaged')
