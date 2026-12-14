import {lateNames} from './lateNames.js'
import {hunt,circuit,soul,trail,graft,dues,crystal,tide,slip,hatch,rally,welcome} from './marks.js'
import {unitNames} from './unitNames.js'
import {on,buff,grant,blast,money,conjure,add,summon,eat,shop,fx,play,end,death,open,sell,roll,cast,attack,grow,count,same,once} from './rules.js'

export const units=[]
const u=(a,h,k,...rules)=>{
 const id=units.length,index=id>251?id-12:id
 const name=id>251?lateNames[id-252]:unitNames[id]
 units.push({id,kind:'u',name,tier:1+Math.floor(index%24/4),tribe:Math.floor(index/24),a,h,k,rules,mark:rules.find(e=>e.mark)})
}
const event=(trigger,tribe,action,extra)=>on(trigger,action,{tribe,...extra})
const ally=(tribe,action,extra)=>event('ally',tribe,action,extra)
const slain=(action,extra)=>on('alliedDeath',action,extra)
const spawn=(action,extra)=>on('spawn',action,extra)
const breakShield=(action,extra)=>on('shield',action,extra)
const sold=(action,extra)=>on('sold',action,extra)
const draw=(action,extra)=>on('buy',action,extra)
const survive=(action,extra)=>on('survived',action,extra)
const cycle=(every,limit=0)=>({every,limit})

// Rooftop pack. Herds are strongest when there is room for the next arrival.
u(2,2,'',death(summon(240)))                                // 0
u(1,3,'',play(buff('pick',2,0)))
u(2,3,'',sell(conjure(72)))
u(3,1,'',hunt(3),death(blast('enemy',1)))

u(3,4,'D',hunt(3))
u(3,3,'',death(summon(240,2)))
u(4,6,'T',hunt(5))
u(2,5,'',hunt(2),spawn(buff('source',3,2)))

u(4,4,'',spawn(grow('sides',3,3),once(3)))                  // 8
u(4,5,'',death(summon(241,3)),end(buff('t0',1,0)))
u(6,6,'',hunt(6),on('kill',grow('self',4,4)))
u(5,5,'',play(add(0,1,{below:true})))

u(6,7,'',hunt(5),death(buff('all',4,4)))
u(6,12,'T',on('hurt',summon(242)))
u(5,7,'',hunt(7),open(grant('left','R',4,3)))
u(7,6,'',spawn(grow('self',2,2),once(4)))

u(8,9,'R',death(summon(243)))                               // 16
u(9,9,'',hunt(9),death(fx('echoFallen',2)))
u(7,8,'',spawn(grow('t0',3,3),once(4)))
u(6,9,'',hunt(10),on('allyAttack',grow('source',4,4),once(5)))

u(8,9,'',spawn(buff('source',20,20)),end(buff('t0',3,2)))   // 20
u(8,8,'D',hunt(14),attack(blast('enemy',7)))
u(9,8,'X',hunt(18),on('kill',grow('sides',5,5)))
u(12,12,'R',death(summon(244,2)))

// Machines. A shield can serve as armor, a trigger, or a reason to attack first.
u(2,1,'S')                                                  // 24
u(2,2,'',circuit(1))
u(1,3,'',circuit(2,0),breakShield(buff('self',2,0)))
u(3,2,'',sell(conjure(73)))

u(3,4,'T',circuit(1,3))
u(3,4,'',death(summon(245,2)))
u(2,4,'',circuit(3,1),breakShield(buff('other',2,1)))
u(3,3,'',circuit(2),sold(conjure(73),cycle(2)))

u(3,4,'S',death(summon(246)))                               // 32
u(4,5,'',circuit(4,2),breakShield(grow('self',2,2),once(3)))
u(4,3,'SD')
u(3,5,'',circuit(3),play(grant('pick','T',1,2)))

u(5,5,'S',breakShield(grow('self',2,1),once(3)))                    // 36
u(5,6,'',circuit(6,3),end(conjure(73)))
u(5,7,'',play(grant('pick','S',2,1)))
u(4,7,'T',circuit(3,5),death(grant('random2','S',1,0)))

