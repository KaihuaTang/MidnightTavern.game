import {patrons} from './lateNames.js'
import {hunt,circuit,soul,trail,graft,dues,crystal,tide,slip,hatch,rally,welcome} from './marks.js'
import {heroNames} from './heroNames.js'
import {on,buff,grant,blast,money,conjure,add,summon,eat,shop,fx,play,end,death,open,sell,roll,cast,attack,grow,count,same,once} from './rules.js'

export const heroes=[]
const h=(armor,cost,...rules)=>{
 const id=heroes.length
 const row=heroNames[id]??patrons[id-heroNames.length]
 heroes.push({kind:'h',id,name:row.slice(0,2),title:row.slice(2),armor,cost,mark:rules.find(e=>e.mark),rules:rules.map(r=>({when:'use',...r}))})
}
const free=(armor,...rules)=>h(armor,-1,...rules)
const passive=(armor,when,action,mod)=>free(armor,on(when,action,mod))
const opening=(armor,action,mod)=>passive(armor,'open',action,mod)
const start=(armor,action,mod)=>passive(armor,'start',action,mod)
const finish=(armor,action,mod)=>passive(armor,'end',action,mod)
const first=(armor,when,action,mod)=>passive(armor,when,action,{limit:1,...mod})
const next=a=>({...a,when:'next'})

// Powers never require a new meter. Each active power can be used once per turn.
start(9,fx('refresh'))                                     // 0 Astra
h(5,3,fx('copy',1,'pick',{upTo:4}))                         // Sun Wukong
h(14,2,fx('discover',1,undefined,{lower:1}))                // Athena
first(8,'alliedDeath',grow('rear',2,2))                     // Dracula
h(15,0,next(blast('randomFoes',2)))                         // Fox
finish(12,buff('different',1,0))                            // Arthur
first(8,'roll',fx('scroll',1,undefined,{low:2}))            // Merlin
opening(13,fx('stone',1,'frontEnemy'))                      // Medusa
opening(11,blast('randomFoes',1),count('tier',6))           // Thor
h(13,1,buff('ends',2,2))                                    // Chang'e
first(12,'alliedDeath',fx('haunt',1,'source'))              // Anubis
h(13,0,fx('transfer',1,'pick'))                             // Mulan
passive(18,'cast',buff('other',1,1),once(4))                // Poseidon
h(9,1,fx('bounce',1,'pick'),conjure(74))                    // White Snake
passive(7,'alliedDeath',conjure(72),{every:4,limit:2})      // Hades
opening(13,grant('rear','R'))                               // Bastet
h(16,1,buff('pick',3,3))                                    // Siegfried
opening(9,buff('all',1,1))                                  // Amaterasu
h(12,0,next(grant('front','D',3,2)))                        // Tengu
h(5,3,fx('pairCopy'))                                       // Morgan
start(8,conjure(77),{mod:2})                                // Dionysus
h(7,0,next(grant('pick','R',1,1)))                          // Nezha
opening(9,buff('front',2,1),count('tier',6))                // Fenrir
passive(12,'level',fx('bank',1))                            // Scheherazade
first(8,'ally',buff('source',1,2))                         // Shennong

h(9,1,fx('scroll'))                                         // 25 Dreaming Regent
h(10,1,fx('transform',1,'stock',{higher:1}),shop(2,1,false))                 // Gate
h(14,2,fx('kin',1,'pick'))                                  // Dancer
start(5,fx('discover'),{mod:4})                             // Mother
h(20,1,fx('repeatPlay',1,'pick'))                           // Spiral
h(7,0,fx('transform',1,'stock'),shop(1,1,false))           // 30 Shen
finish(8,buff('random2',1,1),{if:'room'})                   // Usher
h(7,0,next(grant('pick','S',1,0)))                          // Hart
first(12,'alliedDeath',buff('all',2,0))                     // Moth
first(17,'sold',conjure(77))                                // Salt Bride
opening(9,blast('allFoes',1))                               // Mother of Dawn

opening(9,grant('front','S'))                               // 36 Paladin
first(13,'battlecry',buff('random2',2,2))                   // Queen
finish(6,buff('weak',1,2))                                  // Oak
first(16,'shield',grow('source',4,5))                       // Prince
passive(14,'hurtAlly',buff('source',4,1))                   // Orc
passive(12,'level',shop(1,0))                               // Dwarf
first(10,'freeze',shop(1,1,false))                          // Frostwing
h(10,1,fx('echoSpell'))                                     // Siren
passive(10,'spawn',buff('source',5,5))                      // Mushroom
opening(16,summon(251))                                     // Pharaoh
passive(15,'reborn',grow('source',4,4),once(2))             // Raven
h(10,1,fx('bank',2))                                        // Banker
h(14,2,shop(1,1),fx('refresh'))                             // Witch
finish(7,buff('taunts',1,2))                                // Lion
first(18,'cast',conjure(76))                                // Apothecary
first(9,'alliedDeath',summon(248))                          // Captain

start(11,conjure(72),{mod:4,n:2})                           // 52 Hearts
passive(7,'level',fx('coupon',2))                           // Driver
first(15,'buy',fx('refresh'))                               // Paws
start(10,add(-1),{mod:4})                                   // Courier
start(16,money(1),{if:'won'})                               // Champ
h(16,0,fx('repeatEnd',1,'pick'))                            // DJ
h(11,1,eat('pick'))                                         // Chef
finish(6,buff('ends',0,2))                                  // Umbrella
h(2,1,fx('coupon',2))                                       // Clock
h(7,2,add(-1),conjure(75))                                  // Magician
first(20,'triple',fx('discover',1,undefined,{higher:1}))    // Loong
h(20,0,fx('transform',1,'pick'),money(1))                   // Passenger Zero
passive(16,'sold',buff('other',3,2),once(3))                // Florist
h(12,2,grant('pick','T',4,6))                               // Artist
start(8,fx('scroll'),{if:'lost'})                           // Streamer
first(7,'allyAttack',grow('source',2,1))                    // Rider
start(2,fx('discount'))                                     // Boss Cat
finish(13,buff('rear',2,1),{count:'hand',cap:3})             // Violinist
opening(9,blast('rearEnemy',2),count('tier',6))             // Firework Maker
passive(14,'sold',money(1),once(2))                         // Last Call
// Visiting leaders work across every venue and every type selection.
free(15,hunt(7),open(blast('enemy',2)))                                           // 72
free(11,circuit(4))
free(18,soul(22))
free(18,trail(6))
free(5,graft(2,'both'))
free(7,dues(1,1,3,3))
free(11,crystal(5))
free(13,tide(3))
free(17,slip(6,4))
free(12,hatch(325))
free(12,rally(3,3,3))
free(11,welcome(1,1,'source',4))
if(heroes.length!==84)throw Error('Expected 84 heroes')

