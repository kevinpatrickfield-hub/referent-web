/* Small, dependency-free maths so the core builds the same for the puck (ESP-IDF),
   the host frame renderer and the browser simulator (WebAssembly, no libc). */
#pragma once

#define PM_PI 3.14159265358979f

static inline float pm_clamp(float x, float a, float b) { return x < a ? a : (x > b ? b : x); }
static inline float pm_min(float a, float b) { return a < b ? a : b; }
static inline float pm_max(float a, float b) { return a > b ? a : b; }
static inline float pm_abs(float x) { return x < 0 ? -x : x; }
static inline float pm_sqrt(float x) { return __builtin_sqrtf(x); }

/* sine, accurate to ~1e-6 over any range we use */
static inline float pm_sin(float x)
{
    const float tp = 2.0f * PM_PI;
    x -= tp * (float)(int)(x / tp);
    if (x > PM_PI) x -= tp;
    if (x < -PM_PI) x += tp;
    if (x > PM_PI / 2) x = PM_PI - x;
    else if (x < -PM_PI / 2) x = -PM_PI - x;
    float x2 = x * x;
    return x * (1 - x2 / 6 * (1 - x2 / 20 * (1 - x2 / 42 * (1 - x2 / 72 * (1 - x2 / 110)))));
}
static inline float pm_cos(float x) { return pm_sin(x + PM_PI / 2); }

/* atan2, error ~1e-5 rad */
static inline float pm_atan2(float y, float x)
{
    float ax = pm_abs(x), ay = pm_abs(y);
    if (ax == 0 && ay == 0) return 0;
    float z = ax > ay ? ay / ax : ax / ay, z2 = z * z;
    float r = z * (0.9998660f + z2 * (-0.3302995f + z2 * (0.1801410f + z2 * (-0.0851330f + z2 * 0.0208351f))));
    if (ay > ax) r = PM_PI / 2 - r;
    if (x < 0) r = PM_PI - r;
    return y < 0 ? -r : r;
}

/* CSS cubic-bezier(x1,y1,x2,y2) timing function */
static inline float pm_cubic(float x1, float y1, float x2, float y2, float x)
{
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    float t = x;
    for (int i = 0; i < 8; i++) {
        float u = 1 - t;
        float bx = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t - x;
        float dx = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2);
        if (pm_abs(dx) < 1e-5f) break;
        t = pm_clamp(t - bx / dx, 0, 1);
    }
    float u = 1 - t;
    return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
}
static inline float pm_ease(float x) { return pm_cubic(.25f, .1f, .25f, 1, x); }        /* CSS ease */
static inline float pm_ease_io(float x) { return pm_cubic(.42f, 0, .58f, 1, x); }      /* ease-in-out */
static inline float pm_ease_out(float x) { return pm_cubic(0, 0, .58f, 1, x); }       /* ease-out */
static inline float pm_ease_grow(float x) { return pm_cubic(.3f, .6f, .3f, 1, x); }   /* the web app's grow curve */
