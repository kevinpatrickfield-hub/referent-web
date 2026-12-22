/* The puck's voice test: the first thing to run when the board arrives.
   Hold the glass: it records while you hold (up to 5 minutes), and the ring fills round the edge as it goes,
   the disc in the middle swelling with your voice. Let go: it plays it back, the ring emptying as it plays.
   Touch during playback to stop. No words on screen; the serial log says what happened.
   Silences (0.2): it plays back with the silences trimmed, leaving about half a second between phrases;
   a tap (under 0.4 s) at rest plays the same recording again the other way (whole, then trimmed, and so on).
   While playing, the disc is white when trimmed and grey when whole. The log says how soon playback began after letting go.

   Audio: the two front microphones through the ES7210, the speaker through the ES8311 and its NS4150B amplifier,
   both driven by Espressif's esp_codec_dev (vendored in components/, Apache 2.0), set up as Waveshare's own BSP does.
   The recording is kept in PSRAM as IMA ADPCM, 16 kHz mono, 4 bits a sample: 8 KB a second, 2.4 MB for 5 minutes. */
#include <string.h>
#include <math.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "esp_heap_caps.h"
#include "driver/i2s_std.h"
#include "driver/i2c_master.h"
#include "esp_codec_dev.h"
#include "esp_codec_dev_defaults.h"
#include "board.h"

#define VERSION "puck voice test 0.2"
#define RATE 16000
#define MAX_S (5 * 60)
#define FRAME 320                      /* 20 ms */
#define IN_GAIN_DB 30.0f
#define OUT_VOL 75
static const char *TAG = "voice";

/* ---------------- IMA ADPCM, 4 bits a sample ---------------- */
static const int16_t STEP[89] = { 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143,
    157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499,
    2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623,
    27086, 29794, 32767 };
static const int8_t IDX[16] = { -1, -1, -1, -1, 2, 4, 6, 8, -1, -1, -1, -1, 2, 4, 6, 8 };
typedef struct { int pred, idx; } adpcm_t;
static int clampi(int v, int lo, int hi) { return v < lo ? lo : v > hi ? hi : v; }
static uint8_t adpcm_enc(adpcm_t *s, int x)
{
    int step = STEP[s->idx], d = x - s->pred, code = 0;
    if (d < 0) { code = 8; d = -d; }
    int dq = step >> 3;
    if (d >= step) { code |= 4; d -= step; dq += step; }
    if (d >= step >> 1) { code |= 2; d -= step >> 1; dq += step >> 1; }
    if (d >= step >> 2) { code |= 1; dq += step >> 2; }
    s->pred = clampi(s->pred + (code & 8 ? -dq : dq), -32768, 32767);
    s->idx = clampi(s->idx + IDX[code], 0, 88);
    return code;
}
static int adpcm_dec(adpcm_t *s, uint8_t code)
{
    int step = STEP[s->idx], dq = step >> 3;
    if (code & 4) dq += step;
    if (code & 2) dq += step >> 1;
    if (code & 1) dq += step >> 2;
    s->pred = clampi(s->pred + (code & 8 ? -dq : dq), -32768, 32767);
    s->idx = clampi(s->idx + IDX[code], 0, 88);
    return s->pred;
}

/* ---------------- audio ---------------- */
static esp_codec_dev_handle_t spk, mic;
#define NFR (MAX_S * RATE / FRAME)
static uint8_t *RECS[2], *ENGS[2];      /* two takes, so a tap can replay the last one: ADPCM (two samples a byte), and each 20 ms frame's level (dBFS + 100) */
static int nrecs[2], cur;
static uint8_t *REC, *ENG;
static volatile int n_rec;              /* samples recorded */
static volatile int trim = 1;           /* play back with the silences trimmed */
static volatile int64_t t_let_go;       /* when the finger came off, to time the start of playback */
#define TAP_US 400000
#define GAP_FR 13                       /* silence kept from each pause beyond the 120 ms hold either side: with it, about half a second between phrases */
#define HANG_FR 6                       /* speech is extended 120 ms either side, so word edges aren't clipped */
static volatile int n_play, n_total;    /* frames played, of how many */
static volatile float level;            /* 0..1, smoothed, for the screen */
enum { IDLE, RECORDING, PLAYING };
static volatile int state = IDLE;
static volatile int stop_req;

