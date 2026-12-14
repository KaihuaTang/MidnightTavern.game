import {pages,page,number,jump,art,port,pair,shot,rule,picture,lead,note,scales,mark,slash,icon,rows,duo,face,table,words,units,heroes,spells,gallery,label,big,describe} from './press.mjs'
import {readFileSync} from 'node:fs'
import {chapters} from '../cinema/edit.mjs'
const records=JSON.parse(readFileSync('docs/verification/showcase.json','utf8'))

page('图鉴与练习','Collection & practice','STUDY',
 shot('tale','倒走时钟  /  异常体','U-196     /     BACKWARD CLOCK','','short')+
 scales(['84','英雄','Heroes'],['312','可购随从','Minions'],['72','法术','Spells'],['24','衍生牌','Tokens'])+
 pair('按 C 或从主页打开图鉴。用名称、效果或编号查牌，按星级、种族或关键词筛选。点开一张牌，比较普通与金色效果，点心形收藏。','Press C while recruiting or choose Cards in the lobby. Search by name, rule or ID. Filter by Tier, type or keyword. Compare regular and gold text. Tap the heart to save a favorite.')+
 duo(shot('wall','查找随从','FIND A MINION'),shot('exercise','练习 05  /  嫁接','TRY IT     /     GRAFT'))+
 note('玩法指南 → 种族搭配 → 试一手。十二道独立小题都有两种选法。试错后再看另一种结果，不会动到正在玩的对局。','Guide → Combos → Try it. Each of twelve puzzles offers two moves. Try one, compare the other and return to your game untouched.','book',11),'collection')

page('侦察对手','Read the room','STUDY',
 shot('scout','第 11 回合  /  即将交战','LAST KNOWN LINEUP     /     TURN 11')+
 rows([
   ['先找一张关键牌','Spot one threat','点左侧 VS 对手头像，看它上次出战的阵容和最近交锋。对手这一轮还会再招募。记住最需要应付的一件事。','Tap the portrait marked VS. Check its last lineup and recent fights. That rival will shop again this turn. Pick one threat to answer.'],
   ['故意打小一点','Spend a small hit','对面只剩一个带盾嘲讽？用小随从先碰掉盾，留大攻击打生命。若对面有横扫，把低血核心挪离自己的嘲讽位。','One Taunt with a Shield? Break it with a small attacker and save the big hit for Health. Expecting Cleave? Keep fragile allies away from your Taunt.'],
   ['猜它下一笔买什么','Guess the next purchase','七位对手各有偏好。有人先升店，有人凑对或追逐召唤。它们会根据来牌转向，招募时只参考你公开过的阵容。','The seven bots favor different plans, from upgrading early to collecting pairs or summons. They pivot when the shop changes. They see your last public lineup while recruiting.']
 ])+note('在选将界面调整休闲、标准或专家难度。高难对手会更仔细地比较行动和站位。','Choose Casual, Standard or Expert when drafting. Stronger opponents compare plays and positions more carefully.','people',4),'',true)

page('两血夺冠','Champion at two','REPLAY    06',
 lead('六号桌。只剩 2 点生命的轰鸣号手，连赢五轮。最后一轮要看他手里那张没打出的牌。','Table 06. Roarbugle survives five more fights at 2 Health. Watch the card he keeps in hand.')+
 '<div class="moments">'+[
   ['one','11','扛下 14 点','Down to two','赤霞龙君把号手从 16 血打到 2 血。场上已有两位无脸模特，卖掉谁都可惜。','Crimson Long drops Roarbugle from 16 to 2 Health. Two Faceless Mannequins are already on the board. Both are worth keeping.'],
   ['mirror','15','镜面世界','Mirror World','号手花掉最后的金币。镜面世界复制一位无脸模特，凑出金卡。这一轮，再赢一场。','Roarbugle spends his last Gold on Mirror World. A copy of the Mannequin completes the Triple and he wins again.'],
   ['copy','16','保留手牌','Keep a card','地狱犬留在手里。「终场烟火」把石像鬼打到 121/114。金色模特复制左邻，翻倍变成 242/228。','With Hellhound in hand, the golden Mannequin doubles the Gargoyle’s stats after the fireworks hit. 121/114 becomes 242/228.'],
   ['twins','16','只多 2 血','A margin of two','双方各剩一位模特。号手这边用 156 血接下 154 伤害，同时打出 242 点。活下来，结算 8 点英雄伤害。','Only the two Mannequins remain. Ours takes 154 damage with 156 Health, deals 242 at the same time and survives for 8 hero damage.']
 ].map(([key,id,z,e,x,y],i)=>'<section>'+shot(key)+'<div><div class="foliotag">'+'TURN'+' &nbsp; '+id+'</div>'+big(z,e)+pair(x,y)+'</div></section>').join('')+'</div>'+
 note('点「设置 → 单局存档 → 导入」，在 Replays 中选文件名含 6-Throne 的 JSON。','Choose Settings → Single match → Import. In Replays, open the JSON file with 6-Throne in its name.','history',29),'recap')

