# 零时酒馆 · Midnight Tavern

**制作人 · 总设计　汤凯华**  
**程序、美术、三维与声音实现　GPT-6.3-Astra**  

《零时酒馆》是免费、非商业发布的独立同人游戏。第 79 站与六位来客改编自项目提供的《断环协议》（RINGFALL）及 SCP 基金会世界观。改编的内容包括场景、角色设定、档案、异常现象和断环意象。新作重新绘制卡面、角色和环境，编写了新的规则、故事、界面和代码，另做了三维模型、声音、说明书和宣传片。所有卡面都使用 OpenAI 内置图像生成工具创作。源文件包保留了原始生成图与提示词。作品与 SCP Wiki、其他游戏或其发行方无隶属关系。

《零时酒馆》游戏、说明书和宣传片中的创作及改编内容以[知识共享署名—相同方式共享 3.0 未本地化版](https://creativecommons.org/licenses/by-sa/3.0/deed.zh-hans)分享。转载或改编请保留本说明、作者、原作、来源链接、许可与更改说明。希望大家免费分享。本倡议不限制 CC BY-SA 3.0 允许的商业使用。第三方软件、字体与采样各自保留原有许可。

**Producer & Lead Designer　Kaihua Tang (汤凯华)**  
**Programming, art, 3D and audio　GPT-6.3-Astra**  

Midnight Tavern is a free, noncommercial fan project. Station 79, its broken ring, the idea of archived anomalies and six guests adapt 断环协议 · RINGFALL, a supplied independent SCP fan game. The guests are Yan Shen, The Usher, Glass Hart, Paper Moth, Salt Bride and Mother of Dawn. Their lore, abilities and portrayals have been rewritten for the tavern. The artwork, rules, 3D models, program, score, manual and trailer were made anew. This project has no affiliation with the SCP Wiki or any game studio.

Midnight Tavern and its accompanying publication and trailer, including the adapted fictional world and audiovisual presentation, are released under [Creative Commons Attribution-ShareAlike 3.0 Unported](https://creativecommons.org/licenses/by-sa/3.0/). Retain credits to Midnight Tavern, RINGFALL, the SCP Wiki and its authors. Indicate your changes. The producer encourages free community sharing. CC BY-SA continues to permit commercial reuse under its terms. Third-party components retain their own licenses.

## Influences · 设计灵感

《炉石传说》酒馆战棋的招募节奏、《战锤 40,000》的派系反差、克苏鲁神话与中土奇幻的世界塑造为创作提供灵感。以上名称用来说明设计参考，商标归各自权利人所有。游戏自行创作角色形象、插图和模型。

Design influences include the recruitment rhythm of Hearthstone Battlegrounds, the faction contrasts of Warhammer 40,000, the Cthulhu Mythos and Middle-earth fantasy. References to their names describe influences. Trademarks remain with their owners. Illustrations and models were made for this project.

## Sources and authors

- **RINGFALL · 断环协议**. The supplied project identifies the guests in `src/core/content.js` and illustrates them in `assets/directors/01.webp` and cards 02, 01, 04, 12 and 42. The source's credit notice accompanies this one as `ringfall.md`.
- [About the SCP Foundation](https://scp-wiki.wikidot.com/about-the-scp-foundation) by The Administrator and [Object Classes](https://scp-wiki.wikidot.com/object-classes) by SCP Wiki contributors describe the setting and the classification tradition.
- [Log of Anomalous Items](https://scp-wiki.wikidot.com/log-of-anomalous-items), [Log of Extranormal Events](https://scp-wiki.wikidot.com/log-of-extranormal-events) and [Log of Unexplained Locations](https://scp-wiki.wikidot.com/log-of-unexplained-locations) by SCP Wiki contributors informed the objects and locations.
- [Foundation Iconography](https://scp-wiki.wikidot.com/art:foundation-icons) by Jerden documents the emblem associated with far2 and Aelanna. [Antimemetics Division Hub](https://scp-wiki.wikidot.com/antimemetics-division-hub) by qntm provided context for missing information. See also the [SCP Wiki Licensing Guide](https://scp-wiki.wikidot.com/licensing-guide).
- The remaining cast includes original characters and new interpretations of figures from mythology, folk tradition and old literary works. The illustrations use the built-in OpenAI image generation tool. The pre-cut sheets and generation prompts are supplied in `art/source`.

## Audio, software and type

- Instrument and foley samples from [VS Chamber Orchestra 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e) by Sam Gossner and Simon Dalzell, with editing by Elan Hickler / Soundemote. Samples are dedicated under [CC0 1.0](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/LICENSE).
- Three.js uses the MIT License. Inter, IBM Plex Mono, Anton, Barlow Condensed and Noto Sans CJK SC use the SIL Open Font License 1.1. Fonts are locally subset for offline use. Notices travel with the source in `docs/licenses/` and with the smaller HTML in `assets/licenses/`. The single-file edition embeds them in the element with id `notices`.

