import fs from 'node:fs/promises'
import sharp from 'sharp'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('../../../',import.meta.url)))
const root = 'terminal/engravers'
const proof = 'art/proof/' + root
const src = 'art/source/' + root
const pad = n => String(n).padStart(3,'0')
const path = id => 'public/art/units/' + pad(id) + '.webp'
const ids = [...Array.from({length:72},(_,i)=>i), ...Array.from({length:10},(_,i)=>240+i)]
const index = []
await fs.mkdir(proof,{recursive:true})
for (let k=0; k<ids.length; k+=2) {
  const pair = ids.slice(k,k+2)
  const file = pair.map(pad).join('-')+'.png'
  const source = src+'/'+file
  await fs.access(source.replace(/png$/, 'txt'))
  const {width:w,height}=await sharp(source).metadata()
  if(w!==1536 || height!==1024) throw new Error('Unexpected source size for '+file)
  // Five pixels of bleed beside the center cut absorb a slightly irregular ink edge.
  const split = w/2
  for (let j=0;j<2;j++) {
    const id=pair[j], left=j===0?0:split+5, width=split-5
    await sharp(source).extract({left,top:0,width,height}).webp({quality:90,effort:5}).toFile(path(id))
    index.push({kind:'u',id,source:root+'/'+file,box:[left,0,width,height]})
  }
}
await fs.writeFile(proof+'/index.json',JSON.stringify(index,null,2)+'\n')

for(const [tribe,name] of ['beasts','machines','undead'].entries()){
  const entries=index.filter(({id})=> (id<240?Math.floor(id/24):id<245?0:id<247?1:2)===tribe)
  if(!entries.length)continue
  const panels=[]
  const cols=6, dx=188, dy=266
  for(const [i,{id}] of entries.entries()){
    const top=dy*Math.floor(i/cols)+8, left=dx*(i%cols)+7
    const input=await sharp(path(id)).resize(174).toBuffer()
    panels.push({input,top,left})
    const caption=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="174" height="22"><text x="87" y="16" fill="white" text-anchor="middle" font-family="monospace" font-size="14">${pad(id)}</text></svg>`)
    panels.push({input:caption,top:top+234,left})
  }
  await sharp({create:{width:dx*cols,height:dy*Math.ceil(entries.length/cols),channels:3,background:'#17171c'}})
    .composite(panels).webp({quality:91}).toFile(proof+'/'+name+'.webp')
}
