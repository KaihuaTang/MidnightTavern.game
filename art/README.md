# 零时酒馆 3.1 · Midnight Tavern art archive

**576 幅新卡图**来自 **287 张原稿**。随从 330 张，含 312 张常规牌与 18 张召唤物。英雄肖像 84 张，技能图标 84 枚，法术 78 张。场景、卡背、人物表情和故事插画另计。

**All 576 card illustrations were redrawn for 3.0.** The same art serves both languages. [The renderer](../src/scene/prints.js) fits each painting into a metal ticket holder and adds the localized title, price, Tier and status marks at runtime.

[原稿与提示词 · Sources](source/terminal/) · [切片与校样 · Proofs](proof/terminal/) · [游戏成品 · WebP](../public/art/) · [导出工具 · Exporters](../tools/art/terminal/)

## 从卡片找到原画 · Trace a card

例如，随从 [251 星灵](../public/art/units/251.webp) 在 [reliquary 索引](proof/terminal/reliquary/index.json) 中对应一张独立的[彩窗原稿](source/terminal/reliquary/251.png)和一份[完整提示词](source/terminal/reliquary/251.txt)。旧版星灵和火羽鸟共用一张双联稿。新版星灵把一颗星抱在怀里，星光穿过铅条分隔的蓝紫色玻璃。

Use the zero-based file ID. For example, [unit 220](../public/art/units/220.webp) is the right half of the [217–220 repaint](source/terminal/manga/217-220.png). Its [index](proof/terminal/manga/index.json) gives `box` as `[776,18,760,1006]`, in pixels from the top left. The four numbers are left, top, width and height. The `source` path starts at [art/source](source/). A matching TXT stores the generation prompt. Single scene illustrations use JSON with a prompt and references.

## 一族一画法 · The eight print runs

3.0 为每一族选了能讲故事的材料。过去以微距昆虫表现的虫群变成了手捏黏土小剧场。人类乘务员从旅行海报走进像素都市。中立随从则只用一抹黄引导视线，保安手里的黄雀和黑市商人手里的沙漏都能在小图里认出来。英雄改用厚涂油画近景，技能图标提取动作里最醒目的物件。法术由夜车的灯火和鎏金细节串联。

The swarm traded macro photography for clay miniatures, and the human crew moved from travel posters to a pixel city. The change of medium helps identify each type at card scale. Look for cut leather joints on the dragons, lead lines in the elementals and a single yellow accent in the neutral comics. Heroes use close oil portraits. Powers isolate a gesture or object, while spells follow the night train through different kinds of light.

| 画册 · Notes | 类别与源文件编号 · File IDs | 画面语言 · Medium | 原稿 → 成品 · Index |
| --- | --- | --- | --- |
| [engravers](engravers.md) | 野兽 000–023 + 240–244 · 机械 024–047 + 245–246 · 亡灵 048–071 + 247–249 | 木版、发条玩具、炭笔 · Woodblock beasts, enamel clockwork mechs, charcoal undead | [41 → 82](proof/terminal/engravers/index.json) |
| [shadowshow](shadowshow.md) | 龙 072–095 · 精灵 096–119 · 恶魔 120–143 + 250 | 皮影、花叶画报、铜版排线 · Shadow dragons, Art Nouveau elves, engraved demons | [41 → 73](proof/terminal/shadowshow/index.json) |
| [reliquary](reliquary.md) | 元素 144–167 + 251 · 深潜者 168–191 · 异常体 192–215 | 彩窗、湿墨、建筑厚涂 · Stained glass elementals, ink wash Deep Ones, impasto anomalies | [41 → 73](proof/terminal/reliquary/index.json) |
| [manga](manga.md) | 中立 216–239 · 人类 300–323 + 329 | 黑白漫画与像素画 · Spot-yellow neutral comics and pixel art railway crews | [28 → 49](proof/terminal/manga/index.json) |
| [clay](clay.md) | 虫群 252–275 + 324–327 · 绿皮 276–299 + 328 | 黏土定格与拼贴 · Clay swarm miniatures and photocopied greenskin gig posters | [32 → 53](proof/terminal/clay/index.json) |
| [headliners](headliners.md) | 英雄 000–083 · Heroes | 厚涂肖像 · Narrative oil portraits | [43 → 84](proof/terminal/headliners/index.json) |
| [talismans](talismans.md) | 技能 000–083 · Powers | 明暗剪影 · Jewel-toned objects against dark grounds | [22 → 84](proof/terminal/talismans/index.json) |
| [incantations](incantations.md) | 法术 000–077 · Spells | 夜车、祭典与魔法 · Gilded railway magic and festival lanterns | [39 → 78](proof/terminal/incantations/index.json) |

上表只统计实际取用的原稿。恶魔 142、143 的首稿保留作研究，成品来自 [142-143.png](source/terminal/shadowshow/142-143.png)。英雄 042、046 来自 [42-alt.png](source/terminal/headliners/42-alt.png)，技能 001、031、050、054 来自 [encore.png](source/terminal/talismans/encore.png)。

