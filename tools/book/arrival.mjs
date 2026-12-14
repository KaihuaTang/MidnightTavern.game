import {pages,page,number,jump,art,port,pair,shot,rule,picture,lead,note,scales,mark,slash,icon,rows,duo,face,table,words,units,heroes,spells,gallery,label,big,describe} from './press.mjs'

const index=[
 [3,'午夜开门','Doors open'],[4,'选将与开局','Draft a hero'],[5,'教学四回合','First four turns'],[6,'读懂桌面','At the table'],
 [7,'金币与库存','Gold and supply'],[8,'三连与发现','Triples'],[9,'开战顺序','Attack order'],[10,'关键词','Keywords'],
 [11,'十二个种族','Twelve types'],[17,'混搭实验','Mixed lineups'],[18,'英雄技能','Hero powers'],[19,'法术','Spells'],
 [20,'六处战场','Six venues'],[22,'图鉴与练习','Collection'],[23,'侦察对手','Scouting'],[24,'两血夺冠','Two Health'],
 [25,'定格拍摄','Photo mode'],[26,'美术与音乐','Art and music'],[28,'按键与舒适度','Controls'],[29,'存档与迁移','Saves and transfers'],
 [30,'剧情模式','Story mode'],[32,'票根与结局','Stubs and endings'],[33,'信号员与店长','Kinu and Boss Cat'],[34,'影片与署名','Film and credits']
]
page('零时酒馆','Midnight Tavern','',
  art('cover','bleed')+'<div class="fade"></div><div class="plate-id">'+mark+'<b>MIDNIGHT TAVERN<br>STATION 79</b><span>MT &nbsp; / &nbsp; 79<br>VOL. &nbsp; 03</span></div>'+
  jump(2,'<div class="cover-slash">'+slash+'</div><strong>零时酒馆</strong><h1>MIDNIGHT TAVERN</h1><div class="edition">末 班 列 车<i></i>STATION 79 FIELD GUIDE</div>','wordmark')+
  '<div class="colophon"><b>00:00</b><b>GAME COMPANION &nbsp; / &nbsp; 3.1.0</b><span>简体中文 &nbsp; / &nbsp; ENGLISH</span></div>','cover')

page('零点来信','The midnight mail','FRONT DESK',
  '<div class="letter">'+art('tales/welcome')+pair('白姨请你把十二张时刻表摊在柜台上。不同的年，不同的月，所有末班车都写着同一个时间。零点整。','Bai asks you to spread twelve timetables on the counter. The years and months differ, but the last train on every line leaves at midnight.')+'</div>'+
  '<div class="toc">'+index.map(([i,z,e])=>jump(i,'<strong>'+number(i)+'</strong><b>'+z+'</b><em>'+e+'</em>'+icon('chevron',16))).join('')+'</div>'+
  note('第一次来，点「新手教学」。已经会玩酒馆战棋类游戏，直接翻到第 11 页看本作的十二个种族。','New here? Choose Tutorial. If you already play tavern auto-battlers, skip to page 11 for the twelve minion types.','book',11),'index')

page('午夜开门','Doors open','ARRIVAL',
  shot('home','大厅  /  零时酒馆','LOBBY     /     MIDNIGHT TAVERN')+
  rows([
   ['先听一声钟响','First bell','完整解压，双击 MidnightTavern.html 离线开玩。请把它和 assets 文件夹一起移动。单文件版已内置素材。点一下或按键开启声音。','Unzip the game. Open MidnightTavern.html offline in a browser. Keep the assets folder beside it. The single-file edition includes all assets. Click or press a key for sound.'],
   ['试试桌上的牌','Touch the cards','指向一张牌看背面，点击锁定，拖动松手看它落回原位。按 H、点时钟或用左右箭头换牌。','Hover to turn a card over. Click to hold it there. Drag and release to watch it settle. Press H, tap the clock or use the arrows for the next spread.'],
   ['选一条路','Choose a route','「开始对局」与七位电脑对手同桌，招募随从、自动交锋，活到最后就赢了。「剧情模式」从第一张车票讲起。','Play against seven local rivals. Recruit, watch the fights and be the last hero standing. Story mode begins with a single ticket.']
   ])+note('右上角切换语言。底栏可看宣传片、翻说明书。按 N 或 B，看看绢羽和橘猫藏了什么。','Change language at top right. Open the trailer or manual below. Press N or B to meet Kinu and the cat.','cat',33))

