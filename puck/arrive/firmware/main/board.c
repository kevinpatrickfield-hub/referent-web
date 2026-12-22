/* Drivers for the puck, written against plain ESP-IDF 5.4 so the project builds without the
   component registry. Register sequences follow Waveshare's BSP (CO5300 display, CST9217 touch)
   and Espressif's ES8311 driver (Apache-2.0); the PCF85063 clock follows its datasheet. */
#include <string.h>
#include "board.h"
#include "arrive.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"
#include "driver/gpio.h"
#include "driver/spi_master.h"
#include "driver/i2c_master.h"
#include "driver/i2s_std.h"
#include "esp_lcd_panel_io.h"
#include "esp_heap_caps.h"
#include "esp_log.h"

static const char *TAG = "board";

/* ---------------- I2C ---------------- */
static i2c_master_bus_handle_t i2c_bus;
static i2c_master_dev_handle_t dev_touch, dev_rtc, dev_codec;

static i2c_master_dev_handle_t i2c_dev(uint8_t addr)
{
    i2c_device_config_t c = { .dev_addr_length = I2C_ADDR_BIT_LEN_7, .device_address = addr, .scl_speed_hz = 400000 };
    i2c_master_dev_handle_t h = NULL;
    ESP_ERROR_CHECK(i2c_master_bus_add_device(i2c_bus, &c, &h));
    return h;
}
static esp_err_t wr(i2c_master_dev_handle_t d, uint8_t reg, uint8_t v)
{
    uint8_t b[2] = { reg, v };
    return i2c_master_transmit(d, b, 2, 50);
}
static uint8_t rd(i2c_master_dev_handle_t d, uint8_t reg)
{
    uint8_t v = 0;
    i2c_master_transmit_receive(d, &reg, 1, &v, 1, 50);
    return v;
}

/* ---------------- display: CO5300 over QSPI ---------------- */
#define LCD_X_OFF 6           /* the panel's visible columns start at 6 */
#define BAND 16               /* rows per transfer; even, as the CO5300 needs */
static esp_lcd_panel_io_handle_t lcd_io;
static uint16_t *band_buf[2];
static SemaphoreHandle_t band_free;
static uint16_t lut[256];

static bool IRAM_ATTR color_done(esp_lcd_panel_io_handle_t io, esp_lcd_panel_io_event_data_t *e, void *ctx)
{
    BaseType_t w = pdFALSE;
    xSemaphoreGiveFromISR(band_free, &w);
    return w == pdTRUE;
}
static void lcd_cmd(uint8_t cmd, const uint8_t *p, int n)
{
    esp_lcd_panel_io_tx_param(lcd_io, (0x02u << 24) | ((uint32_t)cmd << 8), p, n);
}

