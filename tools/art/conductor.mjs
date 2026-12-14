// Keep the exact source coordinates used by the sprite rig. The sheet stays intact.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const root='art/source/conductor/',out='public/art/foyer/'
const verify=process.argv.includes('--check')
for(const key of ['marmalade','marmalade-lids','waistcoat','gullet','mantle']){
 const src=sharp(root+key+'.png')
 const meta=await src.metadata()
 const transparent=key!=='mantle'
 const notes=JSON.parse(readFileSync(root+key+'.json','utf8'))
 assert.equal(notes.key,key)
 assert.equal(meta.hasAlpha,transparent)
 assert.equal(notes.transparent_background,transparent)
 const blob=await src.webp({quality:95,alphaQuality:100,effort:6,smartSubsample:true}).toBuffer()
 const path=out+key+'.webp'
 if(verify)assert(readFileSync(path).equals(blob))
 else writeFileSync(path,blob)
 console.log(key,meta.width,meta.height,meta.channels,blob.length,createHash('sha256').update(blob).digest('hex'))
}
