import {room,rail,pressed,label} from './reference.js'
import {print,mountPrints} from './referencePrint.js'
import './records.css'
import {art,portrait} from '../assets.js'
import {heroes,units,venues,rivals,tribes} from '../logic/game.js'
import {focal} from '../data/focal.js'
import {levels} from './landing.js'
import {$,$$,btn,call,zero} from './dom.js'
import {icon} from './icons.js'

const scene=id=>'url('+art('vista-'+id)+')'
const rank=p=>'<b class="rec-rank '+(p.place===1?'warm':p.place<=4?'cold':'')+'">#'+p.place+'</b>'
const photo=id=>'<img draggable="false" alt="" style="--focal:'+focal[id]+'%" src="'+portrait('h',id)+'">'
function stamp(when){
 const d=new Date(when)
 return d.getFullYear()+'.'+zero(d.getMonth()+1)+'.'+zero(d.getDate())+'  '+zero(d.getHours())+':'+zero(d.getMinutes())
}

const total=(n,noun)=>n+' '+noun+(n===1?'':'s')

export class Records{
 constructor(a){this.a=a}
 get l(){return this.a.l}
 t=(z,e)=>this.l?e:z
 open(id=null){
  this.root=$('#modals')
  this.origin=document.activeElement
  this.listMode(id?.[0]==='t')
  if(id)this.select(id)
  this.render()
 }
 listMode(tutorial){
  this.tutorial=tutorial
  this.rows=this.a.ar.list(tutorial)
  this.listTop=this.detailTop=0
  this.replaysOnly=false
  this.summary=this.g=this.returnFocus=null
 }
 select(id){
  this.summary=this.rows.find(r=>r.id===id)
  if(!this.summary)return
  this.g=this.a.ar.load(id)
  this.seat=this.detailTop=0
  this.turn=(this.g?.players[0].round??1)-1
 }
 close(){
  this.root?.replaceChildren()
  this.root=this.rows=this.summary=this.g=null
  if(this.origin?.isConnected)this.origin.focus({preventScroll:true})
  this.origin=null
 }
 header(){
  const {t,l}=this
  const title=t('战绩与回放','Match history')
  const index=this.summary?(this.tutorial?t('教学','Tutorial'):t('对局','Match')):'LOG'
  const modes=this.summary?'':[t('常规对局','Games'),t('教学','Tutorial')].map((v,i)=>
   btn('rec-mode',v,'',i,pressed(this.tutorial===!!i))).join('')
  const file=this.summary?(this.g?btn('rec-download',icon('download',21)+t('导出对局','Export game'),'ghost'):''):
   this.rows.length?btn('readSave',icon('upload',21)+t('导入存档','Import save'),'ghost'):''
  return rail(l,'rec-back',title,index,modes,file)
 }
 history(){
  const {t,rows}=this,n=rows.length
  if(!n)return '<div class="rec-blank"><div><h2>'+t('还没有战绩','No matches yet')+'</h2><p>'+
    (this.tutorial?t('完成教学对局后，可以在这里回看。','Finish a tutorial game to see its replay here.'):
     t('完成一局后，就能在这里查看排名，回放每一场战斗。','Finish a game to see the standings and replay every battle here.'))+'</p>'+
    call('readSave',t('导入存档','Import save'),'compact')+'</div></div>'
  const places=rows.map(s=>s.players[0].place)
  const data=[[t('对局数','Games'),n],[t('夺冠','First place'),places.filter(v=>v===1).length],
    [t('前四率','Top 4 rate'),Math.round(100*places.filter(v=>v<=4).length/n)+'%'],
    [t('平均排名','Avg. place'),(places.reduce((x,y)=>x+y,0)/n).toFixed(2)]]
  const games=this.replaysOnly?rows.filter(s=>s.available):rows
  const body=games.length?games.map(s=>this.entry(s)).join(''):
    '<div class="rec-none">'+t('这些对局只保留了战报。','Only results remain for these games.')+
    btn('rec-filter',t('查看全部','Show all'),'ghost')+'</div>'
  return '<div class="rec-metrics" style="--pass:url('+art('tales/pass')+')">'+data.map(([title,v])=>
    '<div><strong>'+v+'</strong>'+title+'</div>').join('')+'</div>'+
    '<div class="rec-caption"><h2>'+t('最近对局','Recent games')+'</h2>'+
    '<span>'+t('最多保留 60 条战绩和 16 场回放','Up to 60 results and 16 replays')+'</span>'+
    btn('rec-filter','<i>'+icon('check',17)+'</i>'+t('只看有回放的对局','Replays only'),'rec-filter',null,pressed(this.replaysOnly))+'</div>'+
    '<div class="rec-list scroll">'+body+'</div>'
 }
 entry(s){
  const p=s.players[0],{t,l}=this
  return btn('rec-open',rank(p)+photo(p.hero)+'<span><b>'+heroes[p.hero].name[l]+'</b><time>'+stamp(s.when)+'</time></span>'+
    '<span class="rec-venue">'+venues[s.venue][l]+'<small>'+levels[s.difficulty][l]+'</small></span>'+
    '<span class="rec-length">'+t(s.round+' 回合',total(s.round,'turn'))+'</span>'+
    '<span class="rec-kind">'+(s.available?icon('replay',24)+t('回放','Replay'):icon('list',24)+t('战报','Results'))+'</span>'+icon('chevron',21),
    'rec-entry'+(s.available?'':' expired'),s.id,'style="--place:'+scene(s.venue)+'"')
 }
 nick(p){return p.i?rivals[p.nick][this.l]:this.t('你','You')}
 standings(){
  const {t}=this
  return '<section class="rec-table"><h2>'+icon('trophy')+t('最终排名','Standings')+'<small>'+t('选择英雄查看详情','Select a hero for details')+'</small></h2>'+
   '<div class="rec-row rec-label"><span>#</span><span>'+t('英雄','Hero')+'</span><span>'+t('星级','Tier')+'</span><span>'+t('胜 / 平 / 负','W / D / L')+'</span><span>'+t('伤害','Damage')+'</span></div>'+
   this.summary.players.slice().sort((a,b)=>a.place-b.place).map(p=>{
    const st=p.stats
    return btn('rec-seat',rank(p)+'<span class="rec-name">'+photo(p.hero)+'<span>'+heroes[p.hero].name[this.l]+
     '<small class="'+(!p.i?'warm':'')+'">'+this.nick(p)+'</small></span></span><span>'+icon('star',16)+p.tier+'</span><span>'+
     st.wins+' / '+st.ties+' / '+st.losses+'</span><span>'+st.damage+'</span>','rec-row',p.i,pressed(this.seat===p.i))
   }).join('')+'</section>'
 }
 battle(m,i){
  const side=j=>{
   const q=m.input.sides[j]
   return '<span class="rec-side">'+photo(q.hero)+'<span>'+heroes[q.hero].name[this.l]+'<small>'+
    (m.ids[j]<0?this.t('幻影','Ghost'):this.nick(q))+'</small></span>'+(m.winner===j?icon('trophy',21):'')+'</span>'
  }
  return btn('rec-watch',side(0)+'<strong>'+(m.winner===-1?this.t('平','Draw'):'VS')+'</strong>'+side(1)+
   '<span class="rec-play">'+icon('play',18)+this.t('观看','Watch')+'</span>','rec-duel'+(m.ids.includes(0)?' rec-you':''),i)
 }
 outcome(round){
  const {t}=this
  const m=round.clashes.find(c=>c.ids.includes(0))
  const result=!m?'':m.winner===-1?'draw':m.ids[m.winner]===0?'win':'loss'
  const text={win:t('胜','Win'),loss:t('负','Loss'),draw:t('平','Draw')}
  return {result,text:text[result]}
 }
 turnButton(round,j){
  const {result,text}=this.outcome(round)
  const title=this.t('第 '+round.round+' 回合','Turn '+round.round)+(result?' · '+text:'')
  return btn('rec-turn',round.round,result,j,pressed(j===this.turn)+' '+label(title))
 }
 results(){
  const {t}=this,p=this.summary.players[this.seat],s=p.stats
  const values=[[t('买入','Bought'),s.bought],[t('卖出','Sold'),s.sold],
    [t('发现','Discovers'),s.discover],[t('最高攻击','Peak ATK'),s.peak]]
  const style='--hero:url('+portrait('h',p.hero)+');--focal:'+focal[p.hero]+'%'
  return '<section class="rec-unavailable" style="'+style+'"><div>'+
    '<h2>'+icon('history',25)+t('仅保留战报','Results only')+'</h2>'+
    '<p>'+t('本局回放已不可用。选择英雄查看对局数据。','This replay is unavailable. Select a hero to see their stats.')+'</p>'+
    '<h3>'+heroes[p.hero].name[this.l]+'</h3></div>'+
    '<dl>'+values.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></section>'
 }
 picker(){
  const {t,g}=this
  if(!g)return this.results()
  const r=g.tape[this.turn],last=g.tape.length-1
  const {result,text}=this.outcome(r)
  const score=result?'<b class="'+result+'">'+t('你','You')+' · '+text+'</b>':''
  const step=(by,title)=>btn('rec-step',icon(by<0?'left':'chevron',22),'ghost',by,label(title)+(g.tape[this.turn+by]?'':' disabled'))
  return '<section class="rec-picker"><h2>'+icon('replay')+t('战斗回放','Battle replays')+'<span class="stretch"></span>'+
    '<span class="rec-now" aria-live="polite">'+score+t('第 '+r.round+' 回合','Turn '+r.round)+'<small> / '+g.tape.length+'</small></span></h2>'+
    '<div class="rec-controls">'+step(-1,t('上一回合','Previous turn'))+'<div class="rec-turns scroll-x">'+
    g.tape.map((c,j)=>this.turnButton(c,j)).join('')+'</div>'+step(1,t('下一回合','Next turn'))+'</div>'+
    '<div class="rec-pairs">'+r.clashes.map((m,i)=>this.battle(m,i)).join('')+'</div>'+
    '<div class="rec-jump">'+btn('rec-jump',icon('history',20)+t('我的最后一战','My last battle'),'',g.players[0].round-1)+
    btn('rec-jump',t('决赛','Final turn')+icon('next',18),'',last)+'</div></section>'
 }
 board(){
  const {t}=this,p=this.summary.players[this.seat],s=p.stats
  const cards=this.g?.scout[this.seat].board
  return '<section class="rec-board">'+btn('rec-hero',photo(p.hero),'',p.hero,label(heroes[p.hero].name[this.l]))+
   '<div><h2>'+this.nick(p)+' · '+(cards?t('最终阵容','Final board'):t('对局数据','Stats'))+'</h2><p>'+
   t('三连 '+s.triple+'　法术 '+s.spells+'　刷新 '+s.rolled,total(s.triple,'triple')+' · '+total(s.spells,'spell')+' · '+total(s.rolled,'roll'))+'</p></div>'+
   (cards?'<div class="rec-units">'+(cards.length?cards.map((c,j)=>btn('rec-unit',print(c.id,c.gold)+
    '<span class="rec-stats">'+c.a+' / '+c.h+'</span>',c.gold?'rec-gold':'',j,label(units[c.id].name[this.l]+' · '+c.a+' / '+c.h))).join(''):t('阵容为空','Empty board'))+'</div>':'')+'</section>'
 }
 detail(){
  const s=this.summary,l=this.l
  return '<div class="rec-detail scroll"><div class="rec-banner">'+rank(s.players[0])+'<h2>'+venues[s.venue][l]+'</h2>'+
   '<span>'+levels[s.difficulty][l]+'</span><time>'+stamp(s.when)+'</time><span class="stretch"></span>'+
   '<div>'+s.tribes.map(i=>'<b style="--type:#'+tribes[i][2]+'">'+tribes[i][l]+'</b>').join('')+'</div></div>'+
   '<div class="rec-grid">'+this.picker()+this.standings()+this.board()+'</div></div>'
 }
 render(turnOnly=false){
  if(!this.root)return
  const {summary:s,root}=this
  const focus=this.returnFocus||document.activeElement?.dataset
  this.returnFocus=null
  // Scrub turns without repainting the seven final cards, and keep a
  // tapped number still as long as it fits in the visible part of the strip.
  const strip=turnOnly?$('.rec-turns',root):null
  const left=strip?.scrollLeft
  if(strip){
   $('.rec-picker',root).outerHTML=this.picker()
  }else{
   const sceneKey=s?'vista-'+s.venue:this.rows.length?'foyer/concourse':'tales/read'
   root.innerHTML=room('records'+(!this.rows.length?' rec-empty':''),this.t('战绩与回放','Match history'),
     this.header()+(s?this.detail():this.history()),sceneKey)
   if(this.g)mountPrints(root,this.l,this.g.scout[this.seat].board)
  }
  const area=$('.records .scroll',root)
  if(area){
   const prop=s?'detailTop':'listTop'
   area.scrollTop=this[prop]
   area.onscroll=()=>{if(area.isConnected)this[prop]=area.scrollTop}
  }
  const turns=$('.rec-turns',root)
  if(turns){
   const selected=turns.children[this.turn]
   const x=selected.offsetLeft,w=selected.offsetWidth
   turns.scrollLeft=strip&&x>=left&&x+w<=left+turns.clientWidth?left:x+(w-turns.clientWidth)/2
  }
  const previous=focus&&$$('button:enabled',root).find(b=>b.dataset.act===focus.act&&b.dataset.id===focus.id)
  const next=previous||$('.rec-turns [aria-pressed=true],.rec-table [aria-pressed=true],.ref-rail [aria-pressed=true]',root)
  next?.focus({preventScroll:true})
 }
 action(act,id,button){
  const a=this.a
  const area=$('.records .scroll',this.root)
  if(area)this[this.summary?'detailTop':'listTop']=area.scrollTop
  switch(act){
   case 'rec-back':
    if(!this.summary)return a.closeModal()
    this.returnFocus={act:'rec-open',id:this.summary.id}
    this.summary=this.g=null
    break
   case 'rec-mode':this.listMode(!!Number(id));this.returnFocus={act,id:String(id)};break
   case 'rec-filter':this.replaysOnly=!this.replaysOnly;this.listTop=0;break
   case 'rec-open':this.select(id);break
   case 'rec-seat':this.seat=Number(id);break
   case 'rec-jump':case 'rec-turn':this.turn=Number(id);break
   case 'rec-step':if(this.g.tape[this.turn+Number(id)])this.turn+=Number(id);break
   case 'rec-download':return a.download(this.g)
   case 'rec-watch':
    this.returnFocus={act,id}
    return a.watchReplay(this.g,this.turn,Number(id))
   case 'rec-hero':
    this.returnFocus={act,id}
    return a.openLibrary('h',Number(id))
   case 'rec-unit':{
    this.returnFocus={act,id}
    const c=this.g.scout[this.seat].board[Number(id)]
    return a.openLibrary('u',c.id,c.gold)
   }
   default:return
  }
  if(act==='rec-turn'||act==='rec-step'&&!button)this.returnFocus={act:'rec-turn',id:String(this.turn)}
  this.render(['rec-step','rec-turn','rec-jump'].includes(act))
  if(act==='rec-seat')$(this.g?'.rec-board':'.rec-unavailable',this.root).scrollIntoView({block:'nearest'})
  if(!button&&['rec-step','rec-turn'].includes(act))$('.rec-picker',this.root)?.scrollIntoView({block:'nearest'})
 }
 key(e){
  if(!this.root||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return false
  const act=e.target?.dataset?.act
  if(e.key==='Escape'){
   if(!e.repeat)this.action('rec-back')
  }else if(['ArrowLeft','ArrowRight'].includes(e.key)){
   if(this.g)this.action('rec-step',e.key==='ArrowLeft'?-1:1)
   else if(act==='rec-mode')this.action('rec-mode',this.tutorial?0:1)
   else return false
  }else if(['ArrowDown','ArrowUp'].includes(e.key)&&['rec-mode','rec-open','rec-watch','rec-seat'].includes(act)){
   const items=$$('[data-act="'+(act==='rec-mode'?'rec-open':act)+'"]',this.root)
   if(!items.length)return false
   const current=items.indexOf(e.target),step=e.key==='ArrowDown'?1:-1
   const next=current<0?(step<0?items.length-1:0):current+step
   items[next]?.focus()
  }else if(this.g&&['Home','End'].includes(e.key))this.action('rec-turn',e.key==='Home'?0:this.g.tape.length-1)
  else if(e.key==='Tab'){
   const buttons=$$('button:enabled',this.root),first=buttons[0],last=buttons.at(-1)
   if(!this.root.contains(e.target)||e.target===(e.shiftKey?first:last))(e.shiftKey?last:first).focus()
   else return false
  }else return false
  e.preventDefault()
  return true
 }
}
