import {on,buff,grant,blast,money,conjure,add,summon,eat,shop,fx,play,end,death,open,sell,roll,cast,attack,grow,count,same,once} from './rules.js'
export const spells=[]
const s=(zh,en,price,art,...rules)=>{
 const id=spells.length
 spells.push({kind:'s',id,price,tier:id<60?1+Math.floor(id/10):0,name:[zh,en],art,rules:rules.map(r=>({when:'use',...r}))})
}
const v=(op,n,to,more)=>fx(op,n,to,more)
const next=action=>({when:'next',...action})
const find=tier=>v('discover',1,undefined,{tier})

// 1 · Pocket magic
s('点火','Kindle',1,'matchstick striking a spark in the shape of a flaming bird',buff('pick',2,0))
s('布甲','Padded Vest',1,'floating quilted azure armor with a green heart',buff('pick',0,3))
s('加冰','On the Rocks',1,'perfectly clear ice cubes splashing into citrus soda',buff('pick',1,1))
s('换一桌','New Table',1,'flying spinning gilded plates over a long dinner table',v('refresh',2))
s('勇气徽章','Brave Badge',1,'scarlet enamel medal in the shape of a lion',grant('pick','T',0,1))
s('占个好位','Best Seat',1,'paired empty bar stools glowing below a spotlight',buff('front',1,1))
s('满杯','Full Glass',2,'crystalline goblet overflowing with glowing liquid stars',buff('all',0,1))
s('幸运签','Lucky Draw',2,'a divine fortune slip floating above a red cylinder',add(-1,1,{tier:1}))
s('荧光墨水','Neon Ink',1,'vial of brilliant turquoise ink swirling into magical spirals',shop(1,2,false))
s('明日利息','Tomorrow’s Tip',1,'shiny coins rain on a cracked piggy bank with golden light',v('bank',2))

// 2 · Local deliveries
s('护身符','Amulet',2,'polished jade amulet blazing with white light',buff('pick',1,4))
s('烈焰酒','Liquid Fire',1,'small glowing glass full of liquid fire',buff('pick',3,0))
s('合影','Photobooth',2,'two luminous instant photographs shot from a retro camera',buff('ends',2,1))
s('变身术','Metamorphosis',1,'purple butterfly dissolving into starry dust',v('transform',1,'pick'))
s('连环快递','Double Delivery',2,'two winged fantasy parcels hurtling over a skyline',conjure(73),conjure(74))
s('午夜点心','Midnight Snack',2,'golden steamed bun opening to reveal shimmering treasure',eat('pick'))
s('人气招牌','House Special',2,'ornate unlettered illuminated shop sign shaped like a star',shop(1,1))
s('免单券','On the House',2,'floating gold ticket with an embossed clock',v('freeBuy',1))
s('万家灯火','City Lights',2,'warm lights turning on across the city at dusk',buff('all',1,0))
s('流星雨','Meteor Rain',1,'fragmenting white comets in a magenta sky',next(blast('randomFoes',3)))

// 3 · After hours
s('黑猫之爪','Cat’s Paw',2,'inky black spectral cat paw with glinting golden claws',buff('pick',4,2))
s('借风','Bottled Wind',2,'green gale bursting out of a glass vial',grant('pick','D'))
s('清空橱窗','Window Raid',4,'smashed glass storefront with gold and green stars inside',v('randomStock',2))
s('钻石冰球','Diamond Ice',2,'brilliant cut diamond filling with ice fractures',grant('pick','T',1,5))
s('拼盘','Tasting Menu',2,'tasting flight of colorful night market treats',buff('different',1,2))
s('整点报时','On the Hour',2,'ornate brass clock tower at the stroke of midnight',v('coupon',3))
s('暂时离席','Rain Check',1,'empty chair disappearing into a doorway of violet sparks',v('bounce',1,'pick'))
s('爆米花','Popcorn',2,'popcorn bursting like miniature stars',conjure(76,2))
s('同路人','Fellow Traveler',3,'two mysterious travelers entering an arcane portal',v('kin',1,'pick'))
s('高压电','High Voltage',2,'forked brilliant cyan electrical current engulfing power pylons',next(blast('allFoes',2)))

// 4 · Invitations
s('晨星结界','Morning Ward',3,'blue orb of light protects a floating morning star',grant('pick','S'))
s('摇滚之夜','Rock the Roof',3,'electric guitar bursting through a rooftop party in pink light',buff('all',2,2))
s('风向标','Weathervane',2,'copper rooster weathervane glowing in an amber storm',buff('front',6,2))
s('树心','Heartwood',2,'giant ancient tree with a luminous amber heart',buff('pick',0,9))
s('双生焰','Twin Flames',3,'twin intertwined flames one blue one gold',buff('random2',4,4))
s('永不打烊','Always Open',3,'blue crescent moon floating above a golden shop front at night',shop(2,2))
s('庆典请柬','Gala Invite',3,'red wax sealing an opulent invitation envelope',find(0))
s('陈年佳酿','Fine Vintage',2,'century old round bottle filled with aurora dust',buff('pick',1,1,count('round',12)))
s('特别返场','Encore',2,'neon spotlight and velvet stage curtains for an encore',v('repeatPlay',1,'pick'))
s('恶魔甜点','Devil’s Treat',3,'a triple-layered chocolate cake with glowing curled red horns',eat('pick',2))

