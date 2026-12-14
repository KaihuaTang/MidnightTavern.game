# 零时酒馆 · 木版、发条与炭笔

共 82 幅随从画，含 10 幅衍生物。野兽 000–023、240–244 采用江户套色木版风格，机械 024–047、245–246 模拟旧搪瓷发条玩具的微距摄影，亡灵 048–071、247–249 模拟黑纸炭笔、刮线与薄荷色磷光。

由内置 ImageGen 按卡名、特性和故事生成 41 张双联画。原始 PNG 和每次使用的完整提示词 TXT 保存在 `art/source/terminal/engravers/`。文件名依次给出左右画的编号。244–245 与 246–247 各含两种媒材。

在项目根目录运行 `node tools/art/terminal/engravers.mjs` 可从原图重新切出 `public/art/units/NNN.webp`。每幅保留 763 × 1024 原始像素，去掉接缝两侧各 5 像素，WebP 质量 90。裁切坐标按左上角横纵坐标、宽、高记录于 `art/proof/terminal/engravers/index.json`，源图路径相对 `art/source/`。同目录的 `beasts.webp`、`machines.webp`、`undead.webp` 为带编号校样。