page('选将与开局','Draft a hero','ARRIVAL',
  shot('draft','天台开局  /  MT-3635','FOUR OFFERS     /     BOSS CAT SELECTED')+
  rows([
   ['先看本局种族','Read the table','每局从十二族中抽五族，中立牌常驻。上图有野兽和虫群。让虫卵接替先倒下的野兽，能给后排多争取一次出手机会。','Five of twelve types join the neutral pool. This draft includes Beasts and Swarm. Let a hatchling replace a fallen Beast to buy your back row another attack.'],
   ['主动一次，被动自动','Active or passive','起始生命都是 30，护甲各不相同。主动技能每回合可用一次，看准价格和目标。被动会自己触发。橘猫店长每回合首个随从减 1 金。','Every hero starts with 30 Health and a personal Armor value. Pay for an active power once per turn or let a passive trigger. Boss Cat saves 1 Gold on your first minion each turn.'],
   ['四选一，再选场地','Pick one of four','场地默认随机。点左下场景图可以指定，点「换一组」重抽英雄与种族。选好难度，点「进入酒馆」。','The venue is random by default. Click its picture to choose one. Redraw for new heroes and types. Set the difficulty, pick your hero and enter the tavern.']
  ])+note('每局只有一个场地生效。深蓝列车能让你在第 5 回合加选一项英雄技能。','One venue applies per match. Ocean Express lets you choose a second hero power on turn five.','pin',20),'',true)

page('教学四回合','First four turns','ARRIVAL',
 shot('lesson','新手教学  /  琉璃鹿','TUTORIAL     /     GLASS HART')+
 rows([
  ['先上阵，再给盾','Deploy and protect','选琉璃鹿。花 3 金买夜市狸，从手里打出。用免费技能「穹顶」指向它，再开战。','Choose Glass Hart. Spend 3 Gold on Night Market Tanuki, play it, then use Glass Dome on it. Start combat.'],
  ['升级，冻结','Upgrade and freeze','升到 2 级，留住酒馆里的第二只夜市狸。冻结免费。开战前还可以再给盾。','Upgrade to Tier 2. Freeze the shop for free to keep the second Tanuki. Use Glass Dome again before battle.'],
  ['做对子，找第三张','Pair, then hunt','买下并打出第二只夜市狸。买「加冰」给其中一只，再刷新。看到第三只就冻结。','Buy and play the second Tanuki. Buy On the Rocks and cast it on either Tanuki. Refresh, then freeze the shop.'],
  ['合金，发现，换位','Triple and reposition','买第三只，打出金卡和发现奖励。买偷吃鼠，上阵、换位、出售。打金币，用穹顶，再开战。','Buy the third. Play the gold card and its reward. Buy, play, move and sell Snack Thief. Cast Gold Coin, use Glass Dome and fight.']
 ],'compact')+note('按亮框操作。教学单独保存，走完第四战仍能在同一局自由练习。','Follow the highlights. The tutorial saves separately. Stay for free practice after the fourth battle.','hand'),'tutorial',true)

const spots=[[10,33.6],[40.6,11],[49,39.8],[60,68.6],[39.5,82.9],[81.7,90.8]]
page('读懂桌面','At the table','RECRUIT',
 shot('desk','星落庭院  /  第 11 回合','STARLIT COURT     /     RECRUIT PHASE',spots.map(([x,y],i)=>'<i class="spot" style="left:'+x+'%;top:'+y+'%">'+(i+1)+'</i>').join(''))+
 '<div class="keys">'+[
   ['八人席','Standings','VS 标明本轮对手。点头像看上次阵容。','VS marks the next rival. Tap a portrait for the last lineup.'],
   ['酒馆','Tavern','顶部升级、刷新或冻结。升星不会换货。','Upgrade, refresh or freeze above. Upgrading keeps the stock.'],
   ['待售区','Offers','上排是商品。看左上星级与右上价格。','Shop above. Tier at top left, price at top right.'],
   ['出战区','Board','最多七位。横拖换位，上拖到酒馆出售。','Up to seven. Drag sideways to reorder or up to the tavern to sell.'],
   ['手牌','Hand','手牌最多十张。左下是英雄与技能。','Your hand holds up to ten cards. Your hero and powers are at bottom left.'],
   ['开战','Battle','看好余额再出发。招募没有时间限制。','Check your Gold before battle. There is no recruit timer.']
 ].map(([z,e,a,b],i)=>'<section><i>'+(i+1)+'</i><div>'+big(z,e)+pair(a,b)+'</div></section>').join('')+'</div>'+
 note('电脑上直接点牌购买或打出。触屏先点牌看详情，再点操作。两种模式都能拖动。','Click to buy or play. On touchscreens, tap to inspect first, then tap the action. Both support dragging.','hand'),'board')

page('金币与库存','Gold and supply','RECRUIT',
 shot('manual','零时天台  /  第 3 回合','MIDNIGHT ROOF     /     TURN 03','','short')+
 scales(['3','通常买价','Buy'],['1','出售所得','Sell'],['1','刷新','Refresh'],['0','冻结','Freeze'])+
 table([['酒馆等级 &nbsp; / &nbsp; Tier','1','2','3','4','5','6'],['随从位置 &nbsp; / &nbsp; Minion slots','3','4','4','5','5','6'],['每种库存 &nbsp; / &nbsp; Copies each','15','15','13','11','9','7'],['升级起价 &nbsp; / &nbsp; Base upgrade cost','5','7','8','9','10','—']])+
 rows([
  ['少一枚，留一轮','One less each turn','开局 3 金，基础收入每轮加 1，最高 10。余钱不会带走。下轮当前升级费少 1 金。冻结保留余货，下轮补空位并解冻。','Base income starts at 3 Gold and rises by 1 to 10. Spare Gold expires. The current upgrade gets 1 cheaper next turn. Frozen stock stays, gaps refill, then the shop thaws.'],
  ['抢同一张牌','Buying from one pool','八人共享库存。待售牌也占份额。卖出或淘汰会归还相应库存。效果生成的虚拟复制不占库存。','All eight players share stock. Offers reserve copies too. Sales and eliminations return them. Virtual copies created by effects use no stock.']
 ],'compact')+note('每批另有一张法术。手里还剩两枚金币时，先比较眼前的法术和两次刷新的价值。','Each batch adds one spell. With 2 Gold left, compare a spell you can see with two speculative refreshes.','cards',19),'money',true)

