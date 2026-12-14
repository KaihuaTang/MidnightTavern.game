import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'

export function fingerprint(){
 const digest=createHash('sha256')
 for(const dir of ['src/data','src/logic'])for(const f of readdirSync(dir,{recursive:true}).sort())
  if(f.endsWith('.js')&&!['sounds.js','lore.js'].includes(f))digest.update(readFileSync(dir+'/'+f))
 for(const tool of ['run','schedule','stress'])digest.update(readFileSync('tools/lab/'+tool+'.mjs'))
 return digest.digest('hex')
}