u(6,6,'S',breakShield(grow('source',2,1),once(5)))          // 40
u(8,8,'',circuit(7),end(buff('shielded',3,3)))
u(7,9,'S',circuit(10,5),breakShield(grant('other','S',3,3),once(3)))
u(6,4,'SX')

u(8,7,'S',open(grant('sides','S',4,3)))                     // 44
u(8,9,'',circuit(12,9),death(summon(246,3)))
u(8,10,'T',on('hurt',grant('self','S',4,2),once(2)))
u(7,10,'',circuit(9,12),breakShield(blast('enemy',9)))

// Undead. Reborn strips buffs but counts as a summon.
u(2,2,'',soul(3))
u(2,1,'R')
u(1,2,'T',death(summon(247)))
u(3,2,'',soul(2),death(buff('other',1,1)))

u(3,2,'R',soul(4))
u(3,3,'',death(buff('others',2,0)))
u(2,5,'',soul(5),slain(buff('other',1,1)))
u(2,4,'',soul(6),on('reborn',buff('source',4,4)))

u(3,4,'',soul(7),slain(grow('self',2,2),cycle(2)))
u(4,5,'',slain(grow('other',1,1),once(4)))
u(4,5,'RT',soul(8))
u(5,3,'',death(blast('enemies',2)))

u(5,5,'R',soul(10),attack(buff('self',3,3)))
u(4,6,'',death(summon(248,2)))
u(3,6,'',on('reborn',grow('all',1,1),once(3)))
u(4,6,'',soul(11),slain(grow('t2',1,2),once(3)))

u(6,7,'',play(grant('pick','R',5,4)))                       // 64
u(6,6,'R',soul(15),death(blast('threat',10)))
u(5,7,'',slain(fx('army',3),cycle(2,2)))
u(5,9,'',soul(17),death(summon(249,2)))

u(7,9,'',soul(28),slain(fx('inherit',1,'self'),once(1)))
u(7,9,'',open(grant('sides','R',5,5)))
u(7,8,'',soul(20),on('reborn',buff('all',8,8)))
u(10,9,'R',death(fx('echoFallen',1)))

// Dragons. Shop decisions survive in the cards you hold until combat.
u(2,2,'',trail(1))
u(2,3,'',end(buff('self',1,1),{if:'hand'}))
u(3,2,'',trail(1),open(buff('right',1,0)))
u(2,4,'T')

u(3,4,'',trail(2))
u(2,4,'',trail(1),open(blast('enemy',2),count('t3',4)))
u(4,3,'',trail(2),draw(buff('self',1,1),same(3)))
u(2,5,'',end(buff('self',1,1),count('hand',4)))

u(5,6,'T',trail(4),open(buff('self',2,2),count('hand',4)))
u(4,4,'',play(conjure(72,2)))
u(4,4,'',trail(3),open(grant('right','D',1,1)))
u(4,6,'',end(buff('front',2,2)))

u(5,6,'',open(buff('all',3,3)))                             // 84
u(6,5,'',trail(4),open(blast('frontEnemy',6)))
u(5,7,'',open(grow('other',3,3),count('hand',5)))
u(5,5,'D',trail(5),attack(buff('sides',4,3)))

u(6,8,'',trail(6),open(blast('enemies',2)))
u(5,7,'',open(fx('repeatOpen',1,'left')))
u(6,7,'',end(buff('t3',3,2),count('hand',3)))
u(7,7,'',trail(7),open(grant('front','S',3,3)))

u(8,8,'',open(grow('t3',3,3)))                              // 92
u(8,7,'D',trail(11),open(buff('self',4,3),count('hand',5)))
u(9,8,'',trail(13),open(blast('weakEnemy',3),count('hand',5)))
u(13,13,'',on('allyAttack',fx('mirrorStats',1,'left'),once()),end(buff('self',3,3),count('hand',3)))


// Elf bargains reward playing one more recruit, not just collecting a set.
u(2,3,'',graft(1))
u(2,2,'',graft(1,'a'),on('ally',buff('self',0,1)))
u(2,1,'',play(conjure(74)))
u(3,2,'',sell(buff('other',1,1)))