static void audio_init(void)
{
    i2c_master_bus_handle_t bus = (i2c_master_bus_handle_t)board_i2c_bus();
    i2s_chan_handle_t tx, rx;
    i2s_chan_config_t cc = I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_0, I2S_ROLE_MASTER);
    cc.auto_clear = true;
    ESP_ERROR_CHECK(i2s_new_channel(&cc, &tx, &rx));
    i2s_std_config_t sc = {
        .clk_cfg = I2S_STD_CLK_DEFAULT_CONFIG(RATE),
        .slot_cfg = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO),
        .gpio_cfg = { .mclk = PIN_I2S_MCLK, .bclk = PIN_I2S_BCLK, .ws = PIN_I2S_WS, .dout = PIN_I2S_DOUT, .din = 10 },
    };
    sc.clk_cfg.mclk_multiple = I2S_MCLK_MULTIPLE_256;
    ESP_ERROR_CHECK(i2s_channel_init_std_mode(tx, &sc));
    ESP_ERROR_CHECK(i2s_channel_init_std_mode(rx, &sc));
    ESP_ERROR_CHECK(i2s_channel_enable(tx));
    ESP_ERROR_CHECK(i2s_channel_enable(rx));
    audio_codec_i2s_cfg_t ic = { .port = I2S_NUM_0, .rx_handle = rx, .tx_handle = tx };
    const audio_codec_data_if_t *data = audio_codec_new_i2s_data(&ic);
    const audio_codec_gpio_if_t *gpio = audio_codec_new_gpio();

    audio_codec_i2c_cfg_t c1 = { .port = I2C_NUM_0, .addr = ES8311_CODEC_DEFAULT_ADDR, .bus_handle = bus };
    es8311_codec_cfg_t e8 = {
        .ctrl_if = audio_codec_new_i2c_ctrl(&c1), .gpio_if = gpio, .codec_mode = ESP_CODEC_DEV_WORK_MODE_DAC,
        .pa_pin = PIN_PA, .pa_reverted = false, .master_mode = false, .use_mclk = true,
        .hw_gain = { .pa_voltage = 5.0, .codec_dac_voltage = 3.3 },
    };
    esp_codec_dev_cfg_t d1 = { .dev_type = ESP_CODEC_DEV_TYPE_OUT, .codec_if = es8311_codec_new(&e8), .data_if = data };
    spk = esp_codec_dev_new(&d1);

    audio_codec_i2c_cfg_t c2 = { .port = I2C_NUM_0, .addr = ES7210_CODEC_DEFAULT_ADDR, .bus_handle = bus };
    es7210_codec_cfg_t e7 = { .ctrl_if = audio_codec_new_i2c_ctrl(&c2) };   /* MIC1 and MIC2, the two front microphones */
    esp_codec_dev_cfg_t d2 = { .dev_type = ESP_CODEC_DEV_TYPE_IN, .codec_if = es7210_codec_new(&e7), .data_if = data };
    mic = esp_codec_dev_new(&d2);

    esp_codec_dev_sample_info_t fs = { .sample_rate = RATE, .channel = 2, .bits_per_sample = 16 };
    ESP_ERROR_CHECK(esp_codec_dev_open(spk, &fs));
    ESP_ERROR_CHECK(esp_codec_dev_open(mic, &fs));
    esp_codec_dev_set_in_gain(mic, IN_GAIN_DB);
    esp_codec_dev_set_out_vol(spk, OUT_VOL);
    ESP_LOGI(TAG, "audio ready: ES7210 in (%.0f dB), ES8311 out (vol %d), %d Hz", IN_GAIN_DB, OUT_VOL, RATE);
}

static float dbfs(const int16_t *m, int n)
{
    double a = 0;
    for (int i = 0; i < n; i++) a += (double)m[i] * m[i];
    return 10 * log10f((float)(a / n) + 1) - 90.3f;
}
static float rms01(const int16_t *m, int n) { return fminf(1, fmaxf(0, (dbfs(m, n) + 60) / 54)); }   /* -60..-6 dBFS */

/* which frames to play when trimming: speech is anything 9 dB above the room's own quiet (its 15th-percentile level),
   held 120 ms either side; of each silence only the first and last quarter second are kept, with the hold either side, phrases stay about half a second apart */
static uint8_t KEEP[NFR];
static int plan_trim(int nfr)
{
    int hist[101] = { 0 }, floor = 0, acc = 0;
    for (int i = 0; i < nfr; i++) hist[ENG[i] > 100 ? 100 : ENG[i]]++;
    for (int v = 0; v <= 100; v++) { acc += hist[v]; if (acc >= nfr * 15 / 100) { floor = v; break; } }
    int thr = floor + 9;
    for (int i = 0; i < nfr; i++) KEEP[i] = 0;
    for (int i = 0; i < nfr; i++)
        if (ENG[i] >= thr) for (int j = i - HANG_FR; j <= i + HANG_FR; j++) if (j >= 0 && j < nfr) KEEP[j] = 1;
    int kept = 0;
    for (int i = 0; i < nfr;) {
        if (KEEP[i]) { kept++; i++; continue; }
        int j = i; while (j < nfr && !KEEP[j]) j++;
        int len = j - i, lead = i == 0, tail = j == nfr;
        for (int k = 0; k < len; k++) {
            int keep = lead ? k >= len - GAP_FR / 2 : tail ? k < GAP_FR / 2 : (k < GAP_FR / 2 || k >= len - GAP_FR / 2);
            if (keep) { KEEP[i + k] = 1; kept++; }
        }
        i = j;
    }
    ESP_LOGI(TAG, "trim: quiet at %d dBFS, speech above %d dBFS; %.1f s of %.1f s kept", floor - 100, thr - 100, kept * FRAME / (float)RATE, nfr * FRAME / (float)RATE);
    return kept;
}