The counts exclude unused studies. Most sheets contain two independent paintings. The cut leaves five or eight pixels on either side of the join. Ten power cells have uneven sides, so the exporter fits each into a square at the shorter dimension. The other 566 images retain their native crop dimensions. Portraits and spells are 760 × 1024. Powers are 581, 618 or 621 pixels square. Unit widths range from 760 to 1088 pixels.

## 六处场景与大厅 · Six venues and the concourse

每处场景有独立的[环境图](source/terminal/locations/)、[桌面材质](source/terminal/materials/)和[卡背](source/terminal/backs/)。美术从远景一直延续到牌桌。深蓝列车的鲸鱼游过玻璃穹顶，桌面留下水光，卡背的蝠鲼张开双翼。零时天台实际用的是[橘猫修订稿](source/terminal/backs/back-orange.png)，游戏中仍叫 [back.webp](../public/art/back.webp)。

| 编号 · Venue | 远景 · Vista | 桌面 · Surface | 卡背 · Back |
| --- | --- | --- | --- |
| 0 零时天台 · Midnight Roof | [雨夜高架 · Rain](../public/art/vista-0.webp) | [钢板 · Steel](../public/art/felt-0.webp) | [橘猫 · Tabby](../public/art/back.webp) |
| 1 深蓝列车 · Ocean Express | [海底穹顶 · Glass dome](../public/art/vista-1.webp) | [罗盘 · Compass](../public/art/felt-1.webp) | [蝠鲼 · Manta](../public/art/back-1.webp) |
| 2 狐火夜市 · Foxfire Fair | [灯市 · Lanterns](../public/art/vista-2.webp) | [红漆 · Lacquer](../public/art/felt-2.webp) | [狐面 · Fox mask](../public/art/back-2.webp) |
| 3 第 79 站 · Station 79 | [升降梯 · Lift](../public/art/vista-3.webp) | [水泥 · Concrete](../public/art/felt-3.webp) | [裂瞳 · Eye](../public/art/back-3.webp) |
| 4 星落庭院 · Starlit Court | [星河 · Galaxy](../public/art/vista-4.webp) | [星纹 · Star inlay](../public/art/felt-4.webp) | [星翼 · Wings](../public/art/back-4.webp) |
| 5 熔金王座 · Gilded Throne | [熔炉 · Foundry](../public/art/vista-5.webp) | [狮纹 · Lion relief](../public/art/felt-5.webp) | [狮王 · Lion](../public/art/back-5.webp) |

新版[大厅](../public/art/foyer/concourse.webp)里，信号员[绢羽](../public/art/foyer/kinu.webp)和[橘猫店长](../public/art/foyer/marmalade.webp)分别使用独立的表情、关节和变形网格。店长的[五张原画与提示词](source/conductor/)包括头部、眼睑、身体分件、口腔与触手表皮。八条触手的形状、吸盘、眼和嘴由[动画代码](../docs/production/conductor.md)逐帧生成。[酒馆里的店长头像](../public/art/bartender.webp)是另一幅画。[故事插画](../public/art/tales/)另有[原稿和参考清单](source/terminal/tales/)。

十二幅到站插画按顺序沿用英雄 072–083 的形象，并把随从的绘画材料带到车站。[第 4 站](../public/art/tales/station-04.webp)用暖红灯火照亮皮影龙，[第 8 站](../public/art/tales/station-08.webp)让一串信封漂过水墨海底，[第 12 站](../public/art/tales/station-12.webp)里，像素画乘务员隔着车窗敬礼。

Each of the twelve station illustrations takes a guest from heroes 072–083 into the visual world of a minion type. For example, [the bookshop](../public/art/tales/station-01.webp) pairs the [tiger portrait](../public/art/heroes/072.webp) with the woodblock style of the beasts.

The lobby uses [Kinu’s articulated drawings](source/terminal/host/) and a [new five-piece set for Boss Cat](source/conductor/). See the [animation notes](../docs/production/conductor.md) for the curved seam and eight procedural arms. The original 3.0 cat studies remain in the archive. The cat also appears in hero 068. The [carriage](../public/art/foyer/carriage.webp) frames story scenes. The [portrait](source/terminal/host/nighttall.png) and [landscape](source/terminal/host/nightwide.png) cover paintings have their own source plates. The [24 fallback views](../public/art/stages/) show the six 3D stages in landscape and portrait for recruitment and combat. [Stage capture](../tools/art/plates.mjs) records the render settings and SHA-256 of each view. The [trophy still](../public/art/cup.webp) comes from the [3D award scene](../tools/art/award.mjs).

## 复现与核验 · Reproduce and verify

