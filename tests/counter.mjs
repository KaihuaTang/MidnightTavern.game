// node tests/counter.mjs [dev URL or local HTML]
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const input=process.argv[2]||'http://127.0.0.1:4188/'
const url=/^(http|file)/.test(input)?new URL(input):pathToFileURL(input)
url.searchParams.set('low','1')
url.searchParams.set('lang','zh')
const browser=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage']})
try{
 const page=await browser.newPage({hasTouch:true,offline:url.protocol==='file:'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const action=id=>page.locator('button[data-act="'+id+'"]')
 await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:240000})
 await page.waitForFunction(()=>window.midnight?.ready)
 const sizes=[[1600,900],[1720,720],[1024,768],[844,390],[768,1024],[320,568],[390,844]]
 for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await page.waitForFunction(()=>midnight.v.W===innerWidth&&midnight.v.H===innerHeight)
    for(const language of [0,1]){
       const issues=await page.evaluate(l=>{
          const a=midnight,problems=[]
          a.prefs.language=l
          for(const saved of [false,true]){
             a.saved=saved
             a.story.trip.data.stamps=saved?12:0
             a.draw()
             const bounds=act=>document.querySelector('[data-act="'+act+'"]').getBoundingClientRect()
             const story=bounds('story'),film=bounds('trailer'),book=bounds('manual')
             const area=b=>b.width*b.height
             if(area(film)+area(book)<area(story)||film.right>=book.left||film.top<=story.bottom||film.left>=innerWidth/2)problems.push('layout')
             if(!a.v.narrow&&book.right/a.v.s>a.v.w/2-264)problems.push('deck')
             const occupied=[]
             for(const el of document.querySelectorAll('#view button')){
                const b=el.getBoundingClientRect()
                if(b.x<0||b.y<0||b.right>innerWidth||b.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)problems.push([el.dataset.act,'overflow'])
                if(occupied.some(c=>c.left<b.right&&c.right>b.left&&c.top<b.bottom&&c.bottom>b.top))problems.push([el.dataset.act,'overlap'])
                occupied.push(b)
             }
          }
          return problems
       },language)
       assert.deepEqual(issues,[],JSON.stringify({width,height,language,issues}))
       assert.deepEqual(await page.locator('.cinema-links button').allInnerTexts(),language?['Trailer','Manual']:['宣传片','说明书'])
    }
 }
 await action('manual').tap()
 await page.waitForFunction(()=>document.querySelector('.ex-print')?.shadowRoot?.querySelector('.page'))
 await page.keyboard.press('Escape')
 await page.waitForFunction(()=>!midnight.dialog)
 await action('trailer').focus()
 await page.keyboard.press('Tab')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'manual')
 await page.keyboard.press('Shift+Tab')
 await page.keyboard.press('Enter')
 await page.waitForFunction(()=>document.querySelector('#reel video')?.currentTime>0)
 await page.keyboard.press('Escape')
 await page.waitForFunction(()=>!midnight.dialog&&!midnight.sound.cinema)
 await page.evaluate(()=>{midnight.prefs.quiet=true;midnight.draw()})
 for(const id of ['manual','trailer']){
   await action(id).hover()
   assert.equal(await action(id).evaluate(el=>el.getAnimations({subtree:true}).length),0)
 }
 assert.deepEqual(errors,[])
 console.log('Home desk • 7 sizes, 2 languages, saved & fresh, touch, keyboard, playback and reduced motion')
}finally{await browser.close()}
