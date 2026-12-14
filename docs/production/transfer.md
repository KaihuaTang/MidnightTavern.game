# 《零时酒馆》3.1 · 全部进度迁移

## 换电脑、换浏览器或移动游戏

1. 在原来的浏览器和原来的游戏位置打开 3.1 版。选择 **设置 → 保存全部进度**，保管下载的 `MidnightTavern-Progress-…Z.json`。
2. 将这份 JSON 带到新电脑。离线游玩时也要带上完整的游戏文件夹，包含入口 HTML 及同级的 `assets`。
3. 在新电脑打开游戏，选择 **设置 → 加载全部进度**，选中 JSON。文件在浏览器内读取。
4. 核对预览里的时间、对局、剧情票根和战绩。**确认加载会替换当前浏览器中本游戏的进度和设置。** 若要保留原有进度，可先从确认页另存一份。

进度由浏览器保管。移动离线游戏可能改变浏览器使用的存储空间。只复制游戏文件夹不会复制进度。若旧版本只能导出单局，可在 3.1 的「单局存档」一栏导入该文件。单局 JSON 只包含相关对局，无法补回剧情。

## 会带走哪些内容

| 内容 | 加载后如何继续 |
|---|---|
| 正式局和教学局 | 各有一个独立续玩位置，包含待选择的卡牌、标记席位、教学步骤、随机状态和战斗记录。战斗会从本场开头播放。观看旧回放时保存会保留后台的实际对局。 |
| 尚未确认的英雄 | 加载后直接回到选人画面，保留已选英雄、场地和难度。确认开局前，旧的续玩局仍在。若要保留未确认的选人画面，请保管这份 JSON。 |
| 第 79 站 | 保留章节、行号、票根、旅途选择与已收集结局。若保存时正在摆牌、查看结果或重温旧票，下次进入剧情将接回该画面。 |
| 新手教学和练习 | 保留教学完成标记、已通过的练习。正在做的题目会在下次打开该题时还原选择、提示和对比视图。 |
| 战绩与回放 | 每种模式最多 60 条摘要，最近 16 条中的现存回放会一起带走。先前因容量不足被移除的回放无法从摘要重建。 |
| 图鉴与设置 | 收藏、语言、难度、音量、静音、动效、播放速度、镜头、震屏、画质和反射。 |

从剧情地图选择「再起前程」并确认后，剧情回到序幕，票根、旅途选择、结局和待恢复的剧情手牌清空。正式局、教学、练习、战绩、收藏和设置保留。可以在确认前保存全部进度。

## 存储受限时

- 若浏览器拒绝写入或空间不足，可明确选择 **仅本次加载**。这份进度只保留在当前窗口。刷新或关闭前，请再次保存全部进度。
- 若提示本机存储中断，请先将当前进度另存为 JSON，保留先前下载的文件，再检查浏览器存储空间。
- 文件损坏、内容不完整或版本不支持时，加载会停止。请重新选择原始备份。

## Moving progress to a new device

In version 3.1, choose **Settings → Save all progress** in the original browser. Bring the downloaded JSON to the new computer. Open the game and choose **Settings → Load all progress**. Check the preview and save a separate copy of the destination’s current progress if needed. **Load progress** replaces this game’s progress and preferences in the destination browser. The browser reads the file locally.

The backup includes both live matches, stored records and available replays, story checkpoints and endings, tutorial and drill progress, favorites and settings. A pending hero selection reopens directly. Combat restarts playback at the beginning of the saved fight. A story hand or exercise reopens when you next enter Story or that exercise. Older single-match files still work under **Single match → Import**.

If persistent storage fails, **Load for this session** keeps play in the current window. Save another JSON before refreshing or closing. If storage is interrupted during recovery, export the current session immediately and keep the original file. Restarting the story clears its stubs, choices, endings and pending hand while preserving tavern matches, tutorial, drills, favorites, records and settings.

## 格式与验证

[进度读写器](../../src/progress.js) 使用 `Midnight Tavern Progress` 第 1 版，文件大小上限为 24 MiB。顶层包含 `format`、`version`、毫秒时间戳 `savedAt`、`data` 和 `checksum`。其中 `data` 含 `game`、`tutorial`、`story`、`practice`、`preferences` 和 `draft`。单局与战绩行沿用[第 2 版对局格式](archives.md)。32 位校验值用于发现意外损坏，无法证明文件来源。

读取器按字段、类型、范围和游戏规则验证文件。所有存储键均由本地代码生成。回放按本地战绩格式和摘要逐条匹配，演练结果由本地规则重新计算。验证通过后生成只读预览。确认前不会写入游戏进度。

确认时先读取目标槽位的旧值，逐项写入并读回核对，最后移除已被替换的旧回放。失败时尝试恢复旧值并再次核对。若连恢复也失败，当前窗口会保留旧进度的内存副本。浏览器的 `localStorage` 缺少跨键事务，断电、关闭浏览器进程或多个窗口同时写入都可能中断保存。建议在迁移完成前保留两边的备份。

在项目目录运行 `node --test tests/progress.test.mjs tests/archive.test.mjs tests/itinerary.test.mjs` 验证跨设备续玩、完整性检查、异常恢复和剧情重开。还可以按[发行检查步骤](rebuild.md#player-checks)把同一份测试存档从 Chromium 交给 Firefox，再交给 WebKit，最后回到 Chromium。每次都从文件选择器读取，确认、刷新并再次导出，逐个比较 `data` 里的字段。保存时间和校验值随导出更新。
