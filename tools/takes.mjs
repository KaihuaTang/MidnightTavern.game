import {lobby,start,advance,battle,order} from '../src/logic/game.js'
import {chromium} from 'playwright'
const [name='samples',seed='13',turn='10',res='1280x720',custom='',params='']=process.argv.slice(2)
const g=lobby({seed:'MT-'+seed,venue:+seed%6})
start(g)
while(g.phase==='shop'){
 const value=battle(g,true)
 if(g.round===+turn)break
 advance(g)
}
const [width,height]=res.split('x').map(Number)
const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']})
try{
 const page=await b.newPage({viewport:{width,height},deviceScaleFactor:1})
 page.on('pageerror',e=>console.error(e))
 page.on('console',e=>{if(e.type()!=='warning'||!e.text().startsWith('[.WebGL'))console.log(e.text().slice(0,270))})
 await page.goto('http://127.0.0.1:4188/'+params)
 await page.waitForFunction(()=>window.midnight?.ready)
 const fs=await page.evaluate(async g=>{
    const a=window.midnight
    a.frameEnabled=false
    a.g=g
    await a.resumeFight()
    return a.combat.dir.frames.map(f=>({type:f.e.type,a:+f.at.toFixed(2),b:+f.beat.toFixed(2),e:+(f.at+f.duration).toFixed(2),i:f.i,n:f.e.type==='hit'?[f.src.i,f.src.side,f.to.i,f.impacts.map(i=>i.blocked?'B':i.venom?'V':i.d).join('/'),f.cleave]:null}))
 },g)
 console.log(fs.map(f=>f.i+' '+f.type+' '+f.a+'/'+f.b+'/'+f.e+(f.n?' '+f.n:'')).join('\n'))
 const find=k=>fs.find(f=>f.type===k)?.b||0
 const picks=custom?custom.split(',').map(Number):[.61,1.26,find('spell')+.015,find('hit')-.22,find('hit')+.07,find('fall')+.08,find('summon')+.06,find('reborn')+.09,find('end')+.1]
 for(const t of picks){
   await page.evaluate(async t=>{const a=window.midnight;a.clock=t;a.combat.draw(t,false,true);await new Promise(k=>requestAnimationFrame(k))},t)
   await page.screenshot({path:'.work/'+name+picks.indexOf(t)+'.png'})
 }
}finally{await b.close()}

