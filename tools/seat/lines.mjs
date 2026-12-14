// Each alternative starts at the same untouched turn. Numeric operands refer
// to public card instance IDs, never to a mutable index in a shortened row.
// market, buy, sell, play, move, ability, choose, level and roll call game.js.
export const cases=[
 {
 turn:11, title:['两张都留吗？','Spend the spells?'],topic:['吞噬','Devour'],
 brief:['两只面具精都盯着酒馆。买下并施放风向标，队首夜魔自动获得加成。手里的花露和烈焰酒怎么用？','Two Mask Fiends are eyeing the tavern. Buy and cast Weathervane. It buffs Night Stalker automatically. What do you do with Dewdrop and Liquid Fire?'],
 aim:['让两只面具精进场时的攻击之和最高。','Maximize the two Mask Fiends’ combined Attack at the start of combat.'],
 tip:['面具精结算时检查手牌数。吞噬拿走的是整张随从的攻防。','Each Fiend checks your hand at turn end. Devour takes all the stats of an offer.'],
 why:['都留着，两只面具精分别吃到 9/9 和 3/4。少一张手牌就会让它们一起挨饿。这三手都能取胜，留牌给下回合攒下的属性最多。','Holding both spells feeds the Fiends a 9/9 and a 3/4. Playing even one spell leaves both hungry. All three lines win this combat. The untouched hand builds the strongest Fiends for the next turn.'],
 choices:[
 ['s11','两张都给左侧面具精','Cast both on the left Fiend','b84 p84 p18/15 p28/15'],
 ['u127','两张都留','Keep both spells','b84 p84'],
 ['s74','只给左侧面具精花露','Use only Dewdrop on the left Fiend','b84 p84 p18/15']
 ],metric:'attack',expected:[81,88,78],damage:[11,11,11]},
 {
 turn:5,title:['深海搭档','A partner at sea'],topic:['第二技能','Second power'],
 brief:['第 5 回合，白蛇可再选一个英雄技能。选好后先用新技能，再花 4 金升级、3 金买墨龙，把它放在最右边。','It’s turn 5. Lady White Snake can take one more power. Use the new power if active, upgrade for 4 Gold, buy Ink Dragon for 3 and play it on the far right.'],
 aim:['选一位能让你赢下这场战斗的搭档。','Which partner wins this fight?'],
 tip:['花光金币后，队首契约商有 6 点生命。对面能在开场打出 6 点伤害，它能活下来吗？','After you spend all your Gold, the first Dealer has 6 Health. Can it survive 6 opening damage?'],
 why:['哪吒给队首契约商 +1/+1，刚好让它在开场伤害后剩 1 血。它出击阵亡，复生后又攻了一次。沈雁能养大墨龙，灵媒主播能在败后补给。两者的价值更偏向后续回合。','Nezha’s +1/+1 leaves the first Dealer at 1 Health after the opening hit. It attacks, dies and returns with Reborn to attack again. Yan Shen grows the dragon and Ghost Streamer offers insurance after a defeat. Their value extends beyond this one fight.'],
 choices:[
 ['h30','沈雁换掉鱼头侍者','Yan Shen swaps Fish Waiter','c1 h1/21 l b24 p24'],
 ['h66','灵媒主播的被动技能','Ghost Streamer’s passive','c2 l b24 p24'],
 ['h21','哪吒复生队首契约商','Nezha gives the first Dealer Reborn','c0 h1/12 l b24 p24']
 ],metric:'damage',expected:[-4,-5,10],damage:[-4,-5,10]},
 {
 turn:4,title:['红绳系给谁？','The market knot'],topic:['夜市特卖','Night Market'],
 brief:['六枚金币。花 2 金逛夜市、3 金买月光弓手放在蜥蜴和蜂之间，最后 1 金施放流星雨。琉璃鹿给弓手护盾。','Six Gold. Spend 2 at the market, 3 on Moon Archer between the Lizard and Bee, and 1 on Meteor Rain. Use Glass Hart to Shield the Archer.'],
 aim:['只看本回合，哪种买法能让己方进场时的总生命最高？','Which line puts the most Health on your board as combat begins?'],
 tip:['红绳可以等买完弓手再施放。绘马会影响后续刷新。','You may wait until the Archer is in play to cast Red Thread. Ema affects future refreshes.'],
 why:['先让弓手站进两张牌之间，再把红绳系给它，两侧各加 5 点生命。面具摊多叫来一条红鲤龙。绘马只强化还在店里的牌，持久收益会在后续体现。','Play the Archer between the two allies before casting Red Thread. Both neighbors gain 5 Health. Fox Mask brings in a Koi Dragon. Ema improves offers in the shop and keeps paying off on later turns.'],
 choices:[
 ['s69','弓手上场后，红绳系弓手','Play the Archer, then tie it with Red Thread','b26 p26/0/1 k29 p29/26 b28 p28 h0/26'],
 ['s71','先施放绘马，再买弓手','Use Ema before buying the Archer','k31 p31 b26 p26/0/1 b28 p28 h0/26'],
 ['s60','面具摊给玻璃蜥，新客放队尾','Fox Mask on the Lizard, guest at the back','k30 p30/1 p32 b26 p26/0/1 b28 p28 h0/26']
 ],metric:'health',expected:[19,12,16],damage:[3,3,0]},
 {
 turn:10,title:['六点生命','Six Health'],topic:['三连发现','Triple reward'],
 brief:['买大魔导师凑三连，金卡放队尾。打出六星奖励，再放流星雨和连环快递。把零件、花露给堕落天使，刷新两次买魔方核心。换掉霓虹豹，让奖励随从站在独眼巨魔和还魂乐师之间。','Triple Archmage. Play it last in line, then play your Tier 6 pick. Cast Meteor Rain and Double Delivery. Give both items to Fallen Angel. Refresh twice, buy Puzzle Core and sell Neon Panther. Put the reward between Cyclops and Risen Fiddler.'],
 aim:['这三手里，只有一手能让你活到下一轮。','Only one pick gets you to the next turn.'],
 tip:['友方破盾能让魔方核心再给队友套盾，每场最多三次。注意谁最先挨打。','Puzzle Core grants new Shields as friendly Shields break, up to three times. Who takes the first blows?'],
 why:['机械女皇给左右两位嘲讽随从套盾。敌人的进攻反过来喂给魔方核心更多破盾机会。双方最后同归于尽，你带着 6 点生命进入第 11 回合。','Mech Empress Shields both Taunt neighbors. Each Shield the enemy breaks can feed another Shield from Puzzle Core. The last minions trade, leaving you at 6 Health for turn 11.'],
 foot:['原片中其他选手先从公共卡池买牌，奖励有不死鸟。接手这局的招募开头，你先购买，抽到的三张也随之改变。','In the filmed run, earlier shoppers changed the shared pool and Phoenix was offered. Take over at the start of recruiting and you buy first. That changes these three offers.'],
 choices:[['u21','雷鸟','Thunderbird'],['u44','机械女皇','Mech Empress'],['u299','巡演巨像','Tour Colossus']].map((p,i)=>[...p,'b91 p97 c'+i+' p'+(i+98)+'/0/4 p89 p90 p101/76 p102/76 r r b113 s58 p113/0/2 m97/3']),
 metric:'damage',expected:[-14,0,-9],damage:[-14,0,-9]},
 {
 turn:17,title:['星图的左边','The star reader'],topic:['重复触发','Repeat effects'],
 brief:['你手里有六张牌。买借风，让金色星图龙获得连击。它会额外触发左邻的战斗开始效果两次。','You hold six cards. Buy Bottled Wind and give the gold Star Map Dragon Double Strike. It repeats its left neighbor’s start-of-combat effect twice.'],
 aim:['这次开战能给全队带来多少永久攻击？选出增幅最大的站位。','Which position grants your team the most permanent Attack during this combat?'],
 tip:['比较花冠龙每次加成的上限与龙母能强化的龙数，记得算上它们原本的一次触发。','Compare Blossom Drake’s cap with the number of Dragons that Dragon Mother can buff. Count each original trigger too.'],
 why:['金色花冠龙每次按五张手牌计，带来 30 点永久攻击。三次合计 90，再加龙母给七条龙各 3 点，共 111。八岐大蛇也很强，但自己的开战加成只维持一场。','A gold Blossom Drake counts up to five cards for 30 permanent Attack per trigger. Three triggers make 90. Dragon Mother adds 3 to each of seven Dragons, for 111. Orochi’s own opening bonus expires after combat.'],
 choices:[
 ['u92','放到龙母右边','Right of Dragon Mother','b271 p271/247 m247/6'],
 ['u93','放到八岐大蛇右边','Right of Orochi','b271 p271/247 m247/1'],
 ['u86','放到金色花冠龙右边','Right of gold Blossom Drake','b271 p271/247 m247/3']
 ],metric:'permanent',expected:[93,51,111],damage:[21,10,21]},
 {
 turn:16,title:['最后一张脸','The last face'],topic:['复制属性','Copy stats'],
 brief:['决赛，自己 2 血，对方 7 血。把恶魔甜点喂给金色贪欲领主，留地狱犬在手。现在只动一张金色无脸模特。','Final duel. You have 2 Health, your rival has 7. Feed Devil’s Treat to your gold Lord of Greed. Hold Hellhound in hand. Only the gold Faceless Mannequin can move.'],
 aim:['哪一个位置能在这一轮直接夺冠？','Where can you win the crown this turn?'],
 tip:['模特开战时才读取左邻。把招募结算时的吞噬也算进去。','The Mannequin reads its left neighbor at combat start. Factor in the Devours at the end of recruiting.'],
 why:['保留地狱犬，模特就能读取吞噬后的领主，变成 296/324。放在最左边会失去模板。熔岩厨师先挨了开场伤害，变成 83/82，在它右侧只能复制成 166/164。','Holding Hellhound lets the Mannequin copy the Lord after Devour for 296/324. The first slot has no model. Opening damage drops Lava Chef to 83/82, so copying it gives only 166/164.'],
 foot:['原片最后一战走了另一条路。先换人，再复制石像鬼，模特变成 242/228。两种打法都能以 2 血登顶。','The film takes a different route. After several trades the Mannequin copies Gargoyle for 242/228. Both lines can win with 2 Health.'],
 choices:[
 ['u137','留在金色贪欲领主右侧','Stay right of gold Lord of Greed','b214 p214/73'],
 ['u197','移到队首','Move to the first slot','b214 p214/73 m197/0'],
 ['u134','跟在熔岩厨师右侧','Move right of Lava Chef','b214 p214/73 m197/4']
 ],metric:'damage',expected:[8,0,-8],damage:[8,0,-8]}
]

