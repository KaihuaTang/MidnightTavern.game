# 店长的八条触手 · Eight arms at the counter

<p align="center">
  <img width="32%" src="../gallery/ask.webp" alt="绢羽请求帮忙 · Kinu asks for a hand">
  <img width="32%" src="../gallery/bind.webp" alt="星图龙被卷住 · The cat holds Star Map Dragon">
  <img width="32%" src="../gallery/rescue.webp" alt="绢羽放下面甲 · Kinu responds">
</p>

[《柜台实录》一镜到底 · At the Counter](https://kaihuatang.github.io/MidnightTavern.game/Extras/MidnightTavern_Counter.mp4) 　/　 [中英字幕 · Captions](../../dist/MidnightTavern_Counter.zh-en.srt) 　/　 [20 秒操作记录 · Input log](../verification/counter.json)

[《夜班搭档》实机短片 · Night Partners](https://kaihuatang.github.io/MidnightTavern.game/Extras/MidnightTavern_NightPartners.mp4) 　/　 [中英字幕 · Captions](../../dist/MidnightTavern_NightPartners.zh-en.srt) 　/　 [拍摄清单 · Capture log](../verification/night-partners.json)

## 从猫鼻子开始

把光标从门厅左边慢慢移向橘猫。猫的视线先到，头和耳朵晚一点，胡须跟着脸颊走。停在附近等一会儿，鼻梁处先出现一条缝。两边脸颊分开，里面有湿润的褶皱和牵连的细丝。八条触手先后探出，触手根部始终连在裂口内。试着把鼠标移走再折返，观察末端怎样卷回去。

靠近样牌会让牌翻转。若店长抢了最右边的牌，拉它一次。吸盘拽住牌边，绢羽放下面甲，触手松开。也可以按 **B** 唤醒店长，按 **N** 叫绢羽，按 **Esc** 收起动作。开启「减少动态」后，主要动作等玩家主动触发，省去持续追视和晃动。

## How to keep a soft grip

**Separate the skin from the performance.** The [painted parts and prompts](../../art/source/conductor/) cover the face, eyelids, paws and collar, the throat and the mantle. The [cat rig](../../src/foyer/cat.js) puts the two cheeks on either side of the same curved seam. The contact points on its inner wall supply the eight shoulders. The head can turn while the mouth is opening without leaving a gap at the base of an arm.

**Move a bend through the arm.** A reaching octopus can send a bend from the base toward the tip. That observation informed the timing of the reach. See [Gutfreund and colleagues’ analysis of arm movements](https://pubmed.ncbi.nlm.nih.gov/8929436/) and the [SIGGRAPH production notes on animated octopus interactions](https://history.siggraph.org/wp-content/uploads/2022/09/2016-Talks-Talbot_Designing-an-Interaction-with-an-Octopus.pdf).

Each [spine](../../src/foyer/reach.js) follows a cubic B-spline. Sampling by distance gives 106–226 short segments per arm, concentrated near the tightest curls. A slow bend steers the reach and a shorter wave rolls along it. The tip continues the last tangent into a narrowing spiral. Each arm starts at a different time, so they unfurl unevenly. The movement is directed and repeatable at any frame rate. The eight arms share one clock with the cat and the card.

![The hand grows from the opening. Two rows of cups turn sideways on the bend. 触手转弯时，吸盘边缘逐渐收窄，眼睛和齿环仍在活动。](../gallery/suckers.webp)

**Give each contact a silhouette.** [Anatomical photographs](https://pubmed.ncbi.nlm.nih.gov/23750233/) and [the Alaska Wildlife Alliance’s giant Pacific octopus profile](https://www.akwildlife.org/speciesspotlights/giantpacificoctopus) informed the rim and cavity of the [suction cups](../../src/foyer/suckers.js). Two staggered rows of flared cups turn with each arm. At an angle, a bright rim narrows over a shaded hollow. When the arm presses down, the lip flattens. The **12 watching eyes** and **10 small mouths** are fictional. The eyes blink independently and the mouths open and close, with space left in both rows around them.

**Keep the player in control.** Two parts of the longest arm follow the moving edges of the [right-hand card](../../src/foyer/deck.js). The strip between them flexes. Its depth changes around the edge, leaving its front and back visibly distinct. A request to drag the trapped card starts [Kinu’s response](../../src/foyer/hall.js). Motion, [sound](foley.md) and the grip release follow the same action. The [WebGL and Canvas renderers](../../src/foyer/abyss.js) share the same paths and timing.

The reference photos and film examples were consulted for motion and form. The three portrait images are frames 580, 770 and 863 from the short. The close-up is a crop from frame 191 of the trailer. You can recreate the complete sequence with the [production instructions](rebuild.md).

## 复核 · Check the interaction

```sh
node --test tests/conductor.test.mjs
node tests/conductor.mjs dist/MidnightTavern/MidnightTavern.html
node tests/conductor.mjs dist/MidnightTavern/MidnightTavern.html --webgl
node tests/foley.mjs
```

[动作测试](../../tests/conductor.test.mjs)检查裂口、根部锚点、卷曲、避让、吸盘和器官开合。[浏览器测试](../../tests/conductor.mjs)还检查悬停、牌面反光、被抓后的禁拖、解围、遮挡和减少动态。The portrait recorder checks that the arm passes behind the card and returns in front before the rescue begins. It verifies the order of the contact sounds and follows the same grip through release.
