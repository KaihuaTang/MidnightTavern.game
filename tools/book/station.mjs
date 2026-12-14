// Four spoiler-light pages on the night line and the hands that run it.
import {page,shot,duo,rows,lead,pair,note,big} from './press.mjs'

page('十二个零点','Twelve midnights','STORY    /    PROLOGUE',
 shot('intro','第 79 站  /  十二线联合广播','STATION 79     /     ALL LINES','','route-still')+
 lead('同一座酒馆，有人来争冠军，有人来问路。','At this tavern, some play for the title. Others need directions.')+
 duo(shot('gate','对局  /  八人入席','EIGHT SEATS'),shot('tickets','剧情  /  复写纸','CARBON COPIES'))+
 pair('每天零点，十二个世界的第 79 站叠在一起。站名、钟点、时刻表上的咖啡印全都一样。绢羽怎么分清这十二条线？','At midnight, Station 79 in twelve different worlds becomes a single station. The signs, clocks and even the coffee stains match. How can Kinu tell the lines apart?')+
 pair('白姨的老打票机还认得每个世界打牌的规矩。你来替她发牌。客人亮出家乡的本事，机器就能在票上打出回家的那条线。','Bai’s old ticket press still remembers how each world plays cards. Take over the deal. Play by a guest’s rules. The press will punch a route home.')+
 note('首页点「剧情模式」，一次学一族。牌局和故事各自保存。','Choose Story mode to learn one type at a time. Your match and story save separately.','book',31),'story-hall')

page('西山书屋','West Hill Bookshop','STORY    /    01',
 shot('tiger','月痕山君  /  野兽','CRESCENT TIGER     /     BEAST','','tiger-still')+
 lead('女儿还把手指夹在那一页。让快递隼第一击打出 6 点，送父亲回家。','His daughter is holding their place in the book. Deal 6 on Courier Falcon’s first strike to get him home.')+
 duo(shot('trial','排出先后','SET THE ORDER'),shot('solve','看交锋结果','CHECK THE HIT'))+
 rows([
   ['让谁先出手','Who goes first?','试试两种顺序。快递隼先打时，目标还没受伤，第一击只有 3 点。把火花犬放到最左边，再按「开战」。','Leading with the Falcon deals just 3 to an unhurt target. Put Spark Pup first and try again.'],
   ['看见伤口','Find the wound','火花犬先咬一口。快递隼攻击受伤目标，追猎额外加 3 点，合计 6 点。回到对局，记住护盾挡下的伤害不算伤口。','The Pup leaves a wound. Hunt adds 3 to the Falcon’s first hit, bringing it to 6. A Shield would prevent that wound.']
 ],'compact')+
 note('每张牌都能点开阅读。卡住了就点「看提示」。选错可以重来，想比较两种结果也可以再试。','Tap a card to read it. Ask for a hint, retry a move or compare the two results.','cards',11),'story-trial',true)

page('收好每一张票根','Keep every stub','STORY    /    02–12',
 shot('route','时刻表  /  第四位客人已到站','TIMETABLE     /     FOUR ARRIVALS','','route-still')+
 duo(shot('stub','回执背面  /  山君的爪印','THE FIRST STUB'),shot('lunch','幕间  /  留一份','KEEP IT WARM'))+
 rows([
   ['四站以后','After four stops','白姨又没顾上吃饭。空饭盒和保温壶，替她留哪件？这决定了末班车的去处。','Bai has missed dinner again. Keep a lunch tin or a tea flask for her. This choice sets the destination.'],
   ['八站以后','After eight','拆开退回的挂号信。点时刻表上亮起的站，重读回执，找出客人们共同的牵挂。','Open the returned letter. Revisit lit stops on the timetable and look for a thread in the receipts.'],
   ['十二站以后','After twelve','选谁接班，谁陪白姨下车。两个去处、两位同伴，合计四个结局。重看终幕可以改选。','Choose who goes with Bai. Two stops and two companions give four endings. Replay the epilogue to try another.']
 ],'compact')+
 note('时刻表上点「再起前程」，确认后只清空剧情票根、选择和结局。可先备份。','Choose Restart story on the Timetable. Confirm to clear only story stubs, choices and endings. Save all progress first to keep a copy.','history',29),'story-route',true)

const portrait=(id,k,z,e)=>'<figure class="detail '+id+'"><div><img alt="" src="stills/'+id+'.jpg"></div><figcaption><kbd>'+k+'</kbd><b>'+z+'</b><span>'+e+'</span></figcaption></figure>'
page('信号员与店长','Kinu and Boss Cat','MODEL SHOP    /    79',
 '<div class="operators"><section>'+portrait('visor','N','绢羽','KINU')+
 '<div>'+big('六片翼甲','Six folding wings')+
 pair('把指针移向绢羽。眼神先到，头部随后追上。近了，蓝色面罩落下，两侧的铰链分段转动。点击她，听一声信号，读读她的问候。','Move toward Kinu. Her eyes turn, then her head follows. A blue visor lowers and the hinges open in sequence. Tap her for a signal and a greeting.')+
 pair('发梢的骨骼在转身后才停稳。翼甲沿各自的转轴展开，金属表面的高光跟着滑动。','The joints in her hair settle a moment later. Light moves over the metal as each wing pivots on its own axis.','small')+'</div></section>'+
 '<section>'+portrait('split','B','橘猫店长','BOSS CAT')+
 '<div>'+big('八条触手','Eight tentacles')+
 pair('靠近鼻尖，轻点橘猫，或按 B。橘毛从中间分开，八条触手卷出来。有些吸盘睁开眼睛，有些咧开牙齿。趁你分神，最右边的牌已被卷住了。','Hover by the nose, tap Boss Cat or press B. Eight arms unfurl. Some suckers blink. Others bare their teeth. While you’re looking back, one arm wraps around the rightmost card.')+
 pair('拽一下那张牌，绢羽会出手解围。也可以直接点她，或按 N。','Tug the trapped card and Kinu comes to the rescue. You can also tap her or press N.','small')+'</div></section></div>'+
 '<div class="deck-study">'+shot('result')+'<div>'+big('本店颁奖人','A familiar face')+
 pair('拿到第一名，再看一眼奖杯。橘猫店长这次戴上了王冠。','Take first place and look inside the trophy. Boss Cat has put on the crown.')+'</div></div>'+
 note('主页按 1、2、3 翻牌，按 H 轮换 18 组。把指针停在钟面数字上，找找本站的站号。等店长抓住牌，再看一眼时间。','Use 1, 2 and 3 to flip cards and H to cycle 18 spreads. Hover over the clock digits to find the station number. Check the time again when the cat catches a card.','cat',3),'operators-page')