static void display_init(void)
{
    spi_bus_config_t bus = {
        .sclk_io_num = PIN_LCD_PCLK, .data0_io_num = PIN_LCD_D0, .data1_io_num = PIN_LCD_D1,
        .data2_io_num = PIN_LCD_D2, .data3_io_num = PIN_LCD_D3,
        .max_transfer_sz = AR_W * BAND * 2 + 16, .flags = SPICOMMON_BUSFLAG_QUAD,
    };
    ESP_ERROR_CHECK(spi_bus_initialize(SPI2_HOST, &bus, SPI_DMA_CH_AUTO));
    esp_lcd_panel_io_spi_config_t io = {
        .cs_gpio_num = PIN_LCD_CS, .dc_gpio_num = -1, .spi_mode = 0, .pclk_hz = 40 * 1000 * 1000,
        .trans_queue_depth = 4, .on_color_trans_done = color_done,
        .lcd_cmd_bits = 32, .lcd_param_bits = 8, .flags = { .quad_mode = 1 },
    };
    ESP_ERROR_CHECK(esp_lcd_new_panel_io_spi((esp_lcd_spi_bus_handle_t)SPI2_HOST, &io, &lcd_io));

    gpio_config_t g = { .pin_bit_mask = 1ULL << PIN_LCD_RST, .mode = GPIO_MODE_OUTPUT };
    gpio_config(&g);
    gpio_set_level(PIN_LCD_RST, 0); vTaskDelay(pdMS_TO_TICKS(10));
    gpio_set_level(PIN_LCD_RST, 1); vTaskDelay(pdMS_TO_TICKS(120));

    /* Waveshare's init sequence for this panel */
    lcd_cmd(0xFE, (uint8_t[]){0x20}, 1);
    lcd_cmd(0x19, (uint8_t[]){0x10}, 1);
    lcd_cmd(0x1C, (uint8_t[]){0xA0}, 1);
    lcd_cmd(0xFE, (uint8_t[]){0x00}, 1);
    lcd_cmd(0xC4, (uint8_t[]){0x80}, 1);
    lcd_cmd(0x3A, (uint8_t[]){0x55}, 1);      /* RGB565 */
    lcd_cmd(0x35, (uint8_t[]){0x00}, 1);
    lcd_cmd(0x53, (uint8_t[]){0x20}, 1);
    lcd_cmd(0x51, (uint8_t[]){0x00}, 1);      /* brightness 0 until the first frame is in */
    lcd_cmd(0x63, (uint8_t[]){0xFF}, 1);
    lcd_cmd(0x2A, (uint8_t[]){0x00, 0x06, 0x01, 0xD7}, 4);
    lcd_cmd(0x2B, (uint8_t[]){0x00, 0x00, 0x01, 0xD1}, 4);
    vTaskDelay(pdMS_TO_TICKS(600));
    lcd_cmd(0x11, NULL, 0);                   /* sleep out */
    vTaskDelay(pdMS_TO_TICKS(600));
    lcd_cmd(0x29, NULL, 0);                   /* display on */

    for (int i = 0; i < 2; i++) band_buf[i] = heap_caps_malloc(AR_W * BAND * 2, MALLOC_CAP_DMA | MALLOC_CAP_INTERNAL);
    band_free = xSemaphoreCreateCounting(2, 2);

    /* grey -> warm white, as the web app's ink #faf9f6, soft #7f7c78, dim #4a4845; byte-swapped for the bus */
    for (int l = 0; l < 256; l++) {
        int r = l, g = (int)(l * .985f + .5f), b = (int)(l * (.93f + .055f * l / 255) + .5f);
        uint16_t c = ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3);
        lut[l] = (c >> 8) | (c << 8);
    }
}

void display_push(const uint8_t *grey)
{
    int k = 0;
    for (int y0 = 0; y0 < AR_H; y0 += BAND) {
        int y1 = y0 + BAND - 1;
        if (y1 > AR_H - 1) y1 = AR_H - 1;
        xSemaphoreTake(band_free, portMAX_DELAY);
        uint16_t *b = band_buf[k];
        const uint8_t *s = grey + y0 * AR_W;
        int n = (y1 - y0 + 1) * AR_W;
        for (int i = 0; i < n; i++) b[i] = lut[s[i]];
        uint8_t ca[4] = { 0, LCD_X_OFF, (LCD_X_OFF + AR_W - 1) >> 8, (LCD_X_OFF + AR_W - 1) & 0xFF };
        uint8_t ra[4] = { y0 >> 8, y0 & 0xFF, y1 >> 8, y1 & 0xFF };
        lcd_cmd(0x2A, ca, 4);
        lcd_cmd(0x2B, ra, 4);
        esp_lcd_panel_io_tx_color(lcd_io, (0x32u << 24) | (0x2C << 8), b, n * 2);
        k ^= 1;
    }
}

void display_power(bool on)
{
    if (on) {
        lcd_cmd(0x29, NULL, 0);
        lcd_cmd(0x51, (uint8_t[]){0xD0}, 1);
    } else {
        lcd_cmd(0x51, (uint8_t[]){0x00}, 1);
        lcd_cmd(0x28, NULL, 0);
    }
}