在项目根目录使用 Node.js 22 和锁定版本的依赖。要重做某组切片，运行表中同名脚本，例如 `node tools/art/terminal/manga.mjs`。这会覆盖对应成品、索引和校样。要复现原画构图，请保留 PNG。重新提交提示词可能得到不同的构图和接缝。

Run from the project root with Node.js 22 and the locked dependencies. Each exporter in [tools/art/terminal](../tools/art/terminal/) rewrites its group. The following checks are read-only.

```sh
node tools/art/conductor.mjs --check
node tools/art/audit.mjs
node tools/art/audit.mjs --reencode
node tools/art/audit.mjs --offline
```

- 默认核验检查双语名册、召唤物、提示词、图像格式、尺寸、接缝留边、切片重叠与 RGB。每个颜色通道的平均绝对误差超过 12 时报错。另查场景、表情、故事插画与舞台校样。结果以 JSON 输出，`errors` 非空时返回失败。
- `--reencode` 在内存中按各组 Sharp 参数重新编码全部 576 张卡图并逐字节核对。保留了 2.0 预览文件的工作区可用 `--nightshift`，从 `preview/MidnightTavern-NightShift.html` 读取旧图，并按 `preview/NightShift.json` 验证摘要。构建 3.0 后，`--offline` 另用[发行包核验器](../tests/pack.mjs)分块核对内嵌文件、脚本、样式、署名及摘要。
- `review` 标出可疑直线和低对比度画面。检查相邻像素的 RGB 绝对差之和是否达到 72，统计整行或整列的占比。全图阈值为 70%。外沿 16 像素内也检查占比达到 45% 且高出附近中位数至少 20 个百分点的直线。排线和玻璃镶边也可能触发。
- `similarity` 比较全部 165,600 对图像。每幅画归一化为 16 × 16 的灰度特征，同时比较水平翻转及四周各裁去 5% 或 10% 的版本。相关系数达到 0.90 的组合交给人工复查。完全相同的文件或 RGB 像素直接报错。

The JSON report includes counts, full-resolution RGB errors, stage hashes checked against the capture records, blink alignment and a SHA-256 digest of the card ledger. That digest binds each file ID and bilingual name to the prompt, source PNG, crop box and exported WebP. `--reencode` also checks the exact encoded bytes. Where the 2.0 preview and its manifest are present, `--nightshift` compares all 331,776 old–new image pairs without executing the archived game. Add `--offline` after a full build to verify the portable edition. The flags can be combined.

### 3.0 校样记录 · Proof notes

本次逐字节复现 576 张卡图。原稿与成品之间最大的单图 RGB 平均绝对误差为 6.241（满值 255）。人工复查了 19 条可疑直线，分别落在铜版排线与建筑、彩窗镶边、像素画建筑与车窗、法术 048 的天平中轴。未发现邻格内容混入。

The closest pair within 3.0 was heroes 049 and 075 (0.761). The closest pair across editions was power 081 from 2.0 and power 006 from 3.0 (0.808). No pair reached the 0.90 review threshold. The checked card ledger has SHA-256 `9321c1c326c2d21103001fa1ac43f4aa7ea5ef8d5f9ed20553887cfd5b215cfe`.

牌面取景会随牌框改变。商店的价格角标遮住了白羽鹤 014 的部分喙尖、云端鲸 017 和冰川巨龙 085 的吻端。三个主体的眼睛与动作仍可辨认。战斗时移除价格角标。大厅眨眼校验按实际眼睛坐标检查变化，睁闭眼剪影的交并比为绢羽 99.53%、店长 99.05%。

Similarity and seam flags are review aids. They can miss an off-center crop or a face hidden by a price tag. Check the [hero windows](proof/terminal/headliners/small.webp), [power miniatures](proof/terminal/talismans/mini.webp) and [spell windows](proof/terminal/incantations/card-scale.webp) at their intended size. For a live card proof with an installed Playwright Chromium, run [proofs.mjs](../tools/art/terminal/proofs.mjs) with `--zone=shop --ids=14,17,85 --lang=en` and again with `--zone=battle --lang=zh` and the same IDs. Output goes to `.work/holders/`.

## 来源与署名 · Credits

Codex 与协作智能体使用 OpenAI 内置图像生成工具绘制原稿，按角色小传、名称与技能设计构图。第 79 站、断环意象与英雄 030–035 改编自用户提供的《断环协议》及 SCP 基金会世界观。分享和改编时请保留[完整署名与 CC BY-SA 3.0 说明](../docs/licenses/attribution.md)和[原作来源](../docs/licenses/ringfall.md)。

Codex and collaborating agents created the illustrations with OpenAI’s built-in image generation tool. The cast includes original characters and interpretations of mythology, folklore and literature. Station 79 and heroes 030–035 adapt the supplied RINGFALL project and the SCP Foundation setting. Retain the linked credits, sources and CC BY-SA 3.0 notices. Software, fonts and samples retain their own licenses.