// 5 · Contraband
s('再生花','Revival Lily',3,'scarlet spider lily growing from black marble',grant('pick','R'))
s('金币瀑布','Cash Cascade',2,'silver coins cascading into a golden waterfall',v('bank',5))
s('强力胶','Superglue',2,'gold repair lines across a ceramic cat statue',buff('pick',7,7))
s('千面舞会','Masquerade',3,'tumbling ornate masks shimmering with golden and indigo magic',buff('different',4,4))
s('星之海','Sea of Stars',3,'titanic waves with a frothy crest of thousands of stars',buff('all',4,1))
s('小小闪电','Ball Lightning',2,'a playful ball of lightning hovering over a fingertip',next(blast('threat',18)))
s('骑士授勋','Knighting',3,'radiant gold shoulder-plate and satin white cape',grant('pick','T',5,10))
s('图书禁区','Restricted Shelf',3,'towering library shelves with two open spellbooks hovering',v('scroll',2))
s('平分秋色','Equinox',3,'perfectly balanced scales one sun and one moon',v('equalize',1,'pick'))
s('前排包厢','Box Seats',3,'a lavish private row of red chairs at the opera',buff('ends',6,6))

// 6 · Legendary magic
s('极光之环','Aurora Halo',4,'iridescent green and gold halo circling a mountain peak',grant('pick','S',6,6))
s('烈日当空','High Noon',4,'incandescent sun parting storm clouds over a metropolis',buff('all',5,4))
s('蛇神之吻','Viper Kiss',4,'jade serpent curled around venomous violet glass',grant('pick','V'))
s('虹桥','Rainbow Bridge',3,'bright arc of seven colored light beams over a golden bridge',buff('different',6,6))
s('召集令','Grand Assembly',5,'five ribbons of fire around a glowing royal decree',find(6))
s('巨人之心','Titan Heart',3,'crystalline pink heart carved from an enormous red geode',buff('pick',10,14))
s('无限自助','Open Buffet',4,'endless feast on a golden table fading into starlight',eat('all'))
s('英雄归来','Heroes Return',4,'celestial ascending silhouette surrounded by prismatic wings',grant('pick','R',6,5))
s('镜面世界','Mirror World',5,'two mirrored glowing city towers on opposite sides of glass',v('copy',1,'pick',{upTo:5}))
s('终场烟火','Final Fireworks',3,'red gold and teal festival fireworks reflected on a lake',next(blast('allFoes',8)))

// Foxfire Fair. Three offers appear three times; pay two for at most one.
s('面具摊','Fox Mask',2,'traditional white fox festival mask alight with blue fire',buff('pick',2,2),v('kin',1,'pick',{sameTarget:true}))
s('初诣','First Prayer',2,'red shrine gate in the first rays of dawn',buff('all',2,2))
s('金鱼捞','Goldfish Scoop',2,'bright goldfish jumping through a little festival paper net',v('randomStock',2))
s('百鬼夜行','Ghost Parade',2,'a joyous parade of lantern spirits at night',grant('pick','R',2,2))
s('福袋','Lucky Bag',2,'vermilion lucky bag full of radiant charms',v('scroll',2))
s('祭典大鼓','Festival Drum',2,'massive red taiko drum with arcane gold studs',grant('pick','D',6,1))
s('七彩糖','Candy Lights',2,'colorful polished star candies on seven skewers',buff('different',3,3))
s('祈愿树','Wishing Tree',2,'glowing paper streamers tied to a moonlit tree',v('discover',1,undefined,{higher:1}))
s('舞龙','Dancing Dragon',2,'golden paper dragon weaving through festival lights',grant('pick','S',3,3))
s('红绳','Red Thread',2,'crimson silk thread connecting two small glowing bells',buff('sidesOfPick',5,5))
s('花火大会','Grand Finale',2,'giant chrysanthemums made from fireworks above the city',next(blast('allFoes',6)))
s('绘马','Ema',2,'hanging wooden offering plaque with a magical painted horse',shop(3,3))

// Generated consumables
s('金币','Gold Coin',0,'single thick gold coin embossed with a reclining cat',money())
s('零件','Spare Part',0,'shining brass gear and a gleaming screw',buff('pick',1,2))
s('花露','Dewdrop',0,'dewdrop shining inside a blossom',buff('pick',2,1))
s('水泡','Bubble',0,'shimmering soap bubble over fierce ocean waves',buff('pick',0,2))
s('浪花','Wave',0,'curling turquoise tidal wave',buff('pick',2,0))
s('星辉','Stardust',0,'crystal bottle of golden stars',buff('pick',2,2))
if(spells.length!==78)throw Error('Expected 60 spells, 12 fair specials and 6 tokens')

