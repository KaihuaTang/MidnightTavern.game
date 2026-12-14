import './collection.css'
import {portrait,art} from '../assets.js'
import {catalog,heroes,units,spells} from '../logic/common.js'
import {words,tribes,venues} from '../data/glossary.js'
import {describe,lexicon} from '../data/text.js'
import {icon,coin} from './icons.js'
import {iconMark,hue as markHue} from '../scene/symbols.js'
import {collectionPrint} from './collectionPrint.js'
import {$,$$,btn,esc,zero} from './dom.js'

const sections={all:['全部','All'],h:['英雄','Heroes'],u:['随从','Minions'],s:['法术','Spells'],t:['衍生牌','Tokens']}
const typeOf=d=>d.token||d.kind==='s'&&!d.tier&&!d.price?'t':d.kind
const key=d=>d.kind+d.id
const serial=d=>d.kind.toUpperCase()+'-'+zero(d.id+1,3)
const find=id=>catalog[id[0]][Number(id.slice(1))]
const titles={h:['英雄','Hero'],u:['随从','Minion'],s:['法术','Spell'],t:['衍生牌','Token']}
const all=[...heroes,...units.filter(d=>!d.token),...spells.filter(d=>typeOf(d)==='s'),...units.filter(d=>d.token),...spells.filter(d=>typeOf(d)==='t')]
const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[‐‑–—]/g,'-')
const indexes=new Map()
const sources=new Map()
for(const d of all){
 const links=d.rules.filter(e=>['summon','hatch','spell'].includes(e.op)).map(e=>e.op==='spell'?spells[e.id]:units[e.id])
 for(const card of links){
  if(!sources.has(card))sources.set(card,[])
  sources.get(card).push(d)
 }
 const tags=new Set(lexicon(d))
 for(const rule of d.rules){
  const trigger={battlecry:'play',shield:'S',reborn:'R',ate:'eat',cast:'spell',next:'open'}[rule.when]
  if(trigger)tags.add(trigger)
  const extra={seer:'discover',echoDeath:'death',repeatPlay:'play',repeatOpen:'open',repeatEnd:'end',findCry:'play',scroll:'spell',echoSpell:'spell'}[rule.op]
  if(extra)tags.add(extra)
 }
 if(d.kind==='s')tags.add('spell')
 const text=fold([serial(d),serial(d).replace('-',''),...d.name,...(d.title||[]),...titles[typeOf(d)],
   ...[0,1].flatMap(l=>[describe(d,l),tribes[d.tribe]?.[l],...[...tags].map(k=>words[k][l]),d.kind==='s'&&!d.tier&&d.price?venues[2][l]:''])
 ].join(' '))
 const goldText=typeOf(d)==='u'?fold(describe(d,0,true)+' '+describe(d,1,true)):''
 indexes.set(d,{tags,links,text,goldText})
}
const pressed=b=>'aria-pressed="'+b+'"'
const label=s=>'aria-label="'+esc(s)+'" title="'+esc(s)+'"'
const initial=()=>({tab:'all',q:'',tier:'',tribe:'',word:'',favorites:false,gold:false})
const stats=(d,gold)=>{
 const m=gold?2:1
 return '<span class="lib-stats">'+(d.kind==='u'?icon('battle')+d.a*m+icon('heart')+d.h*m:
  d.kind==='h'?icon('heart')+'30'+icon('armor')+d.armor:d.price?coin(d.price):'')+'</span>'
}
const counts=Object.fromEntries(Object.keys(sections).map(id=>[id,id==='all'?all.length:all.filter(d=>typeOf(d)===id).length]))
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const texture=url=>'url(&quot;'+esc(new URL(url,document.baseURI).href)+'&quot;)'
const hue=d=>'#'+(tribes[d.tribe]?.[2]||(d.kind==='s'?'dbbfff':'ffcb88'))
const goldFor=(d,f)=>typeOf(d)==='u'&&f.gold
const markLabel=(k,l)=>'<strong style="color:'+(markHue[k]||'var(--paper)')+'">'+iconMark(k)+words[k][l]+'</strong>'
// Only decorate exact keyword labels. Keep all punctuation and values
// from the shared rules text, including changed gold effects.
function rules(d,l,gold){
 const names=new Map([...indexes.get(d).tags].map(k=>[words[k][l],k]))
 return describe(d,l,gold).split('\n').map(line=>line.split(' · ').map(part=>{
  const k=names.get(part)
  return k?markLabel(k,l):esc(part)
 }).join(' · ')).join('\n')
}
const makeImage=d=>'<img alt="" draggable="false" data-src="'+key(d)+'">'

