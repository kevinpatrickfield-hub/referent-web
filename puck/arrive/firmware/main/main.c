/* referent · arrive on the puck.
   The practice lives in ../../core/arrive.c (shared with the browser simulator); this file
   gives it a clock, a finger, a screen, a bell and somewhere to keep the journey. */
#include <stdio.h>
#include <string.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_timer.h"
#include "esp_log.h"
#include "esp_heap_caps.h"
#include "nvs_flash.h"
#include "nvs.h"
#include "driver/gpio.h"
#include "driver/usb_serial_jtag.h"
#include "board.h"
#include "bell.h"
#include "arrive.h"

static const char *TAG = "arrive";
#define VERSION "puck 0.2 (arrive 3 a day, app 2.93)"
#define SLEEP_AFTER_MS 30000      /* the screen goes dark after 30 s of nothing happening */
#define FRAME_MS 33

static arrive_t *A;
static uint8_t *fb;

/* ---- time: local wall clock from the RTC, carried forward by the CPU timer ---- */
static int64_t base_s, base_us;

static int64_t days_from_civil(int y, int m, int d)   /* days since 2000-01-01 */
{
    y -= m <= 2;
    int64_t era = (y >= 0 ? y : y - 399) / 400;
    int yoe = y - era * 400, doy = (153 * (m + (m > 2 ? -3 : 9)) + 2) / 5 + d - 1;
    int doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    return era * 146097 + doe - 719468 - 10957;
}
static void set_base(const rtc_time_t *t)
{
    base_s = days_from_civil(t->year, t->month, t->day) * 86400 + t->hour * 3600 + t->min * 60 + t->sec;
    base_us = esp_timer_get_time();
}
static int64_t now_s(void) { return base_s + (esp_timer_get_time() - base_us) / 1000000; }
static uint32_t now_ms(void) { return (uint32_t)(esp_timer_get_time() / 1000); }
static int32_t day_now(void) { return (int32_t)(now_s() / 86400); }
static int minute_now(void) { return (int)((now_s() % 86400) / 60); }

static void clock_init(void)
{
    rtc_time_t t;
    if (rtc_read(&t)) { set_base(&t); ESP_LOGI(TAG, "clock %04d-%02d-%02d %02d:%02d", t.year, t.month, t.day, t.hour, t.min); return; }
    /* never set: start from the moment this firmware was built (the computer's local time) */
    static const char *mon = "JanFebMarAprMayJunJulAugSepOctNovDec";
    char m[4] = { 0 };
    sscanf(__DATE__, "%3s %d %d", m, &t.day, &t.year);
    t.month = (int)(strstr(mon, m) - mon) / 3 + 1;
    sscanf(__TIME__, "%d:%d:%d", &t.hour, &t.min, &t.sec);
    rtc_write(&t);
    set_base(&t);
    ESP_LOGW(TAG, "clock was not set; using build time. Send 'time YYYY-MM-DD HH:MM' over USB to correct it.");
}

/* ---- the journal, kept in flash ---- */
static void journal_save(void)
{
    nvs_handle_t h;
    if (nvs_open("arrive", NVS_READWRITE, &h) != ESP_OK) return;
    nvs_set_blob(h, "j", &A->j, sizeof A->j);
    nvs_commit(h);
    nvs_close(h);
}
static bool journal_load(ar_journal_t *j)
{
    nvs_handle_t h;
    size_t n = sizeof *j;
    if (nvs_open("arrive", NVS_READONLY, &h) != ESP_OK) return false;
    esp_err_t e = nvs_get_blob(h, "j", j, &n);
    nvs_close(h);
    return e == ESP_OK && n == sizeof *j && j->magic == AR_MAGIC;
}

/* the first day that needs 3 sits, kept apart from the journal so saved journals load unchanged.
   A puck that already had a journal gets today (its earlier days still needed 7); a new puck gets 0 (every day needs 3). */
static int32_t from3_load(bool had_journal, int32_t today)
{
    nvs_handle_t h;
    int32_t v = 0;
    if (nvs_open("arrive", NVS_READWRITE, &h) != ESP_OK) return had_journal ? today : 0;
    if (nvs_get_i32(h, "from3", &v) != ESP_OK) {
        v = had_journal ? today : 0;
        nvs_set_i32(h, "from3", v); nvs_commit(h);
    }
    nvs_close(h);
    return v;
}

