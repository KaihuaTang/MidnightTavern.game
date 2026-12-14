# Opening the offline game on Linux

**3.1 首选文件夹版。** 完整解压后打开 `MidnightTavern.html`，将同级的 `assets/` 留在原处。读本、PDF、影片、音乐和卡图会按需载入。更换位置前，请在「设置 → 保存全部进度」导出一份 JSON。

Use the [folder edition](travel.md) on Linux. The small HTML and its adjacent assets work directly from disk, including the interactive book and cinema. `node tests/travel.mjs --engine=webkit` tests the folder and a nested website path. The [backup guide](transfer.md) covers moving saves. For the collection launcher, keep the entire DoubleFeature folder together.

## Embedded edition benchmarks from 3.0

The following measurements document the **earlier 3.0 single-file release**. Its 714.10 MiB HTML and the two original video sizes below are historical. In 3.1 the full single-file edition remains an optional local build. For the current film and game hashes, use the [capture report](../verification/game-capture.json). Select Light graphics or disable reflections to reduce the cost of rendering on older hardware.

### Loading a large file

The lobby, its models and the first cards come first in the document. Once the lobby is visible you can choose a hero. The game will wait for the relevant part of the file before opening the board, book or cinema. A player can use these options while offline, including the MP4 and PDF download buttons.

In synthetic offline tests, doubling the HTML size from 128 to 256 MiB raised WPE load time from 4.9 to 18.9 seconds. The delay persisted without Playwright. Moving the lobby earlier in the file let scripts run sooner, but WPE deferred animation frames and timers until nearly the end of loading. The browser tests allow 340 seconds for WebKit navigation and reload while keeping normal interaction timeouts. WPE is the Linux port used for this test. Safari and iOS were not tested.

In file-only tests of the 714.10 MiB release, the launcher became interactive in about 2.1 seconds in Chromium 160 and 2.4 seconds in Firefox 162. WPE WebKit 27.2 took 222 seconds with two local tabs loading the game in separate browser processes. These figures describe one Linux machine under test load. All three engines opened the manual, played and sought within the film, and exported matching MP4 and PDF files. The film may finish loading after the lobby opens.

### Why two video streams

The movie starts with H.264 and AAC if the local player supports them. The original 218,820,901-byte MP4 is always available from the film overlay. On browsers without that decoder, a separate VP9 and Opus version renders the same frames and stereo mix. The game never downloads a codec.

Linux WPE 27.2 had trouble seeking within a local WebM Blob. A data URL allowed seeking, but a test with URLs padded from 36 to 102 MiB showed that 60 MiB played and 72 MiB was refused. The final VP9 track uses two passes over the original 2560 × 1440 PNG sequence to fit the 96-second film into 45,037,406 bytes, about 57.3 MiB after base64 encoding. The frame size stays at 1920 × 1080. The alternative track passed seeks to 25.7, 11.65, 50.88, 80.06 and 94.5 seconds and reached the last frame. The primary MP4 is unchanged.

`node tests/press.mjs --engine=webkit` opens the final HTML in an empty folder and checks playback, seeking, book navigation, language switching and downloaded bytes.

### Keeping the movie separate from the lobby

We measured the same 96-second MP4 in a plain video player and in the lobby on the same Linux host. The first test reported all 2,880 frames presented. The original lobby overlay dropped 339 frames during one run with software graphics. Playback covered the lobby but the compositor still had to handle its moving layers.

The [screen stylesheet](../../tools/book/projector.css) makes the projector opaque, hides the other layers while it is present and lets the video paint separately. The changes apply only during a screening. Closing the film restores the lobby automatically. A repeat of this comparison showed zero dropped frames. These figures illustrate the issue on the test system. They do not predict performance on other hardware.

Run `node tests/projection.mjs` for a full screening at normal speed and the transition into the draft. Run `node tests/press.mjs` to cover Kinu, Boss Cat, the card flip and a new match after the projector closes. For local development, the HTTP server reads only the requested ranges when the browser seeks in a video. The `tests/server.mjs` check uses an ephemeral loopback port and exercises both video streams and the book.

