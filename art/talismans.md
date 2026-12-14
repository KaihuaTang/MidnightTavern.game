# 零时酒馆 · 八十四枚英雄技能图标

每枚图标从技能名和效果里挑出一个能看清的瞬间。司仪留出的空椅两侧各亮起一团蓝火，代表两名受益的队友。药师把两瓶药水汇成一道浪花。橘猫店长用爪子把一枚金币推回熟客面前，黑哨子和红丝带落在桌上。

## 原画与校样

内置 `image_gen` 生成了 [22 张四联稿和同名提示词](source/terminal/talismans/)。数字文件名为左上角的技能编号，其余三幅按从左至右、从上至下的顺序排列。[重绘稿](source/terminal/talismans/encore.png) 替换了 001、031、050、054。重绘放大两道金箍，提亮椅背与扶手上的火光，移除挡住水流的瓶塞，并把猫爪印改为四枚趾垫。

[000–027](proof/terminal/talismans/0.webp) · [028–055](proof/terminal/talismans/28.webp) · [056–083](proof/terminal/talismans/56.webp) · [30 像素校样，每行十二枚](proof/terminal/talismans/mini.webp)

## 导出

在项目根目录运行 `node tools/art/terminal/talismans.mjs`。脚本按实测接缝从两侧各去除 6 像素，再将非正方形区域的长边缩到短边长度。导出的正方形边长为 581 至 621 像素，文件为 `public/art/powers/000.webp` 至 `083.webp`，WebP 质量为 90。[裁切索引](proof/terminal/talismans/index.json) 中每个 `box` 依次记录原图左边距、上边距、宽度和高度，单位为像素。