page('定格拍摄','Frame the hit','REPLAY    05',
 shot('photo','八岐大蛇  /  焰尾','STARLIT COURT     /     TURN 17     /     05.86 S')+
 rows([
 ['找到接触的那一帧','Catch the contact','战斗或回放中按 P 进入定格拍摄。拖动时间轴，在攻击接触时用左右箭头每次移动 1/30 秒。','Press P during combat or replay. Drag the timeline near an impact and step through it with the arrow keys, 1/30 second at a time.'],
 ['换一个角度','Find the angle','高清 3D 模式下，拖动旋转，右键拖动平移，双击聚焦。滚轮或双指缩放。按 M 切换旋转和平移。','In Full 3D, drag to orbit, right-drag to pan and double-click to focus. Scroll or pinch to zoom. Press M to switch the drag mode.'],
 ['留下干净画面','Take the shot','按 D 开关数值。点「保存 PNG」，导出没有菜单的画面。按 R 或 0 复位，按 P 或 Esc 回到战斗。','Press D to toggle numbers. Save PNG exports a clean frame without the controls. R or 0 resets the camera. P or Esc returns to combat.']
 ])+note('试着把角度压低。可以看见厚实的牌边、腾空的投影和破碎时带着原画的碎片。','Lower the angle to see the card edges, the shadows of airborne minions and the painted surfaces of the fragments.','camera',34),'',true)

page('十二族与中立','Art at the table','WORKSHOP',
 gallery([3,26,54,91,100,128].map(i=>units[i]))+
 gallery([155,186,195,265,289,319].map(i=>units[i]))+
 rows([
 ['让画材讲故事','A world in each medium','野兽踏过木版的刀痕，龙游在皮影的关节间，绿皮从撕碎的演出海报里冲出来。看三连那页，中立随从用黑白漫画，只留一笔黄。','Beasts roam carved prints. Dragons bend at puppet joints. Greenskins tear through gig posters. The neutral Archmage on page 8 lives in a black and white comic with one splash of yellow.'],
 ['一眼读牌','Read the corners','上下两排按第 11 至 16 页的顺序排列。找攻击看左下，找生命看右下。倾斜卡牌时，亮光会沿着金属包边滑过去。','Both rows follow the order on pages 11 to 16. Attack sits at bottom left and Health at bottom right. Tilt a card to catch light along its metal rim.'],
 ['六张背面','Six card backs','每桌一副牌背。三维场景里，列车沿高架转弯，狐面眨眼，铜狮口中涌出金液。招募时，去桌边找两处会回应你的摆件。','One back for each table. A train rounds a viaduct. A fox mask blinks. Gold pours from a lion’s jaws. Explore the edges of each 3D set during recruiting to find two working props.']
 ],'compact')+
 '<div class="backs">'+[0,1,2,3,4,5].map(i=>art(i?'back-'+i:'back')).join('')+'</div>','design')

const waveform=JSON.parse(readFileSync('.work/book/motif.json','utf8'))
const sound='<div class="score"><svg viewBox="0 0 848 186" xmlns="http://www.w3.org/2000/svg">'+waveform.map((a,i)=>{
    const x=i*2+1,s=a*65+1
    return '<path stroke="'+(i<141||i>=211&&i<265||i>=371?'#ffb455':'#6cb8bd')+'" d="M'+x+' '+(93-s)+'v'+(s*2)+'" stroke-width="1.3"/>'
 }).join('')+'</svg><div><span>00:00</span><small>THE MOMENT YOU BOARD</small><span>01:36</span></div></div>'
