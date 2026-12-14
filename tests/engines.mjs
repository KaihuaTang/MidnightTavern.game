// Offline end-to-end test, no server, no fixtures. Optional e.g. --engine=webkit.
import {chromium,firefox,webkit} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const list={chromium,firefox,webkit}

export async function run(name='chromium',source='dist/MidnightTavern.html',exhaustive=false,keys=[]){
 const browser=await list[name].launch(name==='chromium'?{args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--no-sandbox']}:undefined)
 try{
   const page=await browser.newPage({viewport:{width:1360,height:765},offline:true,deviceScaleFactor:.85})
   page.setDefaultTimeout(40000)
   if(name==='webkit')page.setDefaultNavigationTimeout(340000)
   console.log(name,browser.version())
   const failures=[],unexpected=[]
   page.on('pageerror',e=>{failures.push(e.message);console.error('JS error',e.stack?.slice(0,265))})
   page.on('console',e=>{
    if(e.type()==='error'||/Local font fallback|Unable to play|Sound unavailable/.test(e.text())){
     const what=e.text().slice(0,140)
     failures.push(what);console.warn(what)
    }
   })
   page.on('request',r=>{if(/^https?:/.test(r.url()))unexpected.push(r.url().slice(0,100))})
   const ready=()=>page.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
   const click=async node=>{await node.first().click();await ready()}
   const action=(key,selector='')=>click(page.locator('[data-act="'+key+'"]'+selector))
   const slot=zone=>action('slot','[data-zone="'+zone+'"][data-i="0"]')
   const where=()=>page.evaluate(()=>[midnight.g.round,midnight.place])
   const url=pathToFileURL(source)
   url.searchParams.set('seed','MT-089');url.searchParams.set('lang','zh')
   await page.goto(url.href,{waitUntil:'domcontentloaded'})
   await ready()
   const info=await page.evaluate(()=>[[...document.fonts].filter(f=>f.status==='loaded').length,document.documentElement.lang,document.title])
   console.log('Boot',info)
   assert.deepEqual(info.slice(0,2),[7,'zh-Hans'])
   await action('language')
   assert.equal(await page.evaluate(()=>document.documentElement.lang),'en')
   const durations=await page.evaluate(async()=>{
     const result=[]
     for(const key of Object.keys(window.__MIDNIGHT_ASSETS__).filter(k=>k.startsWith('audio/'))){
      const name=key.split('/')[1].split('.')[0]
      try{const b=await midnight.sound.load(name);result.push(+b.duration.toFixed(1))}
      catch(e){console.warn('Sound unavailable '+name+' '+e.message);result.push(null)}
     }
     return result
   })
   console.log('Decoded audio (s)',durations.join(', '))
   if(keys.length)assert.equal(durations.length,keys.filter(k=>k.startsWith('audio/')).length)
   assert.ok(durations.length>=8)
   assert.ok(durations.every(n=>n>1))
   if(exhaustive){
     const pics=await page.evaluate(async()=>{
       const payload=window.__MIDNIGHT_ASSETS__,all=Object.keys(payload).filter(f=>f.endsWith('.webp'))
       let pixels=0
       for(let i=0;i<all.length;i+=8){
         await Promise.all(all.slice(i,i+8).map(async k=>{
            // A single file resolves synchronously. A folder may first need
            // to read the individual local script containing this texture.
            const img=new Image()
            let timer
            try{
               img.src=await Promise.race([payload[k],new Promise((_,reject)=>{
                  timer=setTimeout(()=>reject(Error('Unresolved asset '+k)),30000)
               })])
            }finally{clearTimeout(timer)}
            await img.decode()
            if(!(img.naturalWidth&&img.naturalHeight))throw Error('Invalid dimensions '+k)
            pixels+=img.naturalWidth*img.naturalHeight;img.removeAttribute('src')
         }))
       }
       return [all.length,pixels]
     })
     console.log('Decoded artwork',pics[0],'images',pics[1],'pixels')
     if(keys.length)assert.equal(pics[0],keys.filter(k=>k.endsWith('.webp')).length)
     assert.ok(pics[0]>=629)
   }
   await action('new');await action('select','[data-id="3"]');await action('confirm')
   assert.deepEqual(await where(),[1,'shop'])
   const actualRenderer=await page.evaluate(()=>midnight.world.real)
   console.log('Table',actualRenderer?'WebGL2':'Canvas')
   if(name==='chromium')assert.ok(actualRenderer)
   await slot('shop');await slot('hand')
   assert.deepEqual(await page.evaluate(()=>{const p=midnight.g.players[0];return [p.hero,p.gold,p.board.length,p.hand.length]}),[3,0,1,0])
   await action('battle')
   assert.deepEqual(await where(),[1,'battle'])
   const duel=await page.evaluate(()=>midnight.combat.game.input.seed)
   const skip=async()=>{
    if(!await page.evaluate(()=>midnight.combat.done))await page.keyboard.press('Enter')
    await page.waitForFunction(()=>midnight.combat.done&&!midnight.busy)
   }
   await skip()
   await action('rewatch')
   assert.equal(await page.evaluate(()=>midnight.combat.game.input.seed),duel)
   await skip()
   await action('nextTurn')
   assert.deepEqual(await where(),[2,'shop'])
   await action('freeze')
   const offers=await page.evaluate(()=>midnight.g.players[0].shop)
   await page.reload({waitUntil:'domcontentloaded'})
   await ready()
   await action('resume')
   assert.deepEqual(await where(),[2,'shop'])
   assert.deepEqual(await page.evaluate(()=>midnight.g.players[0].shop),offers)
   await page.setViewportSize({width:390,height:844})
   await page.waitForFunction(()=>midnight.v.narrow)
   await action('settings');await page.keyboard.press('Escape')
   await action('guide')
   assert.equal(await page.evaluate(()=>midnight.dialog),'guide')
   console.log('External requests',unexpected.length,'Errors',failures.length)
   assert.deepEqual(unexpected,[])
   assert.deepEqual(failures,[])
   console.log(name,'OK · bilingual UI, offline media, hero, trades, fight, replay, next turn, freeze, reload, resume & portrait guide')
 }finally{await browser.close()}
}
if(process.argv[1]&&resolve(process.argv[1])===new URL(import.meta.url).pathname){
 const args=process.argv.slice(2),which=args.find(k=>k.startsWith('--engine='))?.slice(9)
 for(const name of which?[which]:['firefox','webkit'])await run(name,args.find(k=>!k.startsWith('--')))
}
