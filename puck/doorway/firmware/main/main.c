/* referent on the puck: dream as the doorway.
   The doorway lives in ../../core/door.c (shared with the browser simulator); this file gives it a clock,
   a finger, a screen and somewhere to keep the day the eye last closed. */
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
#include "door.h"

static const char *TAG = "door";
#define VERSION "puck doorway 0.4 (mockup v0.14)"
#define SLEEP_AFTER_MS 30000      /* at rest, the screen goes dark after 30 s untouched */
#define FRAME_MS 33

static door_t *D;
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
static void clock_init(void)
{
    rtc_time_t t;
    if (rtc_read(&t)) { set_base(&t); return; }
    static const char *mon = "JanFebMarAprMayJunJulAugSepOctNovDec";
    char m[4] = { 0 };
    sscanf(__DATE__, "%3s %d %d", m, &t.day, &t.year);
    t.month = (int)(strstr(mon, m) - mon) / 3 + 1;
    sscanf(__TIME__, "%d:%d:%d", &t.hour, &t.min, &t.sec);
    rtc_write(&t);
    set_base(&t);
    ESP_LOGW(TAG, "clock was not set; using build time. Send 'time YYYY-MM-DD HH:MM' over USB to correct it.");
}

/* ---- the day the eye last closed, kept in flash ---- */
static void closed_save(void)
{
    nvs_handle_t h;
    if (nvs_open("door", NVS_READWRITE, &h) != ESP_OK) return;
    nvs_set_i32(h, "closed", D->closed_day);
    nvs_commit(h);
    nvs_close(h);
}
static int32_t closed_load(void)
{
    nvs_handle_t h;
    int32_t v = -1;
    if (nvs_open("door", NVS_READONLY, &h) != ESP_OK) return -1;
    nvs_get_i32(h, "closed", &v);
    nvs_close(h);
    return v;
}

/* ---- USB serial: time, morning, status ---- */
static void command(char *s)
{
    rtc_time_t t = { 0 };
    if (sscanf(s, "time %d-%d-%d %d:%d", &t.year, &t.month, &t.day, &t.hour, &t.min) == 5) { rtc_write(&t); set_base(&t); printf("time set\n"); }
    else if (!strncmp(s, "morning", 7)) { door_test_morning(D); closed_save(); printf("the eye may open again today\n"); }
    else printf("%s\nmode %d, eye last closed on day %ld, today is day %ld\ncommands: time YYYY-MM-DD HH:MM | morning | status\n",
                VERSION, D->mode, (long)D->closed_day, (long)day_now());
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
/* the BOOT button: a press lets the eye open again today (for testing) */
static void button_poll(uint32_t now)
{
    static uint32_t t0;
    static bool was;
    bool down = gpio_get_level(PIN_BOOT) == 0;
    if (down && !was) t0 = now;
    if (!down && was && now - t0 > 40) { door_test_morning(D); closed_save(); }
    was = down;
}

void app_main(void)
{
    esp_err_t e = nvs_flash_init();
    if (e == ESP_ERR_NVS_NO_FREE_PAGES || e == ESP_ERR_NVS_NEW_VERSION_FOUND) { nvs_flash_erase(); nvs_flash_init(); }
    usb_serial_jtag_driver_config_t uc = USB_SERIAL_JTAG_DRIVER_CONFIG_DEFAULT();
    usb_serial_jtag_driver_install(&uc);

    board_init();
    clock_init();

    D = heap_caps_malloc(sizeof *D, MALLOC_CAP_SPIRAM);
    fb = heap_caps_malloc(DG_W * DG_H, MALLOC_CAP_SPIRAM);
    door_init(D, now_ms(), day_now(), closed_load());
    ESP_LOGI(TAG, "%s ready", VERSION);

    door_render(D, fb);
    display_push(fb);
    display_power(true);

    bool screen = true, was_down = false;
    int lx = DG_W / 2, ly = DG_H / 2;
    uint32_t last_active = now_ms(), slow = 0;
    for (;;) {
        uint32_t t = now_ms();
        int x, y;
        bool down = touch_point(&x, &y);
        if (down) { lx = x; ly = y; }
        if (down != was_down) {
            door_touch(D, down, lx, ly, t);
            was_down = down;
            last_active = t;
        }
        button_poll(t);
        serial_poll();

        if (door_tick(D, t, day_now()) & DG_EV_SAVE) closed_save();
        if (door_busy(D) || down) last_active = t;

        bool want = t - last_active < SLEEP_AFTER_MS;
        if (want) {
            door_render(D, fb);
            display_push(fb);
        }
        if (want != screen) { display_power(want); screen = want; }

        uint32_t used = now_ms() - t;
        if (used > slow) { slow = used; ESP_LOGI(TAG, "slowest frame so far %lu ms (mode %d)", (unsigned long)used, D->mode); }
        vTaskDelay(pdMS_TO_TICKS(want ? (used < FRAME_MS ? FRAME_MS - used : 1) : 50));
    }
}
