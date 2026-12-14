import {room,rail,pressed,label} from './reference.js'
import {print,mountPrints} from './referencePrint.js'
import {iconMark,hue} from '../scene/symbols.js'
import './guide.css'
import {art,portrait,backKey} from '../assets.js'
import {units} from '../logic/common.js'
import {damageCap} from '../logic/league.js'
import {copies,prices,shopSize,tribes,words,venues} from '../data/glossary.js'
import {bands} from '../data/marks.js'
import {describe} from '../data/text.js'
import {icon,coin} from './icons.js'
import {$,$$,btn,call,esc,zero} from './dom.js'

const tabs={
 basics:['入门','Basics'],tavern:['酒馆','Tavern'],combat:['战斗','Combat'],
 keywords:['关键词','Keywords'],tribes:['种族搭配','Combos'],controls:['操作','Controls']
}
const pages=Object.keys(tabs)
const examples={T:'u28',S:'u24',R:'u49',D:'u4',V:'s52',X:'u22',play:'u81',death:'u5',eat:'u120',
 discover:'u237',triple:'u233',open:'u74',end:'u73',spell:'s75'}
const combo=[
 [3,4,'先留伤，再追击','Set up the hunt','让火花犬先攻。它的亡语也能留下伤口。快递隼追击受伤目标时打 6 点，若第一击只打伤敌人，第二击也能追猎。','Lead with Spark Pup. Even its Last Breath can wound. Courier Falcon hits a wounded target for 6. Its first strike can set up its second.'],
 [26,24,'给护盾送电','Power a Shield','把修理蜂放在发条鼠左边。开战前鼠变成 4/1，护盾让它有机会多打一次。破盾时，活着的蜂也加 2 攻。','Place Repair Bee just left of Clockwork Mouse. The Mouse opens at 4/1 with a Shield for an extra hit. When it breaks, a surviving Bee gains 2 Attack.'],
 [49,48,'一点生命也有用','One Health, two lives','让迷路幽灵先攻。它用 1 点生命接下 4 点伤害，墓园乌鸦就能收满 3 点攻击，变成 5/2。幽灵还能复生一次。','Lead with Lost Ghost. A hit of 4 against its 1 Health gives Grave Raven its full 3 extra Attack, making it 5/2. The Ghost can still return once.'],
 [72,73,'留一张，赚两次','Hold one card','喷火幼龙放队首，留一张牌开战。泡泡龙永久变成 3/4，幼龙首次出击还能烧到目标右邻。目标在最右边就烧不到人。','Lead with Ember Whelp and hold one card. Bubble Drake grows to 3/4 permanently. The Whelp also burns the first target’s right neighbor, if present.'],
 [102,100,'把弓手夹在中间','Plant the Archer','先上茶师，再把月光弓手插在茶师和任意队友之间。战吼把茶师变成 4/4，回合结束时弓手再借茶师的两颗星给右邻加 2 攻。','Insert Moon Archer between Tea Master and any ally. Its Battlecry makes the Master 4/4. At turn end the Master’s two stars give the ally on the right 2 Attack via Graft.'],
 [121,120,'留一金护住小鬼','Save one Gold','先买走想留的牌，留一个随从给捣蛋小鬼吞噬。把小鬼放在贪吃魔右边，留 1 金开战，小鬼再加 3 生命。花光则贪吃魔加 1 攻。','Leave one minion for Little Imp to Devour. Play it just right of Glutton. End with 1 Gold for 3 extra Health on the Imp, or spend it all for 1 Attack on Glutton.'],
 [145,146,'冻住下一位前排','Freeze a defender','让水滴宝宝上场，等碎石怪在酒馆最左边时冻结。开战结算后，它从 3/3 长成 5/5。下轮先买再刷新，别把它刷走。','With Water Drop in play, freeze Pebble Golem as the leftmost minion for sale. It grows from 3/3 to 5/5 at closing. Buy it next turn before refreshing.'],
 [168,170,'水泡也能加攻击','An attacking Bubble','让泡沫幼鱼站队首，打出信使水母。本回合第一张法术用送来的「水泡」，目标选幼鱼。它得到 2 生命，潮汐另加 1 攻，变成 2/5。','Lead with Foam Fry, then play Messenger Jelly. Cast its Bubble on the Fry as your first spell this turn. Bubble gives 2 Health and Tides adds 1 Attack for a 2/5 Fry.'],
 [194,192,'引火点亮纸蛾','Pass the hit','把纸蛾紧贴长腿路灯右边。路灯首次引来攻击时，纸蛾变成 2/3 替它接招。如果纸蛾阵亡，亡语还能强化路灯。','Put Paper Moth just right of Walking Streetlight. The first attack drawn by the light hits a 2/3 Moth instead. If the Moth falls, its Last Breath buffs the light.'],
 [217,216,'开局补个大个子','Build a 4/4','先放流浪汉，再把洗杯工打在它右边，立即得到 4/4。以后卖掉洗杯工也保留加成。只在上场后换位置不会触发战吼。','Play Drifter, then Glass Washer just to its right for an instant 4/4. Selling the Washer later keeps the buff. Moving it into place after playing misses the Battlecry.'],
 [252,253,'阵亡引来新伙伴','A hatchling joins','让探路蚁先出击。它阵亡也能孵出一只 2/1 幼虫，活着的提灯萤会随之长成 2/4。卵本身不占场上位置。','Send Scout Ant first. Its own death can hatch a 2/1 Grub, growing a surviving Lamp Beetle to 2/4. The egg takes no board space.'],
 [277,276,'一起为学徒助威','Cheer together','把绿皮学徒放队首。它主动挑战 2 攻敌人时，两声助威一起生效，交锋前就从 1/4 变成 4/5。挨打时不会消耗助威。','Lead with Rookie Orc. When it attacks a 2-Attack enemy, both allies Rally together, turning it from 1/4 to 4/5 before impact. Defending uses no cheers.'],
 [300,301,'隔一轮再迎新','Wait a turn','先上末班售票员。下一回合先打报童，它作为本轮首位人类变成 3/2。再打出其他种族的首位新客，还能再加一次攻击。','Play Ticket Clerk. Next turn play Paperboy first for a 3/2 Human. Play the first minion of another type to give that newcomer 1 Attack too.']
]
const signatures=Object.fromEntries(bands.flatMap((code,i)=>code?[[code,'u'+combo[i].slice(0,2).find(id=>units[id].mark?.op===code)]]:[]))

