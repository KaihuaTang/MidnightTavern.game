// Verify the six included game records via the same file chooser used by a player.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {Archive} from '../src/archive.js'
import {lobby,start,battle,advance} from '../src/logic/game.js'
import {playthrough,sessions} from '../tools/cinema/sessions.mjs'
const url=pathToFileURL('dist/MidnightTavern.html')
url.searchParams.set('low','');url.searchParams.set('lang','en')
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({offline:true,viewport:{width:1360,height:765}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
 const locator=(act,id)=>page.locator('[data-act="'+act+'"]'+(id!=null?'[data-id="'+id+'"]':'')).first()
 const act=async(key,id)=>{await locator(key,id).click();await page.waitForFunction(()=>!midnight.busy)}
 await page.goto(url.href);await page.waitForFunction(()=>window.midnight?.ready)
 const g=lobby({seed:'MT-72'});start(g);battle(g,true);advance(g)
 await page.evaluate(s=>midnight.ar.save(midnight.ar.unpack(s)),new Archive(null).pack(g))
 let total=0
 for(const [venue] of sessions.entries()){
   const {report,final,text}=playthrough(venue)
   const file='dist/Replays/'+report.file
   assert.equal(readFileSync(file,'utf8'),text)
   await act('settings')
   const [reader]=await Promise.all([page.waitForEvent('filechooser'),act('readSave')])
   await reader.setFiles(file);await locator('rec-download').waitFor()
   const got=await page.evaluate(()=>[midnight.records.g.champion,midnight.records.g.seed,midnight.records.g.round,midnight.ar.active().round])
   assert.deepEqual(got,[0,report.seed,report.rounds,2])
   const turn=report.rounds-1
   await act('rec-turn',turn)
   await act('rec-watch',final.tape[turn].view)
   await page.waitForFunction(()=>midnight.combat.replay&&!!midnight.combat.dir)
   assert.equal(await page.evaluate(()=>midnight.combat.game.input.seed),final.last.clashes[final.last.view].input.seed)
   await page.keyboard.press('Enter');await page.waitForFunction(()=>midnight.combat.done)
   await page.locator('[data-act="exitReplay"]').last().click()
   await locator('rec-download').waitFor()
   await page.keyboard.press('Escape')
   if(await page.evaluate(()=>midnight.dialog==='records'))await page.keyboard.press('Escape')
   await page.waitForFunction(()=>!midnight.dialog)
   console.log('Read',report.seed,report.rounds,'rounds,',report.clashes,'combats, champion',report.hero[1])
   total+=report.clashes
 }
 assert.deepEqual(errors,[])
 assert.equal(total,308)
 assert.equal(await page.evaluate(()=>midnight.ar.count),6)
 console.log(total,'combats reconstructed, all six finals verified offline, turn 2 retained.')
}finally{await browser.close()}
