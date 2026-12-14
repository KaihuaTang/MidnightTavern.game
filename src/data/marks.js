// Printed specialties are rules. Signatures also provide a direct hook
// for target selection, help, positional previews, AI and the renderer.
const mark=(op,fields={},when='clash')=>({op,when,mark:true,...fields})
export const hunt=n=>mark('hunt',{n})
export const circuit=(a,h=a)=>mark('circuit',{a,h})
export const soul=n=>mark('soul',{n})
export const trail=n=>mark('trail',{n})
export const graft=(cap,axis='h')=>mark('graft',{cap,axis},'end')
export const dues=(a,h,otherA,otherH)=>mark('dues',{a,h,otherA,otherH},'closing')
export const crystal=(n,edge='left')=>mark('crystal',{n,edge},'closing')
export const tide=(a,h=a)=>mark('tide',{a,h},'cast')
export const slip=(h,a=0)=>mark('slip',{a,h})
export const hatch=(id,n=1)=>mark('hatch',{id,n})
export const rally=(a,h=0,charges=1)=>mark('rally',{a,h,charges})
export const welcome=(a,h,to='source',charges=3)=>mark('welcome',{a,h,to,charges,limit:charges},'welcome')

export const bands=['hunt','circuit','soul','trail','graft','dues','crystal','tide','slip',null,'hatch','rally','welcome']
export const markWords={
 hunt:['追猎','Hunt','出击时优先找本场受过伤的敌人，只对受伤主目标加伤。先满足嘲讽，挡掉的伤害不算。','Prefer wounded targets within Taunt rules. The bonus hits only the wounded primary target. Blocked hits leave no wound.'],
 circuit:['串联','Circuit','开战前，沿右侧连续的串联随从送电，第一位没有串联的队友获得整串加成。','At the opening, conduct power to the right. The first ally without Circuit receives the entire chain’s stats for this fight.'],
 soul:['收魂','Soul Catch','其他队友阵亡时，吸收超出其剩余生命的伤害作为攻击。受本场上限约束。','Gain Attack from damage beyond the remaining Health of other allies that fall, up to the stated combat cap.'],
 trail:['焰尾','Firetrail','首次出击时，每张手牌让火焰从目标再向右烧一格，最多 3 格。烧伤不触发剧毒。','On the first attack, scorch one enemy to the right of the target per card held, up to 3. Flames do not carry Venom.'],
 graft:['嫁接','Graft','回合结束，按左邻的星级永久强化右邻。随从需要左右邻居，金卡在应用上限后翻倍。英雄改用队首和队尾，可为同一人。','At turn end, turn the left neighbor’s Tier into permanent stats for the right. Minions need both neighbors. Gold doubles the capped gain. Heroes use both ends, even on a solo board.'],
 dues:['尾款','Dues','招募结算只看最后剩余的金币。0 金和 1 金对应两种奖励。更多余额无效。不可重演。','Read the Gold left as recruiting closes. 0 and 1 pay different bonuses. Higher balances pay neither. Cannot repeat.'],
 crystal:['结晶','Crystallize','回合结束时若酒馆已冻结，就强化指定的待售随从。跳过法术。不可重演或反复冻融触发。','At turn end, enhance the indicated minions in a frozen tavern. Ignore spells. Cannot repeat or trigger by toggling Freeze.'],
 tide:['潮汐','Tides','本回合第 1、3 张法术加最左攻击，第 2、4 张加最右生命。金币也是法术。','Spells 1 and 3 each turn add Attack on the left. Spells 2 and 4 add Health on the right. A Gold Coin counts.'],
 slip:['错位','Slip','本场首次成为主目标时，右邻强化后替它迎击。不换位置，不连锁，也不会转移法术。','The first time it is targeted, its right neighbor gains stats and takes the hit. No position changes, chains or spell redirects.'],
 hatch:['孵化','Hatch','开战前排好卵。每有友方阵亡，亡语和复生后若有空位，下一只破壳补位。母体倒下也能孵化。','Queue eggs at the opening. Each allied death hatches one egg into an available slot after Last Breath and Reborn. Eggs outlive their parent.'],
 rally:['助威','Rally','友方主动攻击比自己攻击更高的对手时，交锋前获得加成。所有助威同时判断，自己也能受益。','When an attacker faces a higher-Attack enemy, give it stats before impact. All Rally checks use the same values. Includes itself.'],
 welcome:['迎新','Welcome','每回合首次从手中打出某族随从时触发。每族一次，跳过中立。迎新随从不能欢迎自己。','Triggers on the first minion played from hand of each type this turn. Neutral minions do not count. A host cannot welcome itself.']
}