u(4,3,'',graft(2,'a'),play(buff('left',1,1)))
u(2,4,'',ally(4,buff('source',3,3)))
u(3,3,'',graft(3))
u(3,3,'',sell(add(4,1,{below:true})))

u(4,5,'',graft(3,'a'),play(buff('others',1,1)))
u(4,4,'',graft(3,'both'),on('ally',buff('sides',1,2)))
u(3,5,'',on('battlecry',conjure(74)))
u(4,4,'',graft(4),sold(buff('other',1,2)))

u(5,5,'',graft(3,'both'),play(buff('sides',4,3)))
u(5,6,'',ally(4,buff('t4',3,3)))
u(5,7,'T',graft(5,'a'),on('battlecry',buff('self',3,3)))
u(4,5,'',play(fx('repeatPlay',1,'left')))

u(5,9,'T',graft(5,'both'),end(buff('sides',2,2)))
u(6,7,'',graft(6),on('battlecry',buff('sides',4,4)))
u(7,5,'',play(fx('findCry',2)))
u(5,7,'',sold(buff('all',2,2),once(4)))

u(7,8,'',end(fx('repeatPlay',1,'sides')))                   // 116
u(8,9,'',graft(6,'both'),play(buff('others',6,6)))
u(6,9,'',on('battlecry',buff('all',3,3),once(4)))
u(5,12,'',graft(6,'both'),on('ally',buff('sides',4,4)))

// Demons. A shop minion can become a permanent meal. Another player can
// still recruit the consumed copy later.
u(2,2,'',play(eat()))                                       // 120
u(1,3,'',dues(1,0,0,3))
u(3,2,'',death(summon(250)))
u(2,2,'',dues(0,1,2,0),sell(money()))

u(3,3,'',play(eat('left')))                                 // 124
u(3,3,'',dues(2,1,1,3))
u(3,4,'T',dues(1,1,3,1))
u(2,3,'',end(eat(),{if:'twoHand'}))

u(4,5,'',play(eat('self',2)))                               // 128
u(5,3,'',dues(2,2,4,2),sell(eat('other')))
u(4,4,'',dues(1,2,3,4),on('ate',fx('mealShare',1,'self'),once()))
u(2,4,'T',end(eat(),{if:'emptyHand'}))

u(5,6,'T',dues(3,2,3,5),on('ate',buff('t5',1,1),once(2)))
u(4,6,'',dues(2,3,5,4),on('ate',conjure(72),once()))
u(3,3,'',end(eat('other')))
u(4,6,'',dues(3,3,4,5),play(eat('sides')))

u(5,6,'D',dues(2,2,5,5),end(eat()))
u(6,6,'',play(eat('all')))
u(5,7,'S',dues(3,4,7,5),on('ate',buff('self',3,3)))
u(5,7,'',roll(eat(),once(1)))

u(6,8,'',end(eat('sides')))                                 // 140
u(6,7,'T',dues(3,4,7,7),end(eat('self',2)))
u(7,9,'',dues(5,6,8,9),on('ate',buff('all',2,1),once(3)))
u(7,8,'',end(eat('t5'),{if:'hand'}))

// Elementals. The next refresh can be a stronger offer even at the same Tier.
u(2,2,'',sell(fx('refresh')))                               // 144
u(2,3,'',crystal(2))
u(3,3,'T',roll(buff('self',0,1)))
u(2,3,'',crystal(2,'right'),play(buff('pick',0,1)))

u(3,3,'',crystal(3),play(shop(1,1)))
u(3,6,'',roll(buff('self',1,1)))
u(4,4,'',crystal(2,'ends'),sell(shop(1,1)))
u(3,4,'D',roll(buff('self',2,0)))

u(4,4,'',crystal(4,'right'),ally(6,buff('sides',3,3)))
u(4,5,'',play(add(6,1,{below:true})))
u(5,5,'',draw(shop(1,0),same(6)))
u(3,6,'',crystal(3,'ends'),roll(buff('other',2,1)))

