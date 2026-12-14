import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { heroes } from '../../../src/logic/game.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const proof = root + 'art/proof/terminal/talismans/'
const selected = process.argv.slice(2).map(Number)
const entries = []
const output = id => root+'public/art/powers/'+String(id).padStart(3,'0')+'.webp'
await mkdir(proof,{recursive:true})
// An additional plate improves the headbands, empty seat, potions and paw print.
const encore = [1,31,50,54]
for (const {id} of heroes) {
  const start = id - id%4
  if (selected.length && !selected.includes(start)) continue
  const repaint = encore.indexOf(id)
  const plate = repaint >= 0 ? 'encore' : start
  const i = repaint >= 0 ? repaint : id%4
  const source = 'terminal/talismans/'+plate+'.png'
  const input = root+'art/source/'+source
  await readFile(input.replace(/png$/,'txt'),'utf8')
  const {width:w,height:h} = await sharp(input).metadata()
  if (w !== 1254 || h !== 1254) throw new Error('Check painted joins for '+source)
  // Measured horizontal joins. Keep six pixels clear on either side.
  const x = 627
  const y = plate === 36 ? 587 : [0,52].includes(plate) ? 624 : 627
  const left = i%2 ? x+6 : 0
  const top = i>=2 ? y+6 : 0
  const width = (i%2 ? w : x-6)-left
  const height = (i>=2 ? h : y-6)-top
  const side = Math.min(width,height)
  // Retain the entire subject even where the quadrants are slightly oblong.
  await sharp(input).extract({left,top,width,height})
    .resize(side,side,{fit:'fill'}).webp({quality:90}).toFile(output(id))
  entries.push({kind:'p',id,source,box:[left,top,width,height]})
}

async function sheet(name, cards, side, cols, labels) {
  const tiles = []
  const dx = side+8
  const dy = dx+(labels?20:0)
  for (const [i,{id}] of cards.entries()) {
    const left = i%cols*dx+4
    const top = Math.floor(i/cols)*dy+4
    tiles.push({left,top,input:await sharp(output(id)).resize(side).png().toBuffer()})
    if (labels) {
      const caption = id+'  '+heroes[id].title[1]
      tiles.push({left,top:top+side,input:Buffer.from(
        '<svg width="'+side+'" height="20"><text x="50%" y="15" fill="#ebdfd0" font-size="13" font-family="sans-serif" text-anchor="middle">'+caption+'</text></svg>')})
    }
  }
  await sharp({create:{width:dx*cols,height:dy*Math.ceil(cards.length/cols),channels:3,background:'#12171a'}})
    .composite(tiles).webp({quality:94}).toFile(proof+name+'.webp')
}
if (!selected.length) {
  if (entries.length!==84) throw new Error('Unexpected number of hero powers')
  for (let i=0;i<84;i+=28) await sheet(i,entries.slice(i,i+28),200,7,true)
  await sheet('mini',entries,30,12,false)
  await writeFile(proof+'index.json',JSON.stringify(entries,null,2)+'\n')
}