/* ---------------- touch: CST9217 ---------------- */
static void touch_init(void)
{
    gpio_config_t g = { .pin_bit_mask = 1ULL << PIN_TP_RST, .mode = GPIO_MODE_OUTPUT };
    gpio_config(&g);
    gpio_set_level(PIN_TP_RST, 0); vTaskDelay(pdMS_TO_TICKS(10));
    gpio_set_level(PIN_TP_RST, 1); vTaskDelay(pdMS_TO_TICKS(60));
    dev_touch = i2c_dev(0x5A);
}

/* the first finger's place, from the same report: x from bytes 1 and 3, y from 2 and 3 (as SensorLib's TouchDrvCST92xx) */
bool touch_point(int *x, int *y)
{
    uint8_t cmd[3] = { 0xD0, 0x00, 0xAB }, b[10] = { 0 };
    if (i2c_master_transmit_receive(dev_touch, cmd, 2, b, sizeof b, 20) != ESP_OK) return false;
    i2c_master_transmit(dev_touch, cmd, 3, 20);
    if (b[6] != 0xAB) return false;
    int n = b[5] & 0x7F;
    if (!(n > 0 && n <= 5 && (b[0] & 0x0F) == 0x06)) return false;
    *x = (b[1] << 4) | (b[3] >> 4);
    *y = (b[2] << 4) | (b[3] & 0x0F);
    return true;
}
bool touch_down(void)
{
    /* read the point report at 0xD000, then acknowledge it (as SensorLib's TouchDrvCST92xx) */
    uint8_t cmd[3] = { 0xD0, 0x00, 0xAB }, b[10] = { 0 };
    if (i2c_master_transmit_receive(dev_touch, cmd, 2, b, sizeof b, 20) != ESP_OK) return false;
    i2c_master_transmit(dev_touch, cmd, 3, 20);
    if (b[6] != 0xAB) return false;
    int n = b[5] & 0x7F;
    return n > 0 && n <= 5 && (b[0] & 0x0F) == 0x06;   /* 0x06: finger pressed */
}

/* ---------------- clock: PCF85063 ---------------- */
static int bcd(uint8_t v) { return (v >> 4) * 10 + (v & 0x0F); }
static uint8_t tobcd(int v) { return (uint8_t)(((v / 10) << 4) | (v % 10)); }

bool rtc_read(rtc_time_t *t)
{
    uint8_t reg = 0x04, b[7];
    if (i2c_master_transmit_receive(dev_rtc, &reg, 1, b, 7, 50) != ESP_OK) return false;
    if (b[0] & 0x80) return false;            /* OS flag: the oscillator stopped, time is unknown */
    t->sec = bcd(b[0] & 0x7F); t->min = bcd(b[1] & 0x7F); t->hour = bcd(b[2] & 0x3F);
    t->day = bcd(b[3] & 0x3F); t->month = bcd(b[5] & 0x1F); t->year = 2000 + bcd(b[6]);
    return t->year >= 2024;
}
void rtc_write(const rtc_time_t *t)
{
    uint8_t b[8] = { 0x04, tobcd(t->sec), tobcd(t->min), tobcd(t->hour), tobcd(t->day), 0, tobcd(t->month), tobcd(t->year - 2000) };
    i2c_master_transmit(dev_rtc, b, 8, 50);
}

/* ---------------- audio: ES8311 + I2S + amplifier ---------------- */
static i2s_chan_handle_t i2s_tx;

