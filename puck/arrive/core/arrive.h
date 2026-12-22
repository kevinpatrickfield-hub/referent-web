/* referent · arrive, the practice itself, with no hardware in it.
   The same file runs on the puck, in the host frame renderer and in the browser simulator.
   It matches arrive in the iPhone web app (2.93): the stone, the dot, the 3, the 21,
   press and hold, the 3-minute sit, the breath, the bell, the 3rd-sit light around the ring.
   Arrive was 7 sits a day until Dec 22, 2026 (Kevin): days before the change (from3) still need 7. */
#pragma once
#include <stdint.h>

#define AR_W 466            /* the puck's round AMOLED, 466 x 466 */
#define AR_H 466
#define AR_DAYS 21
#define AR_SITS 3            /* sits that complete a day, and the most in a day (since Dec 22, 2026) */
#define AR_SITS_OLD 7        /* what a day needed before from3 */
#define AR_SLOTS 7           /* sits kept per day in the journal (unchanged, so saved journals still load) */
#define AR_HOLD_MS 3000     /* a sit begins after a 3 s hold */
#define AR_BEGIN_MS 6000    /* a journey begins after one slow 6 s circle */
#define AR_SIT_MS 180000    /* 3 minutes */
#define AR_SHORT_MS 10000   /* short sits, for testing */

/* grey levels (the web app's ink, soft and dim); the platform maps them to warm RGB */
#define AR_INK 250
#define AR_SOFT 127
#define AR_DIM 73

/* events the platform acts on, returned by arrive_tick */
#define AR_EV_BELL 1        /* ring the bell now */
#define AR_EV_SAVE 2        /* the journal changed: save it */

/* what is kept between power cycles (saved by the platform, e.g. NVS on the puck) */
typedef struct {
    uint32_t magic;         /* AR_MAGIC when valid */
    int32_t start_day;      /* day number the journey began, -1 before a journey */
    int32_t day_off;        /* test: days skipped ahead */
    uint8_t closed;         /* the 21 days are over */
    uint8_t number;         /* journey 1, 2, ... */
    uint8_t count[AR_DAYS]; /* sits per day */
    uint16_t minute[AR_DAYS][AR_SLOTS]; /* minute of the day of each sit, for a future report */
} ar_journal_t;
#define AR_MAGIC 0x61727231u /* "arr1" */

typedef struct { float from, to; uint32_t t0, dur; uint8_t curve; } ar_anim_t;

typedef struct {
    ar_journal_t j;
    /* clock, set by every tick */
    uint32_t now;
    int32_t day;            /* today's day number from the platform (local date) */
    int32_t from3;          /* the first day that needs 3 sits; days before it needed 7 (set by the platform, kept apart from the journal) */
    int minute;             /* minute of the day */
    /* state */
    uint8_t sitting, holding, hold_was_sitting, veiled, hush, hide_one, starting, short_sits;
    uint32_t hold_t0, hold_d, sit_t0, sit_dur, fin_t, close_t, begin_t0;
    float hold_rest;        /* the bold ring when no finger is down: 0 or 1 */
    ar_anim_t hold_fade, fade, veil, win_op, win_col, grow, today_g;
    int grow_i, last_count;
    uint8_t fresh, close_done, phase;
    uint8_t celebrating; uint32_t cel_t0; float cel_d; int cel_day;
    int ring_left; uint32_t ring_next;
    uint32_t events;
    /* the stone outline, drawn once */
    int sx0, sy0, sw, sh;
    uint8_t stone[220 * 290];
} arrive_t;

void arrive_init(arrive_t *a, const ar_journal_t *saved, uint32_t now, int32_t day, int minute);
/* finger down or up anywhere on the screen */
void arrive_touch(arrive_t *a, int down, uint32_t now);
/* advance time; returns AR_EV_* bits */
uint32_t arrive_tick(arrive_t *a, uint32_t now, int32_t day, int minute);
/* draw into a 466 x 466 grey buffer (0 black .. 255 white) */
void arrive_render(arrive_t *a, uint8_t *fb);
/* nonzero while something moves (a sit, a hold, an animation): keep the screen on */
int arrive_busy(const arrive_t *a);

/* test controls (the hidden test menu on the phone) */
void arrive_set_from3(arrive_t *a, int32_t day); /* after arrive_init: the day the 3-a-day change reached this puck */
int arrive_need(const arrive_t *a, int i); /* sits day i of the journey needs: 3, or 7 before from3 */
void arrive_test_short(arrive_t *a);      /* toggle 10-second sits (never saved) */
void arrive_test_next_day(arrive_t *a);
void arrive_test_quick_sit(arrive_t *a);  /* count a sit now, as "complete a sit" */
void arrive_test_reset(arrive_t *a);
