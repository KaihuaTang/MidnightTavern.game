// From midnight/ run node tools/lab/refresh.mjs [workers] [--resume|--check].
// Historical comparisons are read-only. Only publish a complete current set.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {fingerprint} from './fingerprint.mjs'
import {heroSummary} from './heroes.mjs'
import {cardSummary} from './cards.mjs'
import {render} from './render.mjs'

const args=process.argv.slice(2)
const check=args.includes('--check'),resume=args.includes('--resume')
const workers=Number(args.find(a=>!a.startsWith('--'))??5)
assert(Number.isInteger(workers)&&workers>0&&!(check&&resume))
assert(args.every(a=>['--check','--resume'].includes(a)||/^\d+$/.test(a)))
const dir='docs/verification/',stage=check?dir:'.work/lab/rebuild/'
if(!check)mkdirSync(stage,{recursive:true})
const hash=fingerprint()
const text=path=>readFileSync(path,'utf8')
const json=path=>JSON.parse(text(path))
const launch=(file,params,quiet=false)=>execFileSync(process.execPath,['tools/lab/'+file+'.mjs',...params.map(String)],{
 stdio:quiet?['ignore','ignore','inherit']:'inherit'
})
const groups=[
 ['draft-mixed','sundial',5544,'draft','mixed'],
 ['draft','marigold',5544,'draft',1],
 ['mixed','moonwake',5544,'panel','mixed'],
 ['expert','stormglass',5544,'panel',2],
 ['casual','sugarloaf',5544,'panel',0],
 ['random','blue-haze',5544,'random',1],
 ['panel','sea-glass',49896,'panel',1]
]
const runs={},output=new Map()
for(const [name,...params] of groups){
 const [seed,n,mode,difficulty]=params
 const file='balance-'+name+'.json',path=stage+file
 function validate(){
  const run=json(path)
  assert.equal(run.hash,hash,'Stale source fingerprint for '+name)
  assert.deepEqual(run.options,{seed,n,mode,difficulty})
  assert.equal(run.stats.halted,0,'Combat guard in '+name)
  launch('report',[path],true)
  return run
 }
 let run
 if(check)run=validate()
 else if(resume){
  try{run=validate()}catch{console.log('Rebuilding',name)}
 }
 if(!run){
  launch('run',[path,...params,workers,resume?'resume':'fresh'])
  run=validate()
 }
 runs[name]=run
 output.set(dir+file,text(path))
}
const stressFile='balance-stress.json'
if(!check)launch('stress',[stage+stressFile,'firefly',20000])
const stress=json(stage+stressFile)
assert.equal(stress.seed,'firefly')
assert.equal(stress.count,20000)
assert.equal(stress.halts,0)
assert.equal(stress.hash,hash)
output.set(dir+stressFile,text(stage+stressFile))
const summary=heroSummary(runs.panel,runs.draft)
output.set(dir+'balance-heroes.csv',summary.csv)
output.set(dir+'balance-cards.csv',cardSummary(runs.panel.stats))
const reference=json(dir+'balance-reference.json').stats
const reports=render({runs,summary,reference,stress})
for(const [name,content] of Object.entries(reports)){
 const path='docs/'+name+'.md'
 let doc=text(path)
 for(const [key,value] of Object.entries(content)){
  const start='<!-- lab '+key+' -->',end='<!-- end lab '+key+' -->'
  assert(doc.includes(start)&&doc.includes(end),'Missing section '+key)
  const before=doc.slice(0,doc.indexOf(start)+start.length)
  const after=doc.slice(doc.indexOf(end))
  doc=before+'\n'+value.trim()+'\n'+after
 }
 output.set(path,doc)
}
assert.equal(fingerprint(),hash,'Source changed while preparing the reports')
for(const [path,data] of output){
 if(check)assert(text(path)===data,'Regenerate '+path)
 else{
  const tmp=path+'.tmp'
  writeFileSync(tmp,data)
  renameSync(tmp,path)
 }
}
console.log(check?'Validated':'Updated',output.size,'files for',hash)
