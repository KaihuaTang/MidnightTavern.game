# 第 79 站 · Music of Midnight Tavern

3.1 版新增[门厅拟音](production/foley.md)。橘猫的呼噜、触手吸附和绢羽开闸按动作触发。十个声音加入原有的[牌桌与车站音效](accents.md)，合计 132 个。The [counter score](production/foley.md) adds ten cues to the sound library. The trailer uses the uncompressed sources, timed to the captured actions.

## 报站的三个音 / The three-note call

站台上的喇叭响了三声，D5、A4、E5。第二声落下四度，第三声升起五度，比出发时高了一步。门厅先让圆号和弱音小号吹这三个音，再让列车的轮声把它们切成三、三、二的节奏。它们和牌桌上的老曲子 D5、A4、C5、E5、D5 有同一个开头。

剧情《第 79 站》里，写回执的人一开始只听到钢琴。单簧管接过旋律，接着是窗外的弦乐拨奏。到了退回的假条，大提琴把报站声移低一个小三度。十二段各八小节，节拍会随着乐句的呼吸略微提前或推迟。回到第一段时，天台的雨还在下。玩家停下来读信时，音乐继续走。

尾声曲《今天也开桌》从发车开始。第三小节结束时恰好过去六秒。列车进站，弦乐接住钢琴。末尾弦乐和圆号渐渐退去，只留下钢琴、竖琴和钟琴。旋律从 E 落回 D，低音区再应一声。

The platform chime drops a fourth and rises a fifth. In the lobby the brass section plays it in D minor. The story lets a piano find the same notes in D major. Each of the twelve musical letters takes eight bars. Their timing follows the ensemble’s breathing, independently of how long each player spends at a stop. The train’s last departure has its own ending. At six seconds the strings open up, leaving the sound of a bowl or an oar to place the listener at the destination.

## 游戏母带 / Game masters

`public/audio/` 共 10 个立体声 MP3，26,465,602 字节。全部为 44.1 kHz，《十二张回执》224 kbps，其他文件 256 kbps。下表记录实际解码后的时长、综合响度、响度范围和真峰值。剧情两曲以附点四分音符计拍，其他乐曲以四分音符计拍。

The three table loops and the two results use the rooftop band's sound palette. The sampler layers a real plucked bass with a modelled electric bass. A reed piano, short bow strokes and offbeat hand percussion leave space for the sounds of individual plays.

| File | 曲目 / Title | BPM | Seconds | LUFS-I | LRA (LU) | dBTP |
|---|---|---:|---:|---:|---:|---:|
| title.mp3 | 79 号夜线 / Night Line 79 | 108 | 106.667 | −16.6 | 3.9 | −3.5 |
| story.mp3 | 十二张回执 / Twelve Receipts | 60 | 192.000 | −18.3 | 5.0 | −5.3 |
| dawn.mp3 | 今天也开桌 / A Table for One | 60 | 48.000 | −17.6 | 6.9 | −5.1 |
| shop.mp3 | 吧台留座 / Save Me a Stool | 94 | 142.979 | −17.6 | 4.5 | −3.8 |
| combat.mp3 | 八人快线 / Express for Eight | 140 | 96.000 | −16.6 | 4.8 | −3.8 |
| final.mp3 | 云端四强 / Four Above the Clouds | 156 | 86.154 | −16.6 | 4.9 | −3.8 |
| win.mp3 | 朝阳请客 / Sunrise Picks Up the Tab | 120 | 12.000 | −16.6 | 3.2 | −5.0 |
| lose.mp3 | 雨中末班车 / Last Train in the Rain | 120 | 12.000 | −16.6 | 3.1 | −4.6 |
| sfx.mp3 | 78 个音效 / 78 cues | — | 78.041 | −19.7 | 3.3 | −2.0 |
| accents.mp3 | 44 个动作与场景 / 44 accents | — | 76.540 | −20.8 | 4.4 | −4.7 |

Loop title, story, shop, combat and final over their full decoded lengths. Room tails wrap across the seam. Play dawn, win and lose once. The short cues named win and lose in the effects bank are separate round accents. The two uncompressed WAV files in `film/` belong to the picture edit.

### 播放 / Playback

`src/audio.js` 在玩家首次操作时启动 Web Audio。两张切点表以秒为单位，各段间留 140 ms 空白。音效总线和音乐总线分别调节，经同一台压缩器和软限幅器输出。软限幅器采用两倍过采样，对绝对幅值在 0.70 以内的信号保留线性响应。内存中保留两份音效库和最近使用的两首配乐。长场景音效重复点击时，上一声会淡出。详情见[拟音切点及增益](accents.md)。

```js
// The existing Sound instance receives music and one-shot effects separately.
sound.playMusic('story')
sound.sound('punch', .72)
sound.sound('splitflap', .66, .1, 1, .4) // Volume, pan, pitch ratio, delay in seconds

// At the final departure
sound.playMusic('dawn')
sound.sound('depart', .68)
sound.sound('oar', .65, .1, 1, 5.5) // Use 'bowl' at the noodle stall
```

The main effects bank uses the `SFX` key map in `src/data/sounds.js`. The other bank uses `ACCENTS` in `src/data/accents.js`. The combat director triggers one dry fracture per simultaneous shield breach, adds the ringing shield on contact and lets the glass scatter 42 ms later.