export class Collection{
 constructor(a){this.a=a}
 get l(){return this.a.l}
 get compact(){
  const {W,H,narrow}=this.a.v
  return !narrow&&(W<=1100||H<=600)
 }
 t(zh,en){return this.l?en:zh}
 open(kind=null,id=null,gold=false){
  this.close()
  this.root=$('#modals')
  this.filters=initial()
  this.favs=new Set(Array.isArray(this.a.prefs.favorites)?this.a.prefs.favorites:[])
  this.stack=[]
  this.list=false
  this.direct=!!catalog[kind]?.[id]
  if(this.direct){
   const d=catalog[kind][id]
   this.filters.tab=typeOf(d)
   this.filters.gold=!!gold&&this.filters.tab==='u'
   this.card=d
  }
  this.render()
 }
 close(){
  this.observer?.disconnect()
  clearTimeout(this.delay)
  if(this.root)this.root.replaceChildren()
  this.root=this.card=this.jump=this.grid=this.active=this.returnTo=null
  this.scroll=0
  this.offsets=new Map()
  this.zoom=false
 }
 results(){
  const f=this.filters,terms=fold(f.q).trim().split(/\s+/)
  return all.filter(d=>{
   const {tags,text,goldText}=indexes.get(d)
   return (f.tab==='all'||typeOf(d)===f.tab)&&(!f.favorites||this.favs.has(key(d)))&&
    (!f.tier||String(d.tier)===f.tier)&&(!f.tribe||String(d.tribe)===f.tribe)&&
    (!f.word||tags.has(f.word))&&terms.every(term=>text.includes(term)||f.gold&&goldText.includes(term))
  })
 }
 language(){
  return btn('language',icon('language',22)+this.t('EN','中文'),'lang tool')
 }
 header(){
  const f=this.filters
  return '<header class="lib-head">'+btn('lib-back',icon('back'),'tool',null,label(this.t('返回','Back')))+
   '<h1>'+this.t('卡牌图鉴','Collection')+'</h1><nav>'+
   Object.entries(sections).map(([id,title])=>btn('lib-tab',title[this.l]+'<small>'+counts[id]+'</small>','',id,pressed(f.tab===id))).join('')+
   '</nav>'+this.language()+'</header>'
 }
 controls(){
  const f=this.filters,t=(z,e)=>this.t(z,e)
  const select=(name,title,options)=>'<label class="lib-select">'+
   '<select aria-label="'+title+'" data-filter="'+name+'"><option value="">'+title+'</option>'+
   Object.entries(options).map(([v,pair])=>'<option value="'+v+'" '+(v===f[name]?'selected':'')+'>'+pair[this.l]+'</option>').join('')+
   '</select>'+icon('down',16)+'</label>'
  const tier=this.compact||this.a.v.narrow?select('tier',t('全部星级','Any tier'),Object.fromEntries([1,2,3,4,5,6].map(n=>[n,[n+' 星','Tier '+n]]))):
   '<div class="lib-tier">'+[0,1,2,3,4,5,6].map(n=>btn('lib-tier',n?icon('star',15)+n:t('全部星级','Any tier'),'',n||'',pressed(f.tier===String(n||'')))).join('')+'</div>'
  const placeholder=this.compact?t('搜索','Search'):t('中英文名称、效果或编号','Name, effect or ID · 中 / EN')
  const tribe=tribes[f.tribe]
  return '<div class="lib-filters"><label class="lib-search">'+icon('search',22)+
   '<input type="search" autocomplete="off" spellcheck="false" aria-keyshortcuts="/" aria-label="'+placeholder+'" placeholder="'+placeholder+'" value="'+esc(f.q)+'"><kbd>/</kbd></label>'+
   tier+select('tribe',t('全部种族','All types'),tribes)+select('word',t('关键词','Keyword'),words)+
   btn('lib-gold',icon('spark',20)+t('金卡','Gold'),'lib-toggle','',pressed(f.gold)+' '+label(t('查看金色随从','Show gold minions')))+
   btn('lib-fav',icon('heart',19),'lib-toggle',null,pressed(f.favorites)+' '+label(t('只看收藏','Favorites only')))+
   btn('lib-reset',icon('roller',21),'lib-reset',null,label(t('重置筛选','Reset filters')))+
   '</div>'+(tribe?'<p class="lib-tip" style="--type:#'+tribe[2]+'"><b>'+tribe[this.l]+'</b>'+esc(tribe[3+this.l])+'</p>':'')
 }
 footer(){
  const t=(zh,en)=>this.t(zh,en)
  return '<footer class="lib-footer"><output aria-live="polite"></output>'+
   '<div class="lib-pages">'+btn('lib-page',icon('left'),'tool',-1,label(t('上一页','Previous page')))+
   '<label><b></b> / <span></span>'+icon('down',16)+'<select aria-label="'+t('跳转页码','Jump to page')+'"></select></label>'+
   btn('lib-page',icon('chevron'),'tool',1,label(t('下一页','Next page')))+'</div>'+
   '<div class="lib-view">'+btn('lib-view',icon('grid')+t('卡牌','Cards'),'',0,pressed(!this.list))+
   btn('lib-view',icon('list')+t('效果','Rules'),'',1,pressed(this.list))+'</div></footer>'
 }
 // Rules, costs and tags are always taken from the game definitions.
 info(d,gold){
  const l=this.l,hero=d.kind==='h',unit=d.kind==='u'
  const tag=hero?d.title[l]:unit?tribes[d.tribe][l]:typeOf(d)==='t'?titles.t[l]:!d.tier?venues[2][l]:titles.s[l]
  return '<span class="lib-name">'+esc(d.name[l])+'</span><span class="lib-line">'+
   (d.tier?icon('star')+d.tier:'')+'<b>'+esc(tag)+'</b>'+
   (hero?d.cost===-1?this.t('被动','Passive'):coin(d.cost):'')+stats(d,gold)+'</span>'+
   '<span class="lib-rule">'+esc(describe(d,l,gold))+'</span>'
 }
 tile(d){
  const gold=goldFor(d,this.filters)
  const cls='lib-tile lib-'+d.kind+(gold?' lib-gilt':'')
  const favorite=this.favs.has(key(d))
  const text=d.name[this.l]+' · '+serial(d)+(favorite?' · '+this.t('已收藏','Favorite'):'')
  return btn('lib-card',makeImage(d)+(this.list?'<span class="lib-row">'+this.info(d,gold)+'</span>':'')+
   (favorite?'<span class="lib-liked">'+icon('heart')+'</span>':''),
   cls,key(d),'style="--type:'+hue(d)+'" aria-label="'+esc(text)+'" tabindex="-1"')
 }
 // Only keep canvases around the viewport. The original images remain
 // available for zoom and offline inspection without touching the game's LRU.
 load(img,detail=false){
  const d=find(img.dataset.src),tile=img.parentElement
  const paint=()=>{
   if(!tile.isConnected||!detail&&this.list||$('canvas',tile))return
   const density=detail?2:clamp(this.grid.width*this.a.v.s*devicePixelRatio/300,1,1.65)
   const canvas=collectionPrint(d,this.l,goldFor(d,this.filters),img,density)
   canvas.setAttribute('aria-hidden','true')
   tile.append(canvas)
  }
  img.onload=paint
  if(!img.hasAttribute('src'))img.src=portrait(d.kind,d.id)
  else if(img.complete&&img.naturalWidth)paint()
 }
 wall(){
  const wall=$('.lib-wall',this.root),rows=this.results()
  this.observer?.disconnect()
  this.hideHint()
  $('output',this.root).innerHTML='<b>'+rows.length+'</b>'+this.t(' 张',rows.length===1?' card':' cards')
  const empty=this.filters.favorites&&!this.favs.size
  wall.innerHTML=rows.length?rows.map(d=>this.tile(d)).join(''):'<div class="lib-empty">'+icon(empty?'heart':'cards',56)+'<h2>'+
   (empty?this.t('点开卡牌，按爱心收藏','Open a card and tap the heart to save it'):this.t('没有符合条件的卡牌','No matching cards'))+
   '</h2>'+btn('lib-reset',this.t('重置筛选','Reset filters'),'ghost')+'</div>'
  this.layout(wall,rows)
  wall.onscroll=()=>{
   if(!wall.isConnected||this.grid?.wall!==wall)return
   this.syncPage()
   if(!this.active?.matches(':focus-visible'))this.hideHint()
  }
  this.observer=new IntersectionObserver(entries=>{
   for(const {target:tile,isIntersecting}of entries){
    const img=$('img',tile)
    if(!img.isConnected)continue
    if(isIntersecting)this.load(img)
    else{
     img.onload=null
     $('canvas',img.parentElement)?.remove()
    }
   }
  },{root:wall,rootMargin:'240px 0px'})
  for(const tile of $$('.lib-tile',wall))this.observer.observe(tile)
 }
 // Size a page in stage units, using whole cards in both orientations.
 // A single continuous wall still supports normal wheel and touch scrolling.
 layout(wall,rows){
  const {narrow}=this.a.v,compact=this.compact
  const w=wall.clientWidth-36,h=wall.clientHeight
  const gx=narrow?16:compact?24:22,gy=narrow?23:compact?28:22
  const ideal=narrow?(this.a.v.W<550?314:263):compact?323:218
  const cols=this.list?(narrow||compact?1:2):Math.max(2,Math.round((w+gx)/(ideal+gx)))
  const target=this.list?(narrow?277:compact?240:193):ideal*424/300
  const lines=Math.max(1,this.list?Math.floor(h/target):Math.round(h/(target+gy)))
  const unit=Math.floor(h/lines)
  const width=Math.floor(Math.min((w+gx)/cols-gx,this.list?w:(unit-gy)*300/424))
  const count=cols*lines,pages=Math.max(1,Math.ceil(rows.length/count)),pageH=lines*unit
  const blank=rows.length?(pages*lines-Math.ceil(rows.length/cols))*unit:0
  Object.assign(wall.style,{gridTemplateColumns:'repeat('+cols+','+width+'px)',gridAutoRows:(unit-gy)+'px',
   gap:gy+'px '+gx+'px',paddingTop:Math.ceil(gy/2)+'px',paddingBottom:(Math.floor(gy/2)+blank+h-pageH)+'px'})
  const select=$('.lib-pages select',this.root)
  select.innerHTML=Array.from({length:pages},(_,i)=>'<option value="'+i+'">'+(i+1)+' / '+pages+'</option>').join('')
  select.disabled=pages===1
  select.onchange=()=>this.page(Number(select.value))
  $('.lib-pages span',this.root).textContent=zero(pages)
  const prev=this.grid
  this.grid={wall,rows,width,cols,count,pages,pageH,unit}
  if(this.jump){
   this.scroll=Math.floor(Math.max(0,rows.indexOf(this.jump))/count)*pageH
   this.jump=null
  }else if(prev&&(prev.cols!==cols||prev.unit!==unit))this.scroll=Math.floor(Math.round(this.scroll/prev.unit)*prev.cols/cols)*unit
  wall.scrollTop=this.scroll
  this.syncPage()
 }
 syncPage(){
  const g=this.grid
  const n=clamp(Math.round(g.wall.scrollTop/g.pageH),0,g.pages-1)
  if(g.page===n)return
  g.page=n
  $('.lib-pages b',this.root).textContent=zero(n+1)
  $('.lib-pages select',this.root).value=String(n)
  const [prev,next]=$$('.lib-pages button',this.root)
  prev.disabled=n===0
  next.disabled=n===g.pages-1
  const selected=g.wall.querySelector('.lib-tile:focus-visible')
  this.rove(selected||g.wall.children[n*g.count])
 }
 rove(tile){
  if(!tile?.matches('.lib-tile'))return
  const old=$('.lib-tile[tabindex="0"]',this.root)
  if(old)old.tabIndex=-1
  tile.tabIndex=0
 }
 page(n){
  const g=this.grid
  g.wall.scrollTop=clamp(n,0,g.pages-1)*g.pageH
  this.syncPage()
 }
 detail(){
  const d=this.card,l=this.l,t=(z,e)=>this.t(z,e),hero=d.kind==='h',unit=typeOf(d)==='u'
  const {tags,links}=indexes.get(d),origin=sources.get(d)||[],f=this.filters
  const lore=this.a.lore?.[d.kind]?.[d.id]?.[l]
  const favorite=this.favs.has(key(d))
  const related=(rows,title)=>!rows.length?'':'<section class="lib-links"><h3>'+title+'</h3>'+rows.map(c=>btn('lib-link',
   '<img src="'+portrait(c.kind,c.id)+'" alt="">'+esc(c.name[l])+icon('chevron',16),'',key(c))).join('')+'</section>'
  const effect=gold=>{
   const line=unit?icon(gold?'spark':'cards',21)+(gold?t('金卡','Gold'):t('普通','Regular'))+stats(d,gold):
    hero?'<img alt="" class="sigil" src="'+portrait('p',d.id)+'"><b>'+esc(d.title[l])+'</b>'+(d.cost===-1?t('被动','Passive'):coin(d.cost)):
    d.kind==='s'&&d.price?coin(d.price)+t('购买价格','Purchase price'):t('效果','Effect')
   return '<section class="lib-effect'+(gold?' lib-gold':'')+'"><h3>'+line+'</h3>'+
    '<p>'+rules(d,l,gold)+'</p></section>'
  }
  const ref=new Set(tags)
  if(unit)ref.add('triple')
  const category=[titles[d.kind][l],d.tier?icon('star',18)+d.tier:'',tribes[d.tribe]?.[l],typeOf(d)==='t'?titles.t[l]:
    d.kind==='s'&&!d.tier?venues[2][l]:''].filter(Boolean).map(x=>'<span>'+x+'</span>').join('')
  const cards=this.pool(),index=cards.indexOf(d)
  const position=index<0?'':zero(index+1,3)+' / '+zero(cards.length,3)
  return '<header class="lib-head">'+btn('lib-back',icon('back')+t('返回','Back'),'ghost')+
   btn('lib-index',icon('grid',21)+t('图鉴','Collection'),'ghost')+
   '<div class="lib-position">'+position+'</div>'+this.language()+btn('lib-exit',icon('close'),'tool',null,label(t('关闭图鉴','Close collection')))+'</header>'+
   '<div class="lib-spread">'+this.step(-1)+
   '<div class="lib-print">'+btn('lib-zoom',makeImage(d),'lib-art'+(unit&&f.gold?' lib-gilt':''),null,label(t('欣赏原画','View artwork')))+
    '<div>'+btn('lib-zoom',icon('fullscreen',20)+t('欣赏原画','View artwork'),'lib-caption')+
    (unit?btn('lib-foil',icon('spark',21)+t('金卡','Gold'),'lib-caption',null,pressed(f.gold)):'')+'</div></div>'+
   '<article class="lib-copy scroll lib-'+d.kind+'"><div class="lib-meta">'+serial(d)+category+
   (hero||d.token?stats(d,false):'')+'<div class="stretch"></div>'+
   btn('lib-heart',icon('heart',23),'tool',null,pressed(favorite)+' '+label(favorite?t('取消收藏','Remove favorite'):t('收藏','Favorite')))+'</div>'+
   '<h2 aria-live="polite">'+esc(d.name[l])+'</h2><div class="lib-alias" lang="'+(l?'zh-Hans':'en')+'">'+esc(d.name[1-l])+'</div>'+
   effect(unit&&f.gold)+(unit?effect(!f.gold):'')+
   related(links,t('生成','Creates'))+related(origin,t('来源','Created by'))+
   (lore?'<blockquote>'+esc(lore)+'</blockquote>':'')+
   (ref.size?'<dl>'+[...ref].map(k=>'<div><dt>'+markLabel(k,l)+'</dt><dd>'+words[k][l+2]+'</dd></div>').join('')+'</dl>':'')+
   '</article>'+this.step(1)+'</div>'
 }
 pool(){
  if(this.stack.length)return all.filter(d=>typeOf(d)===typeOf(this.card))
  // A favorite can be removed while viewing it. Keep its position until
  // the next turn so left and right still visit the nearest matches.
  const cards=this.results()
  if(!cards.includes(this.card)){
   const index=all.indexOf(this.card)
   const next=cards.findIndex(d=>all.indexOf(d)>index)
   cards.splice(next<0?cards.length:next,0,this.card)
  }
  return cards
 }
 step(dir){
  return btn('lib-step',icon(dir===1?'chevron':'left',28),'tool lib-turn',dir,label(dir===1?this.t('下一张','Next'):this.t('上一张','Previous')))
 }
 render(){
  if(!this.root)return
  const old=$('.lib-copy, .lib-wall',this.root)
  const offset=old?.scrollTop||0
  if(old?.classList.contains('lib-wall')){
   this.scroll=offset
   if(this.card)this.grid={cols:this.grid.cols,unit:this.grid.unit}
  }
  if(old?.dataset.card)this.offsets.set(old.dataset.card,offset)
  const input=$('input',this.root)
  const selection=input&&input===document.activeElement?[input.selectionStart,input.selectionEnd]:null
  const current=document.activeElement
  let focus=current?.closest('.lib')&&current.matches(':focus-visible')?current.dataset:null
  if(this.card&&focus?.act==='lib-card')this.returnTo={...focus}
  if(!this.card&&this.returnTo){focus=this.returnTo;this.returnTo=null}
  this.observer?.disconnect()
  this.hideHint()
  const d=this.card
  const bg=d?portrait(d.kind,d.id):art('iron-door')
  const h=this.a.v.h
  this.root.innerHTML='<div role="dialog" aria-modal="true" aria-label="'+this.t('图鉴','Collection')+'" class="lib'+(this.compact?' lib-small':'')+(d?' lib-detail':'')+'" style="--img:'+Math.round((h-250)*.7)+'px;--portrait:'+Math.round(h*.241)+'px;--scene:'+texture(bg)+';--type:'+(d?hue(d):'inherit')+'">'+
   (this.zoom?'<div class="lib-zoom">'+this.step(-1)+btn('lib-zoom','<img src="'+bg+'" alt="'+esc(d.name[this.l])+'">','lib-full')+this.step(1)+btn('lib-zoom',icon('close',30),'tool lib-dismiss',null,label(this.t('返回','Back')))+'</div>':
    d?this.detail():this.header()+this.controls()+'<div class="lib-wall scroll'+(this.list?' lib-list':'')+'"></div>'+this.footer()+'<aside class="lib-hint" hidden></aside>')+'</div>'
  if(d){
   const copy=$('.lib-copy',this.root)
   if(copy){
    copy.dataset.card=key(d)
    copy.scrollTop=this.offsets.get(key(d))||0
    this.load($('.lib-art img',this.root),true)
   }
   if(this.pool().length<2)for(const turn of $$('.lib-turn',this.root))turn.disabled=true
  }else{
   this.wall()
   $('input',this.root).oninput=e=>{this.filters.q=e.target.value;this.scroll=0;this.wall()}
   for(const select of $$('select[data-filter]',this.root))select.onchange=()=>{
    const name=select.dataset.filter,f=this.filters
    f[name]=select.value
    if(name==='tier'&&f.tier&&f.tab==='h')f.tab='u'
    if(name==='tribe'&&f.tribe&&['h','s'].includes(f.tab))f.tab='u'
    this.resetScroll()
   }
  }
  this.wire()
  if(selection){
   const field=$('input',this.root)
   field.focus({preventScroll:true})
   field.setSelectionRange(...selection)
  }else if(focus){
   const same=focus.act?'[data-act="'+focus.act+'"]'+(focus.id!=null?'[data-id="'+focus.id+'"]':''):focus.filter?'[data-filter="'+focus.filter+'"]':null
   const el=(same&&$(same,this.root))||$('button:enabled',this.root)
   if(el?.matches('.lib-tile'))this.rove(el)
   el?.focus({preventScroll:true})
  }
 }
 hideHint(){
  clearTimeout(this.delay)
  const hint=$('.lib-hint',this.root)
  if(hint)hint.hidden=true
  if(this.active){
   this.active.classList.remove('is-lit')
   this.active=null
  }
 }
 highlight(tile,keyboard=false){
  if(tile===this.active)return
  this.hideHint()
  if(!tile)return
  this.active=tile
  tile.classList.add('is-lit')
  if(this.list||this.card)return
  this.delay=setTimeout(()=>{
   const hint=$('.lib-hint',this.root),d=find(tile.dataset.id)
   const {w,h,s}=this.a.v,b=tile.getBoundingClientRect()
   hint.classList.toggle('lib-h',d.kind==='h')
   hint.innerHTML=this.info(d,goldFor(d,this.filters))
   hint.hidden=false
   const width=hint.offsetWidth,height=hint.offsetHeight
   let x=b.right/s+22,y=(b.top+b.bottom)/s/2-height/2
   if(x+width>w-14)x=b.left/s-width-22
   if(x<14){
    x=(w-width)/2
    y=b.bottom/s+height+36<h?b.bottom/s+22:b.top/s-height-22
   }
   hint.style.left=x+'px'
   hint.style.top=clamp(y,14,h-height-14)+'px'
   hint.style.setProperty('--type',hue(d))
  },keyboard?0:270)
 }
 wire(){
  const el=$('.lib',this.root)
  el.onpointermove=e=>{
   if(e.pointerType!=='mouse')return
   const tile=e.target.closest('.lib-tile,.lib-art')
   this.highlight(tile)
   if(!tile||this.a.prefs.quiet||this.list&&!this.card)return
   const b=tile.getBoundingClientRect()
   tile.style.setProperty('--x',(e.clientX-b.left)/b.width-.5)
   tile.style.setProperty('--y',(e.clientY-b.top)/b.height-.5)
  }
  el.onpointerleave=()=>this.hideHint()
  el.onfocusin=e=>{
   if(e.target.matches('.lib-tile:focus-visible'))this.highlight(e.target,true)
   else this.hideHint()
  }
  // Horizontal touch gestures turn pages or prints. Leave vertical
  // movement to the browser, including kinetic scrolling on mobile.
  let start,swiped=false
  el.onclick=e=>{
   if(swiped&&e.detail)e.stopPropagation()
   swiped=false
  }
  el.onpointerdown=e=>{
   swiped=false
   if(e.pointerType==='touch'&&e.isPrimary&&e.target.closest('.lib-wall,.lib-art,.lib-full,.lib-copy'))
    start={x:e.clientX,y:e.clientY,id:e.pointerId}
  }
  el.onpointercancel=()=>{start=null}
  el.onpointerup=e=>{
   if(!start||start.id!==e.pointerId)return
   const dx=start.x-e.clientX,dy=start.y-e.clientY
   start=null
   if(Math.abs(dx)<Math.max(40,Math.abs(dy)*1.65))return
   // Suppress the synthetic tap generated after a touch swipe.
   swiped=true
   if(this.card)this.action('lib-step',Math.sign(dx))
   else this.page(this.grid.page+Math.sign(dx))
  }
 }
 resetScroll(){
  $('.lib-wall',this.root).scrollTop=0
  this.render()
 }
 back(){
  if(this.zoom)this.zoom=false
  else if(this.stack.length)this.card=this.stack.pop()
  else if(this.direct||!this.card)return this.a.closeModal()
  else this.card=null
  this.render()
 }
 action(act,id){
  const f=this.filters
  switch(act){
   case 'lib-back':return this.back()
   case 'lib-exit':return this.a.closeModal()
   case 'lib-index':
    if(this.direct||this.stack.length){
     if(!this.results().includes(this.card))this.filters={...initial(),tab:typeOf(this.card)}
     this.jump=this.card
    }
    this.card=null;this.stack=[];this.direct=false;break
   case 'lib-card':this.offsets.clear();this.card=find(id);break
   case 'lib-zoom':this.zoom=!this.zoom;break
   case 'lib-link':if(this.stack.at(-1)===find(id))return this.back()
    this.stack.push(this.card);this.card=find(id);break
   case 'lib-step':{
    const pool=this.pool()
    const i=pool.indexOf(this.card)
    if(pool.length<2)return
    this.card=pool[(i+Number(id)+pool.length)%pool.length]
    break
   }
   case 'lib-heart':{
    const k=key(this.card)
    if(this.favs.has(k))this.favs.delete(k)
    else this.favs.add(k)
    this.a.prefs.favorites=[...this.favs]
    this.a.preferences()
    break
   }
   case 'lib-page':return this.page(this.grid.page+Number(id))
   case 'lib-view':
    this.jump=this.grid.rows[Math.round(this.grid.wall.scrollTop/this.grid.unit)*this.grid.cols]
    this.list=!!Number(id);break
   case 'lib-tab':Object.assign(f,{tab:id,tier:'',tribe:'',word:'',gold:false});return this.resetScroll()
   case 'lib-tier':f.tier=id;if(id&&f.tab==='h')f.tab='u';return this.resetScroll()
   case 'lib-fav':f.favorites=!f.favorites;return this.resetScroll()
   case 'lib-gold':f.gold=!f.gold;f.tab='u';return this.resetScroll()
   case 'lib-foil':f.gold=!f.gold;break
   case 'lib-reset':this.filters=initial();return this.resetScroll()
  }
  this.render()
 }
 key(e){
  if(!this.root||e.isComposing)return false
  const editing=e.target?.matches?.('input')
  if(e.key==='Escape'){
   if(editing&&e.target.value){e.target.value='';this.filters.q='';this.scroll=0;this.wall()}
   else this.back()
  }else if(this.card&&['ArrowLeft','ArrowRight'].includes(e.key))this.action('lib-step',e.key==='ArrowLeft'?-1:1)
  else if(e.key==='Tab'){
   const items=$$('button:enabled:not([tabindex="-1"]),input,select:enabled',this.root),first=items[0],last=items.at(-1)
   if(!this.root.contains(e.target)||e.shiftKey&&e.target===first||!e.shiftKey&&e.target===last)(e.shiftKey?last:first).focus()
   else return false
  }else if(!this.card&&e.key==='/'&&!editing)$('input',this.root).focus()
  else if(!this.card&&!editing&&!e.target.matches('select')){
   const g=this.grid
   const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-g.cols,ArrowDown:g.cols}[e.key]
   const page={PageUp:g.page-1,PageDown:g.page+1,Home:0,End:g.pages-1}[e.key]
   if(page!=null)this.page(page)
   else if(!dir||!e.target.matches('.lib-tile'))return false
   if(e.target.matches('.lib-tile')){
    const i=page!=null?g.page*g.count:g.rows.indexOf(find(e.target.dataset.id))+dir
    const next=g.wall.children[clamp(i,0,g.rows.length-1)]
    this.rove(next)
    next.focus({preventScroll:true})
    next.scrollIntoView({block:'nearest'})
   }
  }else return false
  e.preventDefault()
  return true
 }
}
