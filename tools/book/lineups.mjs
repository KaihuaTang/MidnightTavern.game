import {page,number,jump,art,port,pair,shot,rule,picture,lead,note,scales,mark,slash,icon,rows,duo,face,table,words,units,heroes,spells,tribes,gallery,label,big,describe,code} from './press.mjs'
import {bands} from '../../src/data/marks.js'
const clans=[
 [0,3,4,'木版刀痕与套色','Colour woodblock prints',
 '火花犬先手，亡语还能打 1 点。快递隼连击，对受伤主目标每次打 6 点。第一击留下的伤口也能给第二击铺路。','Lead with Spark Pup. Its Last Breath deals 1. Courier Falcon strikes twice for 6 each against wounded targets. Even its first strike can set up the second.'],
 [1,26,24,'搪瓷发条玩具','Tin wind-up toys',
 '修理蜂放在发条鼠左边，发条鼠带盾以 4/1 开战。盾碎时，蜂若还活着，自己再加 2 攻。','Put Repair Bee left of Clockwork Mouse. The Mouse opens at 4/1 with Shield. When the Shield breaks, a surviving Bee gains 2 Attack.'],
 [2,49,48,'炭笔与擦痕','Charcoal on paper',
 '让 1 血的迷路幽灵承受 4 点伤害。墓园乌鸦收下多出的 3 点，变成 5/2。幽灵随后还会复生。','Let Lost Ghost take a hit of 4 on 1 Health. Grave Raven catches the excess 3 to become 5/2. The Ghost still comes back.'],
 [3,72,73,'灯下镂刻皮影','Shadow puppetry',
 '喷火幼龙打头阵，手里哪怕只留一张牌，泡泡龙也会永久长成 3/4。幼龙还能烧到主目标的右邻。','Lead with Ember Whelp. Holding even one card makes Bubble Drake a permanent 3/4. The Whelp can burn the next enemy to the right.'],
 [4,102,100,'新艺术花叶画报','Art Nouveau posters',
 '茶师在左，把月光弓手插到它和流浪汉之间。战吼使茶师变成 4/4，回合结束时弓手借两颗星让流浪汉变成 5/3。','Insert Moon Archer between Tea Master on the left and Drifter on the right. The Master becomes 4/4. At turn end its two stars turn Drifter into a 5/3.'],
 [5,121,120,'铜版排线','Copper engraving',
 '先买走想留的货，再在贪吃魔右边打出捣蛋小鬼吞噬一位待售随从。余 1 金给小鬼加 3 生命，花光给贪吃魔加 1 攻。','Buy what you need. Play Little Imp just right of Glutton to Devour a remaining minion. Save 1 Gold for 3 Health on the Imp, or spend it for 1 Attack on Glutton.'],
 [6,145,146,'铅条镶嵌彩窗','Leaded glass',
 '水滴宝宝留在场上。等碎石怪成为最左边的待售随从再冻结，它会从 3/3 变成 5/5。下一轮记得先买再刷。','Keep Water Drop in play. Freeze Pebble Golem as the leftmost minion for sale. It grows from 3/3 to 5/5. Buy it before refreshing next turn.'],
 [7,168,170,'湿墨与留白','Ink wash',
 '让泡沫幼鱼站在队首，再打出信使水母。把送来的水泡当本回合首张法术施给幼鱼。它得到 2 生命，另加 1 攻，变成 2/5。','Lead with Foam Fry. Play Messenger Jelly and cast its Bubble on the Fry as your first spell this turn. The Fry gains 2 Health and 1 Attack to reach 2/5.'],
 [8,194,192,'建筑油画与厚涂','Architectural impasto',
 '把纸蛾放在长腿路灯右边。路灯第一次引来攻击时，纸蛾以 2/3 迎击。如果纸蛾阵亡，其他队友再得 +1/+1。','Put Paper Moth right of Walking Streetlight. It takes the first attack meant for the light as a 2/3. If it falls, the other allies get +1/+1.'],
 [10,252,253,'黏土定格小剧场','Clay miniatures',
 '探路蚁先出击。它阵亡时也能孵出一只 2/1 幼虫，让场上的提灯萤长成 2/4。卵在等待时不占场上位置。','Scout Ant can hatch a 2/1 Grub on its own death. A surviving Lamp Beetle grows to 2/4. Waiting eggs take no board space.'],
 [11,277,276,'复印拼贴海报','Photocopied gig posters',
 '绿皮学徒主动挑战 2 攻敌人。学徒和吵闹精一起助威，学徒在交锋前从 1/4 变成 4/5。只挨打不会消耗助威。','Rookie Orc attacks a 2-Attack enemy. It and Loudmouth cheer together, turning the Rookie from 1/4 to 4/5 before impact. Defending uses no cheers.'],
 [12,300,301,'像素都市','Pixel art',
 '先上末班售票员。下一回合第一个人类打报童，它就会变成 3/2。留一份加成给本轮首次打出的另一个种族。','Play Ticket Clerk. Next turn, play Paperboy as your first Human. It enters at 3/2. Save the other boost for the first play of a different type.']
]
function specimen(d){
 return '<div class="specimen">'+port(d)+'<div class="tinycode">'+code(d)+'</div><b>'+d.name[0]+'</b><span>'+d.name[1]+'</span></div>'
}
function profile([t,i,j,artZ,artE,zh,en]){
 const u=units[i],v=units[j],name=tribes[t],term=words[bands[t]]
 return '<section class="profile">'+
  '<div class="mini-top"><strong>'+name[0]+'</strong><em>'+name[1]+'</em><span></span><b>'+artZ+'</b><small>'+artE+'</small></div>'+
  '<div class="mini-body"><div class="specimens">'+specimen(u)+specimen(v)+'</div>'+
  '<div>'+big(term[0],term[1])+pair(term[2],term[3].replace('Gold doubles the capped gain.','Golden minions double the gain after the cap applies.'))+rule+pair(zh,en,'concrete')+'</div></div></section>'
}
const pairs=[
 ['追猎与串联','Hunt & Circuit','先看谁先攻。若只有一位队友值得保护，就把整条线路的末端留给它。','Check who attacks first. Give the receiving end of the Circuit to the ally you most want to protect.'],
 ['收魂与焰尾','Soul Catch & Firetrail','多余伤害有了去处。注意对手的收魂上限，再决定要不要把最高攻击放在最左。','Excess damage has a destination. Check the rival’s Soul Catch limit before leading with your biggest hitter.'],
 ['嫁接与尾款','Graft & Dues','移动随从不花钱。先试一下两种位置，再决定最后一枚金币要不要刷新。','Moving a minion costs nothing. Try both positions before spending that last Gold on a refresh.'],
 ['结晶与潮汐','Crystallize & Tides','结晶只在招募结束结算一次。潮汐从招募开始计数，半路打出潮汐随从不会重置次数。','Crystallize pays once at closing. Tides counts from the start of recruiting. Playing a new host does not reset it.'],
 ['错位与孵化','Slip & Hatch','错位不会触发第二次错位。满场时先给亡语和复生留位置，再轮到卵。','A redirected hit cannot trigger a second Slip. Last Breath and Reborn get space before the eggs do.'],
 ['助威与迎新','Rally & Welcome','迎新从本轮第一次打牌起计算。中立随从不占任何一族的名额。','Welcome counts plays from the start of the turn. A neutral minion never claims a type’s first play.']
]
pairs.forEach(([z,e,t,h],i)=>{
 page(z,e,'TYPES    '+number(2*i+1)+'–'+number(2*i+2),profile(clans[2*i])+profile(clans[2*i+1])+note(t,h,'cards',22),'types',i>0)
})

