import {markText,shortMark} from './marks.js'
import {tribes,words,plural} from './glossary.js'
import {bonus,isFight} from './rules.js'
import {units} from './units.js'
import {spells} from './spells.js'
const sideNames={
 self:['自身','itself'],other:['另一个随机友方随从','another random ally'],others:['其他友方随从','your other minions'],
 all:['所有友方随从','your minions'],pick:['一个友方随从','a friendly minion'],source:['该随从','that minion'],
 sides:['相邻随从','adjacent minions'],left:['自身左邻','my left neighbor'],right:['自身右邻','my right neighbor'],
 front:['最左边的友方随从','your leftmost minion'],rear:['最右边的友方随从','your rightmost minion'],
 ends:['最左和最右的友方随从','your outermost minions'],weak:['属性总和最低的友方随从','your ally with the lowest total stats'],
 strong:['属性总和最高的其他友方随从','your strongest other minion'],random2:['两个随机友方随从','two random allies'],
 different:['每个种族各一个随机友方随从','one random ally of each type'],taunts:['友方嘲讽随从','all your Taunt minions'],
 shielded:['有护盾的友方随从','your Shielded minions'],enemy:['一个随机敌人','a random enemy'],threat:['攻击最高的敌人','the highest-Attack enemy'],
 weakEnemy:['生命最低的敌人','the lowest-Health enemy'],enemies:['所有敌人','all enemies'],allFoes:['所有敌人','all enemies'],
 randomFoes:['两个随机敌人','two random enemies'],frontEnemy:['最左边的敌人','the leftmost enemy'],rearEnemy:['最右边的敌人','the rightmost enemy'],
 sidesOfPick:['所选随从的相邻随从','the chosen ally’s neighbors'],stock:['酒馆中的一个随从','a minion in the tavern']
}
const triggers={
 play:['战吼','Battlecry'],death:['亡语','Last Breath'],open:['战斗开始','Start of combat'],end:['回合结束','End of turn'],
 start:['回合开始','Start of turn'],attack:['攻击前','Before attacking'],next:['下场战斗开始','At the next combat'],
 hurt:['受伤存活后','After surviving damage'],kill:['攻击消灭目标并存活后','After killing its target and surviving the attack'],
 sell:['卖出时','When sold'],level:['升级酒馆后','After upgrading the tavern'],triple:['三连后','After a Triple'],
 survived:['战斗存活后','If it survives combat']
}
const actions={
 cast:['施放法术','you cast a spell'],ally:['打出随从','you play a minion'],battlecry:['触发战吼','you trigger a Battlecry'],
 ate:['友方吞噬','an ally Devours'],shield:['友方失去护盾','a friendly Shield breaks'],
 spawned:['友方被召唤','an ally is summoned'],spawn:['友方被召唤','an ally is summoned'],
 reborn:['友方复生','an ally is Reborn'],alliedDeath:['友方阵亡','an ally dies'],allyAttack:['友方攻击','an ally attacks'],
 hurtAlly:['友方受伤存活','an ally survives damage'],roll:['刷新酒馆','you refresh'],sold:['卖出随从','you sell a minion'],
 buy:['购买随从','you buy a minion'],freeze:['冻结','you freeze the tavern']
}
const times={1:'once',2:'twice',3:'3 times',4:'4 times',5:'5 times'}
const wordsCount={
 t3:['每有一条友方龙','per friendly Dragon'],hand:['每有一张手牌','per card in hand'],
 tier:['酒馆每有一级','per Tavern Tier'],spells:['本局每施放过一张法术','per spell you’ve cast this game'],
 round:['按当前回合数','for each turn so far'],different:['友方每有一个种族','per friendly type']
}
const condition={
 emptyHand:['若手牌为空','if your hand is empty'],hand:['若有手牌','if you have cards in hand'],twoHand:['若有至少两张手牌','if you hold at least two cards'],alone:['若它是唯一的友方随从','if this is your only minion'],
 room:['若有空位','if you have a free slot'],fourTypes:['若场上有至少四个友方种族','if you control at least four types'],
 lost:['若上轮战败','if you lost last combat'],won:['若上轮胜利','if you won last combat']
}
export function targetName(k,l=0,hero=false){
 if(!k)return ''
 if(hero&&k==='other')return l?'a random ally':'一个随机友方随从'
 if(sideNames[k])return sideNames[k][l]
 if(/^t\d/.test(k)){
   const id=parseInt(k.slice(1),10)
   return l?'your '+(k.endsWith('other')?'other ':'')+plural[id]:(k.endsWith('other')?'其他':'')+'友方'+tribes[id][0]
 }
 return '…'
}
const period=(e,l)=>isFight(e.when)?(l?'combat':'每场战斗'):(l?'turn':'每回合')
function cue(e,l,hero){
 const when=e.when
 const simple=triggers[when]?.[l]
 if(e.mod)return l?'Every '+e.mod+' turns':'每 '+e.mod+' 回合'
 if(e.limit===1&&when==='triple')return l?'After your first Triple each turn':'每回合首次三连后'
 if(e.limit===1&&when==='kill')return l?'First time it kills its target and survives an attack each combat':'每场战斗首次攻击消灭目标并存活后'
 if(simple)return simple
 if(when==='use')return ''
 const act=actions[when]?.slice()
 if(!act)throw Error('Missing trigger '+when)
 if(!hero&&['alliedDeath','spawn','allyAttack','ally','battlecry'].includes(when)){
   if(when==='ally'){act[0]='打出其他随从';act[1]='you play another minion'}
   else if(when==='battlecry'){act[0]='触发其他战吼';act[1]='you trigger another Battlecry'}
   else{act[0]='其他'+act[0];act[1]=act[1].replace('an ally','another ally')}
 }
 if(e.tribe!=null){
  const type=tribes[e.tribe]
  act[0]=act[0].replace('随从',type[0])
  act[1]=act[1].replace('a minion',(/^[aeiou]/i.test(type[1])?'an ':'a ')+type[1]).replace('another minion','another '+type[1])
 }
 if(e.every){
   if(l){
     const sub={cast:'spells cast',battlecry:'Battlecries',sold:'minions sold',alliedDeath:'allied deaths',buy:'minions bought',roll:'refreshes'}
     return 'Every '+e.every+' '+sub[when]+' in a '+period(e,l)
   }
   const n=' '+e.every+' '
   const s={cast:'每施放'+n+'张法术',battlecry:'每触发'+n+'次其他战吼',sold:'每卖出'+n+'个随从',alliedDeath:'每有'+n+'个友方阵亡',buy:'每购买'+n+'个随从',roll:'每刷新'+n+'次'}
   return period(e,l)+'中'+s[when]
 }
 if(e.limit===1){
   if(l)return 'First time '+act[1]+' each '+period(e,l)
   return period(e,l)+'首次'+(act[0].includes('友方')?'有':'')+act[0]+'时'
 }
 return l?'When '+act[1]:'每当'+act[0]
}
function body(e,l,gold,hero){
 const k=bonus(e,gold),n=k*(e.n||1),to=targetName(e.to,l,hero),number='+'+(e.a||0)*k+'/+'+(e.h||0)*k
 const f=e.key&&words[e.key][l],value=e.a||e.h?number:''
 const plus=f?(value?value+(l?' and ':' 和 '):'')+f:value
 const perm=e.permanent?(l?' permanently':'永久'):''
 const timesZh=n===1?'一次':n+' 次'
 const spell=e.op==='spell'?spells[e.id]:null
 switch(e.op){
 case 'buff':case 'grant':
   if(e.to==='self')return l?'gain '+plus+perm:perm+'获得 '+plus
   return l?'give '+to+' '+plus+perm:'使'+to+perm+'获得 '+plus
 case 'blast':return l?'deal '+n+' damage to '+to:'对'+to+'造成 '+n+' 点伤害'
 case 'summon':{
  const u=units[e.id],name=u.name[l],tag=[...u.k].map(s=>words[s][l]).join(l?' and ':'、')
  const stat=u.a+'/'+u.h
  return l?'summon '+n+' × '+stat+' '+name+(tag?' with '+tag:''):'召唤 '+n+' 个 '+stat+' 的'+tag+name
 }
 case 'unit':{
  const lvl=e.tier?(l?'Tier '+e.tier+' ':' '+e.tier+' 星'):e.below?(l?'lower-Tier ':'低于酒馆等级的'):''
  const who=e.type>=0?tribes[e.type][l]:l?'minion':'随从'
  return l?'get '+n+' random '+lvl+(n>1?e.type>=0?plural[e.type]:'minions':who):'获得 '+n+' 张'+lvl+'随机'+who
 }
 case 'money':return l?'gain '+n+' Gold':'获得 '+n+' 金币'
 case 'bank':return l?'gain '+n+' extra Gold next turn':'下回合多获得 '+n+' 金币'
 case 'refresh':return l?'gain '+n+' free refresh'+(n===1?'':'es')+' this turn':'本回合获得 '+n+' 次免费刷新'
 case 'discount':return l?'your first minion costs '+n+' less':'本回合首个随从便宜 '+n+' 金币'
 case 'freeBuy':return l?'your next minion this turn is free':'本回合下一个随从免费'
 case 'coupon':return l?'your next upgrade costs '+n+' less':'下次升级酒馆少花 '+n+' 金币'
 case 'spell':{
  const r=spell.rules[0]
  const hint=r.op==='buff'?'+'+r.a+'/+'+r.h:r.op==='money'?'+'+r.n+(l?' Gold':' 金'):''
  return l?'get '+n+' × '+spell.name[l]+(hint?' ('+hint+')':'')+(isFight(e.when)?' next turn':''):
   (isFight(e.when)?'下回合':'')+'获得 '+n+' 张「'+spell.name[l]+'」'+(hint?'（'+hint+'）':'')
 }
 case 'scroll':return l?'get '+n+' random spell'+(n>1?'s':'')+(e.low?' of Tier '+e.low+(e.low>1?' or lower':''):''):'获得 '+n+' 张'+(e.low?' '+e.low+' 星'+(e.low>1?'及以下的':''):'')+'随机法术'
 case 'echoSpell':return l?'get '+n+' '+(n>1?'copies':'copy')+' of your last spell':'获得上一张已施放法术的 '+n+' 张复制'
 case 'shop':return l?'give '+(e.lasting?'current and future':'current')+' tavern minions '+number:'使酒馆中'+(e.lasting?'现在与未来的':'现有')+'随从获得 '+number
 case 'eat':{
   const each=['sides','all','t5'].includes(e.to)
   const subj=e.to==='self'?'':l?to+(each?' each devour ':' devours '):'使'+to+(each?'各':'')
   return l?(subj||'devour ')+n+' tavern minion'+(n>1?'s':''):subj+'吞噬 '+n+' 个酒馆随从'
 }
 case 'mealShare':return l?'if another ally ate, gain '+(n>1?'twice ':'')+'the meal’s stats':'若吞噬者为其他随从，也获得被吞噬随从的'+(n>1?'双倍':'')+'属性'
 case 'absorb':return l?(e.to==='self'?'gain ':to+' gains ')+'the stats of a random tavern minion'+(n>1?' '+times[n]:''):(e.to==='self'?'':'使'+to)+'获得随机酒馆随从的属性'+(n>1?'，共 '+n+' 次':'')
 case 'echoFallen':return l?'resummon up to '+n+' earlier fallen allies at base stats':'以基础属性重新召唤至多 '+n+' 个先前阵亡的友方随从'
 case 'inherit':return l?'gain half its Attack, rounded up'+(n>1?' then doubled':''):'获得其一半攻击（向上取整）'+(n>1?'的两倍':'')
 case 'army':return l?'your Undead have +'+n+' Attack for the rest of the game':'你的亡灵本局永久获得 +'+n+' 攻击'
 case 'haunt':return l?'summon '+n+' base '+(n>1?'copies':'copy')+' of '+to+' with 1 Health and no Reborn':'召唤 '+n+' 个'+to+'的基础复制，只有 1 点生命且没有复生'
 case 'copyStats':return l?'set this minion’s stats to '+(n>1?'twice ':'')+'those of '+to:'将自身属性变为'+to+'的'+(n>1?'两倍':'属性')
 case 'mirrorStats':return l?'gain '+(n>1?'twice ':'')+to+'’s stats':'获得'+to+'的'+(n>1?'双倍':'')+'属性'
 case 'copyKey':return l?'copy keywords from '+to+(n>1?' and gain +5/+5':''):'复制'+to+'的关键词'+(n>1?'，并获得 +5/+5':'')
 case 'echoDeath':case 'repeatPlay':case 'repeatOpen':case 'repeatEnd':{
   const what={echoDeath:['亡语','Last Breath'],repeatPlay:['战吼','Battlecry'],repeatOpen:['战斗开始效果','combat opener'],repeatEnd:['回合结束效果','turn-end effect']}[e.op][l]
   return l?'trigger the '+what+' of '+to+' '+times[n]:'触发'+to+'的'+what+' '+timesZh
 }
 case 'findCry':return l?'get '+n+' random Battlecry minion'+(n>1?'s':''):'获得 '+n+' 张随机战吼随从'
 case 'kin':
   if(e.sameTarget)return l?'get a random minion of that ally’s type':'获得一张与该随从同族的随机随从'
   return l?'get a random minion of a chosen ally’s type':'选择一个友方随从，获得一张随机同族随从'
 case 'copy':return l?'get a base copy of a regular ally up to Tier '+e.upTo:'选择不高于 '+e.upTo+' 星的普通友方随从，获得一张基础复制'
 case 'pairCopy':return l?'complete a random regular pair '+times[n]:'随机补齐一组普通随从对子'+(n>1?'，共 '+n+' 次':'')
 case 'shiftStats':return l?'give '+to+' '+(n>1?'twice ':'')+'this minion’s stats':'使'+to+'获得本随从的'+(n>1?'双倍':'')+'属性'
 case 'equalize':return l?'raise the lower stat of an ally to match the higher one':'使一个友方随从的攻击和生命均变为两者中的较高值'
 case 'transfer':return l?'give an ally ¼ of the highest other friendly Attack, rounded up':'为一个友方随从增加攻击，数值为其他友方最高攻击的四分之一，向上取整'
 case 'randomStock':return l?'take up to '+n+' random minions from the tavern':'从酒馆随机拿走至多 '+n+' 个随从'
 case 'bounce':return l?'return a friendly minion to your hand':'将一个友方随从移回手牌'
 case 'transform':return l?'replace '+to+' with a random minion '+(e.higher?'one Tier higher (max Tier 6)':'of the same Tier'):'将'+to+'换成随机'+(e.higher?'高一星（最高六星）的':'同星')+'随从'
 case 'discover':case 'seer':{
  const lvl=e.op==='seer'||e.higher?['比酒馆高一星（最高六星）的','one Tier above your tavern (up to Tier 6)']:e.lower?['比酒馆低一星（最低一星）的','one Tier below your tavern (at least Tier 1)']:e.tier?[' '+e.tier+' 星','of Tier '+e.tier]:['当前酒馆等级的','of your Tavern Tier']
  return l?'Discover a minion '+lvl[l]+(n>1?' '+times[n]:''):'发现一张'+lvl[l]+'随从'+(n>1?'，共 '+n+' 次':'')
 }
 case 'stone':return l?'halve the leftmost enemy’s Attack (round down, minimum 1)':'最左边敌人的攻击减半（向下取整，最低 1）'
 default:throw Error('Missing text for '+e.op)
 }
}
export function ruleText(e,l=0,gold=false,hero=false){
 if(e.mark)return markText(e,l,gold,hero,units)
 const head=cue(e,l,hero)
 const cond=e.if?condition[e.if][l]:''
 const part=body(e,l,gold,hero)
 const n=e.count?wordsCount[e.count][l]:''
 const late=e.limit>1?l?' (max '+e.limit+' per '+period(e,l)+')':'（'+period(e,l)+'至多 '+e.limit+' 次）':''
 if(l){
   let str=[cond,part].filter(Boolean).join(', ')
   str=str[0].toUpperCase()+str.slice(1)
   if(n)str+=' '+n+(e.cap?' (up to '+e.cap+')':'')
   return (head?head+' · ':'')+str+late+'.'
 }
 const core=[cond,n,part].filter(Boolean).join('，')
 return (head?head+' · ':'')+core+(n&&e.cap?'（最多计 '+e.cap+'）':'')+late+'。'
}
export function describe(d,l=0,gold=false,keywords=true){
 const lines=[]
 if(keywords&&d.k)lines.push([...d.k].map(k=>words[k][l]).join(' · '))
 for(const e of d.rules)lines.push(ruleText(e,l,gold,d.kind==='h'))
 if(l&&d.kind==='u'&&d.mark&&lines.join('\n').length>135)lines[keywords&&d.k?1:0]=shortMark(d.mark,gold,units)
 if(!lines.length)lines.push(l?'No extra abilities.':'没有额外效果。')
 return lines.join('\n')
}
export function lexicon(d,extra=''){
 const known=new Set([...(d.k||''),...extra])
 for(const r of d.rules){
   if(words[r.when])known.add(r.when)
   if(r.key)known.add(r.key)
   if(words[r.op])known.add(r.op)
   if(r.op==='summon'||r.op==='hatch')for(const k of units[r.id].k)known.add(k)
 }
 return [...known].filter(k=>words[k])
}
