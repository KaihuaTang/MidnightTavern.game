// node tests/play-the-turn.mjs [--guide-only] [--low] [--engine=firefox]
// Read every file exported by the companion. Restore with the actual game.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync} from 'node:fs'
import {chromium,firefox,webkit} from 'playwright'
import {pathToFileURL} from 'node:url'
import {packAll} from '../tools/seat/practice.mjs'
const requested=process.argv.find(x=>x.startsWith('--engine='))?.slice(9)||'chromium'
const browser=await ({chromium,firefox,webkit})[requested].launch(requested==='chromium'?{args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--no-sandbox']}:undefined)
const folder='.work/seat/qa-'+requested
const offline={offline:true,reducedMotion:'reduce',viewport:{width:1366,height:768}}
const failures=[]
mkdirSync(folder,{recursive:true})
const debug=p=>{
 p.on('pageerror',e=>{failures.push(e.message);console.log(e.message.slice(0,220))})
 p.on('console',e=>{if(e.type()==='error'){failures.push(e.text().slice(0,190));console.log(e.text().slice(0,220))}})
 p.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url().slice(0,200))})
 p.setDefaultTimeout(30000)
}
const cases=packAll()
const here=name=>pathToFileURL('dist/MidnightTavern'+name+'.html').href
try{
 const p=await browser.newPage({...offline,acceptDownloads:true})
 debug(p)
 await p.goto(here('_PlayTheTurn')+'?lang=en#6')
 assert.equal(await p.locator('html').getAttribute('lang'),'en')
 assert.equal(await p.locator('[aria-current="page"]').getAttribute('data-a'),'station:5')
 await p.goto(here('_PlayTheTurn'))
 await p.evaluate(()=>document.fonts.ready)
 const sel=cmd=>p.locator('[data-a="'+cmd+'"]').first(),click=cmd=>sel(cmd).click()
 const validate=async n=>{
   const odd=await p.evaluate(()=>{
    const bad=[]
    if(document.documentElement.scrollWidth>window.innerWidth+2)bad.push('page wide')
    for(const el of document.querySelectorAll('main button,.task,dialog[open] button,.tray,.big')){
      const b=el.getBoundingClientRect()
      if(el.scrollWidth>el.clientWidth+4||b.right>innerWidth+2||b.x<0)bad.push([el.className,el.textContent.slice(0,28),el.scrollWidth,el.clientWidth])
    }
    return bad
   })
   assert.deepEqual(odd,[],n+' '+JSON.stringify(odd))
 }
 const close=async()=>{await click('close');await p.locator('dialog').waitFor({state:'hidden'})}
 const collect=async (kind,f)=>{
    await click('file:'+kind)
    await validate('file dialog '+kind)
    const [file]=await Promise.all([p.waitForEvent('download'),click('save:'+kind)])
    assert.equal(file.suggestedFilename(),f.filename)
    await file.saveAs(folder+'/'+f.filename)
    assert.equal(readFileSync(folder+'/'+f.filename,'utf8'),f.text)
 }
 await validate('start')
 await click('help');await close()
 await click('credits');await close()
 for(const c of cases){
   await click('station:'+c.v)
   assert.equal(await p.locator('#heading').textContent(),c.title[c.v%2])
   await click('hint');await close()
   for(const k of ['offers','hand','market','board']){
     if(!c[k].length)continue
     await click('zone:'+k);await click('card:'+k+':0');await close()
   }
   await collect('before',c.before);await collect('replay',c.replay)
   for(const [i,o] of c.options.entries()){
     await click('ability:'+i);await close()
     await click('pick:'+i)
     assert.equal(await p.locator('.ruling').count(),1)
     assert.equal(await sel('pick:'+c.winner).evaluate(b=>b.classList.contains('correct')),true)
     await click('route')
     assert.equal(await p.locator('dialog .steps li').count(),o.steps.length)
     await click('card:formation:0');await p.locator('dialog [data-a="route"]').click();await close()
     await collect(String(i),o.saved)
   }
   await click('language')
   console.log('Verified',c.seed,'2 languages, 5 downloads')
 }
 await click('results')
 assert.match(await p.locator('.total').textContent(),/2 \/ 6/)
 await close()
 for(const [width,height] of [[320,640],[375,812],[768,1024],[951,720],[1240,740],[1600,900]]){
   await p.setViewportSize({width,height})
   for(let l=0;l<2;l++){
     for(const c of cases){
       await p.evaluate(n=>document.querySelector('[data-a="station:'+n+'"]').click(),c.v)
       await validate(width+' '+c.v+' '+l)
     }
     await click('language')
   }
 }
 await p.close()
 assert.deepEqual(failures,[])
 console.log('Companion passed all widths.',requested)

 if(!process.argv.includes('--guide-only')){
   const g=await browser.newPage({...offline,deviceScaleFactor:.75})
   debug(g)
   await g.goto(here('')+(process.argv.includes('--low')?'?low':''),{waitUntil:'domcontentloaded',timeout:340000})
   const ready=()=>g.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
   const btn=key=>g.locator('[data-act="'+key+'"]').first()
   await ready()
   await g.evaluate(()=>{midnight.prefs.mute=true;midnight.prefs.quiet=true})
   const load=async (c,f,isReplay=false)=>{
     const existing=await g.evaluate(async()=>{
       const a=window.midnight
       if(a.place!=='home'||a.dialog)await a.act('home')
       const prev=a.ar.active()
       return prev?a.ar.pack(prev):null
     })
     await btn('settings').click()
     const [fc]=await Promise.all([g.waitForEvent('filechooser'),btn('readSave').click()])
     await fc.setFiles(folder+'/'+f.filename)
     if(isReplay){
       await btn('rec-download').waitFor()
       assert.equal(await g.evaluate(()=>midnight.records.g.seed),c.seed)
       const after=await g.evaluate(()=>{const a=midnight.ar,s=a.active();return s?a.pack(s):null})
       assert.equal(after,existing)
     }else{
       if(existing){
         await btn('acceptSave').waitFor()
         assert.equal(await g.evaluate(()=>midnight.ar.pack(midnight.ar.active())),existing)
         await btn('acceptSave').click()
       }
       await g.waitForFunction(k=>midnight.g?.seed===k&&midnight.place==='shop'&&midnight.world?.key&&!midnight.busy,c.seed)
       await ready()
       const info=await g.evaluate(()=>[midnight.g.round,midnight.ar.pack(midnight.g)])
       assert.equal(info[0],c.turn)
       if(info[1]!==f.text)throw Error('Did not restore exact input '+f.filename)
     }
   }
   for(const c of cases){
      await load(c,c.before)
      if(c.v===1)await btn('choose').waitFor()
      await load(c,c.replay,true)
      for(const opt of c.options){
        await load(c,opt.saved)
        await btn('battle').click()
        await g.waitForFunction(()=>midnight.place==='battle'&&midnight.combat?.active&&!midnight.busy)
        const outcome=await g.evaluate(()=>{
           const f=midnight.combat.game.f
           return {damage:f.dmg*(f.winner===1?-1:1),attacks:f.attacks}
        })
        assert.deepEqual(outcome,{damage:opt.damage,attacks:opt.attacks})
      }
      console.log('Imported and played',c.seed,'turn',c.turn)
   }
   assert.deepEqual(failures,[])
   await g.close()
 }
}finally{await browser.close()}

