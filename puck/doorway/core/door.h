/* referent on the puck: dream as the doorway (the doorway mockup, puck/doorway/index.html, v0.9 defaults),
   with no hardware in it. The same file runs on the puck, in the host frame renderer and in the browser simulator.
   Night: the point with "referent" and "am I dreaming?" round a compass watch that tells neither time nor north.
   A long press at the centre (3 s quiet, then a ring round the edge over 4 s) opens the eye, you go in through the
   pupil to tell the dream, its words pass one at a time (a tap keeps one), the white comes down to the point and
   origin grows from it. Through the day origin folds back into the resting face; a touch blooms it back.
   A long press at night draws origin into the point: "am I dreaming?", said 3 times; a touch, and the eye closes. */
#pragma once
#include <stdint.h>

#define DG_W 466
#define DG_H 466

/* grey levels; the platform maps them to warm RGB */
#define DG_INK 250
#define DG_GREY 136

#define DG_EV_SAVE 1        /* closed_day changed: keep it */

enum { DG_NIGHT, DG_WAKE, DG_DREAM, DG_WORDS, DG_OUT, DG_DAY, DG_FOLD, DG_REST, DG_BLOOM, DG_DUSK, DG_INTENT, DG_CLOSE, DG_MODES };

typedef struct {
    int mode;
    uint32_t base;          /* ms of the first tick */
    float now, t0, idle;    /* seconds */
    float h;                /* the long press, seconds held at the centre */
    int down, centre, tap;
    uint16_t kept;          /* the dream's words kept, one bit each */
    int32_t day, closed_day;/* the eye closed on closed_day; it opens again from the next day */
    uint32_t events;
    float idle_s;           /* untouched this long in the day, origin folds back to the resting face */
    /* a stroke is drawn into this mask, then laid on the screen once (so its overlaps don't double) */
    int mx0, my0, mx1, my1;
    uint8_t mask[DG_W * DG_H];
} door_t;

void door_init(door_t *d, uint32_t now_ms, int32_t day, int32_t closed_day);
/* finger down or up, at screen x, y */
void door_touch(door_t *d, int down, int x, int y, uint32_t now_ms);
/* advance time; returns DG_EV_* bits */
uint32_t door_tick(door_t *d, uint32_t now_ms, int32_t day);
/* draw into a 466 x 466 grey buffer */
void door_render(door_t *d, uint8_t *fb);
/* nonzero while something moves or waits on a touch: keep the screen on */
int door_busy(const door_t *d);
/* test: let the eye open again today */
void door_test_morning(door_t *d);

/* for frames: the whole day as one sequence, as the mockup's __at(seconds) */
float door_seq_len(void);
void door_render_at(door_t *d, float s, uint8_t *fb);
