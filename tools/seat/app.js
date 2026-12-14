'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 const {cases,icons:I,deck,heroArt}=JSON.parse($('#table').textContent)
 const dialog=$('dialog'),root=$('#app')
 const first=/^#[1-6]$/.test(location.hash)?Number(location.hash.slice(1))-1:0
 let l=Number(new URLSearchParams(location.search).get('lang')==='en'),v=first,c=cases[first],zone='board',selected=-1,previous=Array(6).fill(-1),opened=null,last=null
 const lang=(a,b)=>l?b:a
 const z=s=>String(s).padStart(2,'0')
 const tr=(cn,en)=>lang(cn,en)
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
 const act=(name,txt,cls='',extra='')=>`<button type="button" data-a="${name}" class="${cls}" ${extra}>${txt}</button>`
 const pic=(key,cls='')=>`<img draggable="false" class="${cls}" alt="" src="${deck[key].art}">`
 const flag=(x,code)=>`<span class="${code}">${I[code]}${x}</span>`
 const health=(o=c)=>flag(o.hp,'heart')+(o.armor?flag(o.armor,'armor'):'')
 const resource=()=>`<div class="resources">${health()}${flag(c.gold,'shine')}${flag(c.tier,'star')}</div>`
 const name=d=>(d.gold?tr('金色','Gold '):'')+deck[d.key].name[l]
 const resolved=()=>previous[v]>=0
 const signed=n=>n>0?'+'+n:String(n).replace('-','−')
 const money=n=>n<0?tr('被动','Passive'):n+tr(' 金',' Gold')
 const strength=d=>d.key[0]==='u'?`<span class="numbers"><b>${d.a??deck[d.key].a}</b><b>${d.h??deck[d.key].h}</b></span>`:`<span class="price">${money(deck[d.key].cost)}</span>`
 const turn=n=>l?'Turn '+n:'第 '+n+' 回合'
 const thumb=(d,i,from=zone)=>act('card:'+from+':'+i,
   pic(d.key)+strength(d)+(d.gold?'<i>★</i>':''),
   'mini'+(d.gold?' gold':''),'aria-label="'+esc(name(d))+'" title="'+esc(name(d))+'"')
 const lineup=(list,from)=>`<div class="lineup">${list.map((d,i)=>thumb(d,i,from)).join('')}</div>`
 const group=()=>Object.entries({
    board:tr('场上','Board'),hand:tr('手牌','Hand'),offers:tr('酒馆','Shop'),market:tr('夜市','Market')
 }).filter(([k])=>c[k].length)
 function bench(){
   return `<nav class="zones" aria-label="${tr('查看卡牌','Browse cards')}">${group().map(([k,n])=>act('zone:'+k,n+' <small>'+c[k].length+'</small>',k===zone?'chosen':'','aria-pressed="'+(k===zone)+'"')).join('')}</nav>
   ${lineup(c[zone],zone)}
   <div class="help-caption">${I.eye}${tr('点小卡或选项旁的 i 查看效果','Select a card or an info icon to read its effects')}</div>`
 }
 function head(){
  const progress=previous.filter(k=>k!==-1).length
  return `<header>
    <div class="brand">${I.brand}<span>NIGHT LINE<small>MIDNIGHT TAVERN</small></span></div>
    <h1>${tr('接过这一手','PLAY THE TURN')}</h1>
    <div class="actions"><span class="status">${I.cards} ${progress} / 6</span>
     ${act('help',I.help+'<span>'+tr('玩法与导入','How to play')+'</span>','faint','aria-label="'+tr('玩法与导入','How to play')+'"')}
     ${act('language',I.language+tr('EN','中文'),'faint')}
    </div></header>
   <nav class="stations" aria-label="${tr('六个回合','Six challenges')}">
   ${cases.map((s,j)=>act('station:'+j,`<span class="serial">${z(j+1)}</span><span class="topic">${s.topic[l]}</span>${previous[j]>=0?I.check:''}`,v===j?'current':'',v===j?'aria-current="page"':'')).join('')}</nav>`
 }
 function left(){
  const hero='h'+c.hero
  return `<section class="ticket"><div class="wide">
   <img class="view" alt="" src="${heroArt[v]}">
   <div class="hero-art">${pic(hero)}</div>
   <div class="legend">
     <div class="id">MT–79 &nbsp; / &nbsp; ${c.seed}</div>
     <h2>${c.table[l]}</h2>
     <div class="round">${turn(c.turn)}<i></i>${c.table[l+2]}</div>
     <div class="portrait-info">
      ${act('hero:'+c.hero,deck[hero].name[l]+I.info,'host')}
      ${resource()}
     </div>
   </div></div>
   <div class="tray">${bench()}</div>
   <div class="files">
    ${act('file:before',I.download+tr('接手本回合','Take this seat'),'primary')}
    ${act('file:replay',I.history+tr('原局回放','Original replay'),'secondary')}
   </div>
   <div class="save-note">${tr('在游戏的「设置 → 导入」读取下载的文件。接手前，请先导出原有的常规局。','Load the file in Settings → Import. Export your existing regular save before taking a seat.')}</div>
   <div class="tear"><i></i> ${tr('对手','RIVAL')} &nbsp;·&nbsp; ${deck['h'+c.facing].name[l]}</div>
  </section>`
 }
 function question(){
  const done=resolved()
  return `<section class="task"><div class="kicker"><i></i> ${tr('实战推演','MATCH LAB')} &nbsp; / &nbsp; ${z(v+1)} &nbsp; — &nbsp; 06</div>
    <h2 id="heading" tabindex="-1">${c.title[l]}</h2><p class="brief">${c.brief[l]}</p>
    <div class="aim">${I.battle}<b>${c.aim[l]}</b></div>
    <div class="choice-list">${c.options.map((o,j)=>'<div class="choice-row">'+act('pick:'+j,`<span class="letter">${'ABC'[j]}</span>${pic(o.card)}<strong>${o.label[l]}</strong>${done?'<span class="score">'+value(o)+'</span>':I.chevron}`,'choice'+(done&&c.winner===j?' correct':'')+(selected===j?' selected':'')+(done&&previous[v]===j?' initial':''),done?'aria-pressed="'+(j===selected)+'"':'' )+act('ability:'+j,I.info,'ability','aria-label="'+esc(deck[o.card].name[l])+tr('效果',' details')+'" title="'+esc(deck[o.card].name[l])+'"')+'</div>').join('')}</div>
    ${done?answer():`<div class="hint-bar">${act('hint',I.eye+tr('看提示','Hint'))}<span>${tr('选 A、B 或 C 查看结算','Choose A, B or C for the outcome')}</span></div>`}
    </section>`
 }
 function value(o){
   if(c.metric==='damage')return o.damage===0?tr('平局','Draw'):signed(o.damage)
   return c.metric==='permanent'?'+'+o.score:String(o.score)
 }
 function outcome(o){
   const n=o.damage
   return n===0?tr('平局','Draw'):n>0?tr('胜利 · 打出 '+n+' 点','Win · '+n+' dealt'):tr('落败 · 受到 '+(-n)+' 点','Loss · '+(-n)+' taken')
 }

 function answer(){
   const opt=c.options[selected],pass=c.winner===previous[v],chosen=previous[v]
   const note={attack:['面具精攻击','Fiends’ Attack'],health:['全队生命','Team Health'],permanent:['永久攻击','Permanent Attack'],damage:['英雄伤害','Hero damage']}[c.metric]
   return `<div class="solution" id="answer" tabindex="-1">
     <div class="ruling"><strong>${pass?I.trophy+tr('预判正确','Good call'):tr('首选','Your pick')+' '+('ABC'[chosen])+' &nbsp; / &nbsp; '+tr('目标解','Best line')+' '+('ABC'[c.winner])}</strong>
     <span>${note[l]}${c.metric==='damage'?tr(' · 正数为打出',' · positive for dealt'):''}</span></div>
     <p>${c.why[l]}</p>
     <div class="record">
       <b>${'ABC'[selected]} &nbsp; ${outcome(opt)}</b>
       <span>${opt.attacks} ${tr('次攻击','attacks')}</span>
       ${act('route',tr('逐步操作','Show moves')+I.chevron)}
     </div>
     ${c.foot?'<p class="foot">'+c.foot[l]+'</p>':''}
     <div class="out-links">
      ${act('file:'+selected,I.download+tr('开战存档 ','Play line ')+'ABC'[selected],'secondary')}
      ${act('next',(previous.every(p=>p>=0)?tr('查看成绩','Results'):tr('下一题','Next'))+I.arrow,'primary')}
     </div>
     </div>`
 }
 function render(focus='',center=false){
   document.documentElement.lang=tr('zh-Hans','en')
   document.title=tr('接过这一手 · 零时酒馆','Play the Turn · Midnight Tavern')
   root.style.setProperty('--accent','#'+c.table[6])
   root.innerHTML=`<div class="paper"><div class="bg" style="background-image:url(${heroArt[v]})"></div>
    ${head()}<main>${left()}${question()}</main><footer>
    ${act('credits',tr('零时酒馆  /  制作与许可','MIDNIGHT TAVERN  /  CREDITS'))}
    ${act('results',I.trophy+tr('练习记录','Scorecard'))}
    <span>MT–79 &nbsp; / &nbsp; 3.1</span></footer></div>`
   if(focus)$(focus)?.focus({preventScroll:true})
   if(center){
      const tabs=$('.stations'),el=tabs.querySelector('.current')
      tabs.scrollLeft=el.offsetLeft-(tabs.clientWidth-el.clientWidth)/2
   }
 }
 function open(title,body,kind=''){
   if(!dialog.open)last=document.activeElement
   dialog.setAttribute('aria-label',title)
   dialog.className=kind;dialog.innerHTML=`<div class="d-head"><h2>${title}</h2>${act('close',I.close,'close','aria-label="'+tr('关闭','Close')+'"')}</div><div class="d-body">${body}</div>`
   document.body.classList.add('dialog-active')
   if(!dialog.open)dialog.showModal()
   dialog.scrollTop=0;dialog.querySelector('button.close').focus({preventScroll:true})
 }
 function info(d){
   const def=deck[d.key],hero=d.key[0]==='h'
   open(name(d),`<section class="detail">
     <div class="large-card ${d.gold?'gold':''}">${pic(d.key)}${strength(d)}</div>
     <div><strong>${def.tier?flag(def.tier,'star')+' · ':''}${def.title[l]}</strong>
      <p>${esc((d.gold&&def.up?def.up:def.detail)[l])}</p>
      ${d.key[0]==='s'?'<p class="notice">'+tr('标价是购买费用，施放免费。','Spells cost Gold to buy and are free to cast.')+'</p>':''}
      ${!hero&&d.k?`<div class="tags">${[...d.k].map(w=>({T:['嘲讽','Taunt'],S:['护盾','Shield'],D:['连击','Double Strike'],X:['横扫','Cleave'],R:['复生','Reborn'],V:['剧毒','Venom']})[w]?.[l]).filter(Boolean).join(' · ')}</div>`:''}</div>
    </section>`,'card-modal')
 }
 function route(){
   const opt=c.options[selected]
   open(tr('操作顺序','Play by play')+' / '+'ABC'[selected],`<p>${opt.label[l]}</p>
     <div class="sequence">${lineup(opt.formation,'formation')}</div>
     <p class="notice">${tr('上方是开战前的阵容。位置从左到右数。右栏是每步结束时的金币。','Final board before combat. Count slots from the left. The last column shows your remaining Gold.')}</p>
     <ol class="steps">${opt.steps.map((s,j)=>`<li><small>${z(j+1)}</small><strong>${esc(s.names[l])}</strong> ${flag(s.balance,'shine')}</li>`).join('')}</ol>
     ${act('file:'+selected,I.download+tr('下载开战存档','Download this position'),'primary full')}`)
 }
 function file(kind){
   const o=kind==='before'?c.before:kind==='replay'?c.replay:c.options[+kind].saved
   const title=kind==='before'?tr('接手本回合','Take this seat'):kind==='replay'?tr('原局回放','Original replay'):tr('开战存档 ','Play line ')+'ABC'[+kind]
   const importText=tr('下载后打开《零时酒馆》3.1，选「设置 → 单局存档 → 导入」，选择这份 JSON 文件。','Download this JSON file, then open Midnight Tavern 3.1. Choose Settings → Single match → Import and select the file.')
   open(title,`<div class="file-cover">${pic('h'+c.hero)}<div><b>${c.table[l]}</b><span>${kind==='replay'?c.seed:turn(c.turn)}</span></div></div>
    <p>${importText}</p>
    <p class="notice">${kind==='replay'?tr('这份已结束的比赛会进入战绩与回放。点击第 '+c.turn+' 回合即可对照宣传片的原局。当前对局会保留。','Completed matches go to History. Select turn '+c.turn+' to compare with the original game behind the film. Your active save is kept.'):
       tr('先在游戏设置中导出你正在玩的常规局。导入练习存档并确认后，它会替换当前常规局。','First export your ongoing regular match in Settings. Confirming this import will replace that save.')+' '+(kind==='before'?tr('你将从本回合招募的开头接手。','You take over at the beginning of recruiting.'):tr('导入后直接点「开战」可以复盘，也可以继续调整。','Enter combat immediately to reproduce this line, or keep recruiting.'))}</p>
    <code>${o.filename}</code>${act('save:'+kind,I.download+tr('保存 JSON 存档','Save JSON file'),'primary full')}`)
 }
 function download(kind){
   const file=kind==='before'?c.before:kind==='replay'?c.replay:c.options[+kind].saved
   const url=URL.createObjectURL(new Blob([file.text],{type:'application/json'}))
   const a=document.createElement('a')
   a.href=url;a.download=file.filename
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),20000)
   $('#live').textContent=file.filename
   dialog.close()
 }

 function help(){
  open(tr('接过这一手','Play the Turn'),`<h3>${tr('六张车票，六个关键回合','Six tickets, six decisive turns')}</h3>
  <p>${tr('六场电脑实战拍成了《零时酒馆》的宣传片。每题都取自其中一场，停在你可以接手的地方。','The trailer follows six real matches between computer players. Each challenge freezes one match at the point where you can take over.')}</p>
  <p>${tr('点击英雄、小卡或选项旁的 i 查看效果。法术标价是买价，从手里施放免费。选 A、B 或 C，再对照三套操作。只记录第一次选择，关掉或刷新练习册就清空。','Tap the hero, a card or an info icon to read an ability. Spell prices are purchase costs. Casting from hand is free. Choose A, B or C, then compare all three lines. Your first pick counts. Close or refresh this page to clear it.')}</p>
  <p>${tr('每个分支由游戏实际结算。同样的对手、抽取顺序和行动能重现这一结果。换一个对局，答案可能就不同了。','Each branch was played through the game engine. Results depend on the opponents, draws and exact play order. The best move can change with the match.')}</p>
  <h3>${tr('要自己打？','Play it yourself')}</h3>
  <p>${tr('下载起手、开战前存档或整场回放。在游戏里先导出当前常规局，再到设置中导入 JSON。练习册本身不会改动存档。','Download a turn, a combat-ready position or a complete replay. Export your active regular match before importing a JSON through Settings. This page never writes to the game.')}</p>`)
 }
 function results(){
   const tried=previous.filter(k=>k>=0).length,won=cases.filter((s,j)=>previous[j]===s.winner).length
   open(tr('练习记录','Scorecard'),`<div class="total">${won} / ${tried}<span>${tr('首选命中','correct first picks')}</span></div>
    ${cases.map((q,j)=>act('station:'+j,pic('h'+q.hero)+'<b>'+q.title[l]+'</b><span>'+((previous[j]===-1)?I.chevron:previous[j]===q.winner?I.check:'ABC'[previous[j]]+' → '+'ABC'[q.winner])+'</span>','result')).join('')}
    <p class="notice">${tr('首次选择计分。刷新练习册即可重新开始。','First picks count. Reload the page to start over.')}</p>`)
 }
 const focus=a=>'[data-a="'+a+'"]'
 function go(j){
   if(dialog.open)dialog.close()
   c=cases[v=j];zone='board';selected=previous[j]
   render('#heading',true)
   window.scrollTo(0,0)
 }
 function run(cmd){
   const [key,id,index]=cmd.split(':')
   switch(key){
   case 'station':return go(+id)
   case 'next':{
     const n=Array.from({length:6},(_,i)=>(v+1+i)%6).find(i=>previous[i]<0)
     return n===undefined?results():go(n)
   }
   case 'language':l=1-l;return render(focus(cmd),true)
   case 'zone':zone=id;$('.tray').innerHTML=bench();return $(focus(cmd)).focus({preventScroll:true})
   case 'hero':return info({key:'h'+id})
   case 'ability':{
      const key=c.options[+id].card
      return info([...c.board,...c.hand,...c.market,...c.offers].find(d=>d.key===key)||{key})
   }
   case 'card':{
     const isDetail=id==='formation'
     info((isDetail?c.options[selected].formation:c[id])[+index])
     if(isDetail){
       dialog.querySelector('.d-body').insertAdjacentHTML('beforeend',act('route',I.back+tr('操作顺序','Back to moves'),'secondary full'))
     }
     return
   }
   case 'results':return results()
   case 'hint':return open(tr('提示','Hint'),'<p>'+c.tip[l]+'</p>')
   case 'pick':{
      const first=!resolved()
      if(first)previous[v]=+id
      selected=+id
      const task=$('.task')
      task.outerHTML=question()
      $('.status').innerHTML=I.cards+' '+previous.filter(q=>q>=0).length+' / 6'
      if(first)$('.stations .current').insertAdjacentHTML('beforeend',I.check)
      const n=first?$('#answer'):$(focus(cmd))
      n.focus({preventScroll:true})
      const el=$('#answer')
      if(el.getBoundingClientRect().bottom>innerHeight-12)el.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion)').matches?'instant':'smooth'})
      return
   }
   case 'file':return file(id)
   case 'save':return download(id)
   case 'route':return route()
   case 'close':return dialog.close()
   case 'help':return help()
   case 'credits':
      open(tr('制作与许可','Credits & licenses'),'<p>Play the Turn · MT-79 · CC BY-SA 3.0</p>','notes')
      dialog.querySelector('.d-body').append($('#notices').content.cloneNode(true))
   }
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('button[data-a]')
   if(a)return run(a.dataset.a)
   if(e.target===dialog&&dialog.open){
     const r=dialog.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
   }
 })
 document.addEventListener('keydown',e=>{
   if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
   const k='abc'.indexOf(e.key.toLowerCase())
   if(k!==-1)run('pick:'+k)
   else if(['ArrowRight','ArrowLeft'].includes(e.key))go((v+(e.key==='ArrowRight'?1:5))%6)
 })
 dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-active');if(last?.isConnected)last.focus({preventScroll:true});last=null})
 render('',true)
})()