static void audio_task(void *arg)
{
    static int16_t st[FRAME * 2], mono[FRAME];
    for (;;) {
        if (state == RECORDING) {
            adpcm_t s = { 0, 0 };
            int peak = 0, drops = 0;
            int64_t t0 = esp_timer_get_time();
            int prev = cur; cur ^= 1; REC = RECS[cur]; ENG = ENGS[cur];
            n_rec = 0;
            while (!stop_req && n_rec + FRAME <= MAX_S * RATE) {
                if (esp_codec_dev_read(mic, st, sizeof st) != ESP_CODEC_DEV_OK) { drops++; continue; }
                for (int i = 0; i < FRAME; i++) { int v = (st[2 * i] + st[2 * i + 1]) / 2; mono[i] = v; if (abs(v) > peak) peak = abs(v); }
                for (int i = 0; i < FRAME; i += 2) REC[(n_rec + i) / 2] = adpcm_enc(&s, mono[i]) | adpcm_enc(&s, mono[i + 1]) << 4;
                float db = dbfs(mono, FRAME);
                ENG[n_rec / FRAME] = (uint8_t)clampi((int)lrintf(db + 100), 0, 255);
                n_rec += FRAME;
                level += (fminf(1, fmaxf(0, (db + 60) / 54)) - level) * .35f;
            }
            if (esp_timer_get_time() - t0 < TAP_US && nrecs[prev] > 0) {   /* a tap, not a hold: play the last take again, the other way */
                cur = prev; REC = RECS[cur]; ENG = ENGS[cur]; n_rec = nrecs[cur]; trim ^= 1;
                ESP_LOGI(TAG, "a tap: the last take again, %s", trim ? "trimmed" : "whole");
                stop_req = 0; state = PLAYING; continue;
            }
            nrecs[cur] = n_rec; trim = 1;
            float secs = n_rec / (float)RATE;
            ESP_LOGI(TAG, "recorded %.1f s in %.1f s (%d bytes, peak %d of 32767, %d failed reads)", secs,
                     (esp_timer_get_time() - t0) / 1e6, n_rec / 2, peak, drops);
            stop_req = 0;
            state = PLAYING;
        } else if (state == PLAYING) {
            adpcm_t s = { 0, 0 };
            int nfr = n_rec / FRAME, kept = trim ? plan_trim(nfr) : nfr, done = 0, first = 1;
            n_play = 0; n_total = kept;
            for (int f = 0; f < nfr && !stop_req; f++) {
                for (int i = 0; i < FRAME; i++) { int n = f * FRAME + i; uint8_t b = REC[n / 2]; mono[i] = adpcm_dec(&s, n & 1 ? b >> 4 : b & 15); }   /* every frame is decoded, to keep the ADPCM state */
                if (trim && !KEEP[f]) continue;
                for (int i = 0; i < FRAME; i++) st[2 * i] = st[2 * i + 1] = mono[i];
                esp_codec_dev_write(spk, st, sizeof st);
                if (first) { first = 0; ESP_LOGI(TAG, "playback (%s) began %.0f ms after letting go", trim ? "trimmed" : "whole", (esp_timer_get_time() - t_let_go) / 1e3); }
                n_play = ++done;
                level += (rms01(mono, FRAME) - level) * .35f;
            }
            ESP_LOGI(TAG, "played %.1f s (%s)%s", done * FRAME / (float)RATE, trim ? "trimmed" : "whole", stop_req ? ", stopped by a touch" : "");
            stop_req = 0;
            state = IDLE;
        } else {
            level *= .9f;
            vTaskDelay(pdMS_TO_TICKS(20));
        }
    }
}