| 场合 / Event | SFX |
|---|---|
| 操作 / Navigation | hover, click, back, timer, error, focus, open, close, pick, select, ready, cat |
| 招募 / Cards and coins | shuffle, deal, draw, buy, coin, sell, deploy, swap, freeze, thaw |
| 升级 / Rewards | upgrade, triple, discover, gold, jackpot, combo |
| 转场 / Phases | win, lose, shop, round, battle, portal |
| 交锋 / Strikes | hit, hit2, hit3, hit4, heavy, heavy2, light, light2, multi, thud, hero, major, slam, rush, rush2 |
| 关键词 / Rules | shield, glass, death, heal, buff, debuff, summon, rebirth, spell, ability, taunt, cleave, devour, double |
| 能量 / Elements | ice, poison, fire, burn, spark, lightning |
| 种族 / Families | beast, mech, undead, dragon, elf, demon, elemental, deep, anomaly |

## 预告片 / Picture score

**登车那一刻 / The Moment You Board**  
`film/midnight-score.wav` · 48 kHz stereo, 24-bit PCM, 4,608,000 frames · 96.000 s  
120 BPM · 4/4 · 48 bars · −15.8 LUFS-I · 6.7 LU · −2.1 dBTP

一拍 15 帧，一小节 60 帧。报站钟声和雨声印在配乐里，动作声、猫叫和台面音效另混。第 83 秒至第 84 秒，配乐整整留空一秒。帧号以 30 fps 计算，末帧边界不含在片内。

| Time (s) | Frame | Music / Edit |
|---|---:|---|
| 0 | 0 | 报站铃与雨声，钢琴提出动机 / Bell, rain and piano |
| 8 | 240 | Kinu 展翼，传动机构启动 / Ignition, accents at 8, 10, 12, 14 |
| 16 | 480 | 吧台切分低音与弱音小号 / Rooftop groove, two-second cuts |
| 31.5 | 945 | 留半秒 / One empty beat |
| 32 | 960 | 首次交锋 / Impacts at 32, 36, 40, 44, 46 |
| 47.5 | 1425 | 留半秒 / One empty beat |
| 48 | 1440 | 信件与乘客，弦乐渐强 / Passenger story and strings |
| 60 | 1800 | 轮声加速 / Hits at 60, 61, 62, 62.5, 63 |
| 63.5 | 1905 | 再留半秒 / One empty beat |
| 64 | 1920 | 主题齐奏 / Reprise at 64, 68, 72, 76, 78, 79 |
| 80 | 2400 | 最后三击 / Hits at 80, 81, 82 |
| 83 | 2490 | 静默一秒 / Silence |
| 84 | 2520 | 片名和弦 / Logo reveal |
| 88 | 2640 | 最后回声 / Refrain, final chord at 90 |
| 92 | 2760 | 弦乐拨奏，留给猫的空隙 / Pizzicato and room for the cat |
| 96 | 2880 | 片尾边界 / End, exclusive |

## 重制与校验 / Reproduction

在 `midnight` 目录运行。游戏和浏览器版均可离线直接播放成品。重制时使用 `requirements-production.txt` 指定的 Python 依赖，浏览器检查使用项目内的 Playwright 和 Chromium。已有 VSCO 2 CE 源录音缓存时，可在离线环境运行全套重制流程。若缓存缺失，`library.py` 会通过 curl 获取缺少的源录音。

```sh
export OPENBLAS_NUM_THREADS=1
python tools/music/library.py
python tools/music/effects.py
python tools/music/accents.py
python tools/music/score.py
python tools/music/check.py
node tools/music/decode.mjs
```

Pass individual names to print selected pieces, for example `python tools/music/score.py title story dawn film`. The script writes the game masters and the film score. The cue bank scripts also regenerate the JavaScript cut tables.

| Source | Production notes |
|---|---|
| `tools/music/stop79.py` | 剧情与尾声。逐小节写出旋律、呼吸、声部交接和到站时间。 / Story melodies, tempo map and coda. |
| `tools/music/nightline.py` | 门厅乐队的铜管、切分低音、短弓和打击乐。 / Title chart and rhythm parts. |
| `tools/music/ensemble.py` | 弱音立式钢琴的击弦、失谐和共振，乐队座次和弦乐转位。 / Felt piano model, seating and voice leading. |
| `tools/music/trailer.py` | 预告片独立总谱与转场。 / Picture arrangement, bowed steel and edit rides. |
| `tools/music/score.py`, `charts.py` | 招募、战斗与结算。 / Table music, results and score entry point. |
| `tools/music/band.py`, `studio.py` | 电钢琴、鼓组、采样器、房间响应及母带。 / Electric instruments, sampler, room and mastering. |
| `tools/music/effects.py`, `accents.py` | 卡牌、场景和机械拟音。 / Cardstock, scenery and machinery. |

`check.py` verifies the decoded sample counts, stereo, loudness, loop seams, separation between cues, alignment of the two accent masters, picture impacts and silence. `decode.mjs` tests both 44.1 and 48 kHz, then plays overlapping shield impacts, stage taps and all twelve passenger windows through the game’s Web Audio graph with networking disabled. A final pass runs 70 consecutive shield contacts over the final battle music with both volume sliders at maximum.

## 录音来源 / Recording credits

本作使用的乐器和拟音录音均来自 [VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e)。录音由 Sam Gossner 和 Simon Dalzell 制作，Elan Hickler / Soundemote 剪辑，依 [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE) 提供。

The score, instrumental parts, synth patches and foley arrangements were written for Midnight Tavern. The sampler builds on the companion project’s audio tools. The pinned manifest in `library.py` covers 588 recordings of brass, strings, woodwinds, harp, percussion and found sounds. It checks each recording against the Git blob hash. The default cache is `.work/music/instruments`. An existing companion cache in `../.work/instruments` is also supported. The 44 accents are generated independently with oscillators, filtered noise and a room model. No spoken or sung recordings are required.
