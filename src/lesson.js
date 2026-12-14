import './ui/lesson.css'
import {offers} from './scene/layout.js'
import {setShop,def,tribes} from './logic/game.js'
import {$,$$,btn,call,esc,locationOf} from './ui/dom.js'
import {icon} from './ui/icons.js'
import {art} from './assets.js'

// Only the first, second and third stock examples are staged. Every cost,
// choice, combat, Hero and reward is resolved by the regular rules engine.
export const training={seed:'TWELVE-6',difficulty:0,venue:0,tribes:[0,1,2,4,8],tutorial:true,hero:32}
export const plan=[
 ['select',32,'选择琉璃鹿','Choose Glass Hart','八位英雄同场，活到最后就赢了。琉璃鹿每回合都能免费保护一只随从。','Outlast seven rivals to win. Glass Hart can protect one minion for free each turn.'],
 ['confirm',0,'进入酒馆','Enter the tavern','本局有以下五个种族和中立随从。英雄受伤时先扣护甲，再扣生命。','Five types and neutral minions are in play. Armor takes damage before Health.'],
 ['buy','u0','花 3 金买夜市狸','Buy Night Market Tanuki','点上方的夜市狸，或把它拖到下方手牌区。左下角是攻击，右下角是生命。','Select the outlined card or drag it down to buy for 3 Gold. Attack is on the left, Health on the right.'],
 ['play','u0','让夜市狸上阵','Play your Tanuki','点手里的夜市狸，或拖到场地中央。它的「亡语」会在战斗阵亡时召唤一只小狸。','Select it in your hand or drag it to the board. Its Last Breath summons a cub when it dies in combat.'],
 ['ability',0,'使用「穹顶」','Use Glass Dome','点英雄身旁的技能，再选场上的夜市狸。下场战斗它会多 1 点攻击，并挡住一次伤害。','Select the power beside your hero, then your Tanuki. It gains 1 Attack and blocks one hit next fight.'],
 ['battle',null,'点「开战」，看第一战','Choose Battle','战斗会自动进行。场上随从多的一方先攻，数量相同时随机决定。','Combat is automatic. The side with more minions attacks first. A coin flip breaks ties.'],
 ['next',null,'护盾挡住了反击','Shield up','交手时双方同时造成伤害。护盾挡住了这次反击。回到酒馆后，阵亡的随从也会回来。','Both minions hit at once. Your Shield blocked the return hit. Even fallen minions come back next turn.'],
 ['level',null,'花 4 金升到 2 级','Upgrade to Tier 2 for 4 Gold','每回合收入多 1 金，最多 10 金，余款不保留。升级费每回合少 1 金，这轮正好够用。','Income rises by 1 each turn up to 10. Unspent Gold expires. Upgrading gets 1 Gold cheaper each turn.'],
 ['freeze',null,'冻结酒馆，留住夜市狸','Freeze the shop','升级后能刷出更高星级的随从。现在没钱买夜市狸，点「冻结」就能免费留住整店的牌。','Tier 2 unlocks stronger offers on future rolls. Freeze for free to keep this Tanuki and the whole shop.'],
 ['battle',null,'开战，观察出手顺序','Battle and watch the order','双方轮流从左往右出手，随机选敌人，优先攻击有「嘲讽」的随从。','Sides take turns attacking from left to right. Targets are random, but Taunt minions must be hit first.'],
 ['next',null,'英雄为什么会受伤？','Hero damage','输的一方受到伤害，数值等于胜方酒馆等级加上存活随从的星级总和。前期有伤害上限。','The losing hero takes damage equal to the winner’s Tier plus the stars of surviving minions. Early damage is capped.'],
 ['buy','u0','买第二只夜市狸','Buy a second Tanuki','冻结的牌还在，空位也补上了。买下标有「对子」的夜市狸，就有两只同名随从了。','Your frozen cards stayed. Buy the Tanuki marked Pair to own two copies.'],
 ['play','u0','让第二只夜市狸上阵','Play your second Tanuki','场上最多有 7 个随从。把夜市狸放在同伴的左边或右边。','Your board holds up to seven minions. Play your Tanuki on either side of its partner.'],
 ['buy','s2','花 1 金买「加冰」','Buy On the Rocks','紫色牌是法术。右上角标着价格，这张只要 1 金。','Purple cards are spells. Check the price at the top right. This one costs just 1 Gold.'],
 ['play','s2','施放「加冰」','Cast On the Rocks','打出手里的法术，再选一只夜市狸。法术用完就消失，增加的 1 点攻击和 1 点生命会保留。','Select the spell in your hand, then either Tanuki. The spell is used up, but the extra Attack and Health stay.'],
 ['roll',null,'花 1 金刷新酒馆','Refresh the shop','花最后 1 金换一批牌，找找第三只夜市狸。','Spend your last Gold to replace all the offers. Look for a third Tanuki.'],
 ['freeze',null,'冻结，留到下回合','Freeze the third Tanuki','「可三连」说明再买一只就能合成金卡。金币用完了，先冻结，下回合再买。','The Triple marker means one more copy makes a gold minion. Freeze now so you can buy it next turn.'],
 ['battle',null,'开战，留意小狸','Battle and watch for cubs','只有场上的随从会参战。看看夜市狸阵亡时，场上会出现什么。','Only minions on the board fight. Watch what happens when a Tanuki falls.'],
 ['next',null,'回到酒馆','Return to the tavern','战斗中召唤的小狸不会带回酒馆。你的两只夜市狸还在，「加冰」的加成也在。','Summoned cubs disappear after combat. Both Tanukis return with the bonus from On the Rocks.'],
 ['buy','u0','买第三只，合成金卡','Buy the third Tanuki','场上和手牌中的三只同名普通随从会自动合成一张金卡，放进手牌，原有加成也会保留。','Three matching regular minions on your board or in hand combine into one gold card in hand. Bonuses carry over.'],
 ['play','gold','让金色夜市狸上阵','Play your gold Tanuki','金卡基础数值翻倍，亡语能召唤两只小狸。打出它，还能免费发现一只高一级的随从。','Its base stats double and it summons two cubs. Play it to Discover a minion one Tier higher for free.'],
 ['choose',null,'三选一','Pick one','选一只免费加入手牌。想配合夜市狸？屋顶狼能在小狸出现时强化身旁的随从。','Pick one for free. When a cub appears, Rooftop Wolf can boost the minions beside it.'],
 ['play',null,'让新伙伴上阵','Play your new ally','把刚发现的随从放到夜市狸身旁。不同种族的随从也能互相配合。','Play your new minion beside the Tanuki. Different minion types can work together.'],
 ['buy','u2','花 3 金买偷吃鼠','Buy Snack Thief','花 3 金买下偷吃鼠。等会儿卖出它时，除了卖价，你还会得到一张「金币」。','Spend 3 Gold on Snack Thief. When you sell it, you get a bonus Gold Coin card.'],
 ['play','u2','让偷吃鼠上阵','Play Snack Thief','只有场上的随从才能卖。战斗中阵亡不会触发「卖出时」的效果。','Only minions on the board can be sold. Dying in combat won’t trigger a sale effect.'],
 ['move',null,'试试换位','Move a minion','最左边的随从先出手。拖动随从换位，或点一只随从，选「换位」，再点另一只。','Your leftmost minion attacks first. Drag one to a new spot or select it, choose Move, then select another.'],
 ['sell','u2','卖出偷吃鼠','Sell Snack Thief','点偷吃鼠，选「出售」，或把它拖回上方酒馆。卖出一只随从通常能收回 1 金。','Select Snack Thief and choose Sell or drag it up to the tavern. Selling normally pays 1 Gold.'],
 ['play','s72','使用手里的「金币」','Cast Gold Coin','刚才卖掉偷吃鼠，已经拿到 1 金。现在打出这张法术，再得 1 金。','You earned 1 Gold from the sale. Play the bonus spell in your hand for 1 more.'],
 ['ability',0,'再用一次「穹顶」','Use Glass Dome again','选择一只想保护的随从。主动技能每回合能用一次，被动技能会自动触发。','Choose a minion to protect. Active powers work once per turn. Passive powers trigger automatically.'],
 ['battle',null,'开战，试试暂停','Choose Battle','战斗中可以随时暂停，拖动下方时间轴查看交手过程，也可以打开「战报」查看效果。','Pause during combat and drag the timeline to review a hit, or open the Log to see each effect.'],
 ['next',null,'完成教学','Finish the tutorial','四场战斗都打完了。点「完成教学」，就能继续这局练习，或回主菜单自选英雄。','You’ve finished four fights. Choose Finish tutorial to keep practicing or head home to pick a new hero.']
]
const chapters=[[0,'英雄','Hero'],[2,'招募','Recruit'],[7,'升级','Upgrade'],[11,'对子','Pairs'],[19,'三连','Triples'],[23,'站位','Position'],[28,'实战','Combat']]
export function currentTask(g){
 if(!g?.tutorial)return
 return plan[g.step||0]
}
export class Lesson{
 constructor(a){
   this.a=a
   // Keep Tab and arrow navigation on the live task as the board redraws.
   document.addEventListener('pointerdown',()=>{this.keyboard=false},true)
   document.addEventListener('keydown',e=>{
     if(!this.on||e.altKey||e.ctrlKey||e.metaKey)return
     this.keyboard=true
     if(a.dialog)return
     const choices=$$('.lesson-lit')
     const from=choices.indexOf(e.target)
     if(from<0||choices.length<2||!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.preventDefault()
     choices[(from+choices.length+(e.key==='ArrowRight'?1:-1))%choices.length].focus()
   },true)
 }
 get on(){return !!currentTask(this.a.g)&&!this.a.combat.replay}
 get step(){return this.a.g?.step??0}
 get task(){return currentTask(this.a.g)}
 get expected(){return this.task?.[0]}
 advance(){
    const g=this.a.g
    g.step=this.step+1
    if(g.step>=plan.length)g.step=100
 }
 async start(){
    const a=this.a
    a.closeModal(true)
    await a.newGame(training)
    a.g.step=0
    this.draw()
 }
 get keycard(){
    const g=this.a.g,p=g.players[0],task=this.task
    const zone=({buy:'shop',sell:'board',play:'hand',ability:'powers'})[this.expected]
    if(!zone||!p)return
    const id=task[1]
    return p[zone].find(c=>id==null||c.kind+c.id===id||c.gold&&id==='gold'||zone==='powers'&&c.id===p.hero)
 }
 undo(){
    this.a.table.cancel()
    this.draw()
 }
 wrong(){
    const a=this.a
    if(!this.on)return
    if(a.table.pin||a.table.moving)a.table.cancel()
    else a.table.erase()
    // Feedback belongs to this step, so it disappears immediately on success.
    const box=$('.lesson-box')
    if(box){
      const label=$('.lesson-chapter',box)
      label.textContent=a.tr('请按亮框提示操作','Follow the lit frame')
      box.classList.add('lesson-retry')
      if(!a.prefs.quiet)box.animate([{translate:'-5px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],{duration:230})
      this.focus()
    }
    a.sound.sound('error',.36)
    return false
 }
 allow(action,i){
   if(!this.on)return true
   if(action==='ability'&&this.expected==='battle')return true
   if(action!==this.expected)return this.wrong()
   if(action==='select'&&+i!==32)return this.wrong()
   const zone=({buy:'shop',sell:'board',play:'hand'})[action]
   if(zone&&this.a.g.players[0][zone][i]!==this.keycard)return this.wrong()
   return true
 }
 progress(action){
    const a=this.a,g=a.g
    if(!this.on||this.expected!==action)return
    this.advance()
    const p=g.players[0]
    if(action==='confirm')setShop(g,p,[24,0,218],4)
    if(action==='next'&&g.round===2)setShop(g,p,[24,2,0],2)
    if(action==='roll'&&g.round===3)setShop(g,p,[0,2,7,27],1)
    if(this.step===100){a.prefs.learned=true;a.preferences();this.congrats=true}
 }
 highlight(){
   const table=this.a.table
   if(table.target)return table.target.allowed.map(id=>$('.card-hit[data-id="'+id+'"]')).filter(Boolean)
   if(this.expected==='move')return $$('.hit-board')
   if(this.expected==='ability')return $$('.my-powers button')
   const key=this.keycard
   if(key)return $$('.card-hit[data-id="'+key.uid+'"]')
   const selector={select:'.hero-card[data-id="32"]',confirm:'.draft-go',battle:'.fight-button',level:'.metal.level',roll:'.metal.roll',freeze:'.metal.freeze'}
   return selector[this.expected]? $$(selector[this.expected]):[]
 }
 clear(){
    $('#guidance').replaceChildren()
    $$('.lesson-lit').forEach(el=>{
      el.classList.remove('lesson-lit')
      el.removeAttribute('aria-describedby')
    })
    $('#stage').classList.remove('guided')
    delete $('#stage').dataset.goal
 }
 focus(){
   if(!this.keyboard)return
   queueMicrotask(()=>{
     const table=this.a.table
     if(this.a.dialog||table.pin||table.drag)return
     const from=table.moving?.c.uid
     const next=$$('.lesson-lit').find(el=>+el.dataset.id!==from)
     next?.focus({preventScroll:true})
   })
 }
 finish(){
   const a=this.a,t=(x,y)=>a.tr(x,y)
   $('#guidance').innerHTML='<div class="lesson-done" role="dialog" aria-modal="true" aria-labelledby="lesson-finish"><section>'+
    '<img alt="" src="'+art('bartender')+'"><div><small>'+icon('medal',23)+t('七课全部完成','7 of 7 lessons complete')+'</small>'+
    '<h2 id="lesson-finish">'+t('接下来，由你指挥','The board is yours')+'</h2><p>'+
    t('继续练习，或回主菜单自选英雄，开始正式对局。练习和正式对局分开存档。','Keep playing this practice game or go home to start a regular match. Each has its own save.')+
    '</p><footer>'+btn('home',icon('home')+t('主菜单','Home'),'ghost')+call('freePractice',t('继续练习','Keep playing'),'compact')+'</footer></div></section></div>'
   const dialog=$('.lesson-done'),buttons=$$('button',dialog)
   buttons[1].focus({preventScroll:true})
   dialog.addEventListener('keydown',e=>{
     if(e.key==='Escape')return
     e.stopPropagation()
     if(e.key==='Tab'){
       e.preventDefault()
       buttons[e.target===buttons[0]?1:0].focus()
     }
   })
 }
 draw(){
   this.clear()
   const a=this.a,l=a.l,t=(x,y)=>a.tr(x,y)
   if(this.congrats&&a.g?.tutorial&&a.place==='shop'&&!a.dialog)return this.finish()
   if(!this.on)return
   const text=this.task[4+l]
   if(a.dialog){
     if(a.dialog==='outcome'&&this.expected==='next'){
       const next=$('.result-options [data-act="nextTurn"]')
       if(next&&this.step===plan.length-1)$('span',next).textContent=t('完成教学','Finish tutorial')
       $('.lesson-result')?.remove()
       const {f,input}=a.combat.game
       let reason=text
       if(this.step===10&&f.winner>=0){
         const tier=input.sides[f.winner].tier,stars=f.raw-tier
         reason=t('胜方的酒馆等级 '+tier+' 加上存活随从的星级 '+stars+'，合计造成 '+f.dmg+' 点伤害。这回合的伤害上限是 '+input.cap+' 点。',
           'The winner’s Tier ('+tier+') plus surviving minion stars ('+stars+') dealt '+f.dmg+' damage. This turn’s damage cap is '+input.cap+'.')
       }
       $('.round-outcome p')?.insertAdjacentHTML('afterend','<div class="lesson-result">'+esc(reason)+'</div>')
       if(this.keyboard)next?.focus({preventScroll:true})
     }
     if(a.dialog==='discover'&&this.keyboard)$('.reward')?.focus({preventScroll:true})
     return
   }
   if(a.place==='battle'||a.place==='end'||this.expected==='choose')return
   if(a.place==='shop'&&!a.world?.key)return
   const draft=a.place==='draft'
   if(draft&&!['select','confirm'].includes(this.expected))return
   $('#stage').classList.add('guided')
   $('#stage').dataset.goal=this.expected
   const nodes=this.highlight()
   for(const node of nodes){
     node.classList.add('lesson-lit')
     node.setAttribute('aria-describedby','lesson-instruction')
   }
   const ch=chapters.findLastIndex(c=>this.step>=c[0])
   const step=t('第 '+(ch+1)+' 课','Lesson '+(ch+1))+' / '+chapters.length+' · '+chapters[ch][1+l]
   const lo=chapters[ch][0],hi=chapters[ch+1]?.[0]??plan.length
   const meter='<div class="lesson-meter" aria-hidden="true">'+Array.from({length:hi-lo},(_,i)=>'<i class="'+(i+lo<=this.step?'filled':'')+'"></i>').join('')+'</div>'
   const target=a.table.target,spell=target?.source==='hand'
   let title=this.task[l+2],tip=text
   if(a.v.narrow||a.table.touch){
     if(this.step===2)tip=t('点亮框里的随从，再点「购买」花 3 金。牌的左下角是攻击，右下角是生命。','Tap the card, then Buy for 3 Gold. Bottom left is Attack, bottom right is Health.')
     if(this.step===3)tip=t('点手里的夜市狸，选「上阵」。它的「亡语」会在战斗阵亡时召唤一只小狸。','Tap the card in your hand, then Play. Its Last Breath summons a cub when it dies in combat.')
     if(this.step===4)tip=t('点英雄身旁的「穹顶」，再点「使用」，然后选场上的夜市狸。','Tap Glass Dome beside your hero, then Use. Choose your Tanuki on the board.')
     if(this.step===14)tip=t('点手里的「加冰」，再点「施放」。选一只夜市狸，它会永久获得 +1 攻击和 +1 生命。','Tap the spell, then Cast. Choose either Tanuki to give it 1 extra Attack and Health permanently.')
   }
   if(target){
     title=t('选择亮框里的随从','Choose a lit minion')
     tip=spell?t('这只夜市狸会永久获得 +1 攻击和 +1 生命。','Your chosen Tanuki keeps the extra 1 Attack and 1 Health.'):
       t('下场战斗开始时，它会多 1 点攻击，还能挡住一次伤害。','It gains 1 Attack and blocks one hit when the next fight starts.')
   }else if(this.step===22&&this.keycard){
     const name=def(this.keycard).name[l]
     title=t('让'+name+'上阵','Play '+name)
     if(this.keycard.id===8)tip=t('让屋顶狼紧挨夜市狸。每次召唤小狸，狼都会强化身旁的随从。','Play the Wolf beside your Tanuki. When a cub appears, the Wolf boosts its neighbors.')
     if(this.keycard.id===34)tip=t('霓虹骑手自带护盾，还能连续攻击两次。把它放到夜市狸身旁。','Neon Rider starts with a Shield and can attack twice. Play it beside your Tanuki.')
     if(this.keycard.id===106)tip=t('先让学者上阵。以后打出带「战吼」的随从，就能获得一张「花露」。','Play the Scholar now. Later, play a minion with Battlecry to earn a Dewdrop spell.')
   }else if([9,17].includes(this.step)&&!a.g.players[0].used.includes(0)){
     tip=t('可先用「穹顶」。','Glass Dome is optional. ')+tip
   }
   const row=draft&&this.step===1?'<footer>'+a.g.tribes.map(i=>'<span style="color:#'+tribes[i][2]+'">'+esc(tribes[i][l])+'</span>').join('')+'</footer>':''
   const exit=draft?t('退出教学','Exit lesson'):t('跳过教学','Skip lesson')
   const label=draft?t('结束教学，返回主菜单','Exit lesson and return home'):t('跳过教学，继续自由练习','Skip lesson and continue practicing')
   $('#guidance').innerHTML='<div class="lesson-box '+(draft?'on-draft':'')+'">'+
     '<img alt="" src="'+art('bartender')+'">'+
     '<div id="lesson-instruction" role="status" aria-atomic="true"><header><small class="lesson-chapter">'+step+'</small>'+meter+'</header>'+
     '<b>'+esc(title)+'</b><p>'+esc(tip)+'</p>'+row+'</div>'+
     btn('endLesson',exit,'stop-lesson',null,'aria-label="'+label+'"')+'</div>'
   this.placeBox(draft)
   // Table redraws before assigning the source for a two-click move.
   if(this.expected==='move')queueMicrotask(()=>{
     const source=a.table.moving
     if(!source)return
     const selected=nodes.find(el=>+el.dataset.id===source.c.uid)
     selected?.classList.remove('lesson-lit')
     selected?.removeAttribute('aria-describedby')
     const body=$('#lesson-instruction')
     if(!body)return
     $('b',body).textContent=t('选择新位置','Choose a new spot')
     $('p',body).textContent=t('点另一只随从，把'+def(source.c).name[l]+'移到那个位置。','Select another minion to move '+def(source.c).name[l]+' to that spot.')
   })
   this.focus()
 }
 placeBox(draft){
   const a=this.a,box=$('.lesson-box'),{w,h,narrow}=a.v
   const lay=a.world?.layout
   let x=w*.5,y
   if(draft){
     const grid=locationOf($('.hero-row'))
     const bottom=grid.y-grid.h/2
     y=(bottom+(narrow?104:0))/2
   }else{
     const p=a.g.players[0]
     // Use the gap above the shop on tall phones. Otherwise reserve the
     // empty hand for the prompt and leave the current action unobstructed.
     const stock=offers(lay,p)
     const minY=250,maxY=stock.y-stock.h/2-137
     if(narrow&&maxY-minY>box.offsetHeight){
       y=(maxY+minY)/2
       box.classList.add('above-shop')
     }else if(!p.board.length)y=lay.fieldY+(narrow?0:22)
     else if(!p.hand.length){x=lay.handX;y=lay.handY}
     else if(!narrow){
       // The hand and board are both active. Dock to the right of the
       // offers, keeping the board, drop zone and Gold counter clear.
       const last=Math.max(...(a.slots||[]).filter(s=>s.zone==='shop'||s.zone==='board').map(s=>s.x+s.w/2))
       const width=Math.min(450,w-last-46)
       if(width>=370){
         box.classList.add('beside-shop')
         box.style.width=width+'px'
         x=w-width/2-22
         y=lay.fieldY-75
       }else y=stock.y
     }else y=stock.y
   }
   box.style.left=x+'px'
   box.style.top=Math.min(y,h-box.offsetHeight/2-12)+'px'
 }
 skip(){
    const a=this.a,g=a.g
    if(!g?.tutorial)return
    this.congrats=false;this.undo()
    if(a.place==='draft')return a.act('home')
    g.step=100;a.save();this.draw()
    a.toast(a.tr('已进入自由练习。','Free practice started.'))
 }
}