const childName=(u,l)=>u.name[l]+(u.k==='S'?['（护盾）',' with Shield'][l]:u.k==='T'?['（嘲讽）',' with Taunt'][l]:'')
export function markText(e,l,gold,hero,units){
 const m=gold?2:1,n=m*(e.n||1),a=m*(e.a||0),h=m*(e.h||0)
 const tr=(z,en)=>l?en:z
 const stats='+'+a+'/+'+h
 const title=markWords[e.op][l]+' · '
 function line(){
   switch(e.op){
     case 'hunt':return tr(hero?'开战时的队首追击受伤敌人，对受伤主目标伤害 +'+n+'。':'优先攻击受伤敌人，对受伤主目标多造成 '+n+' 伤害。',hero?'Leftmost starting ally favors wounded targets. +'+n+' to wounded main target.':'Prefer wounded enemies. +'+n+' damage to a wounded main target.')
     case 'circuit':return tr('开战前，'+(hero?'从左起':'向右')+'首个无串联队友 '+stats+'。','Opening. Give '+stats+' to the first ally without Circuit '+(hero?'from the left.':'to the right.'))
     case 'soul':return tr((hero?'开战时的队尾':'')+'将队友承受的过量伤害化为攻击，本场最多 +'+n+'。',(hero?'Your rightmost starting minion gains':'Gain')+' Attack from excess damage to other allies, up to +'+n+' this fight.')
     case 'trail':return tr((hero?'开战时的队首':'')+'首次出击，每张手牌向目标右方多烧 1 格，每格 '+n+' 伤害。最多 3 格。',(hero?'Your leftmost starting minion’s':'Its')+' first attack deals '+n+' to 1 extra enemy on the right per card held, up to 3.')
     case 'graft':{
       const axis=({h:tr('生命','Health'),a:tr('攻击','Attack'),both:tr('攻击和生命','Attack and Health')})[e.axis]
       return tr('回合结束，'+(hero?'队尾':'右邻')+'增加等同'+(hero?'队首':'左邻')+'星级'+(gold?'两倍':'')+'的'+axis+'，上限 +'+m*e.cap+'。','Turn end. Give the '+(hero?'last ally':'right neighbor')+' '+axis+' equal to '+(gold?'double ':'')+'the '+(hero?'first ally':'left neighbor')+'’s Tier, up to +'+m*e.cap+'.')
     }
     case 'dues':{
       const pay='+'+e.otherA*m+'/+'+e.otherH*m
       return tr('招募结算，剩 0 金'+(hero?'队首':'自身')+' '+stats+'，剩 1 金'+(hero?'队尾':'右邻')+' '+pay+'。','At closing, 0 Gold, '+(hero?'first ally':'this minion')+' gets '+stats+'. At 1 Gold, '+(hero?'last ally':'right neighbor')+' gets '+pay+'.')
     }
     case 'crystal':{
       const who={all:['全部','all'],left:['最左','leftmost'],right:['最右','rightmost'],ends:['两端','outermost']}[e.edge][l]
       return tr('招募结算若已冻结，酒馆中'+who+'随从 +'+n+'/+'+n+'。','At closing, if frozen, give '+(e.edge==='all'?'all':'the '+who)+' tavern minion'+(['all','ends'].includes(e.edge)?'s':'')+' +'+n+'/+'+n+'.')
     }
     case 'tide':return tr('每回合第 1、3 张法术使队首 +'+a+' 攻击，第 2、4 张使队尾 +'+h+' 生命。','Spells 1 and 3 each turn give the first ally +'+a+' Attack. Spells 2 and 4 give the last +'+h+' Health.')
     case 'slip':return tr('每场首次'+(hero?'开战时的队首':'自己')+'被选为攻击目标时，右邻 '+stats+' 并替其迎击。','The first time '+(hero?'your leftmost starting minion':'this minion')+' is attacked each combat, its right neighbor gains '+stats+' and takes the hit.')
     case 'hatch':{
       const u=units[e.id],child=u.a+'/'+u.h+' '+childName(u,l)
       return tr('备下 '+n+' 枚「'+child+'」卵。每有友方阵亡，空位孵出一只。','Queue '+n+(n===1?' egg (':' eggs (')+child+'). Each allied death hatches one if there is room.')
     }
     case 'rally':return tr('友方挑战攻击更高的敌人时，先获得 '+stats+'。每场 '+e.charges+' 次。','An ally attacking a higher-Attack enemy gets '+stats+' before impact. Up to '+e.charges+' per combat.')
     case 'welcome':{
       const who={source:['新随从','the newcomer'],self:['自身','this minion'],sides:['自身两侧','the host’s neighbors'],ends:['队首和队尾','both ends'],different:['每族随机一名队友','one random ally of each type']}[e.to][l]
       return tr('每回合首次打出各族随从时，'+who+' '+stats+'。至多 '+e.charges+' 次。','On the first play of each type per turn, give '+who+' '+stats+'. Up to '+e.charges+' times.')
     }
     default:throw Error('Unknown printed specialty '+e.op)
   }
 }
 return title+line()
}