// Keep faces in frame when a full portrait becomes a wide banner.
const crop={u3:28,u4:24,u49:20,u48:5,u72:19,u73:19,u102:4,u100:0,u121:18,u120:30,u168:32,u170:10,u194:10,u192:20,u217:12,u216:9,u252:12,u253:21,u277:22,u300:8,u301:4}
const picture=key=>'<img alt="" draggable="false" style="--crop:'+(crop[key]??27)+'%" src="'+portrait(key[0],Number(key.slice(1)))+'">'
const fold=s=>s.normalize('NFKC').toLowerCase().trim()
const link=(page,label)=>btn('guide-tab',label+icon('chevron',19),'fg-link',page)
const tile=(sym,title,body)=>'<article><h3>'+icon(sym,28)+title+'</h3><p>'+body+'</p></article>'
const block=(title,body)=>'<section class="fg-block"><h2>'+title+'</h2>'+body+'</section>'
const note=(sym,text)=>'<aside>'+icon(sym,28)+'<div>'+text+'</div></aside>'

export class Guide{
 constructor(a){this.a=a}
 get l(){return this.a.l}
 t=(zh,en)=>this.l?en:zh
 open(section='',id=null){
   this.origin=document.activeElement
   this.returnCard=null
   this.search=''
   this.tiers=[3,2,4]
   this.phase=0
   this.section=pages.includes(section)?section:'basics'
   this.tribe=this.section==='tribes'&&id!=null&&tribes[id]?Number(id):this.a.g?.tribes?.[0]??0
   this.word=this.section==='keywords'&&(Object.hasOwn(examples,id)||Object.hasOwn(signatures,id))?id:null
   this.render(true)
 }
 close(){
   if(this.root&&$('.fg',this.root))this.root.replaceChildren()
   if(this.origin?.isConnected)this.origin.focus({preventScroll:true})
   this.origin=null
 }
 render(reset=false){
   const {t,l,section}=this
   if(!section)return
   this.root=$('#modals')
   const focus=document.activeElement?.dataset
   const scroll=reset?0:$('.fg-scroll',this.root)?.scrollTop??this.scroll??0
   const title=t('游戏指南','Field guide')
   const tabsBar=pages.map(p=>btn('guide-tab',tabs[p][l],'',p,pressed(p===section))).join('')
   const index=zero(pages.indexOf(section)+1)+' / '+zero(pages.length)
   this.root.innerHTML=room('fg',title,rail(l,'guide-back',title,index,tabsBar)+
     '<div class="scroll fg-scroll" tabindex="-1"><div class="fg-page fg-'+section+'">'+this[section]()+'</div></div>'+
     (section==='basics'?this.footer():''),'foyer/concourse')
   mountPrints(this.root,l)
   const input=$('.fg-find input',this.root)
   if(input){
     input.value=this.search
     input.oninput=()=>this.filter(input.value)
     this.filter(input.value)
   }
   const panel=$('.fg-scroll',this.root)
   const buttons=$$('.fg button',this.root)
   const prior=buttons.find(b=>b.dataset.act===focus?.act&&b.dataset.id===focus.id)
   const card=this.returnCard&&buttons.find(b=>b.dataset.act==='guide-card'&&b.dataset.id===this.returnCard.id&&(!this.returnCard.term||b.dataset.term===this.returnCard.term)&&!b.hidden)
   this.returnCard=null
   const next=card||(!reset&&focus?.search!=null&&input)||(!reset||focus?.act==='guide-tribe')&&prior||$('.fg nav [aria-pressed=true]',this.root)
   next.focus({preventScroll:true})
   panel.scrollTop=scroll
   if(reset&&section==='tribes'&&this.a.v.narrow&&focus?.act==='guide-tribe')$('.fg-combo',panel).scrollIntoView({block:'nearest'})
   if(reset&&this.word)$('.fg-focus',panel)?.scrollIntoView({block:'nearest'})
   this.scroll=panel.scrollTop
   panel.onscroll=()=>{if(panel.isConnected)this.scroll=panel.scrollTop}
 }
 filter(value){
   this.search=value
   const key=fold(value)
   let count=0
   for(const section of $$('.fg-keywords section',this.root)){
     const start=count
     for(const button of $$('[data-term]',section)){
       button.hidden=!fold(words[button.dataset.term].join(' ')).includes(key)
       if(!button.hidden)count++
     }
     section.hidden=count===start
   }
   for(const note of $$('.fg-keywords aside',this.root))note.hidden=!!key
   $('.fg-empty',this.root).hidden=count>0
   $('.fg-find button',this.root).hidden=!value
   $('.fg-find output',this.root).textContent=count+' / '+Object.keys(words).length
 }
 action(name,id,button){
   switch(name){
    case 'guide-clear':{
      const input=$('.fg-find input',this.root)
      input.value=''
      this.filter('')
      input.focus()
      return
    }
    case 'guide-tier':
      this.tiers[id]=this.tiers[id]%6+1
      this.render()
      return
    case 'guide-cap':
      this.phase=Number(id)
      this.render()
      return
    case 'guide-back':return this.a.closeModal()
    case 'guide-tab':
      if(!pages.includes(id))return
      this.word=null
      this.search=''
      this.section=id
      this.render(true)
      return
    case 'guide-tribe':
      if(!tribes[id])return
      this.tribe=Number(id)
      this.render(true)
      return
    case 'guide-card':
      this.returnCard={id,term:button?.dataset.term}
      this.scroll=$('.fg-scroll',this.root).scrollTop
      return this.a.openLibrary(id[0],Number(id.slice(1)),false)
   }
 }
 key(e){
   if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return
   if(e.key==='Tab'){
     const buttons=$$('.fg button:enabled,.fg input',this.root).filter(el=>el.getClientRects().length)
     const i=buttons.indexOf(e.target)
     if(i===-1||i===0&&e.shiftKey||i===buttons.length-1&&!e.shiftKey){
       e.preventDefault()
       buttons.at(e.shiftKey?-1:0)?.focus()
     }
   }else if(e.target.matches('input')){
     if(e.key==='Escape'){
       e.preventDefault()
       if(this.search)this.action('guide-clear')
       else $('.fg nav [aria-pressed=true]',this.root).focus()
     }else if(e.key==='Enter'){
       e.preventDefault()
       $('.fg-defs button:not([hidden])',this.root)?.focus()
     }
   }else if(e.key==='/'&&this.section==='keywords'){
     e.preventDefault()
     $('.fg-find input',this.root).focus()
   }else if(e.key==='Escape'||e.key.toLowerCase()==='g'){
     e.preventDefault()
     if(!e.repeat)this.a.closeModal()
   }else if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault()
     this.action('guide-tab',pages[(pages.indexOf(this.section)+(e.key==='ArrowRight'?1:-1)+pages.length)%pages.length])
   }else if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)){
     e.preventDefault()
     const p=$('.fg-scroll',this.root)
     p.scrollTop=({ArrowDown:p.scrollTop+80,ArrowUp:p.scrollTop-80,PageDown:p.scrollTop+p.clientHeight*.85,PageUp:p.scrollTop-p.clientHeight*.85,Home:0,End:p.scrollHeight})[e.key]
   }
 }
 basics(){
   const {t}=this
   const steps=[
    ['h4',t('四选一，挑位英雄','Pick a hero'),t('从十二族中随机开放五族。先看本局种族，再从四位英雄里选一位。被动技能自动触发，主动技能每回合可用一次。','Check which five of twelve types are in play, then pick one of four heroes. Passives are automatic. Each active power works once per turn.')],
    ['u0',t('买到手，再上阵','Buy, then play'),t('开局有 3 金。把随从拖到手牌买下，再从手牌拖上场。左右拖动调整顺序，最左边先出手。','Drag a minion to your hand for 3 Gold, then onto your board. Drag to reorder. Your leftmost attacks first.')],
    ['h1',t('开战，活到最后','Last hero standing'),t('招募不限时。点「开战」自动对战，输家先扣护甲再扣生命。每轮回来继续招募，留到最后就赢了。','Recruit at your own pace. Tap Battle to fight automatically. A loss costs Armor first, then Health. Survive to recruit again.')]
   ]
   const fan='<div class="fg-fan">'+[3,0,4].map(id=>print(id)).join('')+'</div>'
   return '<div class="fg-steps">'+steps.map(([key,title,body],i)=>
    '<article><div class="fg-still" style="--place:url('+art('vista-3')+')">'+(i===1?fan:picture(key))+
    '<span>'+zero(i+1)+'</span><h2>'+title+'</h2></div><p>'+body+'</p></article>').join('')+'</div>'+
    '<div class="fg-tools">'+
    tile('up',t('升级','Upgrade'),t('解锁更高星随从。下一回合升级费少 1 金。','Unlock the next tier. Costs 1 less each turn.'))+
    tile('roller',t('刷新','Refresh')+coin(1),t('换一批新牌。余钱不留，下轮多 1 金，最多 10 金。','New offers. Gold resets each turn with +1 income up to 10.'))+
    tile('freeze',t('冻结','Freeze')+coin(0),t('留住剩余商品，下轮补空位并解冻。再点一次可免费解冻。','Keep offers. Gaps refill next turn. Tap again to thaw for free.'))+
    tile('sell',t('卖出','Sell')+coin('+1'),t('场上最多 7 位。把随从拖回酒馆，腾出位置。','Drag a minion to the tavern to free 1 of 7 slots.'))+'</div>'+
    '<div class="fg-notes">'+note('cards','<strong>'+t('读牌','Reading cards')+'</strong>'+t('左下角是攻击，右下角是生命。3/2 能打 3 点，受到 2 点伤害就会阵亡。星级决定何时能买到它。','Attack on the left, Health on the right. A 3/2 deals 3 and dies after taking 2. Stars show the required tier.')+link('tribes',t('试试搭配','Explore combos')))+
    note('spark','<strong>'+t('三连','Triple')+'</strong>'+t('手牌和场上集齐三张同名普通随从，自动合成金卡回手。首次打出，免费发现高于酒馆一级的随从，最高 6 星。','Three matching regular minions in hand or play merge into gold. On first play, Discover a free minion one tier above the tavern, up to Tier 6.')+link('tavern',t('查看细则','Details')))+
    '</div>'
 }
 footer(){
   const {t}=this
   const start=!['shop','battle'].includes(this.a.g?.phase)
   return '<footer>'+btn('library',icon('cards')+t('卡牌图鉴','Collection'),'ghost')+
     '<div class="stretch"></div>'+(start?call('learn',t('新手教学','Tutorial'),'compact'):call('guide-tab',t('种族搭配','Combos'),'compact','tribes'))+'</footer>'
 }
 tavern(){
   const {l,t}=this
   const table=[[t('酒馆等级','Tavern tier'),[1,2,3,4,5,6]],[t('随从位','Minion slots'),shopSize.slice(1)],[t('每种随从张数','Copies per minion'),copies.slice(1)],[t('升级初始费用','Base upgrade cost'),[...prices.slice(1,6),'–']]]
   return '<div class="fg-pair">'+block(t('酒馆与牌池','The shared pool'),
     '<table>'+table.map(([k,items],i)=>'<tr><th scope="row">'+k+'</th>'+items.map(n=>i?'<td>'+n+'</td>':'<th scope="col">'+n+'</th>').join('')+'</tr>').join('')+'</table>'+
     tile('shop',t('升级后再刷新','Upgrade before refreshing'),t('升级不会更换商品。刷新或下轮补货时才有机会遇到新星级。每批另有一张法术。按标价买入，从手牌拖向目标即可施放，无需再付费。','Upgrading leaves the current offers in place. Refresh or wait for a refill to see higher tiers. Buy the shop’s spell at its listed price. Drag it from hand to its target to cast at no extra cost.'))+
     tile('people',t('八人共享','Eight players, one pool'),t('每局开放五族和中立。待售随从也占库存，卖出或淘汰时归还。效果生成的虚拟复制不占用库存，卖掉也不会增加库存。','Five types plus neutrals are in play. Even unsold offers reserve copies. Sales and eliminations return them. Created copies are virtual. They neither use nor replenish stock.')))+
    block(t('合成与发现','Triple and Discover'),
     '<div class="fg-merge">'+print(0).repeat(3)+icon('arrow',34)+print(0,true)+icon('spark',23)+'</div>'+
     tile('spark',t('看酒馆里的光','Read the glow'),t('手里和场上的同名普通随从一起算。已有一张，酒馆里的对子闪蓝光。已有两张，第三张会迸出金色火花。合成后，金卡上会有流动的光泽。','Count regular copies in hand and in play. Blue sparks mark a pair in the tavern. Brighter gold sparks flag the third copy. The merged card keeps its gold shimmer.'))+
     tile('spark',t('金卡保留哪些强化？','What carries over?'),t('金卡基础攻击和生命翻倍，保留三张牌的永久提升。手牌上限 10 张。满手时，只有合成能腾出手牌位，才能买入第三张。','Gold cards double their base stats and keep permanent gains from all three copies. Your hand holds 10. At capacity, you can only buy a third copy if merging frees a hand slot.'))+
     tile('star',t('先升店，再打金卡','Upgrade before playing gold'),t('首次打出金卡时，按当时酒馆等级加一发现，最高 6 星。比如在 3 级合成，升到 4 级再打出，就能从最多三张 5 星随从里免费选一张。','Your first play of a gold card offers a Discover one tier above your tavern, capped at Tier 6. Merge at Tier 3 and upgrade to Tier 4 before playing it to choose from up to three Tier 5 minions for free.')))+
    '</div>'+note('hand',t('手牌留个空位再领赠牌。三连合成的金卡不会丢失，其他奖励可能因为手牌已满而错过。','Keep a hand slot free for gifts. A Triple won’t discard your gold card, but a full hand can cost you other rewards.')+link('keywords',t('关键词','Keywords')))+
    note('cards',t('图鉴收录 84 位英雄、312 种可买随从、72 种法术和 24 种衍生牌。法术中 60 种是常规商品，另外 12 种只在夜市特卖。衍生牌由效果生成。','The collection has 84 heroes, 312 buyable minions, 72 spells and 24 tokens. Of those spells, 60 are regular goods and 12 are Night Market exclusives. Effects create tokens.'))+
    block(t('六处酒馆','Six venues'),'<p>'+t('常规对局随机抽取一个场地。选英雄时可手动指定，或再抽一次。每局只有该场地的规则生效。','Each regular match opens at a random venue. Tap it during hero selection to pick one or draw again. Only that venue’s rule applies.')+'</p>'+
    '<div class="fg-venues">'+venues.map((v,i)=>
     '<article style="--site:url('+art('vista-'+i)+');--site-clr:#'+v[6]+'"><img src="'+art(backKey(i))+'" alt=""><div><h3>'+v[l]+'</h3><strong>'+v[2+l]+'</strong><p>'+v[4+l]+'</p></div></article>'
    ).join('')+'</div>')
 }
 damage(){
   const {t,tiers,phase}=this
   const roles=[t('酒馆','Tavern'),t('随从 1','Ally 1'),t('随从 2','Ally 2')]
   const phases=['1–3','4–7','8+',t('四强','Final 4')]
   const limits=[damageCap(3,8),damageCap(4,8),damageCap(8,8),damageCap(8,4)]
   const total=tiers.reduce((a,b)=>a+b),hit=Math.min(total,limits[phase])
   const parts=tiers.map((tier,i)=>btn('guide-tier','<span>'+roles[i]+'</span><b>'+tier+icon('roller',18)+'</b>','',i,
     label(roles[i]+t(' · '+tier+' 星，点击更改',' · Tier '+tier+', tap to change')))).join(' + ')
   const limitsBar=phases.map((name,i)=>{
     const caption=i===3?name:t('回合 ','Turns ')+name
     const value=limits[i]===99?t('无上限','No cap'):t('上限 ','Cap ')+limits[i]
     return btn('guide-cap','<span>'+caption+'</span><b>'+value+'</b>','',i,pressed(phase===i))
   }).join('')
   return '<div class="fg-calc"><p>'+t('胜者酒馆等级加上每个存活随从的星级。点数字改变星级，再选回合，看看实际能打多少。','Add the winner’s tavern tier to each survivor’s tier. Tap a number to change its tier, then pick a turn to see the damage.')+'</p>'+
    '<div class="fg-sum">'+parts+' = <div><span>'+t('合计','Total')+'</span><strong>'+total+'</strong></div></div>'+
    '<div class="fg-caps">'+limitsBar+'</div><div class="fg-hit"><output aria-live="polite">'+icon('heart',25)+
    t('伤害 '+hit,hit+' damage')+'</output><p>'+t('开战时只剩四人或更少，就解除伤害上限。','The cap lifts once combat starts with four or fewer players.')+'</p></div></div>'
 }
 combat(){
   const {t}=this
   return '<div class="fg-pair">'+block(t('谁先出手？','Who goes first?'),
    tile('shop',t('点下开战','Closing the shop'),t('先记下剩余金币，再结算回合结束效果（含嫁接），最后按记录的余钱算尾款，按冻结状态算结晶。','Gold is recorded first. Turn-end effects including Graft resolve, then Dues uses that balance and Crystallize checks Freeze.'))+
    tile('time',t('开战前','Before the first hit'),t('复制阵容，随从多的一方先手，同数随机。先备卵、结算串联和预备效果，再由双方交替触发开战效果，各自先英雄、后随从，从左往右。','Copy both boards. More minions go first, ties at random. Queue eggs, resolve Circuits and queued effects, then alternate opening effects, powers first and minions from the left.'))+
    tile('battle',t('交替攻击','Taking turns'),t('轮流从左到右出手，跳过零攻击。优先嘲讽，再看追猎，在符合条件的敌人中随机选一个。错位后才对比攻击判定助威。双方同时造成伤害。','Alternate left to right, skipping zero Attack. Apply Taunt, then Hunt, then pick at random among eligible enemies. Slip can redirect before Rally compares Attack. Both sides hit at once.'))+
    tile('replay',t('阵亡与补位','After a fall'),t('先移除同批阵亡者，再逐个结算友方阵亡效果、亡语和复生。整批结算完才孵化。场上只有 7 个位置，满员时无法复生或孵化。','All casualties leave together. Resolve each fall in turn, with allied death triggers, Last Breath, then Reborn. Hatch waits for the whole group. Reborn and Hatch both need space in the 7 slots.')))+
   block(t('英雄受到多少伤害？','How much damage?'),
    this.damage()+
    tile('battle',t('伤害会叠加吗？','Do hits stack?'),t('横扫和焰尾打到同一格时只取较高伤害，相同则按横扫算。护盾挡住这一击，不会留下伤口或消耗剧毒。','Where Cleave and Firetrail overlap, only the stronger hit lands. Cleave wins ties. A Shield blocks that hit without leaving a wound or spending Venom.'))+
    tile('history',t('平局与轮空','Draws and ghosts'),t('人数为奇数时，一人迎战淘汰者的阵容。平局通常无伤。第 24 回合起，平局双方各受 2 点伤害，此后每轮翻倍，最多 60 点。','With an odd player count, one player faces an eliminated lineup. Draws are harmless until turn 24, when both sides take 2. This doubles each turn up to 60.')))+
   '</div>'+note('armor',t('战斗使用阵容副本。阵亡的随从会回来，战斗中的属性提升仅在标明永久时保留。','Combat uses copies. Fallen minions return. Combat stat boosts last only for that fight unless marked permanent.')+link('keywords',t('查看关键词','Keywords')))
 }
 keywords(){
   const {t,l}=this
   const group=(title,entries)=>'<section><h2>'+title+'</h2><div class="fg-defs">'+Object.entries(entries).map(([code,key])=>
    btn('guide-card',picture(key)+'<span><b>'+iconMark(code,24)+words[code][l]+'</b>'+words[code][l+2]+'</span>'+icon('chevron',21),
      this.word===code?'fg-focus':'',key,'data-term="'+code+'" style="--mark:'+(hue[code]||'var(--paper)')+'" title="'+t('查看示例牌','View example card')+'"')).join('')+'</div></section>'
   const hint=t('搜索关键词或效果','Find a keyword or effect')
   return '<div class="fg-find">'+icon('search',25)+'<input type="text" data-search autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" '+label(hint)+' placeholder="'+hint+'">'+
    btn('guide-clear',icon('close',25),'',null,label(t('清空搜索','Clear search')))+'<output></output></div>'+
    '<p class="fg-empty" role="status">'+t('没有匹配的关键词，试试其他字词。','No matching keywords. Try another term.')+'</p>'+
    note('cards',t('点关键词查看示例牌。队首指最左，队尾指最右。左邻、右邻必须紧挨着。英雄技能以技能牌指定的位置为准。','Tap a term for its card. First and last mean far left and far right. Neighbors are adjacent. Hero powers specify their own positions.')+link('tribes',t('搭配示例','Combos')))+
    group(t('基础关键词','Core terms'),examples)+
    note('replay',t('重演不会连锁触发另一个重演。重演需要指定目标的战吼时，会随机选择合法目标。','Repeat effects cannot chain into other repeats. Repeated targeted Battlecries choose a random valid target.'))+
    group(t('十二族招牌','Type specialties'),signatures)+
    note('time',t('潮汐和迎新从本轮招募开始计数。中途打出这些随从，不会重置计数或补发之前的奖励。','Tides and Welcome count from the start of recruiting. Playing a host later neither resets the count nor pays earlier bonuses.'))
 }
 tribes(){
   const {l,t,tribe:i}=this
   const [left,right,zh,en,tip,advice]=combo[i]
   const active=this.a.g?.tribes,cleared=this.a.rehearse.cleared
   const card=id=>{
     const d=units[id]
     const stats='<strong>'+icon('battle',18)+d.a+'/'+icon('heart',17)+d.h+'</strong>'
     return btn('guide-card',print(id)+'<span class="fg-data"><small>'+icon('star',19)+d.tier+'</small><b>'+esc(d.name[l])+'</b>'+stats+icon('chevron',23)+'</span><p>'+esc(describe(d,l))+'</p>','','u'+id,'style="--image:url('+portrait('u',id)+')"')
   }
   const solved=cleared.has(i)
   const practice=solved?t('再练一次','Practice again'):t('试一手','Try it')
   return '<div class="fg-types">'+tribes.map((tr,n)=>btn('guide-tribe',picture('u'+combo[n][0])+tr[l]+
    (active&&(active.includes(n)||n===9)?icon('check',20):''),'',n,pressed(i===n)+' style="--t:#'+tr[2]+'"')).join('')+
    '<span class="fg-progress">'+t('已完成练习','Solved')+'<b>'+cleared.size+' / '+bands.filter(Boolean).length+'</b></span></div>'+
    '<div class="fg-combo" style="--t:#'+tribes[i][2]+'"><div class="fg-prompt">'+
    '<div><h2>'+t(zh,en)+'</h2><p>'+tribes[i][l+3]+'</p></div>'+
    (i!==9?btn('rehearse',icon(solved?'check':'play',20)+practice,'fg-try call compact',i):'')+'</div>'+
    '<div class="fg-duo">'+card(left)+card(right)+'</div>'+note('spark',t(tip,advice))+'</div>'+
    '<small>'+(active?icon('check',21)+t('本局可用','In this game'):t('每局开放五族和中立','Five types plus neutrals'))+'</small>'
 }
 controls(){
   const {t}=this
   const rows=list=>'<dl>'+list.map(([key,zh,en])=>'<div><dt><kbd>'+key+'</kbd></dt><dd>'+t(zh,en)+'</dd></div>').join('')+'</dl>'
   const space=t('空格','Space')
   return note('hand',t('点牌或长按查看操作，也可直接拖动。需要目标时点发光的随从。右键查看图鉴，选目标或移动时右键取消。','Tap or hold a card for actions, or drag it. Tap a highlighted target when prompted. Right-click for the collection or to cancel targeting or moving.'))+
    '<div class="fg-pair">'+block(t('招募','Recruit'),rows([
     ['R','刷新','Refresh'],['F','冻结或解冻','Freeze or thaw'],['U','升级酒馆','Upgrade tavern'],['Q / W','使用第一或第二个英雄技能','Use first or second hero power'],
     ['1–9 / 0','打出第 1 至 10 张手牌','Play hand slots 1 to 10'],['1–3','发现时选择一张牌','Choose a Discover offer'],
     [space,'开战','Battle'],['G / C','游戏指南或卡牌图鉴','Field guide or collection'],['Esc','取消操作或打开设置','Cancel action or open settings']])+
     tile('home',t('在主页玩一会儿','Explore the lobby'),t('靠近展牌或按 1–3 翻牌，H 或方向键换组。靠近橘猫店长（B），等八条触手缠住牌，再拽一下那张牌，或请绢羽（N）解围。','Approach a card or press 1–3 to flip. H or the arrow keys change the display. Visit Boss Cat (B). Once the arms grab a card, tug it or call Kinu (N) for help.'))+
     tile('book',t('翻阅指南','Using the guide'),t('左右键切换章节，上下键滚动，Home / End 到页首或页尾。按 G 或 Esc 返回。查看关键词时，按 / 搜索。试一手时，按 1、2 出招，H 看提示，C 对比结果，R 重置。','Use left and right to change sections, up and down to scroll, Home or End to jump. G or Esc goes back. Press / to search Keywords. In practice, choose 1 or 2. Press H for a hint, C to compare or R to reset.')))+
    block(t('战斗与回放','Combat and replay'),rows([
     [space,'播放或暂停','Play or pause'],['← / →','后退或前进一步','Step backward or forward'],['Enter','跳至战斗结果','Skip to the result'],['S','切换播放速度','Change playback speed'],['V','在平稳、特写、固定镜头间切换','Cycle Steady, Close-up and Fixed cameras'],['B','轻微震屏或关闭（默认关闭）','Light shake or off (default off)'],['P','定格拍摄','Photo mode'],['L','打开战斗记录','Open combat log'],['Esc','打开设置或退出回放','Open settings or leave replay']])+
     tile('camera',t('定格拍摄','Photo mode'),t('战斗时暂停，点「拍摄」。高清 3D 下拖动旋转，右键拖动平移，双击聚焦。滚轮或双指缩放，左右箭头逐帧回看。保存 PNG 会隐藏全部界面。','Pause and select Photo. In Full 3D, drag to orbit, right-drag to pan, or double-click to focus. Scroll or pinch to zoom. Arrow keys advance a frame at a time. Save PNG captures the scene without the menu.'))+
     tile('history',t('换台电脑继续','Play on another computer'),t('设置里选「保存全部进度」，把下载的 JSON 带到新电脑。在新电脑的设置中选「加载全部进度」，核对内容后确认。重开剧情可在站点图选「再起前程」。','Choose Save all progress in Settings. On your other computer, use Load all progress, select the JSON, review it and confirm. Restart a story from its route map.'))+
     tile('settings',t('舒适设置','Comfort'),t('设置可选特写镜头、强烈震屏，音乐与音效可单独调整。固定镜头或减少动态时，战斗镜头不会震动。','Settings offers close-ups, strong shake and separate music and effects volume. Fixed view or reduced motion disables combat shake.')))+'</div>'
 }
}
