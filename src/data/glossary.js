import {markWords} from './marks.js'
export const tribes = [
 ['野兽','Beast','ffb746','追猎受伤目标，召唤幼兽接力。','Hunt wounded targets and call cubs to the pack.'],
 ['机械','Mech','51e1f9','把串联排成一列，给右方主力送电。','Chain Circuits to power the ally on their right.'],
 ['亡灵','Undead','b4e17a','收魂吸走过量伤害，阵亡也能反击。','Catch excess damage as Attack when allies fall.'],
 ['龙','Dragon','ff7749','留手牌拉长焰尾，一击烧穿敌阵。','Keep cards in hand to extend your Firetrail.'],
 ['精灵','Elf','90d87d','用嫁接把左邻星级变成右邻的永久属性。','Graft a neighbor’s Tier into lasting stats on the right.'],
 ['恶魔','Demon','f764ba','吞噬待售随从，按余钱结算尾款。','Devour offers or cash in at precisely 0 or 1 Gold.'],
 ['元素','Elemental','91c8ff','冻结后结晶，养大你下回合想买的牌。','Crystallize the frozen offers you want for next turn.'],
 ['深潜者','Deep One','48e1c0','法术牵动潮汐，依次强化队首和队尾。','Spells shift the Tides between your first and last minions.'],
 ['异常体','Anomaly','ff5954','用错位把攻击引向右邻，也能重演效果。','Slip a blow to the right neighbor or repeat an effect.'],
 ['中立','Neutral','debe87','每局都有。能衔接各种机制，不计入种族数量。','Always in stock. Neutral does not count as a type.'],
 ['虫群','Swarm','e9b2ff','卵不占位。友方阵亡，幼虫孵化补位。','Eggs take no space. Each allied death can hatch one.'],
 ['绿皮','Greenskin','c4e457','主动挑战强敌，助威声让弱者翻盘。','Rally behind allies that attack stronger opponents.'],
 ['人类','Human','ffaf7b','每回合迎接各族新客，混搭更多种族。','Welcome the first play of each type every turn.']
]
export const plural=['Beasts','Mechs','Undead','Dragons','Elves','Demons','Elementals','Deep Ones','Anomalies','neutral minions','Swarm','Greenskins','Humans']
export const words={
 ...markWords,
 T:['嘲讽','Taunt','有嘲讽时，敌人优先攻击嘲讽随从。','Enemies must attack a minion with Taunt if possible.'],
 S:['护盾','Shield','抵消下一次大于 0 的伤害，然后消失。','Blocks one damaging hit, then breaks.'],
 R:['复生','Reborn','本次战斗首次阵亡后，以基础状态和 1 点生命回到原位，失去复生。','Returns once with base stats, 1 Health and no Reborn.'],
 D:['连击','Double Strike','轮到它时，连续攻击两次。每次独立选择目标。','Attacks twice on its turn. Chooses a target each time.'],
 V:['剧毒','Venom','首次对随从造成战斗伤害时消灭它，然后失去剧毒。护盾能抵挡。','Destroys the first minion it damages in a clash, then wears off. Shields block it.'],
 X:['横扫','Cleave','主动攻击时，也按自身攻击力伤害目标的相邻随从。追猎的额外伤害不扩散。','Also deals its Attack to the defender’s neighbors.'],
 play:['战吼','Battlecry','从手牌打出时触发。在战斗中召唤不会触发。','Triggers when played from hand. Combat summons have no Battlecry.'],
 death:['亡语','Last Breath','随从在战斗中阵亡时触发，早于复生。','Triggers when the minion dies in combat, before Reborn.'],
 eat:['吞噬','Devour','移除酒馆中的随机随从，永久获得它的攻击与生命。不会移除法术。','Remove a random minion from the tavern and permanently gain its stats. Spells stay put.'],
 discover:['发现','Discover','从展示的选项中选一张，免费拿到手中。','Choose an offer to add to your hand for free.'],
 triple:['三连','Triple','场上和手牌合计集齐三张同名普通随从，自动合成金卡回手。首次打出这张金卡，发现一张比酒馆高一星的随从，最高六星。','Three matching regular minions in play or in hand combine into a gold card. The first time you play it, Discover a minion one Tier above your tavern (max Tier 6).'],
 open:['战斗开始','Start of combat','双方互击前触发。战斗中的变化仅持续当次战斗，除非标注永久。','Resolves before attacks. Combat changes last one battle unless marked permanent.'],
 end:['回合结束','End of turn','准备交战时，从左到右依次结算。','Resolves from left to right when you finish recruiting.'],
 spell:['法术','Spell','从手牌施放一次后消失。招募阶段的属性提升默认永久保留。','Used once, then gone. Tavern stat buffs are permanent unless stated otherwise.']
}
export const attackKeys='TSRDVX'
export const prices=[0,5,7,8,9,10,0]
export const shopSize=[0,3,4,4,5,5,6]
export const copies=[0,15,15,13,11,9,7]
export const types=[0,1,2,3,4,5,6,7,8,10,11,12]
export const venues=[
 ['零时天台','Midnight Roof','标准场','Standard','雨夜霓虹，八人同桌。只用自己的英雄技能。','Eight seats under neon rain. Play with your own hero power.','ff882d'],
 ['深蓝列车','Ocean Express','双英雄','Double Act','第 5 回合，从三项额外英雄技能中选择一项，一直保留。','On turn 5, choose one of three extra hero powers to keep.','30d6ee'],
 ['狐火夜市','Foxfire Fair','夜市特卖','Night Market','第 4、8、12 回合，花 2 金从三张限定法术中选购一张。','On turns 4, 8 and 12 you may buy one of three exclusive spells for 2 Gold.','ff5360'],
 ['第 79 站','Station 79','异常补给','Special Delivery','第 3、6、9 回合，各从三张随机同级随从中免费选一张。','On turns 3, 6 and 9, take one of three minions from your current Tier for free.','ff5642'],
 ['星落庭院','Starlit Court','星光赠礼','Starlight','每升一级酒馆，手中获得一张当前等级的随机法术。','Each upgrade gives you a spell from your new Tier.','9df7ab'],
 ['熔金王座','Gilded Throne','黄金狂欢','Gold Rush','第 7 回合起，第一次刷新免费。每次三连再得 2 金。','From turn 7, your first refresh each turn is free. Every Triple grants 2 Gold.','ffc455']
]
export const rivals=[
 ['雨停之前','Before Dawn'],['旧城巡警','Officer Ash'],['白梨','Bai Li'],['盲盒常客','Blind Pick'],['薄荷冰','Mint on Ice'],['玻璃动物','Glass Menagerie'],['半夜来电','Night Caller'],['星落','Nova'],['猫尾酒','Cat Tail'],['无头骑手','Ghost Rider'],['红灯慢走','Amber Light'],['枫糖','Maple'],['洛克先生','Mr. Lock'],['月台守夜人','Night Watch'],['余温','Afterglow'],['收容员七号','Agent Seven'],['月影','Moondrift'],['绿野仙踪','Oz'],['末班乘客','Last Train'],['茉莉','Jasmine'],['云吞','Wonton'],['行李箱','Suitcase'],['莲','Lotus'],['八点十五','Quarter Past']
]

