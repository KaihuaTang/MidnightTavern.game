// Build the optional film companion. No game bundles, saves or media change.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {stationCrest} from '../../src/ui/landing.js'
import {icon} from '../../src/ui/icons.js'
import * as G from '../../src/logic/game.js'
import {describe} from '../../src/data/text.js'
import {packAll} from './practice.mjs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const path='tools/seat/',stage='.work/seat/',dist='dist/MidnightTavern_PlayTheTurn.html'
const read=f=>readFileSync(f,'utf8')
const data=(b,mime)=>'data:'+mime+';base64,'+b.toString('base64')
const cases=packAll()
const icons=Object.fromEntries('language info book download cards arrow next left close check help shine heart up star armor trophy eye time replay settings hand shop battle chevron history plus minus back'.split(' ').map(k=>[k,icon(k,20)]))
icons.brand=stationCrest(40)
const deck={}
const lead=cases.map(c=>'h'+c.hero)
const keys=new Set(lead)
for(const c of cases){
 keys.add('h'+c.facing)
 for(const d of c.options){
   keys.add(d.card)
   d.formation.forEach(t=>keys.add(t.key))
 }
 for(const zone of ['board','hand','offers','market'])c[zone].forEach(t=>keys.add(t.key))
}
for(const id of keys){
  const kind=id[0],idx=+id.slice(1),d=G.def({kind,id:idx})
  const src='public/art/'+({u:'units',h:'heroes',s:'spells'})[kind]+'/'+String(idx).padStart(3,'0')+'.webp'
  const detail=[0,1].map(l=>describe(d,l,false))
  const title=kind==='u'?G.tribes[d.tribe].slice(0,2):kind==='h'?d.title:['酒馆法术','Tavern spell']
  deck[id]={name:d.name,title,detail,up:kind==='u'?[0,1].map(l=>describe(d,l,true)):undefined,a:d.a,h:d.h,
       tier:d.tier,cost:d.cost??d.price,art:data(lead.includes(id)?readFileSync(src):await sharp(src).resize({width:330}).webp({quality:86,effort:5}).toBuffer(),'image/webp')}
}
const heroArt={}
for(const c of cases){
 heroArt[c.v]=data(await sharp('public/art/vista-'+c.v+'.webp').resize({width:1150}).webp({quality:83,effort:5}).toBuffer(),'image/webp')
}
const noClose=s=>s.replaceAll('<','\\u003c')
const ctx=noClose(JSON.stringify({cases,icons,deck,heroArt}))
const app=read(path+'app.js'),css=read(path+'hand.css')
assert(!app.includes('</script>'))
const glyph=[...new Set((app+css+ctx+'零时酒馆接过这一手手册版权作者与来源').match(/[\u3000-\u9fff\uFF00-\uffef\u2000-\u20FF]/gu))].sort().join('')
mkdirSync(stage,{recursive:true})
const py=['.venv/bin/pyftsubset','../.venv/bin/pyftsubset'].find(existsSync)||'pyftsubset'
if(!existsSync(stage+'chars')||read(stage+'chars')!==glyph||!existsSync(stage+'book.woff2')){
 writeFileSync(stage+'proof',glyph)
 for(const [name,src,...args] of [
 ['black','tools/fonts/NotoSansCJKsc-Black.otf'],
 ['book','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','--font-number=2']]){
    execFileSync(py,[src,...args,'--flavor=woff2','--no-hinting','--layout-features=','--text-file='+stage+'proof','--output-file='+stage+name+'.woff2'])
 }
 writeFileSync(stage+'chars',glyph)
}
const fonts=[['big','head','400'],['body','inter','200 900'],['small','plex','400'],['han','book','400'],['han','black','800']].map(([n,f,w])=>{
 const buf=readFileSync((n==='han'?stage:'public/fonts/')+f+'.woff2')
 return `@font-face{font-family:${n};font-weight:${w};font-display:swap;src:url(${data(buf,'font/woff2')}) format("woff2")}`
}).join('')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const notes=['attribution.md','ringfall.md','head.txt','inter.txt','plex.txt','noto-demo.txt','noto.txt'].map(f=>esc(read('docs/licenses/'+f))).join('\n\n')
const html=`<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'">
<title>零时酒馆 · 接过这一手 / Midnight Tavern · Play the Turn</title>
<style>${fonts}${css}</style></head><body><div id="app"></div>
<div id="live" role="status" aria-live="polite"></div><dialog></dialog><template id="notices"><pre>${notes}</pre></template>
<script type="application/json" id="table">${ctx}</script>
<script>${app}</script></body></html>`
writeFileSync(dist,html)
console.log(dist,Buffer.byteLength(html),keys.size+' portraits',glyph.length+' glyphs',cases.reduce((n,c)=>n+2+c.options.length,0)+' files')