/* ---------------- the battery, from the AXP2101: before and after, to see what a recording costs ---------------- */
static i2c_master_dev_handle_t pmu;
static void pmu_init(void)
{
    i2c_device_config_t c = { .dev_addr_length = I2C_ADDR_BIT_LEN_7, .device_address = 0x34, .scl_speed_hz = 400000 };
    if (i2c_master_bus_add_device((i2c_master_bus_handle_t)board_i2c_bus(), &c, &pmu) != ESP_OK) { pmu = NULL; return; }
    uint8_t w[2] = { 0x30, 0 }, r = 0;
    if (i2c_master_transmit_receive(pmu, w, 1, &r, 1, 50) == ESP_OK) { w[1] = r | 0x01; i2c_master_transmit(pmu, w, 2, 50); }   /* battery voltage ADC on */
}
static int pmu_rd(uint8_t reg) { uint8_t r = 0; return pmu && i2c_master_transmit_receive(pmu, &reg, 1, &r, 1, 50) == ESP_OK ? r : -1; }
static void battery_log(const char *when)
{
    int h = pmu_rd(0x34), l = pmu_rd(0x35), pc = pmu_rd(0xA4);
    if (h < 0 || l < 0) { ESP_LOGW(TAG, "battery %s: no answer from the AXP2101", when); return; }
    ESP_LOGI(TAG, "battery %s: %d mV, %d%%", when, ((h & 0x3F) << 8) | l, pc);
}

/* ---------------- the screen ---------------- */
#define N 466
#define C 233.f
static uint8_t *FB;
static inline void blend(uint8_t *p, float v, float a) { if (a <= 0) return; if (a > 1) a = 1; *p = (uint8_t)(*p + (v - *p) * a + .5f); }
static void disc(float r, float v)
{
    int y0 = (int)(C - r - 2), y1 = (int)(C + r + 2);
    for (int y = y0; y < y1; y++)
        for (int x = y0; x < y1; x++) {
            float dx = x + .5f - C, dy = y + .5f - C, d = sqrtf(dx * dx + dy * dy);
            blend(&FB[y * N + x], v, r - d + .5f);
        }
}
/* the ring round the edge: a faint full circle, and the part done in white, clockwise from the top */
static void ring(float r, float w, float frac)
{
    int y0 = (int)(C - r - w), y1 = (int)(C + r + w + 1);
    if (y0 < 0) y0 = 0;
    if (y1 > N) y1 = N;
    for (int y = y0; y < y1; y++)
        for (int x = y0; x < y1; x++) {
            float dx = x + .5f - C, dy = y + .5f - C, d = sqrtf(dx * dx + dy * dy);
            float cov = fminf(1, fmaxf(0, w / 2 - fabsf(d - r) + .5f));
            if (cov <= 0) continue;
            float a = atan2f(dx, -dy); if (a < 0) a += 2 * (float)M_PI;
            blend(&FB[y * N + x], a / (2 * (float)M_PI) <= frac ? 245 : 40, cov);
        }
}
static void draw(void)
{
    memset(FB, 0, N * N);
    float lv = level;
    if (state == RECORDING) { ring(220, 6, n_rec / (float)(MAX_S * RATE)); disc(8 + 70 * lv, 245); }
    else if (state == PLAYING) { ring(220, 6, n_total ? 1 - n_play / (float)n_total : 0); disc(8 + 70 * lv, trim ? 245 : 140); }
    else disc(8, 245);                                  /* at rest: the point */
}

void app_main(void)
{
    ESP_LOGI(TAG, VERSION);
    board_init();
    pmu_init();
    battery_log("at start");
    for (int i = 0; i < 2; i++) { RECS[i] = heap_caps_malloc(MAX_S * RATE / 2, MALLOC_CAP_SPIRAM); ENGS[i] = heap_caps_malloc(NFR, MALLOC_CAP_SPIRAM); }
    REC = RECS[0]; ENG = ENGS[0];
    FB = heap_caps_malloc(N * N, MALLOC_CAP_SPIRAM);
    if (!RECS[0] || !RECS[1] || !ENGS[0] || !ENGS[1] || !FB) { ESP_LOGE(TAG, "no PSRAM for the recording"); return; }
    audio_init();
    xTaskCreatePinnedToCore(audio_task, "audio", 8192, NULL, 10, NULL, 1);
    int was = 0;
    for (;;) {
        int down = touch_down();
        if (down && !was) {
            if (state == IDLE) { battery_log("before recording"); state = RECORDING; ESP_LOGI(TAG, "recording: hold, and speak"); }
            else if (state == PLAYING) stop_req = 1;
        }
        if (!down && was && state == RECORDING) { t_let_go = esp_timer_get_time(); stop_req = 1; }
        static int last = IDLE;
        if (state == IDLE && last == PLAYING) battery_log("after playback");
        last = state;
        was = down;
        draw();
        display_push(FB);
        vTaskDelay(pdMS_TO_TICKS(15));
    }
}
