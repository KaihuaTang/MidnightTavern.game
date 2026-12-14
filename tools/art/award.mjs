// Bake the still fallback from the same three-dimensional trophy as the full renderer.
import {lobby,start,battle,advance} from '../../src/logic/game.js'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const url=process.argv.find(k=>/^(file|http)/.test(k))||'http://127.0.0.1:4188/'
const g=lobby({seed:'MT-3635',venue:0});start(g)
while(g.phase==='shop'){battle(g,true);if(g.champion!==-1)break;advance(g)}
assert.equal(g.champion,0)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log('error',e)})
 page.on('console',e=>{if(!e.text().startsWith('[.WebGL'))console.log(e.text().slice(0,300))})
 await page.goto(url)
 await page.waitForFunction(()=>window.midnight?.ready)
 const image=await page.evaluate(async g=>{
   const a=midnight
   a.frameEnabled=false;a.g=g
   await a.resumeFight()
   a.combat.skip()
   const w=a.combat.award
   a.clock+=2.39
   w.paint(2.39)
   const result=w.canvas.toDataURL()
   a.clock-=.83
   w.paint(1.56)
   return result.split(',')[1]
 },g)
 mkdirSync('.work',{recursive:true})
 await sharp(Buffer.from(image,'base64')).webp({quality:94,alphaQuality:98}).toFile(process.argv.includes('--replace')?'public/art/cup.webp':'.work/cup.webp')
 await page.waitForTimeout(990)
 await page.screenshot({path:'.work/cup-desktop.png'})
 await page.setViewportSize({width:428,height:829})
 await page.waitForTimeout(880)
 await page.screenshot({path:'.work/cup-phone.png'})
 await page.locator('[data-act="nextTurn"]').click()
 await page.waitForSelector('.last-result.champion')
 assert.deepEqual(errors,[])
 console.log('Champion',g.round,'rounds')
}finally{await browser.close()}