u(4,5,'S',roll(buff('self',2,1)))                           // 156
u(5,5,'',crystal(2,'all'),draw(shop(0,2),same(6)))
u(5,5,'T',crystal(5),draw(buff('source',4,4)))
u(6,8,'',crystal(4,'ends'),ally(6,fx('refresh'),once(3)))

u(6,7,'',crystal(8),end(fx('absorb',1,'self')))
u(6,6,'',roll(buff('all',1,1),once(4)))
u(5,9,'',ally(6,shop(2,2)))
u(7,6,'',crystal(4,'all'),sold(buff('t6',6,6),same(6)))

u(8,8,'',crystal(10,'ends'),play(shop(5,5)))
u(7,9,'',roll(fx('absorb',1,'other'),once(3)))
u(8,7,'',ally(6,buff('different',5,5)))
u(9,9,'',crystal(6,'all'),end(shop(2,2)))

// Deep Ones. Even a pocket coin is a spell.
u(1,3,'',tide(1))
u(2,3,'T',tide(1,2))
u(2,2,'',play(conjure(75)))
u(3,1,'',sell(conjure(76)))

u(3,3,'',tide(2))
u(2,3,'',tide(2,1),cast(buff('self',1,1)))
u(2,4,'',play(fx('scroll')))
u(2,2,'',end(conjure(75),{if:'hand'}))

u(4,4,'',tide(3),cast(buff('sides',1,0)))
u(3,5,'',play(conjure(76,2)))
u(3,5,'T',tide(2,3),cast(buff('self',1,2),once(2)))
u(4,5,'',tide(4,2),cast(buff('t7',1,0)))

u(4,6,'',cast(fx('scroll'),cycle(5,2)))                     // 180
u(6,5,'',tide(4),cast(buff('self',2,2)))
u(4,6,'',end(fx('scroll',1,undefined,{low:3})))
u(3,5,'',tide(4,3),cast(buff('different',1,1),once(3)))

u(5,8,'',tide(4,6),cast(buff('t7',1,1)))
u(6,7,'',cast(grant('other','T',2,3)))
u(5,5,'X',tide(4,3),cast(buff('self',1,1)))
u(5,8,'',end(fx('echoSpell')))

u(8,9,'',tide(7),cast(buff('all',1,1)))
u(4,6,'',end(fx('scroll',2,undefined,{low:3})))
u(8,9,'',tide(8,7),cast(buff('sides',3,3)))
u(9,10,'',open(buff('all',1,1),count('spells',6)))

// The anomaly catalog. Readers copy a trigger, never a rules engine. The
// re-entry guard on direct repeats is shared by player and rival effects.
u(2,1,'',death(buff('others',1,1)))                         // 192
u(2,3,'',sell(conjure(74)))
u(2,3,'T',slip(2))
u(3,2,'',slip(1,1))

u(3,4,'',slip(3),end(buff('right',1,2)))
u(2,3,'',open(fx('copyStats',1,'left'),{if:'hand'}))
u(4,4,'',slip(2,2),death(fx('haunt',1,'right')))
u(3,3,'',play(fx('scroll',1,undefined,{low:1})))

u(4,5,'T',slip(4),open(fx('repeatOpen',1,'right')))
u(5,6,'',play(fx('repeatPlay',1,'right')))
u(5,5,'',slip(4,2),open(fx('copyKey',1,'sides')))
u(6,7,'',death(fx('echoDeath',1,'left')))

u(4,6,'T',slip(5,3),on('level',buff('all',3,3)))
u(7,8,'S',slip(5,2),slain(fx('mirrorStats',1,'strong'),once()))
u(5,5,'',play(fx('shiftStats',1,'pick')))
u(5,6,'',slip(6,4),open(buff('self',3,4),count('different',5)))

u(8,8,'S',slip(8,5),end(fx('repeatEnd',1,'left')))
u(9,9,'',death(fx('echoDeath',1,'sides')))
// Never issue this copy on play or sale. Rain Check and Mirror World
// could otherwise replenish themselves and repeat without a turn boundary.
u(6,5,'',end(fx('echoSpell',2),{if:'emptyHand'}))
u(10,11,'',slip(8,7),open(fx('copyKey',1,'all')))