page('报站的三个音','The station call','WORKSHOP',
 lead('圆号先吹 D，落到 A，再跳到 E。到了牌桌，同一个开头长成了五个音。','A horn falls from D to A, then leaps up to E. At the table, the same opening becomes a five-note tune.')+
 '<div class="notes">'+['D5','A4','C5','E5','D5'].map((key,i)=>'<span style="--h:'+([56,8,39,73,56][i])+'px">'+key+'</span>').join('')+'</div>'+
 table([['曲名 &nbsp; / &nbsp; Track','场合 / Scene','BPM'],
  ['79 号夜线 &nbsp; Night Line 79','主页 / Lobby','108'],
  ['十二张回执 &nbsp; Twelve Receipts','剧情 / Story','60'],
  ['今天也开桌 &nbsp; A Table for One','尾声 / Epilogue','60'],
  ['吧台留座 &nbsp; Save Me a Stool','招募 / Recruit','94'],
  ['八人快线 &nbsp; Express for Eight','战斗 / Combat','140'],['云端四强 &nbsp; Four Above the Clouds','四强 / Final four','156'],
  ['朝阳请客 &nbsp; Sunrise Picks Up the Tab','胜利 / Win','120'],['雨中末班车 &nbsp; Last Train in the Rain','失利 / Loss','120']
 ],'music')+
 pair('同一串音到了故事里，换钢琴先开口，单簧管接话。十二封信各有八小节，读得慢，乐曲就再走一遍。','Piano opens the story. A clarinet answers. Each of the twelve letters lasts eight bars. Linger over a page and the music comes round again.')+
 sound+
 pair('上图是预告片配乐《登车那一刻》。全曲 96 秒，每分钟 120 拍。第 83 秒，时钟停了两拍。','The Moment You Board runs 96 seconds at 120 BPM. Find the gap at 1:23 in the score above. The clock stops for two beats.')+
 note('设置里有音乐和音效两个音量。调低音乐，听听电路闭合、虫卵破壳和机翼到位的声音。','Lower the music and listen for a circuit closing, an egg cracking and wings locking into place.','audio',28),'music-sheet',true)

page('按键与舒适度','Controls & comfort','REFERENCE',
 shot('settings','设置  /  震屏默认关闭','SETTINGS     /     CAMERA SHAKE OFF BY DEFAULT','','controls-image')+
 duo('<div>'+big('招募时','Recruiting')+
    table([['R / F','刷新或冻结 · Refresh / freeze'],['U','升级酒馆 · Upgrade'],['Q / W','发动技能 · Use powers'],['1–9 / 0','打手牌 · Play slots 1–10'],['1–3','选择发现 · Discover choice'],['G / C','指南或图鉴 · Guide / cards'],['Space','开战 · Battle'],['Esc','取消或设置 · Cancel / settings']],'shortcuts')+'</div>',
    '<div>'+big('战斗时','Combat')+
    table([['Space','播放或暂停 · Play / pause'],['← / →','前后一步 · Step'],['Enter','跳到结果 · Skip to result'],['S','切换速度 · Speed'],['V','切换镜头 · Cycle view'],['B','轻微震屏或关 · Light / off'],['P','定格拍摄 · Photo mode'],['L','战报 · Log']],'shortcuts')+'</div>')+
 note('按 V 循环切换平稳、特写、固定。看不清数字时，选固定并关震屏。「减少动态」也会关闭震屏。设备吃力时试试流畅画质。','V cycles Steady, Close-up and Fixed. To read numbers, try Fixed with shake off. Reduce motion also disables shake. Light graphics can help on slower devices.','settings'),'controls')

page('存档与回放','Saves & replays','REFERENCE',
 shot('record','战绩  /  第 16 回合','HISTORY     /     LAST BATTLE')+
 rows([
 ['保存这一手','Keep your place','浏览器允许本地存储时，招募操作会自动保存。战斗中刷新会重播本场。每种模式最多保留 60 条摘要和 16 局完整回放，空间不足会提早清理。','With browser storage, recruiting saves automatically. Reload mid-battle to replay the fight. Each mode keeps up to 60 summaries and 16 full replays, fewer if space runs low.'],
 ['换台电脑接着玩','Move to another computer','在「设置」点「保存全部进度」。把下载的 JSON 带到新电脑，在设置里点「加载全部进度」，选文件。酒馆对局、教学、剧情、练习、收藏、战绩和设置都跟你走。','In Settings, choose Save all progress. Take the JSON to the new computer. Choose Load all progress and open it. Your match, tutorial, story, practice, favorites, history and settings travel together.'],
 ['只带走一局','Take one match','在「设置 → 单局存档」导出或导入。导入进行中的对局会替换同模式存档。完赛文件只加入「战绩与回放」，可任选一轮，看另一桌交锋。','Use Export or Import under Settings → Single match. A live match replaces the save for its mode. Finished games go to Match history. Pick any turn and pairing to replay.']
 ],'compact')+note('确认加载后，文件会替换当前浏览器中的全部进度和设置。想留两份，点「先保存全部进度」。','Loading a full backup replaces all progress and settings in this browser. To keep both copies, choose Save current progress first.','history'),'archive',true)

await import('./station.mjs')

