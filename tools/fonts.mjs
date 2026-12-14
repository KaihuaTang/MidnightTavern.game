import {copyFileSync,existsSync,readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const families={plex:['ibm-plex-mono','500'],cond:['barlow-condensed','700'],head:['anton','400'],inter:['inter','wght']}
mkdirSync('docs/licenses',{recursive:true})
mkdirSync('public/fonts',{recursive:true})
mkdirSync('.work',{recursive:true})
for(const [key,[family,w]] of Object.entries(families)){
 const base='node_modules/@fontsource'+(key==='inter'?'-variable':'')+'/'+family
 copyFileSync(base+'/files/'+family+'-latin-'+w+'-normal.woff2','public/fonts/'+key+'.woff2')
 copyFileSync(base+'/LICENSE','docs/licenses/'+key+'.txt')
}
copyFileSync('node_modules/three/LICENSE','docs/licenses/three.txt')
copyFileSync('tools/fonts/OFL.txt','docs/licenses/noto-demo.txt')
if(existsSync('/usr/share/doc/fonts-noto-cjk/copyright'))copyFileSync('/usr/share/doc/fonts-noto-cjk/copyright','docs/licenses/noto.txt')
const src=readdirSync('src',{recursive:true}).filter(k=>/\.(js|css|html)$/.test(k)).map(k=>readFileSync('src/'+k,'utf8')).join('')
const glyph=[...new Set((src+'世界零时酒馆战斗淘汰结束返回主菜单中文简体设置语言一二三四五六七八九十对局重试继续英雄技能金币刷新升级卡牌图鉴竞技战术对手回合读档存档退出牌库手册联赛失败胜利第名攻击生命星级护甲召唤战吼全屏法术·（）。，！？”“「」『』在线离线当前时间零·，、！？『』《》［］；：～…—＋－→※×︙…').match(/[\u3000-\u9fff\uFF00-\uffef\u2000-\u20FF]/gu))].sort().join('')
const list='.work/glyphs'
if(!existsSync(list)||readFileSync(list,'utf8')!==glyph||!existsSync('public/fonts/black.woff2')){
 writeFileSync('.work/subset-input.txt',glyph)
 const py=['.venv/bin/pyftsubset','../.venv/bin/pyftsubset'].find(existsSync)||'pyftsubset'
 for(const [key,f,...args] of [
 ['regular','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','--font-number=2'],
 ['bold','/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc','--font-number=2'],
 ['black','tools/fonts/NotoSansCJKsc-Black.otf']]){
  execFileSync(py,[f,...args,'--flavor=woff2','--no-hinting','--layout-features=','--text-file=.work/subset-input.txt','--output-file=public/fonts/'+key+'.woff2'])
 }
 writeFileSync(list,glyph)
}
console.log('Embedded '+glyph.length+' CJK glyphs × 3 weights')

