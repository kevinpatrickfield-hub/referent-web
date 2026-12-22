# The puck's voice test

The first thing to run when the board arrives. It answers one question: can the puck record a dream and play it back, well enough, on its own.

- **Hold the glass:** it records while you hold, up to 5 minutes. The ring round the edge fills as it goes, and the disc in the middle swells with your voice (the level).
- **Let go:** half a second later it plays it back. The ring empties as it plays. Touch to stop.
- The serial log (USB) says how long it recorded, the loudest sample, any failed reads, and the battery (voltage and percent from the AXP2101) before recording and after playback.

**Flash:** `voice-test-0.1.bin` at offset 0x0, for example `esptool.py --chip esp32s3 write_flash 0x0 voice-test-0.1.bin`.

**How:** the two front microphones (ES7210, MIC1 and MIC2, averaged), the speaker through the ES8311 codec and its NS4150B amplifier on the MX1.25 speaker plug, both set up through Espressif's esp_codec_dev (vendored in `firmware/components/esp_codec_dev`, Apache 2.0) the way Waveshare's own BSP does. The recording is kept in PSRAM as IMA ADPCM, 16 kHz mono, 4 bits a sample: 8 KB a second, 2.4 MB for 5 minutes. Microphone gain 30 dB, speaker volume 75 (`IN_GAIN_DB`, `OUT_VOL` in main.c).

**What only the board can show:** that the codecs come up as configured (built, not yet run), how the voice sounds through this speaker and case, the right gain and volume, and what a recording costs the battery.

The board driver is arrive's (`puck/arrive/firmware/main/board.c`, built with `BOARD_NO_AUDIO`). ESP-IDF 5.4.
