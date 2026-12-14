import './panels.css'
import {art,portrait,backKey} from '../assets.js'
import {tribes,words,venues,rivals,heroes,spells,units,order,worth,tribe,damageCap,def} from '../logic/game.js'
import {icon,coin} from './icons.js'
import {btn,call,esc,keyBtn,hint,zero,$,$$,tribeRow} from './dom.js'
import {rulesText} from './peek.js'
import {headline,names} from '../scene/director.js'
import {timecode} from './fight.js'
import {health,av,starTier} from './arena.js'
import {placeText} from './end.js'
import {levels} from './landing.js'
export const managed=new Set(['settings','credits','rules','venue','scout','ahead','tribes','openLog','swapMatch','resumeLesson','saveFile','confirmProgress','restartStory'])
const primary=(act,label,id)=>call(act,label,'compact',id)
const tertiary=(act,ic,label,id)=>btn(act,icon(ic,21)+label,'ghost',id)
const heading=(a,label,subtitle='')=>'<header class="side-title"><div><span class="service-name">MIDNIGHT &nbsp;/&nbsp; 79</span><h2>'+esc(label)+'</h2></div><p>'+subtitle+'</p><span class="stretch"></span>'+
 btn('language',a.l?'中文':'EN','tool lang')+keyBtn('close','close',a.tr('关闭','Close'))+'</header>'
