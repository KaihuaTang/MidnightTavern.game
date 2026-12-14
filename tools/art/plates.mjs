// Render the game's meshes once for machines without a working GL driver.
// The same shot includes the two venue dioramas and the textured table.
// The live camera, card bodies, highlights, sparks and HUD are not baked.
import {chromium} from 'playwright'
import fs from 'node:fs'
import crypto from 'node:crypto'
const dest='public/art/stages'
fs.mkdirSync(dest,{recursive:true})
fs.mkdirSync('art/proof/stages',{recursive:true})
const root=process.argv[2]||'http://127.0.0.1:4188/'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}})
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-500))})
 await page.goto(root)
 await page.waitForFunction(()=>window.midnight?.ready)
 await page.evaluate(()=>{midnight.frameEnabled=false})
 for(const v of [0,1,2,3,4,5])for(const portrait of [false,true])for(const battle of [false,true]){
  const tag=v+'-'+(portrait?'p':'w')+(battle?'c':'t')
  const file=dest+'/'+tag+'.webp'
  const meta='art/proof/stages/'+tag+'.json'
  if(fs.existsSync(meta)&&fs.existsSync(file)&&!process.argv.includes('--replace'))continue
  const data=await page.evaluate(async({v,portrait,battle})=>{
    const a=window.midnight,w=a.makeWorld()
    const bounds=portrait?{h:1875,w:900,narrow:true,s:1.04}:{h:900,w:1600,narrow:false,s:1.2}
    if(!w.real)throw Error('WebGL stage projection required')
    await w.ready(bounds,v,battle,[])
    w.render(2.083,[],0)
    const uri=w.canvas.toDataURL('image/webp',.936)
    return {uri,render:[w.canvas.width,w.canvas.height],bounds,venue:v,combat:battle,triangles:w.renderer.info.render.triangles,feature:w.stage.click,decoration:w.stage.props.click}
  },{v,portrait,battle})
  if(errors.length)throw Error(errors.join('\n'))
  const bytes=Buffer.from(data.uri.split(',')[1],'base64')
  delete data.uri
  if(bytes.slice(8,12).toString()!=='WEBP'||bytes.length<30000)throw Error('Empty visual '+file)
  fs.writeFileSync(file,bytes)
  fs.writeFileSync(meta,JSON.stringify({...data,sha256:crypto.createHash('sha256').update(bytes).digest('hex')},null,2)+'\n')
  console.log(file,bytes.length,data.triangles)
 }
}finally{await browser.close()}