const cutlist=chapters.map(([time,z,e])=>'<div><strong>'+number(Math.floor(time/60))+':'+number(Math.floor(time%60))+(time%1?'.5':'')+'</strong><b>'+z+'</b><em>'+e+'</em></div>').join('')
page('拍摄场记','The shot list','FILM',
 shot('trailer','焰尾  /  星落庭院','TURN 17     /     STARLIT COURT','','shallow')+
 '<div class="cutlist">'+cutlist+'</div>'+
 pair('片头、剧情与对局均在游戏内实录。六局各有八位电脑选手。剪辑时切换了回合、镜头和播放速度。','Captured in the game, from the lobby and story to six matches with eight AI players each. The edit changes turns, camera angles and speed.')+
 table([['文件 / File','场地 / Venue','英雄 / Hero','回合 / Turns'],...records.map(r=>[number(r.venue+1)+' · '+r.seed,r.table[0]+' · '+r.table[1],r.hero[0]+' · '+r.hero[1],r.rounds])],'replays')+
 note('六份记录共 93 轮、308 次交锋。想看完整的冠军路线，按文件编号导入对应回放。','Six records, 93 turns and 308 fights. Import a file by number to follow its champion through the full match.','replay',29),'film')

const credit=(a,b,c,d)=>'<section>'+big(a,b)+pair(c,d)+'</section>'
page('来源与署名','Credits & sources','IMPRINT',
 '<div class="imprint">'+art('tales/junction')+'<strong>00:00</strong><span>MIDNIGHT TAVERN &nbsp; / &nbsp; 79</span></div>'+
 credit('零时酒馆','Midnight Tavern 3.1.0','总设计 汤凯华　／　制作人 汤凯华。由 GPT-6.3-Astra 实现，插画使用 OpenAI 图像生成工具绘制。《零时酒馆》是非商业同人作品。','Lead Designer Kaihua Tang　/　Producer Kaihua Tang. Implemented by GPT-6.3-Astra. Illustrations made with OpenAI image generation. Midnight Tavern is a noncommercial fan project.')+
 credit('第 79 站','Station 79','断环、异常档案与六位来客改编自项目提供的《断环协议》及 SCP 基金会。角色形象、故事和技能均为酒馆重新设计。本作与 SCP Wiki 或其他游戏的发行方无隶属关系。','Station 79, its broken ring, files and six guests adapt the supplied RINGFALL and the SCP Wiki. The guests are Yan Shen, The Usher, Glass Hart, Paper Moth, Salt Bride and Mother of Dawn. This is an independent work.')+
 pair('原作与贡献者　/　The Administrator、SCP Wiki 作者群、Jerden、far2、Aelanna、qntm。','About the SCP Foundation · Object Classes · Logs of Anomalous Items, Extranormal Events and Unexplained Locations · Foundation Iconography · Antimemetics Division Hub<br>scp-wiki.wikidot.com  /  See docs/licenses/attribution.md and ringfall.md.','small')+
 credit('共享许可','Share alike','游戏、手册和影片的创作与改编部分采用知识共享署名—相同方式共享 3.0 未本地化版。请保留来源，注明修改。第三方资源沿用各自许可。','Game, guide and film under CC BY-SA 3.0. Credit the sources and indicate changes. Third-party works retain their own licenses.  creativecommons.org/licenses/by-sa/3.0/')+
 pair('Three.js · MIT　/　Inter、Anton、Barlow Condensed、IBM Plex Mono、Noto Sans CJK · OFL 1.1','VSCO 2 CE samples by Sam Gossner and Simon Dalzell, edited by Elan Hickler / Soundemote · CC0 1.0. Full notices are embedded in the game and included in the source package.','small'),'credits')

page('天亮见','Until dawn','',
 art('tales/sunrise','bleed')+'<div class="farewell"></div><div class="plate-id">'+mark+'<b>STATION 79<br>LAST TRAIN</b><span>MT &nbsp; / &nbsp; 79<br>36 &nbsp; / &nbsp; 36</span></div>'+
 '<div class="farewell-type">'+slash+'<h1>天亮见。</h1><strong>UNTIL DAWN</strong>'+
 pair('最后一把椅子归你。记得给猫留个靠窗的位置。','The last chair is yours. Save the cat a spot by the window.')+
 jump(2,'返回目录 &nbsp; / &nbsp; BACK TO INDEX &nbsp; '+icon('arrow',24))+'</div>'+
 '<div class="colophon"><b>零时酒馆 &nbsp; / &nbsp; MIDNIGHT TAVERN</b><span>CC BY-SA 3.0</span></div>','after')


