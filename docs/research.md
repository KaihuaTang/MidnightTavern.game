# 十二个世界怎么认出同一班车 · Designing Station 79

**零时酒馆 3.1 · Midnight Tavern**  
At midnight, twelve worlds share a platform. Each has its own art and rules. A common ticket frame helps players read the cards, and one decisive play sends each passenger home.

在大厅依次按 1、2、3 翻看第一组样牌。左边是湿墨里的[灯鱼向导](../public/art/units/174.webp)，中间是厚涂的[门后之眼](../public/art/units/200.webp)，右边是皮影做的[星图龙](../public/art/units/089.webp)。它们能同时出现在这间酒馆里，理由就写在[故事开场](../src/story/script.js)。每天零点，十二个世界的第 79 站会叠在一起。连时刻表上的咖啡印都一模一样。

<p align="center">
  <img src="../public/art/units/174.webp" width="26%" alt="灯鱼向导 · Angler Guide">
  <img src="../public/art/units/200.webp" width="26%" alt="门后之眼 · Eye Behind the Door">
  <img src="../public/art/units/089.webp" width="26%" alt="星图龙 · Star Map Dragon">
</p>

这组[门厅样牌](../src/foyer/stock.js)也可以用来做个小实验。遮住牌框，看看能否凭画法认出三族。再把图遮住，试着找出哪张攻击最高。第一问考插画，第二问考排版。上图保留裸画，游戏里加上票夹，三张牌左下角依次能读到 2、4、5。

[对局和故事](production/direction.md) · [招牌、乘务组和卡画](production/blackglass.md) · [店长的八条触手](production/conductor.md) · [六座场景与实时光影](production/modelshop.md) · [来源与许可](licenses/attribution.md)

## 花掉最后一金吗 · One coin left

[暴雪早期的自走棋玩法介绍](https://hearthstone.blizzard.com/en-us/news/23156373/introducing-hearthstone-battlegrounds)把招募、升级、排位和自动战斗串成一轮。沿用玩家熟悉的三金招募、一金刷新和三张合一，就能尽早把问题交给桌面。剩下一金时，有三个理由让人把手停在刷新键上。

- **元素看下一轮。** 店里有想要的随从，冻结可以让结晶强化留在店里的货。刷新会换掉那张牌。
- **恶魔看余额。** 有尾款的随从会检查剩下的钱。花掉这一金，也把结算时的余额从一改成了零。
- **野兽看出击顺序。** 也许眼下只差一次免费的换位。让同伴先打出伤口，追猎者才有机会追加伤害。对方的护盾若挡住了第一击，计划就得再等等。

三种想法都能在[种族词条](../src/data/marks.js)里查到。拖动时，[站位预览](../src/scene/routes.js)会把牌暂时放入候选位置，计算可确定的加成。随机选中谁要等正式结算才揭晓。这样一条箭头就能让玩家放心试位置。

## 让材料替世界说话 · Medium and identity

[Game Art Styles](https://gameartstyles.com/styles)把画面外观、技法、颜色和影响来源分开整理。沿着这几条线看卡图，最有用的问题是「这条轮廓怎么来的？」龙身上的孔让背光透过，元素身上的铅条把光隔成块。即使两张画都用红色，轮廓仍然不同。十三组画法的对照见[卡画手记](production/blackglass.md)，原稿与裁切坐标见[美术档案](../art/README.md)。

项目提供的《断环协议 RINGFALL》给了车站一套可辨认的视觉线索，黑钢、红色警示灯、编号和档案。改编还涉及第 79 站、断环意象与六位来客。沈雁、司仪、琉璃鹿、纸蛾、盐新娘和破晓之母在这里各有[新的英雄技能](../src/data/heroNames.js)。原作和 SCP 作者的来源及署名条件见[改编记录](licenses/attribution.md)与[原作声明](licenses/ringfall.md)。

## 接触的那一刻 · Reading an impact

[Lin 等人的动作游戏研究](https://arxiv.org/abs/2208.06155)把命中停顿、声音配合和镜头控制列为可能影响打击感的因素。研究对象是动作游戏。移到一桌十四张牌上，还得考虑下一位攻击者是否清楚可见。[Riot 的特效课程](https://www.riotgames.com/en/artedu/visual-effects)讨论了怎样在视觉冲击和传达动作、状态之间取舍。

我们的检查方法是关掉震屏，找一场有护盾的战斗，暂停到破盾前后。是哪张牌冲过去？第一道裂痕贴着谁？护盾挡掉了多少实际伤害？如果只盯着满屏亮光，很容易把破盾误读成掉血。[动作与回放手记](production/direction.md)解释了碰撞、碎片与战报怎样对上同一时刻。

## 规模怎么数 · Counting the collection

下表保留 2026 年 12 月 13 日的社区资料取样，便于复查旧版的比较口径。[Tavern Tier 首页](https://taverntier.com/)列出英雄、随从与酒馆法术的汇总数。[按种族分组的卡池](https://bestmidi.com/bg/pages/minions-by-tribe.html)中只计有名称的独立种族，排除 All 与 Neutral。两个站点随版本变化，条目数也无法说明平衡性或玩法深度。

| 类别 | 零时酒馆 3.0 | 社区取样 | 数量比 |
| --- | ---: | ---: | ---: |
| 可购买随从，含 24 张中立 | 312 | 281 | 111.0% |
| 英雄 | 84 | 125 | 67.2% |
| 常规法术 | 60 | 81 | 74.1% |
| 法术，含 12 种夜市限定 | 72 | 81 | 88.9% |
| 独立种族 | 12 | 11 | 109.1% |

两行法术是同一批内容的两种统计口径。再计入 18 张衍生随从、6 张衍生法术，图鉴共 **492 项**。另有 84 枚英雄技能图标，所以[卡画汇总](../art/README.md)是 **576 幅**。金卡形态与重复拷贝不另计。十二选五有 792 组，配上六处场地，共有 4,752 种种族与场地搭配。电脑对局的样本和局限见[数值报告](balance.md)。
