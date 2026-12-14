# The card thief

The counter uses ten original stereo cues in `public/audio/foyer.mp3`. The game includes the 7.64 second reel with the other startup audio. A first audible gesture decodes it on demand. No new audio context or music cache entry is needed.

## Timing

Each cue follows an animation event. A slow approach leaves more time between events. In a quick pass the split starts about 270 ms into the purr, the arms move at 850 ms and the card catches at 1,750 ms. The low breath carries across the split. The split widens in stereo as increasingly large suction cups peel apart. During the catch, two passes around the card end in a damped contact. Kinu's latch opens 185 ms after her servo starts. The retreat ends with the cat's original flutter.

Call `new LobbySound(app)` once, use `cue(key, intensity, pan)` at each event and call `stop()` on leaving the lobby. The default gain is 1. The stereo pan range is −1 to 1. The shared effects bus applies player preferences. The lobby drops pending cues on exit or when the tab becomes hidden. `FOLEY` in `src/foyer/foley.js` lists each offset, length and minimum replay interval in seconds.

## Reproduction and checks

From the game directory with the production Python packages installed, run `python tools/music/foyer.py`. This synthesizes the cues from seeded noise and resonators using the same room model as the station effects. It verifies the timing table, encodes at 256 kb/s and checks the decoded audio for stereo width, transients, peak level, padding and agreement with the master.

Run `node tests/foley.mjs` with Playwright Chromium installed. It checks the embedded reel and effects routing offline at both 44.1 and 48 kHz, including muted interactions, interrupted decoding, repeat suppression and hiding during playback.

## Film

Use the uncompressed samples directly in the picture mix. The helper returns a stereo floating point array at 48 kHz by default. The first value in each tuple is the onset in seconds. The following values are the key, gain and pan. Apply any music balance and final limiting after summing the stems.

```python
from tools.music.foyer import render

effects = render([
    (0,    'purr',   1, .32),
    (.27,  'part',   1, .31),
    (.85,  'unfurl', 1, .25),
    (1.75, 'snare',  1, .10),
    (2.39, 'strain', 1, .05),
    (2.61, 'guard',  1, .25),
    (2.89, 'fold',   1, .20),
    (3.86, 'foil',   1,-.10),
    (4.47, 'ticket', 1,-.40),
    (4.86, 'tick',   1,-.26),
], seconds=5.1)
```
