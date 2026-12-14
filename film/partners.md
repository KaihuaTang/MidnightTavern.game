# 夜班搭档 / Night Partners

**总设计 汤凯华 / Lead Designer · Kaihua Tang**

末班车就要开了，星图龙还在柜台上。绢羽请橘猫店长搭把手，店长一下子伸出了八只。第 8 到第 16 秒一镜到底，从店长眨眼一直拍到绢羽点亮目镜，触手松开，龙牌飞向镜头。

The last train is leaving and Star Map Dragon is still on the counter. Kinu asks Boss Cat to lend a hand. He offers eight. A single shot from 8 to 16 seconds follows his blink, the catch, Kinu’s signal to let go and the freed card rising into the lens.

## 配乐 / Score

`film/partners-score.wav` · 24.000 s · 48 kHz · 24-bit stereo PCM · 1,152,000 sample frames  
120 BPM · 4/4 · 12 bars · −16.0 LUFS-I · 3.6 LU LRA · −4.1 dBTP

车站的报站声是 D5、A4、E5。Kinu 用短弓和弱音小号接下去，橘猫隔了三小节用拨弦回答。它把 F 换成升 F，把 C 换成 B。片名出现时，两位搭档落在同一个 D 大调和弦上。

The station calls D5, A4, E5. Kinu takes up the tune on fiddle and muted trumpet. Three bars later the cat answers in pizzicato, changing F to F♯ and C to B. The two parts meet on a D6/9 chord at the title.

## 剪辑点 / Edit cues

按 60 fps 计算，每拍 30 帧，每小节 120 帧。画面音效、猫叫和片名闪光声另混。  
At 60 fps each beat spans 30 frames and each bar spans 120. Each frame contains 800 audio samples per channel. The picture mix adds the action sounds, meow and title shimmer.

| 秒 / s | 帧 / Frame | 小节 / Bar | 配乐 / Music |
|---:|---:|---:|---|
| 0 | 0 | 1 | 特写，三声报站铃 / Chime at 0, 0.375 and 0.750 s |
| 2 | 120 | 2 | 目镜落下，机翼随三次短弓重音展开 / Visor descends, wings open on three fiddle accents |
| 4 | 240 | 3 | 绢羽转向柜台，三声应答 / Kinu looks to the counter on the answering phrase |
| 6 | 360 | 4 | 星图龙翻面，竖琴逆向上行 / Star Map Dragon turns, harp climbs against descending fiddle |
| 8 | 480 | 5 | 橘猫回头，弦乐拨奏 / Cat turns, plucked strings take the call |
| 10 | 600 | 6 | 单簧管与木击 / Clarinet and two wood clicks for the blink |
| 12 | 720 | 7 | 触手缠住龙牌，八声部依次进入 / Eight string entries fan out as the coil closes on the dragon |
| 14 | 840 | 8 | 绢羽发出松手信号，鼓组加密 / Kinu signals the release over a double-time backbeat |
| 16 | 960 | 9 | 龙焰，小提琴冲上高音 / Dragon fire, fiddle climbs to D6 |
| 18 | 1080 | 10 | 破盾，鼓花 / Shield break and tom fill |
| 20 | 1200 | 11 | 两位搭档接奏 / Fiddle hands the phrase to pizzicato |
| 22 | 1320 | 12 | 片名、总设计署名，齐奏 / Title chord and lead designer credit |
| 23 | 1380 | 12 | 留给猫叫和闪光 / Room decay under the meow and shimmer |
| 24 | 1440 | — | 结束边界 / End, exclusive |

## 柜台长镜头 / The counter in one take

以下是全片帧号。柜台音效取自游戏事件，用 `tools/music/foyer.py` 在 48 kHz 下重新合成。左声道强调龙牌和吸盘，右声道用绢羽的信号回应。回放检查第一条触手是否从牌后绕到牌前，整圈能否在画面内停留至少半秒。

Frame numbers count from the start of the film. The mix rebuilds the recorded game cues at 48 kHz with `tools/music/foyer.py`. The card and suction cups pull left. Kinu’s receiver answers on the right. Capture checks track the first arm behind the card and back over its face, with the whole loop in frame for at least half a second.

| 帧 / Frame | 画面与声音 / Picture and sound |
|---:|---|
| 634 | 店长打呼噜 / Boss Cat purrs |
| 659 | 猫脸缓缓张开 / His face starts to part |
| 697 | 镜头后退，触手伸出 / Pull out as the arms unfurl |
| 730 | 吸盘搭上星图龙 U-090 / Suction cups catch Star Map Dragon, U-090 |
| 752–852 | 镜头里能看清绕过牌边的整圈触手 / The full loop around the card stays in view |
| 835 | 玩家试着抽牌，触手绷紧 / A tug tightens the coil |
| 844 | 绢羽回应，紧接着目镜亮起 / Kinu’s receiver answers just before the visor lights up |
| 884 | 吸盘剥离，触手收拢 / The cups peel away as the arms fold |
| 908 | 拖起松开的龙牌，切入焰尾战斗回放 / Lift the freed card into the cut to the Firetrail replay |

## 重制 / Render

在 `midnight` 目录下运行。仅在重制配乐时需要本地乐器录音缓存。录音来源见[音乐制作说明](../docs/music.md)。  
Run from `midnight`. Rebuilding the score uses the instrument cache. See the [recording credits](../docs/music.md) for VSCO 2 Community Edition sources.

```sh
OPENBLAS_NUM_THREADS=1 ../.venv/bin/python -B tools/music/partners.py
```

已有配乐和离线游戏时，可直接预览关键帧和试听混音。  
With the score and offline game in place, render proof frames and the monitor mix.

```sh
node tools/partners/record.mjs
OPENBLAS_NUM_THREADS=1 ../.venv/bin/python -B tools/partners/post.py --monitor
```

正式输出为 1080 × 1920、60 fps，含双语画面字幕和独立 SRT。最后一步可单独复查成片。  
The 1080 × 1920 print runs at 60 fps with bilingual captions and a separate SRT. The last command can also check an existing print.

```sh
node tools/partners/record.mjs --final
OPENBLAS_NUM_THREADS=1 ../.venv/bin/python -B tools/partners/post.py
OPENBLAS_NUM_THREADS=1 ../.venv/bin/python -B tools/partners/post.py --verify
```
