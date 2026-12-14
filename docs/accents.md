# 第 79 站 · 机制、门厅与场景拟音

`src/data/accents.js` 导出 `ACCENTS`。前十二个键与 `markWords` 逐项对应，其余 32 个键对应门厅、交锋、剧情与六座牌桌。每个值为以秒为单位的 `[起点, 时长]`，两份成品共用同一张切点表。首尾和相邻片段之间各留 140 ms 静音。

| 文件 | 格式 | 时长 | LUFS-I | dBTP |
|---|---|---:|---:|---:|
| `public/audio/accents.mp3` | 44.1 kHz 双声道，256 kbps | 76.54 s | −20.8 | −4.7 |
| `film/accents.wav` | 48 kHz 双声道，24 位 PCM，每声道 3,673,920 个采样 | 76.54 s | −20.9 | −4.8 |

## 动画对点建议

下表的增益为送入音效总线前的线性乘数。时间相对画面事件，负值表示提前排入动画时间轴。直接响应点击时可从零延迟播放。音效自身包含声像移动，建议额外左右偏移控制在 ±0.35 内。同一条电链、成片火焰或同一批助威播一次即可。

| 键 | 动作与材质 | 画面事件 | 偏移 ms | 增益 |
|---|---|---|---:|---:|
| hunt | 追猎 · 三道爪痕与低吼 | 命中 | −120 | 0.62 |
| circuit | 串联 · 四组触点从左向右闭合，电弧跳过间隙 | 电链起点 | 0 | 0.63 |
| soul | 收魂 · 两侧气流收进瓶口，木塞合拢 | 友方阵亡 | +55 | 0.62 |
| trail | 焰尾 · 三阵火舌，散落细小火星 | 首击命中 | +52 | 0.60 |
| graft | 嫁接 · 纤维断裂、木节扣合、叶片颤动 | 枝条接合 | −110 | 0.65 |
| dues | 尾款 · 铜筹滑过槽口，在木挡板上停住 | 余额结算 | 0 | 0.58 |
| crystal | 结晶 · 冰面应力开裂，晶棱分叉 | 冻结奖励生效 | 0 | 0.52 |
| tide | 潮汐 · 浪花裹住大小气泡 | 法术施放 | +120 | 0.58 |
| slip | 错位 · 两道交叉掠风接金属扣响 | 邻位代挡 | −110 | 0.66 |
| hatch | 孵化 · 壳片散落，幼兽应声两次 | 破壳亮相 | −90 | 0.63 |
| rally | 助威 · 鼓皮双击与人群短呼 | 交锋碰撞 | −220 | 0.60 |
| welcome | 迎新 · 两只杯子落桌，杯沿相碰 | 新随从落地 | +90 | 0.55 |
| rail | 金属滑牌 · 过齿后落锁 | 滑牌到位 | −180 | 0.64 |
| watch | 怀表 · 擒纵机构前后两响 | 点按 | 0 | 0.47 |
| keeper | 酒保 · 杯底轻叩吧台，杯中液体晃动 | 点按 | 0 | 0.63 |

## 四个战斗切点 / Contact cues

四声均从动作第一帧播放。交锋时可同时听到卡牌木框、轻短的扣件声与低频撞击。护盾破裂时，先给一声干裂，再让玻璃碎片落下。多张牌同时破盾，共用一次干裂声。

| Key | 材质与动作 / Material | Seconds | Gain |
|---|---|---:|---:|
| swarm | 五只虫各自改变振翅频率，左右交错掠过 / Five independent wingbeats | 0.50 | 0.74 |
| spring | 齿距逐次缩短，板簧受力 / Ratchet and drawn spring | 0.16 | 0.33–0.56 |
| land | 木底先落，再碰到边角和钢销 / Hardwood foot and pin | 0.17 | 0.32–0.50 |
| crack | 干玻璃裂缝快速向两侧扩散 / Dry branching fracture | 0.17 | 0.95 |

## 故事与门厅 / Counter and story

| Key | 材质与动作 / Material | Seconds | Gain |
|---|---|---:|---:|
| wings | 两翼从中间展开，0.36、0.41 秒锁定，面罩两声提示 / Kinu's vanes, latches and visor | 1.39 | 0.74 |
| punch | 打孔机压住票根，0.04 秒冲穿硬纸 / Ticket press | 0.44 | 0.72 |
| sign | 笔尖六段运笔，长划后点一下 / Pen strokes, underline, dot | 0.98 | 0.72 |
| tear | 纸张受力后从一侧向另一侧撕开 / Paper fibres tearing | 0.63 | 0.65 |
| lid | 搪瓷盖脱开，蒸汽溢出 / Enamel lid and steam | 0.94 | 0.68 |
| splitflap | 时刻表翻八片后落锁 / Timetable shutter | 0.56 | 0.66 |
| pen | 笔杆在桌上滚动，0.59 秒被按住 / Pen roll and stop | 0.91 | 0.60 |
| key | 钥匙串在两人手间碰响 / Brass keys changing hands | 0.89 | 0.65 |
| bowl | 碗落桌，筷子在沿上轻碰两下 / Bowl and chopsticks | 1.62 | 0.65 |
| oar | 两次划桨，水珠散开 / Oar strokes and splashes | 2.82 | 0.65 |
| rain | 天台雨声与零星水滴 / Short passage of rooftop rain | 6.00 | 0.40 |
| arrive | 扩音器发出 D5、A4、E5，对面站台传来回声 / Three-note station call | 1.60 | 0.58 |
| depart | 滑门、远笛和渐快的两组车轮 / Departing train, heard from the bar | 5.80 | 0.68 |