// Compact print for a double-ability card. The neighboring glossary always
// carries the exact timing, target restriction and interaction with keywords.
export function shortMark(e,gold,units){
 const m=gold?2:1,n=(e.n||1)*m,a=e.a*m,h=e.h*m,pair='+'+a+'/+'+h
 const title=markWords[e.op][1]+' · '
 switch(e.op){
  case 'hunt':return title+'Wounded target +'+n+' damage.'
  case 'circuit':return title+'Right chain '+pair+'.'
  case 'soul':return title+'Absorb overkill, up to +'+n+' Attack.'
  case 'trail':return title+'First hit, '+n+' to 1/card right (max 3).'
  case 'graft':return title+'Right gains '+(gold?'double ':'')+'left Tier in '+({a:'Attack',h:'Health',both:'both stats'})[e.axis]+' (max +'+m*e.cap+').'
  case 'dues':return title+'0 Gold, self '+pair+'. 1 Gold, right +'+e.otherA*m+'/+'+e.otherH*m+'.'
  case 'crystal':return title+'Frozen '+({all:'minions',left:'leftmost minion',right:'rightmost minion',ends:'outer minions'})[e.edge]+' +'+n+'/+'+n+'.'
  case 'tide':return title+'Spells 1 & 3, first +'+a+' ATK. 2 & 4, last +'+h+' HP.'
  case 'slip':return title+'Right takes first hit '+pair+'.'
  case 'hatch':{const child=units[e.id];return title+n+' × '+child.a+'/'+child.h+' '+childName(child,1)+'.'}
  case 'rally':return title+pair+' vs higher ATK, '+e.charges+'×.'
  case 'welcome':return title+({source:'Newcomer',self:'Self',sides:'Host’s neighbors',ends:'Both ends',different:'Random ally per type'})[e.to]+' '+pair+' per new type. Max '+e.charges+' per turn.'
 }
}