static void codec_init(void)
{
    dev_codec = i2c_dev(0x18);
    /* reset, power on */
    wr(dev_codec, 0x00, 0x1F); vTaskDelay(pdMS_TO_TICKS(20));
    wr(dev_codec, 0x00, 0x00);
    wr(dev_codec, 0x00, 0x80);
    /* clocks from the MCLK pin, 4.096 MHz = 256 x 16 kHz (Espressif's coefficient table) */
    wr(dev_codec, 0x01, 0x3F);
    wr(dev_codec, 0x06, rd(dev_codec, 0x06) & ~0x20);
    wr(dev_codec, 0x02, rd(dev_codec, 0x02) & 0x07);
    wr(dev_codec, 0x03, 0x10);
    wr(dev_codec, 0x04, 0x10);
    wr(dev_codec, 0x05, 0x00);
    wr(dev_codec, 0x06, (rd(dev_codec, 0x06) & 0xE0) | 0x03);
    wr(dev_codec, 0x07, rd(dev_codec, 0x07) & 0xC0);
    wr(dev_codec, 0x08, 0xFF);
    /* slave, I2S, 16-bit in and out */
    wr(dev_codec, 0x00, rd(dev_codec, 0x00) & 0xBF);
    wr(dev_codec, 0x09, 0x0C);
    wr(dev_codec, 0x0A, 0x0C);
    /* power up the analog side and the DAC */
    wr(dev_codec, 0x0D, 0x01);
    wr(dev_codec, 0x0E, 0x02);
    wr(dev_codec, 0x12, 0x00);
    wr(dev_codec, 0x13, 0x10);
    wr(dev_codec, 0x1C, 0x6A);
    wr(dev_codec, 0x37, 0x08);
    wr(dev_codec, 0x32, 0xD8);                /* volume ~85% */
    wr(dev_codec, 0x31, rd(dev_codec, 0x31) & ~0x60);   /* unmute */
}

static void i2s_init(void)
{
    i2s_chan_config_t cc = I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_0, I2S_ROLE_MASTER);
    cc.auto_clear = true;
    ESP_ERROR_CHECK(i2s_new_channel(&cc, &i2s_tx, NULL));
    i2s_std_config_t sc = {
        .clk_cfg = I2S_STD_CLK_DEFAULT_CONFIG(AUDIO_RATE),
        .slot_cfg = I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO),
        .gpio_cfg = { .mclk = PIN_I2S_MCLK, .bclk = PIN_I2S_BCLK, .ws = PIN_I2S_WS, .dout = PIN_I2S_DOUT, .din = I2S_GPIO_UNUSED },
    };
    sc.clk_cfg.mclk_multiple = I2S_MCLK_MULTIPLE_256;
    ESP_ERROR_CHECK(i2s_channel_init_std_mode(i2s_tx, &sc));
    ESP_ERROR_CHECK(i2s_channel_enable(i2s_tx));
}

void audio_amp(bool on) { gpio_set_level(PIN_PA, on ? 1 : 0); }

void audio_play(const int16_t *mono, int n)
{
    static int16_t st[512];
    while (n > 0) {
        int k = n > 256 ? 256 : n;
        for (int i = 0; i < k; i++) st[2 * i] = st[2 * i + 1] = mono[i];
        size_t w;
        i2s_channel_write(i2s_tx, st, k * 4, &w, portMAX_DELAY);
        mono += k; n -= k;
    }
}

/* the shared I2C bus, for a program that adds its own devices */
void *board_i2c_bus(void) { return i2c_bus; }

/* ---------------- all of it ---------------- */
esp_err_t board_init(void)
{
    i2c_master_bus_config_t bc = {
        .i2c_port = I2C_NUM_0, .sda_io_num = PIN_I2C_SDA, .scl_io_num = PIN_I2C_SCL,
        .clk_source = I2C_CLK_SRC_DEFAULT, .glitch_ignore_cnt = 7, .flags = { .enable_internal_pullup = 1 },
    };
    ESP_ERROR_CHECK(i2c_new_master_bus(&bc, &i2c_bus));
    dev_rtc = i2c_dev(0x51);

    gpio_config_t g = { .pin_bit_mask = (1ULL << PIN_PA), .mode = GPIO_MODE_OUTPUT };
    gpio_config(&g);
    audio_amp(false);
    gpio_config_t bt = { .pin_bit_mask = (1ULL << PIN_BOOT), .mode = GPIO_MODE_INPUT, .pull_up_en = GPIO_PULLUP_ENABLE };
    gpio_config(&bt);

#ifndef BOARD_NO_AUDIO   /* the voice test brings its own audio (both codecs, through esp_codec_dev) */
    i2s_init();          /* MCLK must run before the codec is set up */
    codec_init();
#endif
    touch_init();
    display_init();
    ESP_LOGI(TAG, "board ready");
    return ESP_OK;
}
