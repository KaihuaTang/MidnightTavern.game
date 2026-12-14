// Station 79. Print the game masthead and the same platform emblem that
// leads into the story. The two distinct paintings leave different safe areas.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {stationCrest,logotype} from '../../src/ui/landing.js'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const dir='.work/posters'
mkdirSync(dir,{recursive:true})
mkdirSync('dist',{recursive:true})
const css=`
@font-face{font-family:Tall;src:url(../../public/fonts/head.woff2)}
@font-face{font-family:Mono;src:url(../../public/fonts/plex.woff2)}
@font-face{font-family:Source;src:url(../../tools/fonts/NotoSansCJKsc-Black.otf);font-weight:900}
@font-face{font-family:Cond;src:url(../../public/fonts/cond.woff2)}
*{margin:0;padding:0;box-sizing:border-box;-webkit-font-smoothing:antialiased}
html,body{height:100%;width:100%;overflow:hidden;background:#08090c}
body{position:relative;color:#fff8e9;font:900 36px Source;--red:#ff3926}
.back,.wash{width:100%;height:100%;position:absolute;object-fit:cover}
.wash{background:linear-gradient(90deg,#07080b4f,transparent 36%),linear-gradient(transparent 79%,#0304052b)}
.ident{position:absolute;left:4.4%;top:41%;transform:translateY(-22%);filter:drop-shadow(0 13px 26px #080206ac)}
.terminal-title{font:900 258px/1 Source;display:block;letter-spacing:-.024em;white-space:nowrap}
.terminal-title em{font-style:normal;display:inline-block;transform:scaleY(1.04)}
.terminal-title em+em{color:var(--red)}
.terminal-title small{display:flex;gap:34px;align-items:center;font:400 73px/1 Tall;letter-spacing:.231em;margin:55px 4px 0 12px}
.terminal-title small i,.slash{height:28px;display:block;background:repeating-linear-gradient(117deg,var(--red) 0 14px,transparent 14px 29px);flex:1}
.en:not(.portrait) .terminal-title{font:400 216px/1.03 Tall;letter-spacing:.01em}
.en:not(.portrait) .terminal-title em{display:block}
.en:not(.portrait) .terminal-title small{position:absolute;bottom:0;left:651px;width:287px;margin:0;display:flex;flex-direction:column-reverse;gap:39px;align-items:stretch;font:900 57px/1.13 Source;letter-spacing:.025em}
.en:not(.portrait) .terminal-title small i{flex:none;height:43px}
.banner{margin-bottom:45px;color:#f8f2e9;display:flex;align-items:center;gap:33px;font:500 35px/1 Mono;letter-spacing:.17em}
.banner:before{content:"";width:83px;height:8px;background:var(--red)}
.banner b{font-weight:normal;color:#8b8989}
.station{display:flex;align-items:center;position:absolute;left:4.8%;top:7.4%;font:400 56px/1 Tall;letter-spacing:.13em;gap:30px}
.station small{font:500 25px/1 Mono;letter-spacing:.135em;display:block;margin-top:21px}
.sentence{display:flex;align-items:center;gap:30px;position:absolute;bottom:8.3%;left:4.86%;filter:drop-shadow(0 6px 9px #000)}
.sentence strong{font:900 45px/1.08 Source;letter-spacing:.18em}
.sentence em{color:var(--red);font-style:normal}
.en .sentence strong{font:400 51px/1 Cond;letter-spacing:.15em}
.slash{width:73px;flex:none}
.portrait .ident{left:50%;top:auto;bottom:7.8%;transform:translateX(-50%)}
.portrait .banner{display:none}
.portrait .terminal-title{font-size:350px}
.portrait .terminal-title small{font:400 84px/1 Tall;letter-spacing:.35em}
.portrait .station{display:none}
.portrait .sentence{left:50%;transform:translateX(-50%);white-space:nowrap;bottom:3.8%}
.portrait .sentence .slash{display:none}
.portrait .sentence strong{font-size:46px}
.portrait .wash{background:linear-gradient(transparent 72%,#00000026 84%,#070707 97%)}
.portrait.en .terminal-title{font:400 220px/1.1 Tall;letter-spacing:.02em}
.portrait.en .terminal-title em+em{margin-left:39px}
.portrait.en .terminal-title small{font:900 76px/1 Source;letter-spacing:.43em;margin:46px 0 0 0;justify-content:center;width:100%}
.portrait.en .terminal-title small i,.portrait.en .terminal-title small:before{content:"";flex:none;display:block;width:250px;height:23px;background:repeating-linear-gradient(117deg,var(--red) 0 14px,transparent 14px 29px)}
.portrait.en .sentence strong{font-size:55px}
`
const browser=await chromium.launch({args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--force-color-profile=srgb']})
try{
 for(const portrait of [false,true])for(const en of [false,true]){
   const viewport=portrait?{width:2160,height:3840}:{width:3840,height:2160}
   const page=await browser.newPage({viewport,offline:true})
   const name='MidnightTavern_'+(en?'en':'zh')+(portrait?'_Vertical':'')+'_4K'
   const file=dir+'/'+name+'.html'
   const html='<!doctype html><html lang="'+(en?'en':'zh-CN')+'"><meta charset="utf-8"><style>'+css+'</style><body class="'+(portrait?'portrait ':'')+(en?'en':'zh')+'">'+
     '<img alt="" class="back" src="../../art/source/terminal/host/night'+(portrait?'tall':'wide')+'.png"><div class="wash"></div>'+
     '<div class="station">'+stationCrest(127)+'<div>NIGHT LINE<small>TICKET OFFICE　//　79</small></div></div>'+
     '<div class="ident"><div class="banner">STATION 79 <b>/</b> 00:00</div>'+logotype(en)+'</div>'+
     '<div class="sentence"><div class="slash"></div><strong>'+(en?'EIGHT SEATS <em> // </em> ONE WINNER':'八人入席<em>　／　</em>一人留座')+'</strong></div></body></html>'
   writeFileSync(file,html)
   await page.goto(pathToFileURL(file).href)
   const bounds=await page.evaluate(async()=>{
     await document.fonts.ready
     await Promise.all(Array.from(document.images).map(e=>e.decode()))
     return Array.from(document.querySelectorAll('.ident,.station,.sentence,.terminal-title small')).map(e=>e.getBoundingClientRect().toJSON())
   })
   for(const b of bounds)assert(b.x>=0&&b.right<=viewport.width&&b.y>=0&&b.bottom<=viewport.height)
   const raster=await page.screenshot({type:'png'})
   await page.close()
   const out=await sharp(raster).jpeg({quality:96,mozjpeg:true,chromaSubsampling:'4:4:4'}).toFile('dist/'+name+'.jpg')
   if(!portrait&&!en)await sharp(raster).resize(1280).webp({quality:91}).toFile('docs/cover.webp')
   console.log(name,out.width,out.height,out.size)
 }
}finally{await browser.close()}