橘猫钻进门时，可在 `SFX.portal` 的气泡和上行风铃上叠加 `SFX.cat`。在最后一次发车时，`depart` 与配乐 `dawn` 同步起动，约 5.5 秒后用 `bowl` 或 `oar` 接入目的地。

### 十二次送站 / Passenger windows

`sound.sound('arrive', .58)` 播放共用的报站铃。紧接着调用 `sound.atStop(n)`，传入从 0 开始的站序号。十二段窗外小景共编排了 34 次拟音触发，复用已有切片。第三站的桨声和第四站的碗声会在尾声重现。

| n | Stop | 回应报站铃的声音 / Reply |
|---:|---|---|
| 0 | 西山书屋 | 翻页，票根落进书页 / Page turn and bookmark |
| 1 | 船坞摇篮 | 齿轮左右摇摆 / Rocking escapement |
| 2 | 旧河桥 | 两下桨，三盏灯 / Two strokes and three lights |
| 3 | 长面街 | 锅盖掀起，筷子碰碗 / Lid and chopsticks |
| 4 | 日照诊所 | 两棵树，窗台上的杯子 / Saplings and cup |
| 5 | 倒门巷 | 门牌翻转，板凳两脚落地 / Sign and stool |
| 6 | 解冻河 | 冰裂、流水、两块石头轻碰 / Ice, current and two stones |
| 7 | 海底邮局 | 水泡托起一叠信 / Bubbles and envelopes |
| 8 | 停电区 | 纸翅展开，路灯迈出两步 / Paper wing and two footsteps |
| 9 | 糖罐隧道 | 壳里敲两次，幼虫回应 / Two knocks and a peep |
| 10 | 起跑街 | 两侧转向后留白 / Horns turn, then silence |
| 11 | 晨钟总站 | 报纸翻动，分针走一格 / Newspaper and clock hand |

## 六座牌桌 / Six tables

每桌两个拾取点分别对应主景和副景。各自的移动已经写入立体声，建议从 0.64 至 0.78 的增益开始，额外声像偏移不超过 ±0.14。超过两秒的同名场景音效被再次触发时自动淡出上一次声音。

| Scene | Main | Secondary | 对点 / Sync |
|---|---|---|---|
| 天台 / Roof | train · 4.42 s | dish · 2.52 s | 车头驶过时音高下落。天线转动中每隔 310 ms 搜索一次，2.19 秒锁定。 |
| 海底 / Ocean | whale · 3.10 s | nautilus · 2.27 s | 深水长鸣带出第二声回应。潜艇桨叶加速，两次声呐相隔一秒。 |
| 星庭 / Court | orbit · 3.15 s | lily · 2.63 s | 三道金属环分次启动。花瓣在 0.42 秒展开，接着散落水珠。 |
| 灯市 / Fair | fox · 2.19 s | lantern · 2.45 s | 面具低头时木块与铃铛同响。灯笼每次摆动都带动铃舌。 |
| 熔炉 / Throne | lion · 2.27 s | cauldron · 3.02 s | 低吼穿过金属喉腔。炉体先转动，再倒出滚烫的金属。 |
| 深井 / Shaft | eclipse · 3.39 s | lift · 3.36 s | 日食开合伴随音高下沉。升降机两片密封门在 0.41 秒打开，2.19 秒合拢。 |

## 重制与校验

在 `midnight` 目录运行 `../.venv/bin/python tools/music/accents.py`。工具仅用 NumPy、SciPy、SoundFile 和 imageio-ffmpeg。各片段独立设定随机种子，仅使用振荡器、带限噪声及自行生成的房间脉冲响应，无外部录音或采样缓存依赖。木材、金属、玻璃和鼓皮各自使用不同的共振频率比，高阶振动衰减得更快。触点弹跳、碎屑散落、杯沿回碰分开排时。

脚本重写两份音频与切点表，解码后逐段检查起音、42 ms 窗口能量、声道差异和切片间静音，再测量整轨响度与真峰值。此次 Chromium 离线解码在 44.1 和 48 kHz 下均得到双声道 76.54 秒。以任一声道首次超过 0.01 幅度为起音，44 段的最长等待为 17.4 ms，四声战斗短音均在 0.5 ms 内起音。
