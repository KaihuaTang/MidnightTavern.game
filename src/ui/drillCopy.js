// Prompt, two moves, hint, explanation after success and after a miss.
// Keep counts here covered by tests/drills.test.mjs.
export const exercises=[
 [
  ['让快递隼第一击就打出 6 点伤害。谁先攻击？','Make Courier Falcon deal 6 damage on its very first strike. Who leads?'],
  ['快递隼先上','Falcon first'],['火花犬先上','Pup first'],
  ['追猎只对已经受伤的主目标增加伤害。','Hunt adds damage only if the main target is already wounded.'],
  ['火花犬先留下伤口。快递隼第一击就能打出 3 + 3 点伤害，第二击还能再追猎。','The Pup leaves a wound. The Falcon hits for 3 + 3 on its first strike and can Hunt again on its second.'],
  ['第一击只有 3 点。快递隼要等第二击才有伤口可追。','Only 3 damage on the first strike. The Falcon must wait until its second strike to Hunt.']
 ],[
  ['让发条鼠带着护盾，以 4 点攻击开战。','Let Clockwork Mouse enter combat with 4 Attack and its Shield.'],
  ['蜂在鼠的左边','Bee on the left'],['蜂在鼠的右边','Bee on the right'],
  ['串联只往右传。途中遇到另一个串联，还会继续往右。','Circuit passes power to the right, skipping other Circuit minions.'],
  ['修理蜂把 2 点攻击送到右边。只要蜂还在，鼠破盾时蜂也能加攻击。','The Bee passes 2 Attack to the right. When the Shield breaks, a surviving Bee also gains Attack.'],
  ['蜂的右边没有接收者。发条鼠保留护盾，攻击还是 2。','No one is to the Bee’s right. The Mouse keeps its Shield but still has 2 Attack.']
 ],[
  ['挨一次 4 点反击伤害，让墓园乌鸦长到 5 攻。','Take a 4-damage counterattack and grow Grave Raven to 5 Attack.'],
  ['乌鸦先攻','Raven first'],['幽灵先攻','Ghost first'],
  ['收魂只收别人承受的过量伤害。','Soul Catch collects excess damage taken by other allies.'],
  ['幽灵只剩 1 点生命。多出的 3 点伤害变成乌鸦的攻击。下一步幽灵还会复生。','The Ghost needs just 1 damage to fall. The spare 3 become Attack for the Raven. The Ghost can now return.'],
  ['乌鸦阵亡，无法收下自己承受的过量伤害。','The Raven falls. It cannot collect excess damage dealt to itself.']
 ],[
  ['烧到嘲讽右边的敌人，再把泡泡龙养到 3/4。','Burn the enemy to the right of the guard and grow Bubble Drake to 3/4.'],
  ['打出最后一张金币','Play the last Coin'],['把金币留在手中','Hold the Coin'],
  ['金币也是一张牌。喷火幼龙首次出击，每张手牌能多烧一格。','The Coin is a card. On the Whelp’s first attack, each card in hand extends the flame by one slot.'],
  ['一张手牌让泡泡龙永久 +1/+1，又让焰尾越过嘲讽，烧到右边的目标。','The held card gives Bubble Drake a lasting +1/+1. Firetrail reaches one enemy past the guard.'],
  ['花掉最后一张手牌，两条龙都失去了这次收益。','An empty hand switches off both bonuses.']
 ],[
  ['打出月光弓手。回合结束时让流浪汉变成 5/3。','Play Moon Archer so Drifter ends the turn at 5/3.'],
  ['插在两人中间','Play in the middle'],['放到队尾','Play on the right'],
  ['弓手先用战吼强化左邻。嫁接再用左邻的星级强化右邻。','The Archer’s Battlecry boosts the ally on the left. Graft uses that ally’s Tier to boost the right.'],
  ['茶师得到战吼的 +1/+1。弓手再借茶师的两颗星，给流浪汉永久 +2 攻击。','Tea Master gets +1/+1. The Archer then converts the Master’s two stars into 2 permanent Attack for Drifter.'],
  ['流浪汉只吃到了战吼，变成 4/4。弓手右边没有队友可以嫁接。','Drifter gets only the Battlecry, reaching 4/4. The Archer has no ally to the right for Graft.']
 ],[
  ['还剩 1 金，让捣蛋小鬼的生命达到 5。','You have 1 Gold left. Get Little Imp to 5 Health.'],
  ['花 1 金刷新','Refresh for 1'],['留 1 金开战','Keep 1 Gold'],
  ['贪吃魔看最后的钱袋，花光加自己，留 1 金加右邻。','Glutton checks your final balance. Zero helps itself. One helps its right neighbor.'],
  ['留 1 金，贪吃魔给右邻加了 3 生命。余钱不会带到下一回合。','With 1 Gold left, Glutton gives the Imp 3 Health. The spare coin still expires.'],
  ['余额是 0，贪吃魔只给自己加了 1 攻击。','At zero Gold, Glutton gives itself 1 Attack instead.']
 ],[
  ['下回合要买 5/5 的碎石怪，现在该怎么做？','Set up a 5/5 Pebble Golem to buy next turn.'],
  ['冻结酒馆再开战','Freeze first'],['直接开战','Battle now'],
  ['结晶只强化结算时还在冻结酒馆里的随从。','Crystallize boosts frozen offers at the end of recruiting.'],
  ['碎石怪留在酒馆最左边，结晶使它获得 +2/+2。下次刷新前记得买下。','The Golem stays on the left and gains +2/+2. Buy it before your next refresh.'],
  ['这批随从没有冻结。水滴宝宝没有为碎石怪结晶，下回合还会自动换货。','The Golem gets no bonus. Unfrozen offers will be replaced next turn.']
 ],[
  ['打出水母，再对幼鱼施放本轮第一张水泡。让幼鱼变成 2/5。','Play the Jelly. Cast Bubble on Foam Fry as your first spell this turn. Get the Fry to 2/5.'],
  ['水母放左边','Jelly on the left'],['水母放右边','Jelly on the right'],
  ['水泡给目标 2 生命。潮汐的第一浪给队首 1 攻。','Bubble gives its target 2 Health. The first Tide gives your leftmost minion 1 Attack.'],
  ['幼鱼既是水泡的目标，又在队首，两份加成都收到了。第二张法术会轮到队尾加生命。','The Fry receives both bonuses. Your second spell will give Health to the rightmost minion.'],
  ['水泡仍然命中了幼鱼，但队首的水母拿走了 1 攻击。','Bubble still hits the Fry, but the Jelly takes the Attack bonus at the front.']
 ],[
  ['敌方先攻。让纸蛾替长腿路灯接下第一击。','The enemy attacks first. Have Paper Moth take the first blow for Walking Streetlight.'],
  ['纸蛾放右边','Moth on the right'],['纸蛾放左边','Moth on the left'],
  ['路灯的嘲讽先吸引攻击。错位再把这一下交给右邻。','Taunt draws the attack to the lamp. Slip passes that one hit to the right.'],
  ['纸蛾先加 2 生命再接招。路灯留在原位，纸蛾阵亡时还会强化它。','The Moth gains 2 Health before taking the hit. The lamp stays in place and gains stats when the Moth falls.'],
  ['右边没有队友，路灯自己承受了攻击。错位不会向左传。','No ally stands on the right. The lamp takes the attack itself.']
 ],null,[
  ['用一枚卵补位，让提灯萤长到 2/4。','Hatch one egg and grow Lamp Beetle to 2/4.'],
  ['探路蚁先攻','Scout Ant first'],['提灯萤先攻','Lamp Beetle first'],
  ['开战前卵就已经备好，母体阵亡也能孵化。','The egg is ready before combat. It can hatch even if its parent falls.'],
  ['探路蚁阵亡后，2/1 幼虫补位。提灯萤看见新伙伴，获得 +1/+1。','A 2/1 Grub fills the Ant’s spot. Lamp Beetle sees the new arrival and gains +1/+1.'],
  ['幼虫照样孵化，但提灯萤已经倒下，收不到加成。','The egg still hatches. The fallen Beetle misses the bonus.']
 ],[
  ['敌人有 2 攻。让两声助威同时响起。','The enemy has 2 Attack. Trigger both Rally bonuses at once.'],
  ['吵闹精先上','Loudmouth leads'],['绿皮学徒先上','Rookie Orc leads'],
  ['助威比较的是主动攻击者和目标的攻击值，必须以弱攻强。','Rally compares the attacker with its target. The attacker needs strictly less Attack.'],
  ['1 攻挑战 2 攻。两人一起助威，学徒在碰撞前从 1/4 变成 4/5。','One Attack challenges two. Both allies cheer and the Rookie jumps from 1/4 to 4/5 before impact.'],
  ['2 攻打 2 攻，平手不触发。吵闹精已经承受了反击。','Two against two is a tie. No Rally. The attacker has already taken the counterattack.']
 ],[
  ['本轮刚打出售票员。何时打出报童能让他变成 3/2？','You just played Ticket Clerk. When should you play Paperboy so he arrives at 3/2?'],
  ['等下回合先上','First next turn'],['现在就上','Play him now'],
  ['售票员和报童都是人类。每个种族每回合只迎接第一位。','Both are Human. Only the first play of each type is welcomed each turn.'],
  ['换回合，报童成了第一位人类，售票员给他 +1 攻击。接下来换个种族还能触发。','On a new turn, the Paperboy is the first Human and gets 1 Attack. Play a different type to trigger Welcome again.'],
  ['本轮的第一位人类是售票员。现在打报童只能得到原本的 2/2。','The Clerk was the first Human this turn. Paperboy arrives at his printed 2/2.']
 ]
]
