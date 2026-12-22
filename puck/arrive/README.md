# arrive on the puck · prototype 0.2

referent · arrive running on the puck: the Waveshare ESP32-S3-Touch-AMOLED-1.75 (466 × 466 round AMOLED, touch, speaker). It matches arrive in the iPhone web app (2.93, 3 sits a day): the stone, its dot, the 3, the ring of 21, press and hold, the 3-minute sit with the breath, the bell, and the light that travels the ring on the 3rd sit.

- **See it without the puck:** `sim/index.html` (live at `/puck/arrive/sim/` once this is on main). It runs the same C code as the puck, compiled to WebAssembly.
- **Stills:** `frames/sheet.png`, rendered from the same code (`tools/frames.c`).
- **Flash it:** below.

## How it's built

```
core/       the practice: state, timings, drawing (plain C, no hardware)
firmware/   ESP-IDF 5.4 project: display, touch, clock, bell, storage
sim/        browser simulator (core compiled to arrive.wasm)
tools/      frames.c + sheet.py (stills), build-sim.sh
release/    arrive-puck-0.2.bin, ready to flash at address 0x0
```

Everything the person sees is in `core/arrive.c`, so the puck, the simulator and the stills can't drift apart. The firmware only adds the clock, the finger, the screen, the bell and the flash storage.

## Flashing the puck

### The easy way: from the browser (Chrome or Edge on a computer, nothing to install)

1. Download `release/arrive-puck-0.2.bin` from this folder on GitHub.
2. Plug the puck into the computer with a USB-C data cable.
3. Open **https://espressif.github.io/esptool-js/**, set the baud rate to 921600 and press **Connect**. Pick the port that appears (it may be called "USB JTAG/serial debug unit").
   If nothing appears or it won't connect: unplug, hold the **BOOT** button, plug back in, then let go and try again.
4. Under "Flash Address" put `0x0`, choose the .bin file, and press **Program**. It takes about 20 seconds.
5. Unplug and replug (or press the power button). The stone appears after a second or two.
6. **Set the clock:** open the simulator page in Chrome or Edge, press **set the puck's clock (USB)** and pick the puck's port. It sends your computer's local time. (The puck starts from the time the firmware was built until you do this; the date decides when a new day begins.)

### The developer way: ESP-IDF 5.4

```
# with ESP-IDF 5.4 installed and exported (. ~/esp/esp-idf/export.sh)
cd puck/arrive/firmware
idf.py set-target esp32s3
idf.py build flash monitor
```

Building on your own computer also sets the clock fallback to your local time.

### Test commands

Over USB serial (`idf.py monitor`, or any serial terminal): `status`, `time 2026-12-21 09:30`, `short` (10-second sits), `next` (next day), `sit` (count a sit now), `reset`.
On the puck itself: a short press of **BOOT** turns short sits on and off; holding BOOT for 2 seconds skips to the next day.

## Decisions made for this prototype (each can be changed)

1. **Stack: ESP-IDF 5.4 in plain C, no LVGL.** No earlier puck thread had picked one. arrive is a few circles and one outline, so a tiny anti-aliased drawer is smaller and lets the browser simulator run the very same code. The drivers are written against plain ESP-IDF, so it builds without Espressif's component registry. LVGL is still the right choice once the puck needs text and menus (letters, the "?" pages).
2. **The code lives in referent-web (public).** No personal details are in it. Its simulator can be served by GitHub Pages next to the phone apps.
3. **Matched to the phone app, v0.70:** the same geometry scaled to the round screen (1.1 px per unit, so the ring of 21 sits about 26 px inside the edge), the same timings (6 s slow circle to begin a journey, 3 s to sit, 3-minute sits, the 10-second breath, 4 s fade, the after-sit sequence, the wave on beginning, the 3rd-sit light), the same bell partials, ringing again every 3 s for up to a minute until touched. **The window shows the v0.70 filled dot**, as on the live iPhone link, not the open circle the tester moved to.
4. **Lines are 25% heavier than on iPhone.** The puck's screen is 44 mm across, about 65% of the phone's stone, and the phone's 2-pixel hairlines would be very fine at that size. Easy to undo (`LW` in `core/arrive.c`).
5. **No noticing on the puck.** There's no keyboard. After a sit the screen fades to black, rests there for about 3 seconds where the question would be, then the stone returns and the new sit fills in. A spoken noticing (hold to speak) is the natural next step, since the board has microphones.
6. **No "?" pages and no "first open" gate.** There's no text yet, so a new puck begins with the slow 6-second hold. The corner name is left out too.
7. **No report.** When the 21 days are complete the ring stays full; one slow 6-second hold begins the next journey. Sits and their times are kept, so a report can be added.
8. **The screen sleeps after 30 seconds** of nothing happening (it stays on during a sit and while the bell rings); a touch wakes it, and that touch already counts toward a hold. Deeper sleep for battery life comes after measuring.
9. **The clock** is the board's real-time clock, set from the computer over USB. If it was never set, the puck starts from the time the firmware was built.
10. **3 sits a day (0.2, Dec 22, 2026).** Kevin changed arrive from 7 sits a day to 3, with 3 as the most. The 3 small circles sit at -90 + (i + 0.5) × 120 degrees around the window (upper right, bottom, upper left, filling clockwise), as in the app. **Days already done are kept:** the first time 0.2 starts on a puck that already has a journey, it saves today as `from3` (its own flash key, so the journal format is unchanged). Days before it still needed 7 sits, so full days stay full and days with 3 to 6 sits aren't recounted; a day from before the change still shows its 7 circles. A new puck needs 3 every day.
11. **A sit doesn't survive a power cut** (the phone app's does). The puck rarely restarts, so this waits.
11. **Test controls** are the BOOT button and USB commands, instead of the phone's 15-second hold on "?".

## Not yet checked on real hardware

This compiles cleanly, but no puck has run it yet. The things most likely to need a small fix on first power-up:

- **The display:** the column offset (6) and the init sequence come from Waveshare's BSP; colours could come out swapped.
- **Touch:** the CST9217 read follows Waveshare's library; a hold only needs "finger down or not", so position and mirroring don't matter.
- **The bell:** the codec set-up follows Espressif's ES8311 driver; loudness is a guess (`0x32` volume register in `board.c`).
- **Battery and charging** are left to the board's power chip at its defaults.
