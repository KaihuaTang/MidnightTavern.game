# 零时酒馆 · 夜车魔法书

78 幅法术插画共用夜车的光影和镀金雕纹。近景以宝石、漆器、玻璃和绸缎表现触感。远景里，列车驶过竹林、雪峰和烟火下的湖岸。每幅画的主要动作落在牌面中央，给左上角的星级、右上角的售价和下方的牌名留出空间。

- [一至三星 · 000–029](proof/terminal/incantations/tiers-1-3.webp) 从吧台上的小把戏开始。「点火」的火燕刚飞离火柴头。「合影」里两只猫抢镜，第二张照片还在往下掉。
- [四至六星 · 030–059](proof/terminal/incantations/tiers-4-6.webp) 让画面暗示法术的作用。「前排包厢」只照亮两端座位。「镜面世界」在玻璃两侧各有一座钟楼。
- [狐火祭与衍生牌 · 060–077](proof/terminal/incantations/fair-and-tokens.webp) 祭典十二幅以灯笼、纸饰和描金漆器串起夜市。最后六幅回到近景，金币上睡着一只猫，水泡里藏着风暴中的避风港。

## 输出与校样

在项目根目录执行 `node tools/art/terminal/incantations.mjs`。脚本读取 `src/data/spells.js` 的法术编号，生成 `public/art/spells/000.webp` 至 `077.webp`、校样和[图源及裁切坐标](proof/terminal/incantations/index.json)。编号从 0 起，与资源文件名一致。

[原稿目录](source/terminal/incantations/) 保留内置 image_gen 生成的 39 张 1536 × 1024 双联稿及同名提示词。文件名为左幅的偶数编号，右幅为下一张牌。Sharp 从接缝两侧各去掉 8 像素，按 760 × 1024 原尺寸输出质量 90 的 WebP。插画本身不含牌框和牌名。

[小尺寸校样](proof/terminal/incantations/card-scale.webp) 按 `src/scene/prints.js` 的取景方式近似展示 98 × 112 像素的插画区域，方便检查主体轮廓和相似题材的辨识度。校样省略游戏界面叠印。
