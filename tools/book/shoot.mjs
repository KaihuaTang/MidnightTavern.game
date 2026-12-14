import {verifiedCaptureHash} from '../pack.mjs'
// Capture portable-game plates. UI views use the same layout as the player.
// Six object studies and a few action stills use camera controls from the shoot.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {board,sha} from '../cinema/sessions.mjs'
const args=process.argv.slice(2)
const locale=args.find(arg=>arg.startsWith('--lang='))?.slice(7)
if(locale&&!['zh','en'].includes(locale))throw Error('Use --lang=en or --lang=zh')
const folder=locale?'.work/community/'+locale:'.work/book/stills'
const input='dist/MidnightTavern.html',digest=verifiedCaptureHash(input)
const options=args.filter(s=>!s.startsWith('--lang='))
const scenes=[
 ['home'],['visor'],['divide'],['split'],['draft',0,0,'draft'],['picker',0,0,'draft'],['gate',0,1],
 ['desk',4,11],['manual',0,3],['merge',3,10],['discover',3,10],['scout',4,11],['second',1,5],['market',2,4],
 ['versus',0,8,'snap',.67],['spark',1,12,'snap',2.326],['rebirth',3,10,'snap',17.784],
 ['tale'],['wall'],['exercise'],['record',5,16,'final'],['settings'],
 ['one',5,11,'snap',24.86],['mirror',5,15],['copy',5,16,'snap',2.191],
 ['twins',5,16,'snap',21.319],['result',5,16,'snap',23.81],
 ['photo',4,17,'snap',5.862],['trailer',4,17,'snap',5.888],
 ['hatch',0,11,'snap',3.693],['circuit',3,7,'snap',1.759],
 ...Array.from({length:6},(_,i)=>['venue'+i,i,1]),
 ['intro',null,0,'story',1.27],['tickets',null,0,'story',1.39],['tiger',null,0,'story',1.32],
 ['trial',null,0,'story',1.29],['solve',null,0,'story',1.35],['arrival',null,0,'story',1.61],
 ['stub',null,0,'story',1.39],['route',null,4,'story',1.26],['lunch',null,3,'story',1.42],
 ['lesson']
]
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--force-color-profile=srgb']})
try{
 const page=await b.newPage({viewport:{width:1920,height:1080},offline:true})
 page.setDefaultTimeout(60000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await page.goto(pathToFileURL(input).href+'?lang=zh&seed=MT-3635',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.midnight?.ready&&document.readyState==='complete')
 await page.evaluate(()=>{midnight.frameEnabled=false;midnight.sound.playMusic=()=>{};midnight.prefs.quiet=false})
 await page.addStyleTag({content:'.study :is(#view,#hud,#modals,#hover,#photo,#guidance,#toast){visibility:hidden!important}'})
 let ledger={}
 if(existsSync(folder+'/manifest.json'))ledger=JSON.parse(readFileSync(folder+'/manifest.json','utf8'))
 for(const [key,v,n,kind='shop',at] of scenes){
   const dest=folder+'/'+key+'.jpg'
   if(options.length&&!options.includes(key)&&!options.includes('--all'))continue
   if(!options.length&&existsSync(dest)&&ledger[key]?.source===digest&&ledger[key]?.sha256===sha(readFileSync(dest)))continue
   const g=v==null?null:board(v,n,kind)
   const trace=await page.evaluate(async({key,g,kind,at,v,n,locale})=>{
     const a=midnight,clean=key.startsWith('venue')||['trailer','hatch','rebirth','circuit','spark','merge','copy','twins'].includes(key)
     document.body.classList.toggle('study',clean)
     a.closeModal(true)
     a.gate.clear();a.combat.reset();a.table.reset();a.fx.clear()
     a.prefs.language=a.l=locale?+(locale==='en'):(['tale','picker','wall','record','tiger','stub','visor','copy','second'].includes(key))?1:0
     a.prefs.cam=1
     a.clock=4;a.g=g;a.choice=null;a.rig=null;a.showRank=null;a.saved=false
     a.venuePick=g?{number:g.venue,manual:true,times:0}:null
     const change=t=>{a.clock=t;a.table.tick()}
     if(g&&kind==='snap'){
        await a.resumeFight()
        const rigs={
          trailer:[138,-78,1.33,.154,.12,.024,38],
          hatch:[191,102,2.12,.182,.22,.043,49],
          rebirth:[278,114,2.04,.226,-.233,-.045,36],
          copy:[-296,104,1.72,.19,-.061,-.035,48],
          twins:[-5,-29,1.73,.18,-.224,-.032,37],
          circuit:[124,117,1.68,.19,.221,.015,35],
          spark:[-52,126,2.24,.201,-.172,-.038,40]}
        if(rigs[key]){
           const [x,y,zoom,pitch,orbit,roll,z]=rigs[key]
           a.rig={x,y,zoom,pitch,orbit,roll,z}
        }
        a.clock=4+at
        a.combat.draw(at,false,true)
        if(key==='photo'){
           await a.act('photo-open')
           a.combat.photo.rig={...a.combat.photo.r,zoom:1.39,orbit:.177,x:65,y:-98,pitch:.134}
           a.combat.photo.render(at)
        }
        if(key==='result'){a.combat.skip();a.clock+=1.47;a.combat.award.paint(1.47)}
     }else if(kind==='draft'){
        a.change('draft')
        await a.act('select',String(g.choices[0]))
        if(key==='picker')await a.act('venue')
     }else if(g&&kind==='shop'){
        a.change('shop')
        await a.board()
        if(key==='gate'){
           a.frameEnabled=true
           try{a.gate.launch()}finally{a.frameEnabled=false}
           change(4.82)
        }else change(5)
        if(key==='scout')await a.act('scout',String(g.players[0].opponent))
        if(key==='market')await a.act('market')
        if(key==='merge'||key==='discover'){
          await a.table.trade('buy',0)
          a.rig=key==='merge'?{zoom:1.571,x:3,y:-17,z:61,pitch:.08,orbit:.119,roll:-.036}:null
          change(5.782)
          if(key==='discover'){
            change(7.3);await a.table.trade('play',2)
            change(8.4)
            if(a.dialog!=='discover')throw Error('Cannot display Discover')
          }
        }
        if(key==='mirror'){
          for(const [t,op,i,target] of [[5.01,'buy',6],[5.66,'play',3,73],[6.32,'roll'],[6.99,'buy',6],[7.8,'play',3,73],[8.65,'roll'],[9.38,'buy',6],[10.15,'play',3,27]]){
             change(t)
             const slot=a.slots.find(s=>s.zone===(op==='buy'?'shop':'hand')&&s.i===i)
             const ok=target?await a.table.playOrCast(slot,undefined,target):await a.table.trade(op,i)
             if(ok===false)throw Error('Mirror '+op)
          }
          change(10.842)
          if(!a.g.players[0].hand[3]?.gold)throw Error('Missing gold Mannequin')
        }
        if(clean&&key.startsWith('venue')){
          const [x,y,zoom,pitch,orbit,roll,z]=[
           [574,184,2.78,.149,.231,.03,64],[572,231,2.55,.128,-.175,-.015,75],
           [578,198,2.75,.201,.107,.025,82],[614,227,2.57,.135,-.312,-.031,82],
           [581,218,2.59,.256,.163,.018,59],[579,216,2.76,.156,-.102,-.021,67]
          ][v]
          a.rig={x,y,zoom,pitch,orbit,roll,z}
          a.world.stage.touch(5);change(5.38)
        }
     }else if(kind==='story'){
        const s=a.story
        const [scene,line]=({intro:['intro',0],tickets:['intro',3],tiger:['wish',0],trial:['serve',0],solve:['serve',0],arrival:['arrive',0],stub:['arrive',1],route:['wish',0],lunch:['food',0]})[key]
        s.trip.reset();s.hand.clear();s.map=key==='route'
        Object.assign(s.trip.data,{stamps:Math.max(n,scene==='food'?4:0),food:key==='route'?0:null})
        s.trip.point(scene,n,line);await s.load(true);a.change('story')
        if(['trial','solve'].includes(key))await a.act('st-pick','1')
        if(key==='solve')await a.act('st-play')
        a.clock=4+at;s.camera.step(a.clock,true)
     }else{
        const f=a.foyer
        f.release();f.prev=null;f.effect=null;f.tap=0;f.leave=null
        f.dismiss(true);f.deter=false
        for(const k in f.look)f.look[k]=0
        f.deck.reset();f.deck.pack=0;f.deck.start=-20;f.deck.page=0
        a.change('home')
        if(['home','visor','divide','split'].includes(key)){
           const visor=key==='visor',cat=key==='split'||key==='divide'
           const [x,y]=visor?[1374,292]:cat?[1331,572]:[900,757]
           f.pointer=f.loc(x,y);f.hover(f.hit(x,y))
           if(visor||cat)await f.trigger(visor?'head':'cat')
           const steps=key==='divide'?12:key==='split'?43:20
           const paint=f.deck.mode.paint
           try{
             f.deck.mode.paint=()=>{}
             for(let i=1;i<steps;i++){a.clock=4+i/20;f.draw(true)}
           }finally{f.deck.mode.paint=paint}
           a.clock=4+steps/20;f.draw(true)
        }
        if(key==='lesson'){
           a.g=null;await a.act('learn');await a.act('select','32');await a.act('confirm')
           change(6.5)
        }
        if(key==='tale')a.openLibrary('u',195,false)
        if(key==='wall'){a.openLibrary();await a.act('lib-tab','u')}
        if(key==='exercise'){await a.act('tribe','4');await a.act('rehearse','4')}
        if(key==='settings')await a.act('settings')
        if(key==='record'){
           const id=a.ar.finish(g)
           a.openDialog('records',id)
           await a.act('rec-turn',String(n-1))
        }
     }
     a.weather.draw(a.clock,a.place,a.g?.venue,a.prefs.quiet)
     if(['shop','battle'].includes(a.place)&&!a.world.real)throw Error('3D required')
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     for(const animation of document.getAnimations()){animation.pause();animation.currentTime=key==='gate'?820:1333}
     await Promise.all(Array.from(document.querySelectorAll('img[src]')).map(img=>img.decode()))
     return {sourceGame:g?.seed,round:n,place:a.place,dialog:a.dialog,photo:a.combat.photo.active,mode:a.prefs.language,seconds:at,midpoints:key==='desk'?a.slots.map(({zone,x,y})=>[zone,Math.round(x),Math.round(y)]):undefined}
   },{key,g,kind,at,v,n,locale})
   await page.screenshot({type:'jpeg',quality:96,path:dest})
   assert.deepEqual(errors,[])
   console.log(key,trace.place,trace.dialog)
   ledger[key]={...trace,source:digest,sha256:sha(readFileSync(dest))}
   writeFileSync(folder+'/manifest.json',JSON.stringify(ledger,null,2)+'\n')
 }
}finally{await b.close()}