u(8,8,'S',open(fx('repeatOpen',1,'sides')))                 // 212
u(8,10,'R',slip(10,9),end(fx('repeatPlay',1,'right')))
u(10,10,'S',slip(12,10),end(fx('repeatEnd',1,'right')))
u(10,10,'R',death(fx('echoFallen',3)))

// The regulars are always in the pool. They work across all five visiting types.
u(2,3,'',play(buff('left',1,1)))                            // 216
u(3,3,'')
u(2,2,'',play(conjure(72)))
u(1,3,'',end(buff('self',1,1),{if:'alone'}))

u(3,3,'',play(buff('pick',2,1)))                            // 220
u(3,5,'T')
u(2,4,'',end(buff('other',1,1)))
u(3,3,'',play(fx('refresh',2)))

u(3,4,'',cast(buff('other',2,2)))                           // 224
u(4,4,'',open(fx('copyKey',1,'right')))
u(4,4,'',sell(conjure(72,2)))
u(4,5,'',on('level',conjure(72,2)))

u(4,5,'S',play(grant('pick','T',2,2)))                      // 228
u(4,5,'',play(buff('different',2,2)))
u(5,6,'',on('kill',conjure(72),once()))
u(4,6,'',end(fx('scroll',1,undefined,{low:2})))

u(5,8,'T',open(grant('sides','T',4,4)))                     // 232
u(6,6,'',on('triple',fx('discover')))
u(6,6,'',on('level',fx('discover')))
u(5,7,'',end(buff('different',2,2)))

u(8,8,'SD')
u(6,8,'',play(fx('discover')))
u(9,9,'',end(buff('all',2,2),{if:'fourTypes'}))
u(8,8,'',play(fx('pairCopy')))

if(units.length!==240)throw Error('Expected 240 recruits')
const token=(zh,en,t,a,h,k='')=>{
 const id=units.length
 units.push({id,kind:'u',name:[zh,en],tier:1,tribe:t,a,h,k,rules:[],token:true})
}
token('小狸','Tanuki Cub',0,1,1)
token('工蜂','Worker Bee',0,3,2)
token('雷熊仔','Storm Cub',0,5,5)
token('玉兔','Jade Hare',0,9,9,'T')
token('火羽鸟','Firebird',0,12,10)
token('迷你列车','Toy Train',1,2,1)
token('无人机','Drone',1,3,2,'S')
token('小骷髅','Skeleton',2,2,1)
token('幽灵水手','Ghost Sailor',2,3,2,'R')
token('亡灵车长','Wraith Conductor',2,8,5,'T')
token('小火魔','Ember Imp',5,1,2)
token('星灵','Starlit Sprite',6,3,3,'S')



// Swarm · a hatchery is queued before the opening. Death creates a vacancy.
// Eggs never occupy an eighth slot, and survive their parent.
u(2,1,'',hatch(324))                                       // 252
u(1,3,'',spawn(buff('self',1,1)))
u(2,3,'T',death(buff('rear',1,1)))
u(1,2,'',hatch(324,2))

u(3,3,'',hatch(324),spawn(buff('source',1,1)))
u(2,5,'T',hatch(324))
u(4,2,'D',on('kill',buff('self',1,2)))
u(3,4,'',slain(buff('sides',2,1)))

u(5,4,'',hatch(325),sold(buff('self',1,1)))
u(3,4,'',hatch(325,2))
u(4,4,'',spawn(grow('others',1,0),once(4)))
u(3,5,'R',hatch(324,2))

u(6,5,'',hatch(325,2),slain(buff('self',2,1)))
u(4,8,'T',hatch(326))
u(4,6,'',spawn(buff('source',4,4)),end(buff('t10',1,1)))
u(5,5,'',hatch(325),spawn(grow('right',3,3),once(4)))

u(7,8,'',hatch(326,2),spawn(buff('self',4,4)))
u(8,6,'X',spawn(grow('self',2,2),once(4)))
u(6,7,'',hatch(325,2),spawn(buff('source',6,6)))
u(5,10,'T',spawn(grow('t10',2,2),once(4)))

