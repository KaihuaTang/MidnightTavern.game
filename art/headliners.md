# 零时酒馆 · 八十四位英雄

每幅肖像取自角色小传、技能或与第 79 站有关的一幕。雅典娜望向远方，肩上的猫头鹰盯着提问的人。司仪把手搭在一把空椅背上。橘猫店长披着制服，用白爪按住车票，票下露出几条细小的触腕。

原画使用内置 `image_gen` 生成，以厚涂油画模拟明暗和笔触。030–035 沿用《断环协议》的人物设定，重新构图。068 以 [大厅里的橘猫](source/terminal/host/captain.png) 作角色参考，保留绿眼睛、白胸毛、红丝带和黑哨子。

## 复现与检查

在项目根目录运行 `node tools/art/terminal/headliners.mjs`。脚本读取 [43 张双联稿与同名提示词](source/terminal/headliners/)，从接缝两侧各裁掉 8 像素。每张牌以 760 × 1024 的原始裁切尺寸导出到 `public/art/heroes/000.webp` 至 `083.webp`，WebP 质量为 90。

通常以偶数编号命名的双联稿包含该英雄和下一位英雄。缩图检查后，042 霜翼巨龙改为侧面近景，046 黑羽天使改为夕阳下回望。两幅重绘稿在 [42-alt.png](source/terminal/headliners/42-alt.png) 左右两侧，043 和 047 仍用原稿右半幅。[索引](proof/terminal/headliners/index.json) 中的 box 依次记录原图的左边距、上边距、宽度和高度，单位为像素。

[方形与横幅校样](proof/terminal/headliners/small.webp) 从左至右每行七人，按编号递增，每位英雄各有 48 × 48 和 112 × 56 两种取景。[取景表](../src/data/focal.js) 的数组下标为英雄编号，值为纵向 object-position 百分比。横向一律居中。

[000–017](proof/terminal/headliners/0.webp) · [018–035](proof/terminal/headliners/18.webp) · [036–053](proof/terminal/headliners/36.webp) · [054–071](proof/terminal/headliners/54.webp) · [072–083](proof/terminal/headliners/72.webp)
