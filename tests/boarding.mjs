// The booking flow, including real keyboard, mouse and touch events.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {drawVenue} from '../src/logic/location.js'
const input=process.argv[2]||'dist/MidnightTavern.html'
const url=/^(http|file)/.test(input)?new URL(input):pathToFileURL(input)
url.searchParams.set('low','')
url.searchParams.set('seed','CITY-1355')
const b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
 const errors=[]
 const p=await b.newPage({offline:url.protocol==='file:',viewport:{width:1440,height:810},hasTouch:true})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 const ready=()=>p.waitForFunction(()=>window.midnight?.ready&&!midnight.busy)
 const read=()=>p.evaluate(()=>{let {g,choice,venuePick}=midnight;return {seed:g.seed,pick:venuePick,venue:g.venue,choices:g.choices,choice,tribes:g.tribes,difficulty:g.difficulty}})
 const act=(act,id)=>p.locator('[data-act="'+act+'"]'+(id!=null?'[data-id="'+id+'"]':'')).first()
 const hit=async (actName,id,tap=false)=>{await act(actName,id)[tap?'tap':'click']();await ready()}
 await p.goto(url.href,{waitUntil:'domcontentloaded'})
 await ready()
 await hit('new')
 await p.waitForFunction(()=>midnight.place==='draft')
 let item=await read()
 const first=drawVenue('CITY-1355')
 assert.equal(item.venue,first)
 assert.equal(item.pick.manual,false)
 assert.equal(item.choice,null)
 await hit('difficulty',2)
 await p.keyboard.press('2')
 assert.equal((await read()).choice,item.choices[1])
 for(const i of [1,5,0,4,3,2,'shuffle']){
    await hit('venue')
    assert.equal(await p.locator('.scenic-card').count(),6)
    if(i===4){
       await p.setViewportSize({width:390,height:844})
       await p.waitForFunction(()=>midnight.v.narrow)
       await p.locator('#modals [data-act=language]').click()
    }
    await hit('chooseVenue',i,true)
    const current=await read()
    assert.equal(current.pick.manual,i!=='shuffle')
    if(i==='shuffle')assert.notEqual(current.venue,item.venue)
    else assert.equal(current.venue,i)
    assert.deepEqual(current.choices,item.choices)
    assert.deepEqual(current.tribes,item.tribes)
    assert.equal(current.difficulty,2)
    assert.equal(current.choice,item.choices[1])
    assert.equal(current.seed,item.seed)
    item=current
 }
 await hit('venue')
 await hit('chooseVenue',3)
 await hit('code')
 await p.waitForFunction(seed=>midnight.g.seed!==seed,item.seed)
 item=await read()
 assert.equal(item.venue,3);assert.equal(item.choice,null);assert.equal(item.pick.manual,true)
 await hit('home')
 await p.waitForFunction(()=>midnight.place==='home')
 await hit('new')
 await p.waitForFunction(()=>midnight.place==='draft')
 assert.equal((await read()).venue,first)
 assert.equal((await read()).pick.manual,false)
 await hit('venue')
 await hit('chooseVenue',5,true)
 await p.keyboard.press('4')
 await p.keyboard.press('Enter')
 await p.waitForFunction(()=>midnight.place==='shop'&&!midnight.busy)
 assert.equal(await p.evaluate(()=>midnight.world.venue),5)
 await p.reload({waitUntil:'domcontentloaded'});await ready()
 await hit('resume')
 await p.waitForFunction(()=>midnight.place==='shop'&&!midnight.busy)
 assert.equal(await p.evaluate(()=>midnight.g.venue),5)
 assert.deepEqual(errors,[])
 console.log('Boarding passed. 6 stops, random draw, explicit choice, redraw, restart, resume, EN/中文, touch and keyboard.')
}finally{await b.close()}