const panel=(a,title,body,cls='',subtitle='')=>'<div class="side-scrim"><section role="dialog" aria-modal="true" aria-label="'+esc(title)+'" class="side-panel panel-'+cls+'">'+heading(a,title,subtitle)+'<div class="side-body scroll">'+body+'</div></section></div>'
const active=(val,q)=>val===q?' selected':''
function scenes(a){
 const l=a.l,t=(x,y)=>a.tr(x,y)
 const tiles=venues.map((v,i)=>btn('chooseVenue',
  '<div class="window"><img class="local-view" alt="" src="'+art('vista-'+i)+'"><img class="card-sample" alt="" src="'+art(backKey(i))+'"></div>'+
  '<div class="stop-index">'+zero(i+1)+'</div>'+
  '<div class="scenic-body"><div><b>'+esc(v[l])+'</b><span>'+esc(v[l+2])+'</span></div><p>'+esc(v[l+4])+'</p></div>'+
  (a.g.venue===i?'<i>'+icon('check',26)+'</i>':''),
  'scenic-card'+active(i,a.g.venue),i,'style="--color:#'+v[6]+';--i:'+i+'" aria-pressed="'+(a.g.venue===i)+'"')).join('')
 const random=btn('chooseVenue',icon('dice',25)+'<b>'+t('随机换一处','Another random venue')+'</b>'+
  '<span>'+t('不重复当前场地','Excludes current venue')+'</span>'+icon('arrow',24),'surprise','shuffle')
 return panel(a,t('选择场地','Choose a venue'),random+'<div class="scene-list">'+tiles+'</div>','venues',
   t('每局随机抽取。点选场地，就能指定这局的特殊规则。','A random draw each game. Pick a venue to choose its special rule.'))
}
function settings(a){
 const p=a.prefs,l=a.l,t=(x,y)=>l?y:x
 const row=(title,setting,iconName='')=>'<div class="pref-row"><b>'+(iconName?icon(iconName,22):'')+title+'</b><div class="pref-value">'+setting+'</div></div>'
 const options=(name,current,opts)=>'<div class="pref-options">'+opts.map(([value,label])=>btn('pref',label,'pref-item'+active(value,current),name+'/'+value,'aria-pressed="'+(value===current)+'"')).join('')+'</div>'
 const onOff=(key,value)=>options(key,+value,[[0,t('关闭','Off')],[1,t('开启','On')]])
 const level=(k,ic)=>'<label class="pref-slider">'+icon(ic,20)+'<input type="range" min="0" max="100" data-volume="'+k+'" aria-label="'+(k==='music'?t('音乐','Music'):t('音效','Effects'))+'" value="'+p[k]+'"><b>'+p[k]+'</b></label>'
 const saved=a.g?.players?.length?a.g:a.ar.active()||a.ar.active(true)
 const exporting=saved?tertiary('export','download',t('导出','Export')):''
 const full=document.fullscreenEnabled?tertiary('screen',document.fullscreenElement?'restore':'fullscreen',document.fullscreenElement?t('退出全屏','Exit full screen'):t('全屏','Full screen')):''
 const params=(label,b)=>'<section class="pref-group"><h3>'+label+'</h3>'+b+'</section>'
 const body='<div class="prefs">'+params(t('常规','General'),
   row(t('语言','Language'),options('language',l,[[0,'简体中文'],[1,'English']]),'language')+
   row(t('音乐','Music'),level('music','audio'),'audio')+
   row(t('音效','Effects'),level('effects','pulse'),'spark')+
   row(t('静音','Mute'),onOff('mute',p.mute),'mute')+
   row(t('单局存档','Single match'),exporting+tertiary('readSave','upload',t('导入','Import')),'history')+
   '<section class="transfer"><div><strong>'+t('全部进度','All progress')+'</strong><i>JSON</i></div>'+
    '<p>'+(a.sessionOnly?t('仅在当前窗口保留。离开前请保存。','This window only. Save before leaving.'):t('将对局、剧情、收藏和设置带到另一台电脑。','Move games, story, favorites and settings to another computer.'))+'</p>'+
    '<div>'+tertiary('saveProgress','download',t('保存全部进度','Save all progress'))+tertiary('loadProgress','upload',t('加载全部进度','Load all progress'))+'</div></section>')+
   params(t('对战与画面','Combat & display'),
   row(t('战斗速度','Combat speed'),options('speed',p.speed,[.5,1,1.5,2,3].map(n=>[n,n+'×'])),'fast')+
   row(t('跟随镜头','Follow camera'),options('cam',+p.cam,[[0,t('固定','Fixed')],[1,t('平稳','Steady')],[2,t('特写','Close-up')]]),'camera')+
   row(t('打击震屏','Screen shake'),options('shake',+p.shake,[[0,t('关闭','Off')],[1,t('轻微','Light')],[2,t('强烈','Strong')]]),'shake')+
   row(t('渲染质量','Graphics'),options('quality',a.temporaryLite?0:(p.quality??1),[[0,t('流畅','Light')],[1,t('高清 3D','Full 3D')]]),'grid')+
   ((a.temporaryLite||p.quality===0)?'':row(t('光线追踪 · 反射','Ray-traced reflections'),onOff('rays',p.rays),'shine'))+
   row(t('减少动态','Reduce motion'),onOff('quiet',p.quiet),'eye'))+
   '</div>'+
   '<div class="pref-footer">'+tertiary('credits','info',t('制作名单','Credits'))+full+'<span class="stretch"></span>'+primary('close',t('完成','Done'))+'</div>'
 return panel(a,t('设置','Settings'),body,'preferences')
}
function credits(a){
 const l=a.l,t=(x,y)=>l?y:x
 const ext=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+icon('arrow',15)+'</a>'
 const items=[
 [t('制作人 · 总设计','Producer & Lead Designer'),t('汤凯华','Kaihua Tang <span lang="zh">汤凯华</span>')],
 [t('美术 · 技术实现','Art · Development'),t('GPT-6.3-Astra 负责程序、美术、三维建模与音乐实现。角色、卡面和场景由 OpenAI 图像生成工具绘制。零时酒馆 3.1.0。','Code, art, modeling and music by GPT-6.3-Astra. Original portraits, cards and environments made with OpenAI image generation. Midnight Tavern 3.1.0.')],
 [t('第 79 站 · 乘务组','Station 79 · Night crew'),t('信号员绢羽负责校时，橘猫店长负责开门。午夜报时器、六翼装甲与八条触手使用程序建模。灯光与反射由 WebGL 2 实时绘制。','Kinu keeps time. Boss Cat opens the way. The clockwork, six articulated wings and eight tentacles use procedural models. WebGL 2 draws the lights and reflections in real time.')],
 [t('设计灵感','Inspirations'),t('《炉石传说》酒馆战棋的招募节奏、SCP 基金会的异常档案、《战锤 40,000》的派系对比，以及克苏鲁神话与中土奇幻。','The tavern rhythm of Hearthstone Battlegrounds, SCP dossiers, the contrasting factions of Warhammer 40,000, cosmic horror and Middle-earth fantasy.')],
 [t('天台乐队','The rooftop band'),t('8 首游戏配乐与 132 个音效。弱音小号、簧片电钢和拨弦低音提琴在凌晨的雨声里轮流接过同一句旋律。宣传片配乐《登车那一刻》。','Eight game tracks and 132 sound effects. Muted brass, electric piano and pizzicato bass trade a five-note theme over the rooftop rain. Trailer score · The Moment You Board.')],
 [t('第 79 站 · 改编与致谢','Station 79 · Adaptation credits'),t('第 79 站、六位来客和异常档案改编自《断环协议》与 SCP 基金会。重新设计了角色、技能、叙事、场景、音乐和全部画面。','Station 79, six guests and the anomalies adapt RINGFALL and the SCP Foundation. Characters, powers, stories, environments, music and artwork reimagined for this game.')],
 ['SCP Foundation',ext('https://scp-wiki.wikidot.com/about-the-scp-foundation','The Administrator')+' · '+ext('https://scp-wiki.wikidot.com/object-classes','SCP Wiki contributors')+' · '+ext('https://scp-wiki.wikidot.com/log-of-anomalous-items','Anomalous Items')+' · '+ext('https://scp-wiki.wikidot.com/log-of-extranormal-events','Extranormal Events')+' · '+ext('https://scp-wiki.wikidot.com/log-of-unexplained-locations','Unexplained Locations')+' · '+ext('https://scp-wiki.wikidot.com/art:foundation-icons','far2, Aelanna & Jerden')+' · '+ext('https://scp-wiki.wikidot.com/antimemetics-division-hub','qntm')],
 [t('许可','License'),t('游戏及相关改编作品依知识共享署名—相同方式共享 3.0 未本地化版发布。本项目免费、非商业发布，与原作发行方及 SCP Wiki 无隶属关系。','The game and adaptations are released under Creative Commons Attribution-ShareAlike 3.0 Unported. A free, noncommercial fan project, unaffiliated with any studio or the SCP Wiki.')+' '+ext('https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0')],
 [t('技术与字体','Software and type'),ext('https://github.com/sgossner/VSCO-2-CE','VSCO 2 CE')+' · CC0 · S. Gossner, S. Dalzell, E. Hickler / Soundemote<br>Three.js · MIT<br>Inter, IBM Plex Mono, Barlow Condensed, Anton, Noto Sans CJK SC · SIL Open Font License 1.1']
 ]
 return panel(a,t('制作名单','Credits'),'<div class="byline">'+items.map(([h,b])=>'<div><h3>'+h+'</h3><p>'+b+'</p></div>').join('')+'</div>','credits')
}
export function smallSlot(a,c,custom=false){
 const l=a.l,d=def(c)
 const body='<img alt="" src="'+portrait(c.kind,c.id)+'">'+(c.gold?'<i>'+icon('star',21)+'</i>':'')+
 '<b>'+esc(d.name[l])+'</b><div>'+icon('battle',17)+c.a+' '+icon('heart',17)+Math.max(0,c.h)+'</div>'
 return btn('readCard',body,'scout-unit'+(c.gold?' gilded':''),c.kind+','+c.id+','+Number(!!c.gold))
}
function powerInfo(a,d){
 return btn('readCard','<span><img alt="" class="sigil" src="'+portrait('p',d.id)+'">'+(d.cost<0?a.tr('被动','Passive'):coin(d.cost))+' <b>'+d.title[a.l]+'</b></span><div>'+rulesText(d,a.l)+'</div>','info-power','h,'+d.id)
}
function scout(a,index){
 const g=a.g,l=a.l,t=(x,y)=>l?y:x,combat=a.place==='battle',final=a.place==='end'
 const i=+index,p=g.players[i]
 if(!p)return ''
 const round=combat?a.combat.round:g.round
 const prior=combat?a.combat.card.clashes.find(group=>group.ids.includes(i)):null
 const snap=prior?.input.sides[prior.ids.indexOf(i)]
 const current=final||i===0&&!combat
 const last=!combat?g.scout[i]:g.tape[round-2]?.clashes?.flatMap(m=>m.input.sides).find(z=>z.i===i)
 const known=current?p:snap||last
 const safe=combat?a.showRank.find(v=>v.i===i)||p:p
 const pos=final?placeText(l,p.place):safe.place?t('已淘汰','Eliminated'):i===0?t('你','You'):i===g.players[0].opponent?t('即将交战','Next opponent'):t('对手','Rival')
 const name=i===0?t('你','You'):rivals[p.nick][l]
 const top='<div class="scout-profile">'+av(p.hero)+'<div class="scout-bio"><small>'+esc(name)+'</small><h3>'+heroes[p.hero].name[l]+'</h3><div>'+starTier(safe.tier)+health(safe.hp,safe.armor)+'</div></div>'+
  '<div class="scout-traits">'+(known?.powers||p.powers).map(h=>powerInfo(a,def(h))).join('')+'</div></div>'
 const legend=final?t('最终阵容','Last lineup'):current?t('当前阵容','Your board'):snap?t('本轮开战前','At the start of combat'):t('上次出战阵容','Last known lineup')
 const board='<div class="lineup-title"><b>'+legend+'</b><span>'+(known?known.board.length+' / 7':'')+'</span></div>'+
  (known?.board.length?'<div class="scout-cards">'+known.board.map(c=>smallSlot(a,c)).join('')+'</div>':'<p class="scout-empty">'+
   (known?t('没有随从','No minions'):t('首战后可查看出战阵容。','The lineup appears after the first combat.'))+'</p>')
 const meetings=g.tape.slice(0,combat?round-1:round).map(card=>{
  const fight=card.clashes.find(clash=>clash.ids.includes(i))
  if(!fight)return null
  const side=fight.ids.indexOf(i),opp=fight.ids[1-side],v=fight.winner===-1?0:fight.winner===side?1:-1
  const name=opp===-1?t('幻影','Ghost'):heroes[g.players[opp].hero].name[l]
  const ghost=opp===-1&&v>0
  const amt=v?Math.min(fight.dmg,worth(fight.input.sides[1-fight.winner])):0
  return '<div class="recent r'+v+'"><small>'+card.round+'</small><span>'+esc(name)+'</span><b>'+(ghost?t('胜','Win'):(v>0?'+':'')+v*amt)+'</b></div>'
 }).filter(Boolean).slice(-5)
 const stats=meetings.length?'<div class="lineup-title"><b>'+t('最近战斗','Recent clashes')+'</b><span>'+t('造成 / 受到伤害','Damage dealt / taken')+'</span></div><div class="last-meets">'+meetings.join('')+'</div>':''
 const flag=i!==0&&a.place==='shop'?btn('bookmark',icon('star',21)+(g.marks?.includes(i)?t('取消标记','Unmark'):t('标记对手','Mark rival')),'ghost',i):''
 const actions='<footer class="scout-end">'+flag+btn('close',icon('back',22)+t('返回','Back'),'ghost')+'</footer>'
 return panel(a,pos,top+board+stats+actions,'scout')
}
function tableRules(a){
 const g=a.g,l=a.l,p=g.players[0],t=(x,y)=>l?y:x
 const v=venues[g.venue],active=g.players.filter(c=>!c.place).length
 const cap=damageCap(g.round,active)
 const b='<div class="rule-cover"><img alt="" src="'+art('vista-'+g.venue)+'"><img alt="" class="rule-back" src="'+art(backKey(g.venue))+'"><div><small>'+esc(v[2+l])+' · '+levels[g.difficulty][l]+'</small><h2>'+v[l]+'</h2><p>'+v[l+4]+'</p></div></div>'+
   '<div class="active-types">'+tribeRow(a,g.tribes.concat(9),t('本局种族','In play'))+'</div>'+
   '<p class="rule-line">'+icon('people',23)+t('还剩 '+active+' 人',active+' left')+'<i></i>'+icon('heart',22)+(cap>=99?t('英雄伤害无上限','Uncapped hero damage'):t('本回合英雄伤害上限为 '+cap,'Hero damage cap this turn is '+cap))+'</p>'+
   '<div class="rule-detail">'+
   '<p>'+t('随从 3 金，买入后进手牌。先上阵，再拖回酒馆出售得 1 金。','Minions cost 3 Gold and go to hand. Play one, then drag it back to the tavern to sell for 1 Gold.')+'</p>'+
   '<p>'+t('刷新 1 金。冻结免费，保留余牌到下一轮。升级不改变当前商品。','Refresh for 1 Gold. Freeze for free to keep remaining offers next turn. Upgrading keeps current stock.')+'</p>'+
   '<p>'+t('每回合自动补满金币，上限 10 金。没花完的金币不会保留。','Gold refills each turn up to 10. Unspent Gold does not carry over.')+'</p></div>'+
   '<footer class="rule-foot"><span class="match-id"># '+esc(g.seed)+'</span>'+tertiary('guide','book',t('游戏指南','Field guide'))+'</footer>'
 return panel(a,t('酒馆规则','Tavern rules'),b,'rules')
}
function ahead(a){
 const p=a.g.players[0],l=a.l,t=(x,y)=>l?y:x
 const body=p.ahead.map(row=>{
   const d=def(row.source),s=p.board.find(c=>c.uid===row.uid)
   return '<div class="ahead-info"><img src="'+portrait(d.kind,d.id)+'" alt=""><div><h3>'+d.name[l]+'</h3>'+rulesText(d,l)+
      (s?'<small>'+icon('arrow',18)+esc(def(s).name[l])+'</small>':'')+'</div></div>'
 }).join('')
 return panel(a,t('下次战斗','Next combat'),body,'ahead')
}
function battleLog(a){
 const t=(x,y)=>a.tr(x,y),c=a.combat,l=a.l,p=c.pose
 const cards=c.dir.frames.map(frame=>{
   const e=frame.e,side=e.side,who=frame.e.source||frame.to?.c
   const minion=who?'<img alt="" src="'+portrait(who.kind,who.id)+'">':icon(e.type==='fall'?'minus':'battle',26)
   let message=who?names(who,l):''
   if(e.type==='hit'||e.type==='spell'){
     const list=e.impacts.map(impact=>{
      const x=frame.before.find(o=>o.c.uid===impact.uid)?.c
      return x?names(x,l)+' '+(impact.blocked?t('格挡','blocked'):impact.venom?words.V[l]:'−'+impact.d):''
     })
     message=list.join(' / ')
   }else if(e.type==='start')message=heroes[c.game.input.sides[e.side].hero].name[l]+t(' 先攻',' goes first')
   else if(e.type==='fall')message=frame.before.filter(o=>e.uids.includes(o.c.uid)).map(o=>names(o.c,l)).join(' / ')
   else if(e.type==='end')message=e.side<0?t('平局','Draw'):e.side===0&&c.game.input.ghost?t('击败幻影','Ghost defeated'):heroes[c.game.input.sides[e.side].hero].name[l]+t(' 造成 '+e.dmg+' 点伤害',' dealt '+e.dmg+' damage')
   else if(e.type==='buff'){
    const val=n=>n<0?String(n):'+'+n
    const gains=e.deltas.map(delta=>{
     const x=frame.after.find(o=>o.c.uid===delta.uid)?.c
     const change=delta.a||delta.h?val(delta.a)+'/'+val(delta.h):words[delta.key]?.[l]||''
     return {uid:delta.uid,target:x?names(x,l):'',change}
    })
    if(gains.length===1&&(gains[0].uid===e.from||gains[0].uid===frame.who?.c?.uid&&message===gains[0].target)){
       message=(message||gains[0].target)+' '+gains[0].change
    }else if(gains.length){
       message=(message?message+' → ':'')+gains.map(v=>v.target+' '+v.change).join(' · ')
    }
   }
   else if(e.type==='reward')message=spells[e.id].name[l]+' × '+e.n
   else if(e.type==='summon'||e.type==='reborn')message=names(frame.to.c,l)
   return btn('jumpLog','<time>'+timecode(frame.at)+'</time><span>'+minion+'</span><div><b>'+esc(headline(frame,l))+'</b><small>'+esc(message)+'</small></div>'+icon('play',16),'log-item side'+side+active(frame.i,p.f.i),frame.i)
 }).join('')
 return panel(a,t('战报','Combat log'),'<div class="log-list">'+cards+'</div>','log',t('点选任一步可暂停回看','Select a moment to pause and inspect'))
}
function warning(a){
 const t=(x,y)=>a.tr(x,y)
 const msg={
 swapMatch:[t('开始新对局','New game'),t('进入酒馆会替换之前的常规对局。','Entering the tavern will replace the current game.'),primary('replace',t('进入酒馆','Enter tavern'))],
 saveFile:[t('读取存档','Load save'),t('这会替换同一模式下的进行中对局。','This replaces the current save in the same mode.'),primary('acceptSave',t('导入','Import'))],
 resumeLesson:[t('新手教学','Tutorial'),t('教学单独存档。可以从上次中断的地方继续。','Your tutorial progress is saved separately. Pick up where you left off.'),tertiary('freshLesson','replay',t('重学','Restart'))+primary('resume',t('继续教学','Continue'),'tutorial')]
 }[a.dialog]
 return panel(a,msg[0],'<div class="warn-dialog"><p>'+msg[1]+'</p><div>'+tertiary('close','back',t('返回','Back'))+msg[2]+'</div></div>','notice')
}
export function showPanel(a){
  const panes={settings,credits,confirmProgress,restartStory,venue:scenes,tribes:tableRules,rules:tableRules,ahead,openLog:battleLog,scout}
  $('#modals').innerHTML=(panes[a.dialog]||warning)(a,a.arg)
  if(a.dialog==='openLog')$('.log-item.selected')?.scrollIntoView({block:'center',inline:'nearest'})
}



