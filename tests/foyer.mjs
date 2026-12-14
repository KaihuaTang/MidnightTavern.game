// Interactive title, real pointer events, touch, graphics and comfort.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const input=process.argv[2]||'http://127.0.0.1:4188/'
const url=/^(http|file)/.test(input)?new URL(input):pathToFileURL(input)
url.searchParams.set('seed','MOTION-838')
const b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 const errors=[]
 const page=await b.newPage({viewport:{width:1440,height:810},hasTouch:true,offline:url.protocol==='file:'})
 page.setDefaultTimeout(15000)
 page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 const ready=()=>page.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
 const get=f=>page.evaluate(f)
 const action=(act,id)=>page.locator('button[data-act="'+act+'"]'+(id!=null?'[data-id="'+id+'"]':'')).first()
 const click=async (act,id)=>{await action(act,id).click();await ready()}
 const aim=key=>page.evaluate(key=>{
    const a=window.midnight,f=a.foyer,d=f.deck,s=a.v.s
    if(typeof key==='number'){
      const slot=d.cards[key].slot
      return [(d.x+slot.x*d.s)*s,(d.y+slot.y*d.s)*s]
    }
    return [f.aim[key].x*s,f.aim[key].y*s]
 },key)
 const size=async(width,height)=>{
   await page.setViewportSize({width,height})
   await page.waitForFunction(()=>midnight.v.W===innerWidth&&midnight.v.H===innerHeight)
 }
 await page.goto(url.href,{waitUntil:'domcontentloaded'})
 await ready()
 const form=()=>get(()=>[midnight.foyer.deck.real,midnight.prefs.shake,midnight.prefs.cam])
 assert.deepEqual(await form(),[true,0,1])
 assert((await get(()=>midnight.foyer.deck.mode.gpu.info.render.triangles))>500)
 await page.mouse.move(10,64)
 await page.waitForFunction(()=>midnight.foyer.look.x<-.93&&midnight.foyer.look.dx<-.92&&midnight.foyer.pose.cat.glance[0]<-7&&midnight.foyer.pose.host.glance[0]<-4)
 const before=await get(()=>midnight.foyer.deck.cards.map(c=>c.slot.flip))
 await page.mouse.move(1430,767)
 await page.waitForFunction(()=>midnight.foyer.look.x>.52&&midnight.foyer.look.dx>.89&&midnight.foyer.pose.cat.glance[0]>3&&midnight.foyer.pose.host.glance[0]>1.5)
 const after=await get(()=>midnight.foyer.deck.cards.map(c=>c.slot.flip))
 assert(before.every((x,i)=>x+.14<after[i]))
 const head=await aim('head')
 await page.mouse.click(...head)
 await page.waitForFunction(()=>midnight.foyer.pose.host.nod>.62&&midnight.foyer.pose.host.blink>.15)
 const cat=await aim('cat')
 await page.mouse.click(...cat)
 await page.waitForFunction(()=>midnight.foyer.pose.cat.nod<-.2&&midnight.foyer.pose.cat.ear>.14)
 const hand=await aim('hand')
 await page.mouse.click(...hand)
 await page.waitForFunction(()=>midnight.foyer.deck.pack===1&&midnight.clock-midnight.foyer.last.hand>.15)
 await page.waitForFunction(()=>midnight.clock-midnight.foyer.last.hand>1.98)
 for(let i=0;i<3;i++){
   const point=await aim(i)
   await page.mouse.move(...point)
   await page.waitForFunction(i=>midnight.foyer.deck.cards[i].swing>.79,i)
   await page.mouse.click(...(await aim(i)))
   assert.equal(await get(()=>midnight.foyer.deck.cards.find(c=>c.opened)?.i),i)
   await page.mouse.move(72,76)
   await page.waitForFunction(i=>midnight.foyer.deck.cards[i].turn===1,i)
   assert.equal(await get(()=>midnight.foyer.deck.cards.find(c=>c.opened)?.turn),1)
   await page.mouse.click(...(await aim(i)))
   await page.mouse.move(72,76)
   await page.waitForFunction(i=>midnight.foyer.deck.cards[i].turn===0,i)
 }
 const [x,y]=await aim(2)
 await page.mouse.move(x,y);await page.mouse.down()
 await page.mouse.move(x+95,y+47,{steps:4})
 assert((await get(()=>midnight.foyer.deck.cards[2].dx))>66)
 await page.mouse.up()
 await page.waitForFunction(()=>Math.abs(midnight.foyer.deck.cards[2].dx)<2)
 assert.equal(await get(()=>midnight.foyer.deck.cards.some(c=>c.opened)),false)
 assert.equal(await get(()=>midnight.place),'home')
 console.log('WebGL2 title • glances, ears, gesture, toss, 3 flip + pin + leave, drag + spring')
 await click('settings')
 await page.keyboard.press('1')
 assert.equal(await get(()=>midnight.foyer.deck.cards.some(c=>c.opened)),false)
 await click('pref','quality/0')
 await click('pref','shake/2')
 await page.keyboard.press('Escape')
 assert.deepEqual(await form(),[false,2,1])
 for(const [j,[w,h]] of [[390,844],[375,667],[412,625],[768,1024],[844,390],[1024,768],[1720,720]].entries()){
   await size(w,h)
   if(j%2===0)await click('language')
   const view=await get(()=>{
     const f=midnight.foyer,s=midnight.v.s,fields={}
     for(const [key,p] of Object.entries(f.aim)){
        const b=document.elementFromPoint(p.x*s,p.y*s)
        fields[key]=[f.hit(p.x,p.y),!!b?.closest('button')]
     }
     return fields
   })
   for(const key of ['head','cat','hand'])assert.deepEqual(view[key],[key,false],JSON.stringify({w,h,view}))
   await page.touchscreen.tap(...await aim(0))
   await page.waitForFunction(()=>midnight.foyer.deck.cards[0].turn===1)
   await page.touchscreen.tap(...await aim(0))
   await page.waitForFunction(()=>midnight.foyer.deck.cards[0].turn===0)
   await page.touchscreen.tap(...await aim('head'))
   assert.equal(await get(()=>midnight.foyer.effect),'head')
   await page.touchscreen.tap(...await aim('cat'))
   assert.equal(await get(()=>midnight.foyer.effect),'cat')
 }
 console.log('Tablet, phone, short landscape, 4:3, ultrawide • 7 sizes and both languages')
 await page.reload({waitUntil:'domcontentloaded'});await ready()
 assert.deepEqual(await form(),[false,2,1])
 await click('settings')
 await click('pref','quiet/1')
 await click('pref','shake/0')
 await page.keyboard.press('Escape')
 await page.keyboard.press('2')
 await page.waitForFunction(()=>midnight.foyer.deck.cards[1].turn===1)
 const still=await get(()=>midnight.foyer.pose.host)
 await page.waitForTimeout(300)
 assert.deepEqual(await get(()=>midnight.foyer.pose.host),still)
 await click('settings')
 await click('pref','quiet/0')
 await page.keyboard.press('Escape')
 await click('new')
 await click('select')
 await click('confirm')
 await page.waitForFunction(()=>midnight.place==='shop'&&midnight.slots?.length)
 assert.equal(await get(()=>midnight.foyer.node.hidden),true)
 await page.evaluate(async()=>{
    const a=midnight,p=a.g.players[0]
    await a.act('slot',p.shop[0].uid)
    await a.act('slot',p.hand[0].uid)
    a.frameEnabled=false;await a.act('battle')
 })
 await ready()
 await action('shake').waitFor()
 for(const [w,h] of [[1280,720],[390,844]]){
   await size(w,h)
   await page.waitForFunction(()=>midnight.world.v.W===innerWidth)
   const box=await action('shake').boundingBox()
   assert(box.x>0&&box.y>0&&box.x+box.width<w&&box.y+box.height<h)
   assert.equal(await action('shake').getAttribute('aria-pressed'),'false')
   await click('shake')
   assert.equal(await action('shake').getAttribute('aria-pressed'),'true')
   assert.equal((await form())[1],1)
   await page.keyboard.press('b')
   await page.waitForFunction(()=>midnight.prefs.shake===0)
   await page.keyboard.press('v')
   await page.waitForFunction(()=>midnight.prefs.cam===2)
   await page.keyboard.press('v')
   await page.waitForFunction(()=>midnight.prefs.cam===0)
   await click('cam')
   await page.waitForFunction(()=>midnight.prefs.cam===1)
 }
 assert.deepEqual(errors,[])
 console.log('Saved graphics, reduced motion, combat key B, independent fixed view and shake on both layouts')
}finally{await b.close()}

