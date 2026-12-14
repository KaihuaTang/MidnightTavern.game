# 零时酒馆文件夹版 · Midnight Tavern folder edition

完整解压后，双击 `MidnightTavern.html` 即可离线游戏。移动游戏时，请把入口和同级的 `assets` 一起复制。文件夹可以改名，也可以放在带中文或空格的路径下。

Extract the entire folder and open **MidnightTavern.html** in a desktop browser. Keep **assets** beside it when moving the game. The game works directly from disk and on an ordinary static web host. It needs no local server, account or special browser settings.

```text
MidnightTavern/
├── MidnightTavern.html
└── assets/
    ├── art/
    ├── audio/
    ├── fonts/
    ├── exhibit/
    │   ├── MidnightTavern_Manual.pdf
    │   ├── MidnightTavern_Trailer.mp4
    │   ├── alternate.webm
    │   └── …
    ├── licenses/
    ├── game.js
    ├── game.css
    ├── projector.css
    ├── routes.js
    └── checksums.json
```

## 打开与迁移 · Opening and moving the game

- 右上角可切换中英文。也可以在入口网址最后加 `?lang=en` 直接进入英文版。已有查询参数时用 `&lang=en`。
- 原版 PDF 与 MP4 已放在 `assets/exhibit/`。离线时，阅读器与影院中的「打开」按钮会在新标签页中打开原文件，部分浏览器会直接保存。网页部署时按钮可下载原文件。
- 进度由浏览器保管。换电脑、浏览器或文件路径前，在 3.1 版「设置」里选择「保存全部进度」。将下载的 JSON 一起带走，在新位置选择「加载全部进度」。详见[完整迁移说明](transfer.md)和[旧版单局存档说明](archives.md)。
- 若提示资源缺失，请先确认已解压完整文件夹。入口与 `assets` 要来自同一版本。不要单独在压缩包的预览窗口中打开入口。部分损坏的图片也能通过浏览器的格式检查，如需核对每个文件，请使用下方的 `--verify` 校验命令。

Use the language switch or append `?lang=en` to the entry URL. The PDF and MP4 are ready to open in **assets/exhibit**. On disk, the reader and cinema buttons open the originals in a new tab or let the browser save them directly. On a web host the buttons download them.

The game uses the same save format as the embedded edition. Browsers may keep separate storage for different file paths. Before changing computers, paths or browsers, choose **Settings → Save all progress** in 3.1. Bring the JSON to the new location and choose **Load all progress**. See [Moving progress](transfer.md) for details. If the recovery panel appears, extract the entire release again and keep the matching entry page and assets together.

## Resource loading

文件夹和网页入口在进站时显示 25 格灯。每完成一个前台资源的请求就点亮一格，浏览器再解码图片并准备牌桌。进度条统计的是资源件数。其余卡面、音乐、说明书和影片按需读取。

The [arrival display](../../tools/travel/platform.html) advances with each completed startup request. Its 25 segments count the game script, two stylesheets, route list, seven fonts, eight lobby images and six card surfaces. The background and game bundle start early. Once the images are decoded and the scene is ready, the game removes the display. It adds no minimum delay. The [site test](../../tests/pages.mjs) holds one download to check the signal before it lets the player enter.

The small entry page links the compiled game, styles and resource index through relative paths. Only the current shelf, lobby art and interface fonts load at startup. Selecting a hero requests that draft’s artwork. The first sound gesture loads the relevant music and sound effects. The book loads its text, fonts and individual pictures as needed. The film uses native media playback and seeking. The browser selects the MP4 or its WebM alternative.

Directly opened local images can make a canvas unreadable to WebGL or PNG export. Local file reads through `fetch` also fail on some browsers. The exporter preserves affected WebP, MP3 and reader JSON bytes in individual classic scripts such as `assets/art/units/001.webp.js`. The game requests each script by its relative path, checks its key and length, and creates one reusable Blob URL. Ordinary art, WOFF2 fonts, book illustrations, videos and the PDF keep their original formats. No external service participates.

The lobby backdrop, `assets/art/foyer/concourse.webp`, is a regular WebP. The browser can display it directly from a relative path. The recovery panel reports load failures, but a browser may accept a partial image if its header is intact. For a byte-by-byte check, run `--verify` against the release inputs.

The source paths in `assets/checksums.json` correspond to files under `public/`. Each `assets` entry records the original length and SHA-256 plus the stored relative path. The `files` list records the stored length and SHA-256 for each shipped file except the list itself. The programmatic build and verification results include the checksum file too.

## Build and check

Run from `midnight/` with the release `game.js`, `game.css`, `public/` and production publications in place. The tools take a destination directory as an optional argument. The default is `dist/MidnightTavern`.

```sh
node tools/travel.mjs
node tools/travel.mjs --verify
node tests/travel.mjs --bytes-only --compare
node tests/travel.mjs --all-art
```

The first command assembles a fresh directory before replacing a previous generated edition. Keep saves and personal files outside that directory. The second command compares the HTML, scripts, styles, license files and payloads with their inputs. The byte test also decodes each script wrapper. Use `--compare` when `dist/manifest.json` is from the same release to check equality with the embedded edition.

The browser check covers the missing-folder message, both languages, local play, saved-game recovery, all manual pages, playback and seeking. It also serves the same files under a nested loopback URL to check byte ranges and download hashes. Use `--engine=firefox` or `--engine=webkit` to select another installed Playwright engine. The optional `--all-art` pass decodes every WebP. For an individual resource in the folder edition, diagnostics can use `await window.__MIDNIGHT_ASSETS__[key]`.
