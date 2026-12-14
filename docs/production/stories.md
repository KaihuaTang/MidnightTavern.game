# 零时酒馆 · 雨夜来信

## 开场

雨落在天台上。钟楼敲到第七下，吧台上的黑猫忽然睁开金色的眼睛。

白发姑娘推开门，数了数走进来的客人。

「八位，正好。城里刚丢了一个小时，咱们慢慢坐。」

Rain on the roof. At the seventh stroke of midnight, the black cat on the bar opens two gold eyes.

The woman with white hair holds the door and counts the guests as they step inside.

“Eight of you. Just right. The city’s gone and lost an hour, so take your time.”

## 散场

最后一盏灯照见了回家的路。走到楼下，你摸到口袋里多了一封信。信封上的字是你自己写的。

「寄给天台那位。」

The last lamp lights your way home. Downstairs you find a letter in your pocket. You know the handwriting. It’s yours.

“To the one on the roof.”

## 图鉴里的故事

每张卡可以单独读。以下是几条留给翻图鉴的人的线索。

- **天台那位**　送信鸽 u1 拆了信。影子猫 u198 衔着一封信先行，纸蛾 h33 合拢双翼，酒馆老板 u239 终于收到了信。
- **第 79 站**　零号乘客 h63 刷过闸机。纸蛾 u192 飞出车站，无名档案 u210 缺了一页。收容专家 u213 手里的玻璃罐里还有人。等沈雁 h30 合上卷宗，读者可以猜猜那页纸去过哪儿。
- **猫的账本**　雨巷猫 u5 终于拦到了夜班司机 h53 的车。地精行长 h47 算不清的那笔钱，黑猫店长 h68 已经处理好了。看看黑猫之爪 s20 的签名。
- **归途**　摆渡人 u57 唯一的来回票惊动了哈迪斯 h14。发条鼠 u24 的脚步声只有时钟巨像 u46 听清了。寻宝獾 u11 挖出的饼干盒，灵媒 u62 知道是谁留下的。

## 维护

开场和散场留作文字底稿。2.0 版共 492 则双语故事，涵盖 330 张随从（含 18 张召唤物）、84 位英雄和 78 张法术（含 12 张夜市限定法术和 6 张衍生法术）。普通与金色随从共用一则故事。

[lore.js](../../src/data/lore.js) 按卡种和编号提供 `lore[kind][id]`，每项依次为简体中文、英文。[lateLore.js](../../src/data/lateLore.js) 的条目追加到原有数组末尾，对应随从 u252–u329 和英雄 h72–h83。原有召唤物 u240–u251 保留原编号。

在 midnight 目录执行 `node --test tests/lore.test.mjs` 检查编号、条数、重复文本和长度。重排卡名时同步重排故事，并人工复核同名角色，如纸蛾和司仪。
