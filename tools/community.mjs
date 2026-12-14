// Press desk. Use the same type, icons, cards, cameras and location plates
// as the player. Export language-specific assets so that the README works
// on GitHub in both themes, without a stylesheet or a third-party host.
import {chromium} from 'playwright'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'
import {icon} from '../src/ui/icons.js'
import {stationCrest} from '../src/ui/landing.js'
import {units,tribes,venues} from '../src/logic/game.js'

const out='docs/gallery'
const dir='.work/community'
const manifest=path=>JSON.parse(readFileSync(path))
const {coreSHA256}=manifest('dist/manifest.json')
const read=name=>readFileSync(name)
const shot=(name,folder='.work/book/stills')=>{
 const item=manifest(folder+'/manifest.json')[name]
 assert.equal(item.source,coreSHA256,name+' footage from the wrong game')
 const path=folder+'/'+name+'.jpg'
 assert.equal(createHash('sha256').update(read(path)).digest('hex'),item.sha256)
 return path
}
mkdirSync(dir,{recursive:true})
mkdirSync(out,{recursive:true})
// Rasterise the game's own cat and clock mark for favicons and home screens.
const crest=stationCrest(314).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
  .replace('fill="none">','fill="none"><path fill="#e52f1c" d="M0 0h72v72H0z"/>')
  .replaceAll('currentColor','#fffaea')