// A complete archive and a single match keep separate routes. Both
// destructive actions give the player a chance to take a backup first.
function confirmButtons(a,action,text,backup=true){
  const t=(z,e)=>a.tr(z,e)
  return '<div class="mt-confirm-actions">'+
    btn('close',icon('back',20)+t('取消','Cancel'),'ghost mt-go-back')+'<span class="stretch"></span>'+
    (backup?tertiary('saveProgress','download',t('先保存全部进度','Save current progress')):'')+
    primary(action,text)+'</div>'
}
function restartStory(a){
 const t=(z,e)=>a.tr(z,e)
 const trip=a.story.trip
 const total=Number(trip.data.endings||0).toString(2).split('1').length-1
 const count=trip.stamp+' / 12'
 return panel(a,t('再起前程','Restart story'),
    '<div class="reset-itinerary"><div class="mt-stamps">'+icon('book',32)+'<strong>'+t('票根','Stubs')+' '+count+'</strong>'+
    '<i></i>'+t('已收集结局','Endings')+' '+total+' / 4</div><h3>'+t('要从序幕重新开始吗？','Start again at the prologue?')+'</h3>'+
    '<p>'+t('将清空剧情里的票根、旅途选择和结局。你的酒馆对局、教学、收藏与战绩都会保留。','This clears story stubs, choices and endings. Your tavern matches, tutorial, favorites and records stay intact.')+'</p>'+
    confirmButtons(a,'st-restart-ok',t('确认重新开始','Restart story'))+'</div>','restart-story')
}
function confirmProgress(a){
 const t=(z,e)=>a.tr(z,e)
 const {preview:x,error}=a.incomingProgress
 const turn=g=>g?t('第 '+g.round+' 回合','Round '+g.round)+' · '+(g.phase==='battle'?t('战斗','Combat'):t('招募','Recruit')):t('无进行中对局','No active game')
 const ends=Number(x.story.endings).toString(2).split('1').length-1
 const date=new Date(x.savedAt)
 const stamp=date.toLocaleString(a.l?'en-GB':'zh-Hans',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
 const row=(ic,k,v)=>'<div>'+icon(ic,23)+'<span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>'
 const temporary=error==='storage'
 const note=temporary?
   t('浏览器存储不可用或空间不足。本机进度未变。可以选择只在当前窗口加载，关闭前请另存进度。','Browser storage is full or unavailable. Local progress is unchanged. To play in this window only, load a temporary copy and save it before closing.'):
   error==='rollback'?t('本机存储中断。请先另存当前进度，并检查浏览器存储空间。','Local storage was interrupted. Save the current progress and check the browser’s storage space.'):
   error?t('无法载入这份文件，请返回并重新选择。','Cannot load this file. Go back and select another.'):
   t('加载后，文件中的全部进度和设置会替换本浏览器中《零时酒馆》的进度和设置。','Loading replaces all Midnight Tavern progress and settings in this browser with the contents of this file.')
 return panel(a,t('加载全部进度','Load all progress'),
   '<div class="mt-checkup"><p class="mt-when">'+icon('history',22)+t('保存于 ','Saved ')+esc(stamp)+'</p>'+
   '<div class="mt-ledger">'+
   (x.draft?row('star',t('选人阶段','Hero draft'),x.draft.choice==null?t('正在选英雄','In progress'):heroes[x.draft.choice].name[a.l]):'')+
   row('cards',t('酒馆对局','Tavern'),turn(x.game))+
   row('book',t('剧情模式','Story'),t('票根 ','Stubs ')+x.story.stamps+'/12 · '+t('结局 ','Endings ')+ends+'/4')+
   row('help',t('新手教学','Tutorial'),x.learned||x.tutorial?.step===100?t('已完成','Completed'):turn(x.tutorial))+
   row('history',t('战绩与回放','Records'),x.records+t(' 局',' games')+' · '+x.replays+t(' 份回放',' replays'))+
   row('star',t('图鉴收藏','Favorites'),String(x.favorites))+
   row('check',t('练习','Drills'),String(x.practiced))+'</div>'+
   '<p id="progress-warning" role="status">'+note+'</p>'+
   confirmButtons(a,temporary?'temporaryProgress':'acceptProgress',temporary?t('仅本次加载','Load for this session'):t('确认加载','Load progress'))+
   '</div>','read-all')
}

