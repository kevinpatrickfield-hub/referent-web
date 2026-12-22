# the doorway on the puck

Dream as the puck's doorway. `index.html` is the mockup, where the design is worked out. The rest of this folder is the same design as firmware for the puck (Waveshare ESP32-S3-Touch-AMOLED-1.75, 466 × 466 round AMOLED).

- **Firmware 0.8** follows mockup v0.20 at its defaults (v0.21, the way of leaving home and the larger pupil, is in the mockup only so far): Kevin's drawn eye, closed all night (white lines on black; in the morning the lid slowly rolls open to uncover the iris, lifting a little more as you go slowly into the black pupil, a thin white rim left round the edge), the long press, the dream told inside the pupil, its words one at a time (tap to keep one), the white rim drawing in to become the point, origin (its lines swelling out across most of the puck, then shrinking as they turn to lock home), the day's resting face (the point with "referent" and "am I dreaming?" round a compass watch that tells neither the time nor north; a 1-second hold at the centre blooms origin back), and the evening as a mirror of the morning (origin draws back into the point, the point opens into the iris and its black pupil with no lid, you go into the pupil to say "am I dreaming?" three times, then back out as the lid and lashes come into view, and the lid closes for the night).
- **See it without the puck:** `sim/` (live at `/puck/doorway/sim/`). It runs the same C code as the puck, compiled to WebAssembly.
- **Stills:** `frames/sheet.png`, rendered from the same code (`tools/frames.c`).
- **Flash it:** `release/door-puck-0.8.bin` at address `0x0`, the same way as arrive (see `../arrive/README.md`, "Flashing the puck"). Set the clock the same way too.

```
core/       door.c: the doorway, its drawing (lines, discs, type, the six signs); glyphs.h and signs.h are generated
firmware/   ESP-IDF 5.4 project; the board driver is arrive's (../arrive/firmware/main/board.c)
sim/        browser simulator (core compiled to door.wasm)
tools/      gen-glyphs.py (Outfit Regular from fonts/Outfit.ttf, SIL Open Font License), gen-signs.js (home/signs.js), frames.c, build-sim.sh
release/    door-puck-0.8.bin
```

## Decisions

- **One drawing, three places.** Everything on screen is in `core/door.c`, ported line for line from the mockup. Frames from the C code differ from the mockup's by less than one grey level on average; the type is Outfit Regular in both (fonts/Outfit.ttf, SIL Open Font License).
- **The type** is rendered once to bitmaps (`tools/gen-glyphs.py`), four sizes, ASCII and the apostrophe. The six signs are rendered from `home/signs.js` the same way.
- **The eye opens once a day.** The day it last closed is kept in flash; it opens again from the next date. The BOOT button, or `morning` over USB, lets it open again today (for testing).
- **The dream's words** are a sample sentence: the puck has no speech to text yet. The speaking sign moves on its own rather than following a voice.
- **Touch:** only the distance from the centre matters (the long press is at the centre), so the touch panel's orientation, unconfirmed on hardware, can't get in the way.
- **Sleep:** at night and at the day's resting face, the screen goes dark after 30 seconds untouched; a touch wakes it (at the resting face, the same touch blooms origin). In the day, origin folds back to the resting face after 20 seconds.
- **Untested on hardware.** It compiles clean for ESP-IDF 5.4. Over USB it logs the slowest frame so far; the white crossing fills the whole screen and is the heaviest moment.
