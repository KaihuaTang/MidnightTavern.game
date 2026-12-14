# Build Midnight Tavern 3.1 · 构建与发行

游戏仓库根目录应同时包含 `package.json`、`src/` 和 `public/`。使用 Node.js 22，先运行 `npm ci`。`npm run dev` 在本机 4188 端口启动开发版。只想离线玩，请直接打开完整仓库中的 `dist/MidnightTavern/MidnightTavern.html`，并保留旁边的 `assets/`。从独立源码包解压后请先构建。

## The player

Run the following from the directory that contains `package.json`. Use Node.js 22 and npm. The supplied game art, fonts, sound, reader, PDF and films are ready to use. The normal build needs no Python, image generation service or recording tools.

```sh
npm ci
npm run portable -- --keep-fonts
node tools/travel.mjs --verify
npm test
npm run dev
```

Visit [localhost:4188](http://localhost:4188/) during development. The server compiles into memory. Stop it with Ctrl+C when finished. The deployable build in `dist/MidnightTavern/` runs on static hosting and directly from disk. Copy the whole directory. See [folder layout](travel.md) for the WebGL-safe wrappers used when a browser restricts local reads.

### Optional embedded edition

```sh
npm run build -- --full --keep-fonts
node tests/release.mjs --bytes-only
node tests/travel.mjs --compare --bytes-only
```

This also creates `dist/MidnightTavern.html`, a large, self-contained copy of the game and its publications. `dist/manifest.json` records its digest and a second digest of the game with the publications removed. `dist/travel-manifest.json` records the small edition’s separate files. The two HTML sizes differ. Both editions use the same game, art, audio, PDF and video bytes. The folder build preserves the embedded edition if it already exists.

## Player checks

```sh
npx playwright install chromium
npm run verify
node tests/travel.mjs --compare --all-art
node tests/transfer.mjs dist/MidnightTavern/MidnightTavern.html chromium
node tests/conductor.mjs
node tests/conductor.mjs dist/MidnightTavern/MidnightTavern.html --webgl
node tests/home-touch.mjs
node tests/gilt.mjs dist/MidnightTavern/MidnightTavern.html --webgl
node tests/whole-match.mjs dist/MidnightTavern/MidnightTavern.html --webgl
node tests/press.mjs
node tests/projection.mjs
node tests/server.mjs
node tests/play-the-turn.mjs --low
```

Run the full build before this suite. Chromium must have WebGL 2 enabled for the 3D checks. The small-edition tests also serve the folder under a nested URL, exercise the missing-assets screen, open the reader, seek the film and recover local progress. [Save migration](transfer.md) describes what moves with a JSON backup. Allow enough disk space for temporary copies.

```sh
npx playwright install firefox webkit
node tests/travel.mjs --engine=firefox
node tests/travel.mjs --engine=webkit
entry=dist/MidnightTavern/MidnightTavern.html
node tests/transfer.mjs "$entry" chromium --relay
node tests/transfer.mjs "$entry" firefox --receive=chromium
node tests/transfer.mjs "$entry" webkit --receive=firefox
node tests/transfer.mjs "$entry" chromium --receive=webkit
```

The last four commands carry one downloaded JSON file through all three browser engines and back. After each import, confirmation and reload, the test compares every field in the re-exported payload. It uses synthetic game profiles in temporary browser contexts. Only the test files in `.work/transfers/` are shared between commands.

Linux machines may need Playwright’s system libraries. The [WebKit notes](webkit.md) cover media codecs and the long startup of older embedded builds.

## Recreate the publications

影片和说明书使用真实游戏画面。先生成不含读本和影片的游戏，固定此次制作使用的源码和素材，再依次渲染、混音、校验并完整打包。更改游戏源码或资源后，需要重新录制关联画面。只制作离线游戏时可以跳过本节。

The production environment used Python 3.12 in an activated virtual environment, Chromium via Playwright, Poppler utilities, and the Debian Noto CJK regular and bold collections. Install the production packages with `python -m pip install -r requirements-production.txt`. If the in-game Chinese text has changed, omit `--keep-fonts` on the first core build to regenerate the subsets. The final build must reuse those subsets. FFmpeg must include H.264, AAC, VP9, Opus and libvmaf for the complete media workflow. Use a working directory with 35 GB or more of available space.

### Source and match preparation

```sh
npm run build -- --core-only --keep-fonts
node tools/cinema/sessions.mjs --write
node tools/seat/build.mjs
node tools/seat/report.mjs --write
node tools/art/conductor.mjs --check
```

Six matches are simulated from fixed seeds. The computer operates all eight seats. The exported replay files and the six playable turn studies come from the same games. Each study checks three ways to spend the turn. Omitting `--write` on the two report commands compares the results to the supplied reference files.

### Book, posters and films

```sh
node tools/book/shoot.mjs
node tools/book/make.mjs
node tools/cinema/posters.mjs
node tools/cinema/record.mjs --final
node tools/cinema/continuity.mjs
python tools/cinema/mix.py
python tools/cinema/encode.py
python tools/cinema/verify.py
python tools/cinema/quality.py
python tools/cinema/alternate.py
node tools/partners/record.mjs --final
python tools/partners/post.py
node tools/counter/record.mjs --final
python tools/counter/post.py
```

The main camera writes **2,880 frames at 2560 × 1440**. The edit has 46 shots. The recorder resumes at shot boundaries. Its `--scenes=0-21` and `--scenes=22-45` options split the work. A shared game hash and per-shot instructions protect continuity. An old edit in `tools/cinema/edits/` records the camera development process. The portrait camera makes a second set of **1,440 frames at 1080 × 1920**. Rendering can take hours on a software graphics stack.

The [uncut counter demonstration](../verification/counter.json) replays mouse movements and three button presses through the browser for **1,200 frames at 1920 × 1080**. It keeps the in-game camera, the interface, the title music and the sounds triggered by the player. For a quick rehearsal run `node tools/counter/record.mjs` and `python tools/counter/post.py --proof`.

All three movies have original music, stereo effects and bilingual subtitles. The main MP4 uses a two-pass encode. The [frame comparison](../verification/trailer-quality.json) measures the result against each corresponding capture resized to 1080p. The alternative VP9 stream is encoded from the same full-resolution frames. A re-render can produce different bytes on a different graphics stack.

### GitHub gallery

```sh
node tools/book/shoot.mjs --lang=en desk spark merge route intro tiger
node tools/book/shoot.mjs --lang=zh desk spark merge route intro tiger
node tools/community.mjs
python tools/cinema/teaser.py
```

The [README](../../README.md) and [简体中文](../../README.zh-CN.md) share the gameplay excerpt. The stills have localized UI. The gallery reads real game artwork and checks the capture logs before making the card atlas and venue illustrations.

### Assemble and check the release

```sh
node tools/book/exhibit.mjs
npm run build -- --full --keep-fonts
node tools/cinema/report.mjs
node tools/art/audit.mjs --offline --reencode > docs/verification/art-audit.json
node tools/pages.mjs
node tools/pages.mjs --verify
node tests/pages.mjs
python tools/distribute.py --verify-source
```

The [site assembler](../../tools/pages.mjs) stages plain files under `.work/pages/`. It creates a root `index.html` for GitHub Pages and preserves `MidnightTavern.html` for the offline download. It does not use GitHub credentials or contact a remote. The published `gh-pages` branch contains this directory at its root. Once deployed, `node tests/pages.mjs --deployed` repeats the browser checks against the public URL. The main branch carries the full source, original artwork and the complete playable folder.

The [packager](../../tools/distribute.py) produces `dist/MidnightTavern_Player.zip`, `dist/MidnightTavern_Source.zip` and `dist/SHA256SUMS.txt`. The source ZIP leaves out duplicate generated game files. The verification step extracts it into a fresh directory and rebuilds both editions, comparing their bytes. With a populated npm cache use `--verify-source --offline`. On a system with GNU coreutils check the resulting inventory with `(cd dist && sha256sum --quiet -c SHA256SUMS.txt)`.

Production notes describe earlier design studies as well as the current release. Consult the built-in Cards and Guide, [engine](../../src/logic/) and [tests](../../tests/) for current rules. See [licensing and credits](../../LICENSE) before redistributing the project.
