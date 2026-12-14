# 《零时酒馆》3.1 · 引擎与调试接口

[规则入口](../../src/logic/game.js)导出同步 ES 模块，在 Node 中可直接运行。以下示例从项目根目录用 `node --input-type=module` 执行，自动打完首轮并重算观战场次。

```js
import * as G from './src/logic/game.js'

const g = G.lobby({seed: 'MT-79', venue: 2, difficulty: 1})
G.start(g, g.choices[0])
const observed = G.battle(g, true)
const again = G.replay(g.last)
console.log(observed.f.winner, again.f.winner, g.last.view)
G.advance(g)
```

## 一局的生命周期

1. `lobby({seed, difficulty, venue, hero, tribes, tutorial})` 返回 `draft`。默认种子 `MIDNIGHT`、难度 1、场地 0。传入有效英雄 ID 会把该英雄换到首选位。传入五个互异且有效的种族 ID 可固定阵容，否则自动抽取。
2. `start(g, heroId)` 接受 `g.choices` 中的四选一，默认首位。成功后进入首轮 `shop`。玩家为 `g.players[0]`，其余七席各有独立的四名候选英雄和互异的策略风格。
3. `battle(g, auto=false, watch=0, closing=null)` 为电脑招募并结算全桌，返回所观战的对战对象。指定 `auto=true` 时也托管 0 席。阶段错误或手动玩家尚有待选项时返回 `null`。普通局可传空数组给 `closing` 收集 0 席回合结束提示。
4. 在 `battle` 阶段调用 `replay(g.last, which=g.last.view)` 可重算某场，对局进度保持不变。历史轮次用 `g.tape[r]`，场次索引对应 `clashes`。缺少对战输入时返回 `null`。
5. `advance(g)` 进入下轮招募或 `end`。普通局玩家淘汰后自动算完余下轮次。用 `advance(g,true)` 可逐轮旁观，尚未决出冠军时返回下一场观战对象。

## 卡牌与招募

用 `def(card)` 按 `kind` 和数字 `id` 取定义，双语名称索引 0 为简中、1 为英文。`uid` 标识席内实例。随从的 `a/h` 是攻血，`k` 是关键词，`gold` 标记金卡，`held` 记录占用的卡池份数。

| kind | 定义 | 用途 |
|---|---|---|
| `u` | 330 个随从 | 0–239、252–323 可入池，240–251、324–329 为召唤物 |
| `h` | 84 位英雄 | 0–83，`cost < 0` 为被动技能 |
| `s` | 78 个法术 | 0–59 属于商店，60–71 属于集市，72–77 由效果生成 |

`types` 含 0–8、10–12 共十二族，中立 9 始终可用。`makePool(g.tribes)` 按种族和星级创建库存并排除召唤物。`hasRule(card,timing)` 查时机，`printed(card)` 和 `school(card)` 分别查机制标记和操作名。独立练习从 [drills.js](../../src/logic/drills.js) 导入 `drills` 和 `drill(tribeId,option)`，传 `null` 查看初始局面，传 0 或 1 作答。

招募时令 `p = g.players[0]`。命令原地更新状态，返回布尔值，下标从 0 开始。

| 操作 | 命令 | 检查或参数 |
|---|---|---|
| 购买、刷新 | `buy(g,p,i)`、`roll(g,p)` | `canBuy(p,i)`、`cost(p,p.shop[i])`、`rollPrice(p)` |
| 冻结、升级 | `freeze(g,p)`、`level(g,p)` | `p.frozen`、`p.upgrade` |
| 出售、移位 | `sell(g,p,i)`、`move(g,p,from,to)` | 移位先移除原牌，再插到目标位置 |
| 出牌 | `play(g,p,i,pos,targetUid)` | `canPlay(p,i)`，默认插到场上末尾 |
| 技能 | `ability(g,p,slot,targetUid)` | `canPower(p,slot)`，默认槽位 0 |
| 待选项 | `choose(g,p,i)` | 取 `p.pending[0].options` 下标，发现可能少于三张 |
| 集市 | `market(g,p,i)` | `canMarket(p,i)`，花 2 金买一张后清空集市 |

出牌或发动技能前，用 `targets(p,card)` 查询手牌或技能的合法目标。列表非空时须传入所选实例的 `uid`，部分目标在商店。可在 `p.turnCasts`、`p.greeted`、`p.ahead` 查看本轮施法次数、已迎接种族掩码和下场效果。

## 种子、电脑与复现

[浏览器入口](../../src/main.js)支持 `?seed=MT-79&lang=en`。网址种子会移除 ASCII 控制字符并截至 128 个 UTF-16 码元，空值用浏览器随机生成。浏览器新局默认由 [setting](../../src/logic/location.js) 按种子抽取六个场地之一。重抽会计次并避开上一场地，独立于对局随机流。用 Node 复现时应传最终的 `venue`，另记初始选将参数、所选英雄、种族、难度和操作顺序。显式指定 `hero` 可能改变其他席位的候选池。

