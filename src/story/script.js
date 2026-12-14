// Dialogue for STOP 79. Each receipt is a private message to the person
// running the bar. Her own destination only becomes legible after the last.
export const people={
 rail:['十二线联合广播','All lines'],
 kinu:['绢羽　·　信号员','Kinu　·　Signals'],
 bar:['白姨　·　酒馆老板','Bai　·　Proprietor'],
 cat:['橘猫店长','Boss Cat'],
 ticket:['打票机','Ticket press'],
 you:['你　·　见习发牌员','You　·　Relief dealer'],
 girl:['小读者','A little reader'],
 mother:['龙婆婆','Grandma Long'],
 note:['回执背面','On the back'],
 boy:['阿豆','Bean'],
 letter:['挂号信','Registered post'],
 street:['目击记录','A witness'],
 desk:['天台值班簿','Rooftop ledger'],
 station:['第 79 站','Station 79']
}
const beat=(key,who,zh,en,prop='',cue='')=>({key,who,line:[zh,en],prop,cue})
export const milestones=[
 ['复写纸','Carbon copies'],['替她留一份','Keep it warm'],['退回原处','Return to sender'],['有人接班','Shift Covered']
]
export const intro=[
 beat('welcome','rail','下一站，第七十九站。换乘的旅客，请到天台酒馆认路。','Next stop, Station 79. For connections, bring your ticket to the rooftop tavern.','lines','rain'),
 beat('signal','kinu','别急着下车。每天零点，十二个世界的第七十九站都会叠在一起。你那边的天台，往这儿走。','Mind the step. Every midnight, twelve worlds share this one station. The stairs to your rooftop are over here.','window','arrive'),
 beat('shift','bar','头一回来代班？劳驾，先把那一摞时刻表摊开。','First shift? Be a dear and spread out those timetables for me.','fan'),
 beat('shift','you','十二张。全是零点。连这圈咖啡印儿都一样。','Twelve of them. Midnight on every one. Even the coffee rings match.','copies','splitflap'),
 beat('shift','bar','猫爪子底下那张蓝的就别动了。三十年前的旧票，它当宝贝呢。','Leave the blue one under his paws. That ticket’s thirty years old. He treasures it.','','cat'),
 beat('read','bar','钟和路牌都分不清谁是谁，好在每个世界的牌都有自己的规矩。','The clocks and signs can’t tell the worlds apart. But each one plays cards by its own rules.','reader'),
 beat('read','kinu','你替客人把家乡的本事打出来。这台老机器一认出来，列车就有路了。','Play a hand the way they play back home. When this old press recognizes the move, it sets a route for the train.','reader','punch'),
 beat('shift','bar','来，发牌员。先帮帮窗外那位吧。他闺女等着听下半截故事呢。','Dealer, let’s start with the big fellow at the window. His daughter’s waiting for the end of a story.')
]
// [stop, invitation, the first voice at home, reply, private receipt, postscript]
const passengers=[
 [
  ['西山书屋','West Hill Bookshop'],
  ['我走的时候，她拿手指夹着那一页。早知道该给她留张书签。','She had a finger between the pages when I left. I should have given her a bookmark.'],
  'girl',['你看，刚才月亮在天上。你一回来，它就照到这一行了。','Look! The moon was all the way up there. Now you’re home, it’s right here on the page.'],
  ['票根刚好够长。山君在下联摁了个爪印。收件人写着「天台那位」。','The ticket makes a perfect bookmark. On the stub, a paw print. Addressed to “the lady on the roof.”'],
  ['那本书又读了一遍。她还是要听月亮下山那一段。','We read the book again. She always asks for the part where the moon comes down the hill.']
 ],
 [
  ['船坞摇篮','Cradle Dock'],
  ['大船全睡了。最小那艘还得人摇，松一只手就醒。','The big ships are asleep. I’m still rocking the littlest one. Let go for a second and she’s wide awake.'],
  'guest',['嘘……听见那个咔哒声了？那是它在打呼噜。','Hear that tiny click? That’s her snoring.'],
  ['机械臂接了班。技师腾出一只手，把铜指印稳稳地盖在下联。','A brass arm takes over the rocking. With her free hand, the engineer stamps the stub.'],
  ['最小那艘学会了自己靠岸。就是还想让人摇两下。','The littlest can dock by herself now. Still likes a little rock before bed.']
 ],
 [
  ['旧河桥','Old River Bridge'],
  ['他记得河，记不得桥。喊大名也不答应。你等我翻翻旧簿子……','He remembers the river. He’s forgotten the bridge. Won’t answer to his full name either. Let me check the old book…'],
  'guest',['阿豆！往这儿看，第三盏灯底下！','Bean! Over here, under the third light!'],
  ['雾里举起一只小手。星官在下联写完大名，又添上两个小字。','A small hand waves through the mist. After his formal signature, the astronomer adds a nickname.'],
  ['阿豆记住了桥。他还说，下回来接你。','Bean remembers the bridge now. He says he’ll come and meet you next time.']
 ],
 [
  ['长面街','Long Noodle Lane'],
  ['娘的寿面快出锅了。还差一把火。邻居家也支了口小锅。','Mum’s making birthday noodles. One more puff of flame should do it. And there’s a little pot next door.'],
  'mother',['那位在天台上卖酒的，哪天肯下来吃碗热的？','When will that lady on the roof come down for a hot meal?'],
  ['面条长，从这盏灯下一直挑到那盏。龙君在下联签了名，油点溅到白姨手背上。','The strand stretches from one lamp to the next. The dragon signs. A drop of broth lands on Bai’s hand.'],
  ['面摊又添了张凳子，放在靠窗那桌。','Another stool at the noodle stand. It’s at the window table.']
 ],
 [
  ['日照诊所','Sunlit Clinic'],
  ['这人说他没家。他倒能闭着眼睛画出回去的路。','He says he has no home. Funny, he can draw the way back with his eyes closed.'],
  'guest',['沿这两棵树走，拐个弯就到。诊所还给他留着一只杯子。','Past those two trees and round the corner. His cup’s still waiting on the sill.'],
  ['流浪汉把餐巾纸翻过来，替你画了一条近路。从吧台到月台，只有十七步。','On the back of a napkin, the drifter draws you a shortcut. Just seventeen steps from the bar to the platform.'],
  ['窗台的薄荷长到杯口了。那张手绘地图，一路都好用吧？','The mint’s reached the rim of the cup. Did that hand-drawn map get you there?']
 ],
 [
  ['倒门巷','Backward Alley'],
  ['门上写着「拉」。你可别信。小鬼搬着板凳，等着看你笑话呢。','They put a PULL sign on the door. Don’t fall for it. The imp’s brought a stool to watch the fun.'],
  'guest',['今天他倒把牌子挂对了。凳子呢？','Well, he’s fixed the sign for once. Where’s his stool?'],
  ['板凳搁在车门边。小鬼说「她膝盖疼，下车好踩」。你这才看见白姨磨偏的鞋跟。','The stool’s at the train door. “For her bad knee,” says the imp. You notice how unevenly Bai’s heels have worn.'],
  ['小鬼又改了块牌子。这回写的是「请坐」。','The imp changed the sign again. It says HAVE A SEAT.']
 ],
 [
  ['解冻河','Thawwater'],
  ['春天才到的船，今晚先帮我留个泊位。','Her ship won’t arrive till spring. Save her a berth tonight, will you?'],
  'guest',['听，冰开了。两块石头碰一下，就是兄弟俩打招呼。','Hear the ice break? That little clink is how two stone brothers say hello.'],
  ['春天到站了。下联有一行字，写得像一枝霜花。「今年开河，换我来。」','Spring has arrived. A line of frost flowers on the stub reads, “I’ll take the first thaw this year.”'],
  ['你留的那个泊位，成了一条街最热闹的渡口。','The berth you saved is now the busiest crossing in town.']
 ],
 [
  ['海底邮局','Seabed Post Office'],
  ['信封套着信封。外头写「防章鱼」。里头写「也防猫」。头一浪来了，让小家伙接稳。','An envelope inside an envelope. “Octopus proof.” Then “Cat proof too.” Catch the first wave, little one.'],
  'letter',['挂号信，十二封。请「天台那位」亲启。','Twelve registered letters. For the eyes of the lady on the roof.'],
  ['最早的邮戳是三十年前的今天。店长别过头去，装作很忙。','The oldest is postmarked thirty years ago today. The cat turns away and looks terribly busy.'],
  ['寄来的十二封回信都很干。看来内层信封真管用。','All twelve letters arrived dry. That second envelope really works.']
 ],
 [
  ['停电区','Blackout District'],
  ['停电那晚，路灯陪她走了十七站。到家门口，她又把路灯送了回来。','The night the grid went down, a streetlight walked her home. Seventeen stops. Then she walked it all the way back.'],
  'street',['纸蛾展开了翅膀。纸上两个字，「回家」。','The paper moth opens its wings. Two words in the folds. “Go home.”'],
  ['十七盏路灯一路亮到门口。这次，最后一盏自己长脚走回了站台。','Seventeen lamps light the way. This time the last one grows feet and walks back on its own.'],
  ['最后一盏路灯爱上了散步。你若在巷口遇见它，跟它说声晚安。','The last lamp has taken up walking. Wish it goodnight if you see it.']
 ],
 [
  ['糖罐隧道','Sugar Jar Tunnel'],
  ['我问谁肯值夜。有个还没出壳的，在里头敲了两下。','I asked who could work nights. Someone still in an egg knocked twice from inside.'],
  'guest',['小的来探班。我值夜。','The little one can visit. I’ll take the shift.'],
  ['萤火领着小一号的光点，从近路穿过柜台。在下联留下一大一小两个指印。','A firefly leads a smaller light along the shortcut. They leave two prints, one big, one small.'],
  ['小家伙已经学会自己打票。一张票要敲两下。','The little one can punch a ticket now. Two knocks, every time.']
 ],
 [
  ['起跑街','Starting Line'],
  ['头一次看店，手抖吧？我徒弟头盔里缝着我的头场成绩。倒数第一。','Nervous on your first shift? My apprentice sewed my first race result inside his helmet. Dead last.'],
  'guest',['他头一回自己领车队。大家伙，轻点儿吹！','First time he’s led the convoy. Easy on those horns, folks!'],
  ['喇叭齐齐转向你，忽然安静。窗里的人举起双手，无声地鼓掌。别吵醒船坞里的小家伙。','Every horn turns your way. Silence. Behind the glass they applaud without a sound. That little ship’s asleep.'],
  ['今天练的是怎么停下来。全街只撞翻了一只空桶。','Today we practised stopping. Just one empty barrel went over.']
 ],
 [
  ['晨钟总站','Daybreak Central'],
  ['三十年前，我够不到窗台。有人抱我上了车，自己留在下面。今晚我得亲眼看着她上来。','Thirty years ago, I couldn’t reach the window. Someone lifted me aboard and stayed behind. Tonight I want to see her get on.'],
  'guest',['小报童，把手给我。咱们一块儿向窗下敬个礼。','Give me your hand, paperboy. Let’s salute the lady on the platform.'],
  ['白姨也回了礼。旧钟的分针终于往前走了一格。','Bai salutes them back. At last the minute hand takes one step forward.'],
  ['今天也有人把孩子抱到车窗前。站在下面的，是新来的发牌员。','Another child at the window today. This time it was the new dealer who lifted them up.']
 ]
]
export const stops=passengers.map(([title,wish,speaker,home,receipt,post],i)=>({
 title,wish,speaker,home,receipt,post,hero:72+i,tribe:i<9?i:i+1,key:'station-'+String(i+1).padStart(2,'0')
}))


