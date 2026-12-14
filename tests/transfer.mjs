// Transfer a real downloaded progress file into a new browser profile.
// Also exercise cancel, malformed data, the story-only reset and a new draft.
import {chromium,webkit,firefox} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {Archive} from '../src/archive.js'
import {drill,drills} from '../src/logic/drills.js'
import {lobby,start,battle,advance,buy,play,freeze} from '../src/logic/game.js'
const source=process.argv[2]||'dist/MidnightTavern/MidnightTavern.html'
const url=/^(http|file)/.test(source)?new URL(source):pathToFileURL(source)
const engine=process.argv[3]||'chromium'
const renderer={chromium,webkit,firefox}[engine]
const from=process.argv.find(arg=>arg.startsWith('--receive='))?.slice(10)
const relay=!!from||process.argv.includes('--relay')
const fixture=name=>{
 assert(['chromium','webkit','firefox'].includes(name))
 return '.work/transfers/demo-'+name+'.json'
}
const browser=await renderer.launch(engine==='chromium'?{args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}:undefined)
const errors=[]
const expectReady=async p=>p.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
async function profile(w=1366,h=768){
 const p=await browser.newPage({viewport:{width:w,height:h},offline:url.protocol==='file:',acceptDownloads:true,hasTouch:w<h,reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(String(e.stack)))
 p.on('requestfailed',r=>{if(r.url().startsWith('https:'))errors.push(r.url().slice(0,160))})
 p.setDefaultTimeout(22000)
 const target=new URL(url.href)
 target.searchParams.set('low','1')
 await p.goto(target.href,{waitUntil:'domcontentloaded'})
 await expectReady(p)
 return p
}
const button=(p,key)=>p.locator('button[data-act="'+key+'"]:visible').first()
const click=async(p,key)=>{await button(p,key).click();await expectReady(p)}
const escape=async p=>p.keyboard.press('Escape')
const settings=p=>click(p,'settings')
const save=async p=>{
 const [download]=await Promise.all([p.waitForEvent('download'),click(p,'saveProgress')])
 assert.match(download.suggestedFilename(),/^MidnightTavern-Progress-.*\.json$/)
 const bytes=await readFile(await download.path())
 const doc=JSON.parse(bytes)
 assert.equal(doc.format,'Midnight Tavern Progress')
 return {bytes,doc}
}
const open=async (p,buffer,key='loadProgress')=>{
 const [file]=await Promise.all([p.waitForEvent('filechooser'),click(p,key)])
 await file.setFiles({name:'旅客档案 · All progress #2.json',mimeType:'application/json',buffer})
 await expectReady(p)
}
const noScroll=async p=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.pref-row,.transfer,.mt-ledger>div,.mt-confirm-actions,.mt-stamps,.st-map footer,.st-map-actions,.side-body')].filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+3).map(x=>x.className)),[])
const storage=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage[k]])))
const ready=async (p,name)=>p.waitForFunction(k=>midnight.dialog===k&&!midnight.busy,name)
const game=(name,phase)=>{
 const g=lobby({seed:name,difficulty:2,venue:3})
 assert(start(g))
 const a=g.players[0]
 const card=a.shop.findIndex(c=>c.kind==='u')
 assert(card>=0)
 buy(g,a,card);play(g,a,0)
 battle(g)
 if(phase==='shop'){advance(g);freeze(g,a)}
 assert.equal(g.phase,phase)
 return new Archive(null).pack(g)
}
const demo=await readFile('dist/Replays/MidnightTavern-1-Roof-BossCat.json','utf8')
const tavern=game('SPLIT-79','shop')
const fromBattle=game('EIGHT-79','battle')
try{
 const p=await profile()
 await p.evaluate(async ([tavern,demo,answers])=>{
    const a=midnight
    a.ar.finish(a.ar.unpack(demo),{imported:true})
    a.ar.save(a.ar.unpack(tavern));a.saved=true
    Object.assign(a.prefs,{language:1,music:24,speed:2,quality:0,shake:1,favorites:['u0','h14','s16']})
    a.preferences();a.draw()
    await a.act('learn');await a.act('select','32');await a.act('confirm')
    await a.act('home');await a.act('story');await a.act('st-skip')
    for(const n of answers){
       await a.act('st-next')
       await a.act('st-pick',String(n));await a.act('st-play')
       await a.act('st-next');await a.act('st-next');await a.act('st-next')
    }
    await a.act('st-next');await a.act('st-pick','1')
    localStorage.setItem('unrelated','not part of a backup')
 },[tavern,demo,drills.slice(0,2).map(i=>Number(!drill(i,0).correct))])
 assert.deepEqual(await p.evaluate(()=>[midnight.story.trip.stamp,midnight.story.scene,midnight.story.hand.choice,midnight.ar.active(true).step]),[2,'serve',1,2])
 await settings(p);await noScroll(p)
 const created=await save(p)
 const bytes=from?await readFile(fixture(from)):created.bytes
 const doc=JSON.parse(bytes)
 assert(!bytes.toString().includes('not part of a backup'))
 assert.equal(doc.data.story.stamps,2)
 assert(doc.data.game.replays.length===1&&doc.data.practice.cleared.length===2)
 await p.close()
 const q=await profile(390,844)
 await q.evaluate(t=>{
   const a=midnight;a.ar.save(a.ar.unpack(t));a.saved=true;a.draw()
   localStorage.setItem('unrelated','leave alone')
 },fromBattle)
 const before=await storage(q)
 await settings(q);await noScroll(q)
 await open(q,Buffer.from(tavern))
 await q.waitForFunction(()=>document.querySelector('#toast').textContent.includes('单局'))
 await open(q,Buffer.from(bytes.toString().replace('SPLIT-79','ALTERED-79')))
 await q.waitForFunction(()=>document.querySelector('#toast').textContent.includes('无效'))
 assert.deepEqual(await storage(q),before)
 await open(q,bytes)
 await ready(q,'confirmProgress')
 await noScroll(q)
 assert.deepEqual(await q.evaluate(()=>{const p=midnight.incomingProgress.preview;return [p.game.seed,p.story.stamps,p.favorites,p.tutorial.step,p.replays]}),['SPLIT-79',2,3,2,1])
 await escape(q);await ready(q,'settings')
 assert.deepEqual(await storage(q),before)
 await open(q,bytes);await ready(q,'confirmProgress')
 await click(q,'acceptProgress')
 await ready(q,'')
 const validate=async()=>{
    assert.deepEqual(await q.evaluate(()=>{
       const a=midnight
       return [a.place,a.l,a.prefs.speed,a.prefs.music,a.prefs.favorites,
        a.ar.pack(a.ar.active()),a.ar.active(true).step,a.story.trip.stamp,
        a.ar.pack(a.ar.load(a.ar.list()[0].id)),a.rehearse.cleared.size,localStorage.getItem('unrelated')]
    }),['home',1,2,24,['u0','h14','s16'],tavern,2,2,demo.trim(),2,'leave alone'])
 }
 await validate()
 await q.reload({waitUntil:'domcontentloaded'});await expectReady(q);await validate()
 if(relay){
   // The save date and its checksum are new. The entire payload, including
   // all decisions and both random states, must survive each browser hop.
   await settings(q)
   const exported=await save(q)
   assert.deepEqual(exported.doc.data,doc.data)
   await mkdir('.work/transfers',{recursive:true})
   await writeFile(fixture(engine),exported.bytes)
   console.log('Full payload preserved',from||engine,'→',engine,exported.bytes.length,'bytes')
   await escape(q)
 }
 await click(q,'resume')
 assert.equal(await q.evaluate(()=>midnight.ar.pack(midnight.g)),tavern)
 assert.equal(await q.evaluate(()=>midnight.place),'shop')
 await q.evaluate(()=>midnight.act('home'))
 await click(q,'story')
 assert.deepEqual(await q.evaluate(()=>[midnight.story.scene,midnight.story.hand.choice]),['serve',1])
 await click(q,'st-map');await noScroll(q)
 const held=await storage(q)
 await click(q,'st-restart');await ready(q,'restartStory');await noScroll(q)
 assert.equal(await q.evaluate(()=>document.activeElement?.dataset.act),'close')
 await escape(q)
 assert.deepEqual(await storage(q),held)
 await click(q,'st-restart')
 const keep=await save(q)
 assert.equal(keep.doc.data.story.stamps,2)
 await click(q,'st-restart-ok')
 await q.waitForFunction(()=>midnight.story.scene==='intro')
 assert.deepEqual(await q.evaluate(()=>[midnight.story.trip.fresh,midnight.story.trip.stamp,midnight.story.trip.data.endings,midnight.ar.active().seed,midnight.ar.active(true).step,midnight.rehearse.cleared.size]),[true,0,0,'SPLIT-79',2,2])
 await q.reload({waitUntil:'domcontentloaded'});await expectReady(q)
 assert.equal(await q.evaluate(()=>midnight.story.trip.fresh),true)
 await click(q,'credits')
 assert.match(await q.locator('.byline>div').first().innerText(),/汤凯华/)
 await escape(q)
 await q.evaluate(async text=>{
    const a=midnight;a.ar.save(a.ar.unpack(text))
    await a.newGame({seed:'NEXT-DRAFT',venue:4,difficulty:2})
    await a.act('select',String(a.g.choices[2]))
 },fromBattle)
 await settings(q)
 const draft=await save(q)
 await q.close()
 const r=await profile()
 await settings(r);await open(r,draft.bytes,'readSave');await ready(r,'confirmProgress')
 await click(r,'acceptProgress')
 await r.waitForFunction(()=>midnight.place==='draft'&&midnight.choice!=null)
 assert.deepEqual(await r.evaluate(()=>[midnight.g.seed,midnight.g.venue,midnight.g.difficulty,midnight.choice,midnight.ar.pack(midnight.ar.active())]),['NEXT-DRAFT',4,2,draft.doc.data.draft.choice,fromBattle])
 await r.evaluate(()=>midnight.act('home'))
 await settings(r)
 const start=await storage(r)
 await r.evaluate(()=>{
    Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')}
 })
 await open(r,bytes);await ready(r,'confirmProgress');await click(r,'acceptProgress')
 await button(r,'temporaryProgress').waitFor()
 assert.deepEqual(await storage(r),start)
 await click(r,'temporaryProgress')
 assert.deepEqual(await r.evaluate(()=>[midnight.sessionOnly,midnight.ar.active()?.seed,midnight.story.trip.stamp]),[true,'SPLIT-79',2])
 await r.evaluate(()=>midnight.act('language'))
 assert.deepEqual(await storage(r),start)
 await settings(r);assert.equal((await save(r)).doc.data.story.stamps,2)
 await r.close()
 assert.deepEqual(errors,[])
 console.log(engine+' • '+bytes.length+' B • two profiles + reload, tavern and tutorial, story hand and restart, drills, favorites, old replays, draft, rejected overwrite and temporary storage OK')
}finally{await browser.close()}