const cross=[
 [[26,4],'送电给连击','Double the charge','修理蜂给快递隼送 2 攻，再先撞伤一个高生命目标。快递隼的 3 攻加上串联的 2、追猎的 3，一击就是 8。','Repair Bee feeds Courier Falcon 2 Attack, then wounds a sturdy target. On that target, the Falcon’s 3 Attack plus 2 from Circuit and 3 from Hunt deals 8 in a single strike.'],
 [[194,49,48],'替身的第二条命','The stand-in returns','6 攻敌人冲向路灯。右邻迷路幽灵受错位保护，先到 3 血，再接 6 伤害。乌鸦收下 3 攻变成 5/2，幽灵以 1 血复生。','A 6-Attack enemy aims for the Streetlight. Slip raises Lost Ghost to 3 Health before it takes the hit. Grave Raven gains 3 Attack to reach 5/2. The Ghost returns on 1 Health.'],
 [[168,300,301],'卖出后再涨一次潮','One last wave','幼鱼在队首，售票员也在场。本轮首个人类打报童，得到 3/2。卖掉它，将水泡作为本轮首张法术给幼鱼。幼鱼变成 2/5。','Start with Foam Fry first and Ticket Clerk in play. Paperboy, the first Human played this turn, enters at 3/2. Sell it. Cast the Bubble on the Fry as spell one for a 2/5 Fry.']
]
page('混搭实验','Mixed lineups','COMBINATIONS',
 cross.map(([ids,z,e,x,y],i)=>'<section class="collision"><div class="fans">'+ids.map((id,j)=>port(units[id])).join('')+'</div><div><div class="eq">0'+(i+1)+slash+icon('arrow',24)+'</div>'+big(z,e)+pair(x,y)+'</div></section>').join('')+
 note('缺一族时，用中立随从过渡。先上流浪汉，再把洗杯工放到右边，立刻得到一个 4/4。','Missing a type? Try neutrals. Start with Drifter, then play Glass Washer just to its right for a 4/4.','spark'),'combos',true)