// At the counter. The little mechanical objects enclose the QR-free paper
// ephemera that tie the different print styles together.
export const lunch=[
 beat('boxes','bar','别动那个柜子，里头……哎哟，全滚出来了。','Don’t open that cupboard, the… Oh dear. There they all go.','','lid'),
 beat('boxes','you','十二只空饭盒。一年一只，盒盖上都刻着同一句话。明天还。','Twelve empty lunch tins. One for each year. The same two words scratched into every lid. “Back tomorrow.”','lid'),
 beat('boxes','bar','你别跟着他们瞎操心。我就是记不起来，上一次下楼是几时了。','Don’t you start fussing too. I just can’t quite remember when I last went downstairs.')
]
export const packageScenes=[
 beat('post','kinu','挂号信里有一封退信。拆开瞧瞧，三十年前盖的戳。','One letter came back. Open it. Look at that stamp, thirty years ago.','peel'),
 beat('post','letter','事由　休假一日。　退件原因　代班人未签名。','Request for one day off. Returned unsigned by the relief dealer.','leave','tear'),
 beat('post','bar','头几年还填。后来就省了。过了零点，谁还肯替人看店？','I kept filling them out for a few years. Who’d mind a bar for somebody after midnight?'),
 beat('post','you','店长把笔朝你滚了半圈。','The cat nudges a pen across the counter.','catch','pen')
]
export const reveal=[
 beat('shift','bar','十二位都到家了。翻个牌子吧，今晚照常营业。','All twelve home safe. Turn the sign, please. Business as usual.','','splitflap'),
 beat('read','kinu','慢着，底下还有一联。替我把纸带拉出来。','Wait. There’s a second copy underneath. Pull the strip out for me.','pull'),
 beat('read','desk','代班表。十二个月，十二个午夜。爪印、铜指印、油点子……他们早就约好了。','A rota. One midnight each month. A paw print, a brass thumb, a spot of broth. They planned it all along.','rota','splitflap'),
 beat('pass','cat','喵。','Mrrp.','','cat'),
 beat('pass','kinu','三十年前的蓝票，它一直替你收着呢。白姨，这次有人签字了。','He’s been keeping that blue ticket safe all this time. Look, Bai. It’s signed.','paw','punch'),
 beat('shift','bar','都排到明年了。那今天呢？','You’ve got the whole year covered. What about tonight?')
]
export const chooseWhere=[
 [['空饭盒','Lunch tin'],['长面街，吃碗热面','Hot noodles on Long Noodle Lane']],
 [['保温壶','Tea flask'],['旧河桥，看场日出','Sunrise on Old River Bridge']]
]
export const chooseWith=[
 [['我守到天亮','I’ll keep the bar'],['店长陪白姨下车','The cat goes with Bai']],
 [['我陪她下车','I’ll go with her'],['店长守到天亮','The cat keeps the bar']]
]
export const endingPlate=(where,withHer)=>(where?'bridge':'noodles')+(withHer?'-two':'-cat')
export function ride(where,withHer){
 const guest=withHer?'you':'cat'
 return [
  beat(withHer?'cover':'read',guest,withHer?'店长坐到高凳上。两只爪子，刚好搭到打票机。':'你接过钥匙。围裙的口袋里，还有半袋猫饼干。',
   withHer?'Up on the high stool, the cat can just reach the press.':'You take the keys. There’s half a bag of cat biscuits in the apron.','handoff','key'),
  beat('board','bar','要是关门前有人来，记得咱们第一句说什么吗？','And if somebody comes in just before closing? Remember the first thing to say?'),
  beat('board',guest,'一个人也开桌。','One’s enough to start a game.','reverse','sign'),
  beat('depart','station','七十九站，末班车。发车。','Last train from Station 79. All aboard.','depart','depart'),
  where?beat('sunrise','boy','白姨，太阳从哪边上来？','Bai, which way does the sun come up?','','oar'):
        beat('ramen','mother','第十三只饭盒。空着。今天坐这儿吃。','Here’s tin number thirteen. Empty. Today you sit down and eat with us.','','bowl'),
  where?beat('sunrise','bar','我也头一回看。咱俩等着。','My first time seeing it too. Let’s wait and find out.'):
        beat('ramen','bar','好。麻烦给我来一碗，坐这儿吃。','All right. One bowl for here, please.'),
  beat(endingPlate(where,withHer),guest,
   where?(withHer?'她把茶倒在两个搪瓷盖里，分给你一个。':'第二只盖子装了温水。店长先试了试温度。'):
         (withHer?'你们并排坐。收音机里报的时间已经过了零点。':'店长把小板凳拖到她脚边，蜷起尾巴。'),
   where?(withHer?'She pours the tea into two enamel lids and hands you one.':'He tests the warm water in the second lid with one paw.'):
         (withHer?'You sit side by side. On the radio, it’s a minute past midnight.':'The cat drags the little stool over to her feet and curls up.'),
   withHer?'company':'familiar'),
  beat(endingPlate(where,withHer),'bar','到站。今天不用替我留饭。','Arrived safely. No need to keep my dinner warm.','return','punch')
 ]
}
export const safePass=[['我替你把票留在窗边。','I’ll keep a ticket for you at the window.'],['这一桌散场了。火车照常开。','The table’s clear. The train is right on time.']]

