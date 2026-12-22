/* The Waveshare ESP32-S3-Touch-AMOLED-1.75, only what arrive needs.
   Pins and init sequence from Waveshare's own repository (HARDWARE_REFERENCE.md and its ESP-IDF BSP). */
#pragma once
#include <stdint.h>
#include <stdbool.h>
#include "esp_err.h"

#define PIN_LCD_CS 12
#define PIN_LCD_PCLK 38
#define PIN_LCD_D0 4
#define PIN_LCD_D1 5
#define PIN_LCD_D2 6
#define PIN_LCD_D3 7
#define PIN_LCD_RST 39
#define PIN_TP_RST 40
#define PIN_TP_INT 11
#define PIN_I2C_SCL 14
#define PIN_I2C_SDA 15
#define PIN_I2S_MCLK 42
#define PIN_I2S_BCLK 9
#define PIN_I2S_WS 45
#define PIN_I2S_DOUT 8
#define PIN_PA 46
#define PIN_BOOT 0

#define AUDIO_RATE 16000

esp_err_t board_init(void);
void *board_i2c_bus(void);   /* i2c_master_bus_handle_t */

/* display: 466 x 466 grey frame, mapped to warm RGB565 and sent in bands */
void display_push(const uint8_t *grey);
void display_power(bool on);

/* touch: true while a finger is on the glass */
bool touch_down(void);
/* where: the first finger, in screen px (orientation unconfirmed on hardware) */
bool touch_point(int *x, int *y);

/* real-time clock, local time */
typedef struct { int year, month, day, hour, min, sec; } rtc_time_t;
bool rtc_read(rtc_time_t *t);   /* false if the clock was never set or lost power */
void rtc_write(const rtc_time_t *t);

/* audio: 16-bit mono samples at AUDIO_RATE; blocks until written */
void audio_play(const int16_t *mono, int n);
void audio_amp(bool on);