for(const side of [64,180]){
 await sharp(Buffer.from(crest)).resize(side).png().toFile(out+'/station-'+side+'.png')
}
const css=`
@font-face{font-family:Tall;src:url(../../public/fonts/head.woff2)}
@font-face{font-family:Mono;src:url(../../public/fonts/plex.woff2)}
@font-face{font-family:Wide;src:url(../../public/fonts/inter.woff2);font-weight:100 900}
@font-face{font-family:Cond;src:url(../../public/fonts/cond.woff2)}
@font-face{font-family:CJK;src:url(../../tools/fonts/NotoSansCJKsc-Black.otf);font-weight:900}
*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased}
html,body{height:100%;width:100%;overflow:hidden;color:#fff7e8}
body{font:900 28px/1 Wide,CJK;--red:#ff3a25}
.cut{clip-path:polygon(0 0,100% 0,100% calc(100% - 32px),calc(100% - 32px) 100%,0 100%)}
.frame{position:absolute;inset:0;background:linear-gradient(151deg,#eff0e7,#575b64 32%,#515561 54%,#cac7bd 99%)}
.button{
  position:absolute;inset:3px;padding-left:45px;display:flex;align-items:center;
  background:linear-gradient(174deg,#383c46 0%,#181a1f 50%,#0e1014 100%);gap:39px;
  box-shadow:inset 0 0 8px #fff3;color:#fff7e8
}
.button:after,.face:before,.loc:before{content:"";position:absolute;inset:0;z-index:1;
  background:repeating-linear-gradient(transparent 0 4px,#01020819 4px 5px);pointer-events:none}
.play.frame{background:#ff9a77}
.play .button{background:linear-gradient(105deg,#ff4629,#f32b16 52%,#d81a09);color:white}
.symbol{width:92px;height:96px;display:flex;justify-content:center;align-items:center;position:relative;z-index:2}
.symbol svg{filter:drop-shadow(0 5px 2px #0006)}
.symbol svg:first-child{color:inherit}
.button span{z-index:4;font:400 54px/1 Tall;letter-spacing:.047em;text-shadow:0 5px 3px #0004;white-space:nowrap;display:block}
.zh .button span{font:900 52px/1.04 CJK;letter-spacing:.042em}
.button small{font:500 22px/1 Mono;display:block;margin:0 0 14px 2px;color:#febb8e;letter-spacing:.12em;white-space:nowrap}
.play small{color:#fff1d6}
.button i{width:54px;height:16px;background:repeating-linear-gradient(-60deg,currentColor 0 8px,transparent 9px 15px);top:14px;right:17px;position:absolute;color:#ffffff63}
.button b{position:absolute;width:2px;height:90px;top:calc(50% - 45px);left:154px;background:#fbefe945}
.wall{position:absolute;inset:0;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(2,1fr);gap:10px;background:#0e0f13;padding:10px}
.face,.loc{overflow:hidden;position:relative;background:#17191c;isolation:isolate}
.face img,.loc img{width:100%;height:100%;object-fit:cover}
.face img{height:375px;object-position:50% 35%}
.face:after,.loc:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 2px #ffffff27,inset 0 0 23px #0009;
 background:linear-gradient(180deg,transparent 48%,#0a0a0d6b 61%,#0d0e12 75%)}
.tag{position:absolute;z-index:2;top:0;left:0;padding:12px 30px 10px 14px;text-align:center;clip-path:polygon(0 0,100% 0,calc(100% - 23px) 100%,0 100%);
 background:#09090deb;color:#fff4de;font:500 23px/1 Mono;letter-spacing:.08em}
.tag b{color:var(--ink);font-weight:inherit}
.face span,.loc span{position:absolute;left:24px;bottom:30px;z-index:3;white-space:nowrap;text-shadow:0 6px 6px #030405d9;font:400 57px/1 Tall;letter-spacing:.035em}
.zh .face span,.zh .loc span{font:900 56px/1.08 CJK;letter-spacing:.042em}
.face small,.loc small{white-space:nowrap;display:block;color:var(--ink);font:400 34px/1 Cond;letter-spacing:.005em;margin-top:14px}
.zh .face small,.zh .loc small{font:900 31px/1.15 CJK;letter-spacing:.06em}
.face i,.loc i{position:absolute;bottom:0;height:6px;left:0;width:26%;background:var(--ink);z-index:4}
.stops{grid-template-columns:repeat(3,1fr)}
.loc:after{background:linear-gradient(45deg,#050710d9,transparent 72%),linear-gradient(180deg,transparent 30%,#090809b3 77%,#0d0e12eb)}
.loc span{left:31px;bottom:33px}
.loc small{font:750 30px/1 Wide;letter-spacing:-.02em}
.loc i{width:13%}
`
const specimens=[
  [20,'木版套色','Woodblock print'],[30,'搪瓷玩具','Tin toy'],[50,'炭笔素描','Charcoal'],
  [88,'灯下皮影','Shadow puppet'],[115,'新艺术海报','Art Nouveau'],[129,'铜版排线','Engraving'],
  [156,'镶嵌彩窗','Stained glass'],[174,'水墨留白','Ink wash'],[200,'油画厚涂','Impasto'],
  [254,'黏土定格','Clay miniature'],[276,'复印拼贴','Gig poster'],[300,'像素都市','Pixel art']
]
const captions=[
 ['标准规则','Standard rules'],['第 5 回合再选一个技能','Second power on turn 5'],
 ['第 4、8、12 回合夜市开张','Night market on turns 4, 8, 12'],
 ['第 3、6、9 回合获赠随从','Free minion on turns 3, 6, 9'],
 ['每次升级都送法术','A spell with every upgrade'],['三连额外获得 2 金','2 extra Gold per Triple']
]
const keys=[
 ['play','开始游戏','PLAY NOW','WEBGL  2','play'],
 ['offline','离线下载','OFFLINE ZIP','WIN / MAC / LINUX','download'],
 ['trailer','实机宣传片','TRAILER','01:36   /   HD','replay'],
 ['manual','双语说明书','FIELD GUIDE','36 PP   /   PDF','book']
]
const browser=await chromium.launch({headless:true})
try{
 for (const [i,lang] of ['zh','en'].entries()){
  const path=out+'/'+lang+'-'
  const render=async(key,content,width,height,lossless=false)=>{
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
   const htmlFile=dir+'/proof.html'
   writeFileSync(htmlFile,'<!doctype html><html lang="'+lang+'"><meta charset=utf-8><style>'+css+'</style><body class="'+lang+'">'+content+'</body></html>')
   await page.goto(pathToFileURL(htmlFile).href)
   await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all(Array.from(document.images,image=>image.decode()))
    for(const e of document.querySelectorAll('span,small')){
     const r=e.getBoundingClientRect(),area=e.closest('.face,.loc,.button').getBoundingClientRect()
     if(r.right>area.right-8||r.bottom>area.bottom-8)throw Error('Overflow '+e.textContent+' by '+(r.right-area.right))
    }
   })
   let png
   // A busy software compositor may return its first capture before the
   // transparent layer is ready. Allow another paint in that case.
   for(let i=0;i<3;i++){
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    try{png=await page.screenshot({omitBackground:true});break}
    catch(e){if(i===2||!e.message.includes('captureScreenshot'))throw e}
   }
   await page.close()
   await sharp(png).webp(lossless?{lossless:true}:{quality:93,smartSubsample:true}).toFile(path+key+'.webp')
   console.log(lang,key)
  }
  for (const line of keys){
   const [key,,,small,logo]=line
   await render(key,`<div class="${key} frame cut"><div class="button cut"><div class="symbol">${icon(logo,84)}</div><b></b><span><small>${small}</small>${line[i+1]}</span><i></i></div></div>`,564,158,true)
  }
  const grid=specimens.map((row,k)=>{
   const id=row[0],type=units[id].tribe,band=tribes[type],code=String(id+1).padStart(3,'0')
   assert.equal(type,k<9?k:k+1)
   return `<div class="face" style="--ink:#${band[2]}"><img src="../../public/art/units/${String(id).padStart(3,'0')}.webp"><div class="tag"><b>U</b>–${code}</div><span>${band[i].toUpperCase()}<small>${row[i+1]}</small></span><i></i></div>`
  })
  await render('atlas','<div class="wall">'+grid.join('')+'</div>',2086,964)
  const locations=venues.map((v,k)=>{
   const image=shot('venue'+k).slice('.work/'.length)
   return `<div class="loc" style="--ink:#${v[6]}"><img src="../${image}"><div class="tag"><b>0${k+1}</b> / 06</div><span>${v[i].toUpperCase()}<small>${captions[k][i]}</small></span><i></i></div>`
  })
  await render('stops','<div class="wall stops">'+locations.join('')+'</div>',2086,814)
  for(const name of ['desk','spark','tiger','intro','merge','route']){
   const input=shot(name,dir+'/'+lang)
   const width=name==='desk'?1920:1200
   await sharp(input).resize(width).webp({quality:90,smartSubsample:true}).toFile(path+name+'.webp')
  }
  await sharp('dist/MidnightTavern_'+lang+'_4K.jpg').resize(1920).webp({quality:93,smartSubsample:true}).toFile(path+'cover.webp')
 }
}finally{await browser.close()}

// Portrait cutaways for the build notes. Keep the camera originals intact.
const act=manifest('.work/partners/raw/hands.json')
assert.equal(act.hash,coreSHA256,'Different foyer version in Night Partners')
assert.equal(act.width,1080)
for(const [name,id] of [['ask',580],['bind',770],['rescue',863]]){
 assert(id>=act.lo&&id<act.hi)
 await sharp('.work/partners/raw/'+String(id).padStart(4,'0')+'.png')
   .resize(648).webp({quality:92,smartSubsample:true}).toFile(out+'/'+name+'.webp')
}


// A closer look at the two rows of ventral cups in the shot beginning at five seconds.
const reach=manifest('.work/film/raw/owner.json')
assert.equal(reach.hash,coreSHA256)
assert(191>=reach.lo&&191<reach.hi)
await sharp('.work/film/raw/0191.png').extract({left:100,top:80,width:2150,height:1020})
 .resize(1720).webp({quality:94,smartSubsample:true}).toFile(out+'/suckers.webp')
