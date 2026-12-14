# 零时酒馆 2.0 双语审校记录

以 src 的规则和渲染结果为准。下文用零基内部编号，例如 u265 对应图鉴 U-266。数值占位符须由规则生成。范围包括 330 张随从、78 张法术、84 位英雄及其中 312 张可合金随从的金色效果。检查了 13 组指南示例，示例中的结果与本次审校时的卡值相符。未检查浏览器排版或美术。

## P1 容易让玩家操作失误的差异

下列问题在本轮审校中发现，已复核源文件更新后的输出。

| 位置 | 执行规则与改动 |
| --- | --- |
| u290、u295 | 受伤存活按战斗计次。两语已改为「每场战斗」和 “per combat”。先前显示招募回合计数，原因是 hurtAlly 漏入了招募分类。 |
| u265、u268、u272–275 | 孵化的晶甲虫有护盾，王虫有嘲讽。两语长版及英文短版已将关键词写到子代名后。金卡只增加卵数。 |
| u152、u159 等 | 结晶只选待售随从。英文短版已用 “rightmost minion” 等词，避免 “last offer” 指向最右的法术。 |
| h76 | 英雄嫁接取队首、队尾，单人兼任。通用词条现在明确只有随从版必须左右都有邻居。 |
| u305、u312、u320 等 | 迎新强化持有者的两侧。每族各一名时随机选取。长版已指明参照物及随机性。 |
| s76 | 赠送法术与机制原来都叫「潮汐」。法术已改「浪花」/ Wave，机制保留「潮汐」/ Tides。 |

## 其他建议与验收场景

| 优先级和位置 | 玩家需要判断的事 | 建议中文 | Suggested English |
| --- | --- | --- | --- |
| P1 三连词条及指南 | 金卡回手后再次打出不会再发现。等级看酒馆。 | 首次打出这张金卡，发现一张比酒馆高一星的随从，最高六星。 | The first time you play it, Discover a minion one Tier above your tavern (max Tier 6). |
| P1 u95、u267 | 其他友方攻击或被召唤时，位置以能力持有者为准。 | 获得自身左邻的属性。／使自身右邻永久获得 {值}。 | Gain the stats of this minion’s left neighbor. / Give this minion’s right neighbor {stats} permanently. |
| P1 h72、h74、h75、h80 | 队首阵亡后，英雄授予的能力不会传给下一名。 | 开战时的队首／队尾 | Your leftmost / rightmost starting minion |
| P2 金色 u68 | 奇数攻击先除二向上取整再翻倍，例如 5 变 6。 | 获得其一半攻击，向上取整后翻倍。 | Gain half its Attack, rounded up then doubled. |
| P2 串联词条 | 强化随从自身不会增加送出的数值。 | 开战前，整串卡面加成交给右侧首个无串联的队友。 | At combat start, the first ally to the right without Circuit gets the chain’s printed bonuses. |
| P2 英文短版助威 | 比较攻击值，防守不耗次数。 | 友方主动攻击更高攻的敌人时，先获得 {值}。 | Attacking higher ATK, {stats} ({n}×). |
| P2 英文短版潮汐 | 站位取队列两端，不取相邻两格。 | 第 1、3 张法术加队首攻击，第 2、4 张加队尾生命。 | Spells 1, 3 give first +{a} ATK. 2, 4 give last +{h} HP. |
| P2 错位 | 当事者只有被选为主目标才触发。首击并不一定选中它。 | 每场首次被选为主目标，右邻 {值} 并代为迎击。 | First time targeted, right neighbor gets {stats} and takes the hit. |

## 复验

在 midnight 目录执行 `node --test tests/linguist.test.mjs tests/league.test.mjs tests/oracle.test.mjs`。新测试逐条比对完整规则和实际卡面，分别验证攻击与生命、永久标记、衍生牌、战斗限次、金色上限及目标。战斗触发分类独立于 UI 的 isFight，避免同一遗漏同时出现在预期值和文案里。

调整平衡后优先复查双技能英文卡。初查时金色 u42 已达 139 字，现有测试要求少于 140 字。若需压缩，先把 “up to {n} times per combat” 缩为 “max {n} per combat”，保留时机和受益者。窄屏点按看牌可能隐藏旁边的词条，不能假设玩家一定能看到补充说明。
