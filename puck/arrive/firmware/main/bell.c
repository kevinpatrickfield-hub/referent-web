/* The bell: the web app's three sine partials (392, 784, 1176 Hz), each rising in 15 ms
   and falling away exponentially, drawn once into a buffer and played on request. */
#include <math.h>
#include "board.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_heap_caps.h"

#define BELL_S 4.6f
static int16_t *bell_pcm;
static int bell_n;
static TaskHandle_t bell_task;

static void make_bell(void)
{
    static const float P[3][3] = { { 392, .55f, 1.1f }, { 784, .18f, 1.8f }, { 1176, .08f, 2.6f } };
    bell_n = (int)(BELL_S * AUDIO_RATE);
    bell_pcm = heap_caps_malloc(bell_n * 2, MALLOC_CAP_SPIRAM);
    for (int i = 0; i < bell_n; i++) {
        float t = (float)i / AUDIO_RATE, s = 0;
        for (int k = 0; k < 3; k++) {
            float peak = P[k][1] * .5f, end = 4.5f / P[k][2] * 1.2f, g;
            if (t < .015f) g = peak * t / .015f;
            else if (t < end) g = peak * powf(.0001f / peak, (t - .015f) / (end - .015f));
            else g = 0;
            s += g * sinf(2 * (float)M_PI * P[k][0] * t);
        }
        bell_pcm[i] = (int16_t)(s * 32767 * 1.6f > 32767 ? 32767 : s * 32767 * 1.6f);
    }
}

static void run(void *arg)
{
    for (;;) {
        ulTaskNotifyTake(pdTRUE, portMAX_DELAY);
        audio_amp(true);
        vTaskDelay(pdMS_TO_TICKS(5));
        audio_play(bell_pcm, bell_n);
        audio_amp(false);
    }
}

void bell_init(void)
{
    make_bell();
    xTaskCreatePinnedToCore(run, "bell", 4096, NULL, 6, &bell_task, 0);
}

void bell_ring(void) { if (bell_task) xTaskNotifyGive(bell_task); }