/* ---- test commands over USB serial: time, short, next, sit, reset, status ---- */
static void command(char *s)
{
    rtc_time_t t = { 0 };
    if (sscanf(s, "time %d-%d-%d %d:%d", &t.year, &t.month, &t.day, &t.hour, &t.min) == 5) {
        rtc_write(&t); set_base(&t); printf("time set\n");
    } else if (!strncmp(s, "short", 5)) { arrive_test_short(A); printf("short sits %s\n", A->short_sits ? "on (10 s)" : "off"); }
    else if (!strncmp(s, "next", 4)) { arrive_test_next_day(A); printf("next day\n"); }
    else if (!strncmp(s, "sit", 3)) { arrive_test_quick_sit(A); printf("a sit counted\n"); }
    else if (!strncmp(s, "reset", 5)) { arrive_test_reset(A); printf("journey reset\n"); }
    else {
        int d = A->j.start_day < 0 ? -1 : (int)(day_now() + A->j.day_off - A->j.start_day);
        printf("%s\njourney %d, %s, day %d, today %d of %d sits, short sits %s\ncommands: time YYYY-MM-DD HH:MM | short | next | sit | reset | status\n",
               VERSION, A->j.number, A->j.start_day < 0 ? "not begun" : (A->j.closed ? "complete" : "under way"),
               d + 1, d >= 0 && d < AR_DAYS ? A->j.count[d] : 0, arrive_need(A, d < 0 ? 0 : d), A->short_sits ? "on" : "off");
    }
}
static void serial_poll(void)
{
    static char line[64];
    static int n;
    uint8_t c;
    while (usb_serial_jtag_read_bytes(&c, 1, 0) == 1) {
        if (c == '\r' || c == '\n') { line[n] = 0; if (n) command(line); n = 0; }
        else if (n < (int)sizeof line - 1) line[n++] = (char)c;
    }
}

/* ---- the BOOT button: a press toggles short sits, a 2 s press skips to the next day ---- */
static void button_poll(uint32_t now)
{
    static uint32_t t0;
    static bool was;
    bool down = gpio_get_level(PIN_BOOT) == 0;
    if (down && !was) t0 = now;
    if (!down && was) {
        if (now - t0 > 2000) arrive_test_next_day(A);
        else if (now - t0 > 40) arrive_test_short(A);
    }
    was = down;
}

void app_main(void)
{
    esp_err_t e = nvs_flash_init();
    if (e == ESP_ERR_NVS_NO_FREE_PAGES || e == ESP_ERR_NVS_NEW_VERSION_FOUND) { nvs_flash_erase(); nvs_flash_init(); }

    usb_serial_jtag_driver_config_t uc = USB_SERIAL_JTAG_DRIVER_CONFIG_DEFAULT();
    usb_serial_jtag_driver_install(&uc);

    board_init();
    bell_init();
    clock_init();

    A = heap_caps_malloc(sizeof *A, MALLOC_CAP_SPIRAM);
    fb = heap_caps_malloc(AR_W * AR_H, MALLOC_CAP_SPIRAM);
    ar_journal_t j;
    bool had = journal_load(&j);
    arrive_init(A, had ? &j : NULL, now_ms(), day_now(), minute_now());
    arrive_set_from3(A, from3_load(had, day_now() + A->j.day_off));
    ESP_LOGI(TAG, "%s ready", VERSION);

    arrive_render(A, fb);
    display_push(fb);
    display_power(true);

    bool screen = true, was_down = false;
    uint32_t last_active = now_ms();
    for (;;) {
        uint32_t t = now_ms();
        bool down = touch_down();
        if (down != was_down) {
            arrive_touch(A, down, t);
            was_down = down;
            last_active = t;
        }
        button_poll(t);
        serial_poll();

        uint32_t ev = arrive_tick(A, t, day_now(), minute_now());
        if (ev & AR_EV_BELL) bell_ring();
        if (ev & AR_EV_SAVE) journal_save();
        if (arrive_busy(A) || down) last_active = t;

        bool want = t - last_active < SLEEP_AFTER_MS;
        if (want) {
            arrive_render(A, fb);
            display_push(fb);
        }
        if (want != screen) { display_power(want); screen = want; }

        uint32_t used = now_ms() - t;
        vTaskDelay(pdMS_TO_TICKS(want ? (used < FRAME_MS ? FRAME_MS - used : 1) : 50));
    }
}