page('英雄技能','Hero powers','CAST',
 [face(heroes[68],'第一回合还有 1 金。买个法术，或是换批货。','Turn one leaves a Gold for a spell or refresh.'),
 face(heroes[32],'遇到剧毒，盾能替核心随从挡下第一击。','Shield a key ally before facing Venom.'),
 face(heroes[13],'让战吼随从回手，再打出一次。先留好空位。','Return a Battlecry minion to play it again. Make room first.'),
 face(heroes[82],'让低攻随从先出击，挑战高攻对手来触发助威。','Lead with low Attack to trigger Rally against a stronger enemy.')].join('')+
 note('双英雄场地只加一项技能，沿用原英雄的生命与护甲。用 Q 和 W 分别发动两项主动技能。','Ocean Express adds a power. Keep your hero’s original Health and Armor. Use Q and W for the two active powers.','people',20),'cast')

page('法术有价','Tavern spells','CAST',
 face(spells[2],'首回合缺的那一点生命，也许只值一枚金币。','One Gold may buy the extra Health you need.')+
 face(spells[25],'升级费只剩 1 金时，买这张就不划算了。','If upgrading already costs 1, this deal loses its appeal.')+
 face(spells[58],'已有一对时，看看能否用复制补出第三张。','Complete a pair with a copy for a Triple.')+
 face(spells[69],'这是夜市限定。选中间那位随从，强化左右两位。','A market exclusive. Target the minion between the two allies you want to buff.')+
 note('60 种常规法术和 12 种夜市限定。买入时付款，施放不再付钱。标价和左上星级代表不同的数。','There are 60 regular and 12 market spells. Pay when you buy. Casting is free. Tier and price are separate.','cards',21),'cast',true)

const placeTips=[
 ['从天台熟悉七个位置。点桌边的列车，让它驶过高架桥。','Learn your seven slots here. Tap the train and watch it cross the viaduct.'],
 ['搭一个不用花钱的被动技能，或者留两种主动技能解决不同的局面。','Pick a passive to save Gold or combine two active powers for different situations.'],
 ['先看夜市再花钱。喜欢的牌这轮没买，下一轮就下架。','Check the stall first. The offers vanish at the end of the turn.'],
 ['第三回合之前升到二级，就能在第一次补给时拿到二星随从。','Reach Tier 2 before turn three to take a Tier 2 minion from the first delivery.'],
 ['先给手牌留位再升级。得到的法术可以留着为焰尾添一格。','Reserve a hand slot before upgrading. A gift spell can fuel Firetrail for one extra slot.'],
 ['先拿到想要的货，再用免费刷新找下一对。','Buy what matters before using the free refresh to find a pair.']
]
import {venues} from '../../src/logic/game.js'
for(let p=0;p<2;p++){
 const ids=p?[3,4,5]:[0,1,2]
 page(p?'车站到王座':'天台到夜市',p?'Station to throne':'Roof to market','VENUES    0'+(p+1),
 ids.map(i=>{
    const [z,e,ruleZ,ruleE,x,y]=venues[i],tip=placeTips[i]
    return '<section class="venue-card"><div class="vignette">'+art('vista-'+i)+'<img alt="" src="stills/venue'+i+'.jpg"></div><div><div class="foliotag">TABLE &nbsp; 0'+(i+1)+' &nbsp; / &nbsp; '+ruleZ+' &nbsp; '+ruleE+'</div>'+big(z,e)+pair(x,y)+pair(...tip,'tactic')+'</div></section>'
 }).join('')+note(p?'在招募时，点桌边的小摆件。地面、灯光、卡背和声音也会随场地变化。':'场地默认随机。选将时点场景图可指定场地，也可以再抽一处。',p?'Tap the miniatures during recruiting. Surfaces, lighting, card backs and sounds change with the venue.':'Venues are random by default. Use the picture in the draft to pick a venue or draw another.','pin',p?26:4),'venues',p>0)
}