[联赛](../../src/logic/league.js)分开派生开局洗牌、全局 `g.rng`、席位 `p.rng` 和策略 `p.aiState`。每场战斗种子由局种子、轮次和原始配对顺序派生。共享库存会随买卖而改变。相同种子只固定随机起点，复现实验还需相同代码、配置与决策。回放保存战斗输入，无法反推出逐步招募操作。续玩请用[对局存档](archives.md)。

[电脑策略](../../src/logic/ai.js)导出 `draft` 和 `recruit`。难度 0、1、2 对应休闲、标准、专家。评估器读取本席、场地、种族和对手上次公开阵容 `g.scout[p.opponent]?.board`，首轮可为空，幽灵席为 −1。所有席位结束招募后才更新本轮侦察。电脑使用同一组交易命令。调试对象可直接读取和修改完整本地状态，无法据此认证竞技成绩。

`simulate({seed,difficulty,venue,hero,level,style,randomHeroes,onRound})` 返回终局，`level`、`style` 覆盖 0 席策略，`onRound(g)` 在每轮结算后调用。模拟局省略完整回放和逐场输入。需保存全自动对局时，在普通局中交替调用 `battle(g,true)` 和 `advance(g)`。

## 浏览器调试与摄影机

等待 `window.midnight?.ready` 后再操作应用。`a = window.midnight` 是内部实例，`a.place` 为当前画面，`a.g?.phase` 为规则阶段，两者在回放和载入时可能不同。`await a.act('new')` 进入选将，`a.ar`、`a.story` 和 `a.combat` 分别管理存档、剧情和战斗播放。下例在战斗播放中暂停并查看中点。

```js
const a = window.midnight
const c = a.combat
if (c.active && !a.busy && !a.dialog && !c.photo.active) {
  c.jump(c.duration / 2)
  console.log(c.time, c.pose.cam, c.pose.f)
}
```

- [Playback](../../src/playback.js) 调用 [Director](../../src/scene/director.js) 的 `pose(seconds,cam,quiet,shake)`。镜头 0 固定、1 平稳、2 特写。减少动态效果会固定自动镜头。震屏 0 关闭、1 轻微、2 强烈。
- `a.rig` 可覆盖镜头的 `x,y,z,zoom,pitch,orbit,roll`，角度用弧度。改动后调用 `c.redraw()`，结束时设 `a.rig=null` 再重绘。定格拍摄的 `c.photo.rig` 优先。按 P 可调构图并导出 PNG，流畅画质支持平移和缩放。
- [宣传片录制脚本](../../tools/cinema/rig.mjs)关闭 `a.frameEnabled`，按时间轨驱动镜头，另行注入 `window.studio`。剧情镜头由 [Scenery](../../src/story/reels.js) 更新。日常页面只需使用应用实例。
- 高清模式下，[牌面清漆](../../src/scene/rays.js)计算反射射线与四块有限矩形灯板的一次相交。[大厅台面](../../src/foyer/bench.js)另测三张牌、角色代理平面和时钟。范围限于这些几何体。`?ray=0` 禁用这两处着色器追踪，`?low` 临时切换流畅画质。可查 `a.world?.real` 确认当前战桌是否使用 WebGL。

## 文件夹版与单文件版

[文件夹版](travel.md)是 3.1 的默认发行方式。运行 `npm run portable -- --keep-fonts`，生成入口 `dist/MidnightTavern/MidnightTavern.html` 和同级的 `assets/`。资源以相对路径加载。读取需跨本地文件边界的图像和声音时，会解开脚本封装并生成 Blob URL。可用 `await window.__MIDNIGHT_ASSETS__[key]` 查看单项资源。检查清单为 `dist/travel-manifest.json`。

## 单文件与离线媒体

[构建脚本](../../tools/build.mjs)以 `src/main.js` 为入口。[打包器](../../tools/pack.mjs)把样式、脚本、许可和按块编码的 Base64 资源写入 `dist/MidnightTavern.html`。每块原始数据最多 1.5 MiB。大厅素材先于应用脚本载入，随后用 `mt-core`、`mt-print`、`mt-video` 标记牌库、读本和影像就绪。[资源层](../../src/assets.js)按需解码并缓存 URL，`window.__MIDNIGHT_ASSETS__` 可按路径查看内嵌数据，批量读取会拼接大字符串。

`npm run build -- --full` 要求已准备正式版 `public/exhibit/press.json`。普通构建缺少该文件时会退回核心版，`--core-only` 主动跳过展品。[媒体面板](../../src/ui/exhibit.js)从本地读本数据排版，提供 PDF 与 MP4 下载，支持 WebM 备用播放。`dist/manifest.json` 分列全文件和核心 SHA-256，后者排除展品插入段，保留阅读器与播放器代码。核对实机录制来源时可调用 `verifiedCaptureHash()`。