u(9,12,'ST',hatch(327,2))
u(8,10,'',hatch(326,2),slain(grow('sides',3,3),once(3)))
u(8,9,'',hatch(327),spawn(buff('source',8,8)))
u(10,11,'',hatch(327,2),spawn(grow('all',1,1),once(2)))

// Greenskins · the crowd bets on the underdog, before damage.
u(2,2,'',rally(2))                                         // 276
u(1,4,'',rally(1,1))
u(3,1,'',sell(buff('front',1,1)))
u(2,4,'',on('hurt',buff('right',2,2)))

u(3,5,'',rally(2,1,2))
u(3,4,'D',rally(3))
u(4,4,'',play(buff('weak',3,3)))
u(5,3,'',attack(grow('rear',2,1),once(2)))

u(4,6,'',rally(2,3),on('hurt',grow('self',2,1),once(2)))
u(5,5,'',rally(3,1,3),end(buff('t11',1,1)))
u(5,5,'',death(summon(328,2)))
u(5,5,'',rally(4,2),play(grant('left','T',2,3)))

u(4,6,'',rally(4,2,3),on('allyAttack',grow('self',2,1),once(3)))
u(5,8,'T',rally(1,6,2))
u(5,6,'',on('hurtAlly',grow('source',2,2),once(4)))
u(4,7,'',rally(6,3,2),death(buff('all',3,2)))

u(8,8,'X',rally(5,4,2))
u(7,7,'',rally(7,5,3),end(buff('t11',2,3)))
u(6,6,'D',on('allyAttack',grow('source',3,4),once(5)))
u(6,9,'',rally(6,3,3),on('hurtAlly',grow('other',2,2),once(4)))

u(8,10,'S',rally(7,7,4))
u(9,10,'D',rally(11,4,3),on('kill',grow('all',3,2)))
u(8,12,'T',rally(9,10,3),end(buff('t11',4,5)))
u(10,11,'',on('allyAttack',grow('self',4,4),once(6)),death(summon(328,4)))

// Humans · the first play of each visiting type in a recruit turn is an arrival.
u(2,3,'',welcome(1,0,'source',2))                          // 300
u(2,2,'',sell(conjure(75)))
u(1,3,'',welcome(0,1,'self',3))
u(3,2,'',play(buff('front',1,0)))

u(3,4,'',welcome(1,1,'source',3))
u(2,5,'T',welcome(0,2,'sides',2))
u(3,3,'',play(add(-1,1,{below:true})))
u(3,4,'',end(buff('weak',1,2)))

u(4,6,'',welcome(2,2,'self'))
u(4,5,'',welcome(2,2,'ends',3))
u(4,4,'',end(buff('self',1,1),count('different',4)))
u(4,5,'',welcome(2,2),sell(conjure(72)))

u(6,6,'',welcome(3,3,'sides'))
u(4,8,'T',welcome(1,2,'different',2))
u(5,6,'',death(summon(329,2)),play(buff('different',2,2)))
u(5,5,'',welcome(4,4),draw(buff('self',1,2)))

u(6,8,'',welcome(5,5,'ends'),end(buff('self',1,2),count('different',4)))
u(6,8,'',welcome(3,2,'different',3))
u(7,7,'S',end(buff('ends',1,1),count('different',5)))
u(5,8,'D',welcome(4,4,'self',4))

u(9,10,'',welcome(6,6,'sides',4),end(buff('sides',2,2),count('different',4)))
u(8,10,'',welcome(4,4,'different',4),end(buff('different',3,2)))
u(9,12,'T',welcome(6,6,'ends',4),death(summon(329,3)))
u(8,9,'',welcome(8,8,'source',5),end(buff('all',3,3),{if:'fourTypes'}))

const child=(t,a,h,k='')=>token(...lateNames[units.length-252],t,a,h,k)
child(10,2,1)
child(10,4,3)
child(10,5,4,'S')
child(10,11,11,'T')
child(11,5,3)
child(12,4,5,'T')
if(units.length!==330)throw Error('Expected 312 recruits and 18 tokens')