page('三连与发现','Triple and Discover','RECRUIT',
 duo(shot('merge','三张大魔导师','THREE ARCHMAGES'),shot('discover','首次打出金卡','CHOOSE A REWARD'))+
 lead('手里和场上的同名普通随从一起算。酒馆里，能凑对的牌泛着点点蓝光，能三连的牌亮起一圈金焰。','Count ordinary copies in your hand and on your board. In the shop, faint blue sparks mark a second copy. A ring of golden fire marks the third.')+
 '<div class="alchemy">'+[1,2,3,4].map((e,i)=>(i?i===3?icon('arrow',48):'<span>+</span>':'')+'<div class="foil f'+i+'">'+port(units[231])+'</div>').join('')+'</div>'+
 rows([
  ['三份加成留在一张牌上','Keep the gains','集齐三张，自动合成一张金卡回手。流光掠过牌面，基础攻血翻倍，三份永久加成都保留。场上的原牌也收走了，别忘了把金卡打出来。','All three copies merge into one card in hand. A glint sweeps across the gold foil. It has double the base stats and keeps all three sets of permanent gains. Play it to fill the gap on your board.'],
  ['什么时候打出','Choose your moment','金卡首次打出时，免费发现一个比当前酒馆高一星的随从，最高六星。三级合金，升到四级再打，就能找五星。','The first time you play it, Discover one minion a Tier above your current tavern, up to Tier 6. Merge at Tier 3, upgrade to 4, then play it to look for Tier 5.']
 ])+note('满手时，只有合成能腾出手牌位才可买第三张。给法术和赠牌也留一格。','With a full hand, a third copy must free hand space to be bought. Save room for spells and gifts.','star'),'merge-page',true)

page('开战顺序','Attack order','COMBAT',
 shot('versus','八人桌  /  天台第 8 回合','BOSS CAT     /     GREAT TENGU','','shallow')+
 rows([
   ['开战前','Opening','先记余钱，再从左到右结算回合结束能力，最后处理尾款与结晶。复制阵容，数量多的一方先手，同数随机。预备卵和串联后，结算开战能力。','Record spare Gold. Resolve end effects left to right, then Dues and Crystallize. Copy both boards. The larger team attacks first. Ties are random. Set up eggs and Circuits before start-of-combat abilities.'],
   ['左右轮替','Back and forth','双方交替从各自左边出手，跳过零攻。先满足嘲讽，再考虑追猎，最后随机选合法目标。错位确定迎击者，随后判断助威。双方同时造成伤害。','Alternate attacks, moving left to right on each team. Skip zero Attack. Resolve Taunt, then Hunt, then choose randomly among valid targets. Slip sets the defender before Rally. Both deal damage together.'],
   ['谁留下来','Who survives','胜者的酒馆等级加上每个幸存随从的星级，就是英雄伤害。例子中三级酒馆加二星和四星，共 9 点，先扣护甲。','Add the winner’s tavern Tier to each survivor’s Tier. A Tier 3 tavern plus Tier 2 and 4 survivors deals 9 to the hero, Armor first.']
 ],'compact')+
 table([['回合 &nbsp; / &nbsp; Turn','1–3','4–7','8+','四强 / Top 4'],['伤害上限 &nbsp; / &nbsp; Cap','5','10','15','解除 / None']],'caps')+
 note('开战时只剩四人或更少就解除上限。平局通常无伤。第 24 回合起，平局双方各受 2 点，以后每回合翻倍，最多 60 点。','Four or fewer left at the start lifts the cap. Draws are harmless until turn 24, when each side takes 2. This doubles each later turn up to 60.','heart'),'attack')

page('交锋关键词','Combat keywords','COMBAT',
 duo(shot('spark','护盾  /  冰晶破裂','SHIELD'),shot('rebirth','复生  /  双翼展开','REBORN'))+
 '<div class="terms">'+['T','S','D','V','X','play','death','R','eat','spell'].map((k,i)=>{
     const [z,e,zh,en]=words[k]
     return '<section><b>'+number(i+1)+'</b><div>'+big(z,e)+pair(zh,en)+'</div></section>'
 }).join('')+'</div>'+
 note('同批阵亡者先退场，再处理阵亡触发、亡语和复生，最后才孵化。战斗结束，原阵容归位，战斗强化仅在注明永久时保留。','Clear simultaneous losses first. Resolve death triggers, Last Breath and Reborn before hatching. Your board returns after combat. Only explicitly permanent combat gains stay.','replay',15),'keywords',true)


