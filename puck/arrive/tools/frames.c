/* Renders still frames of arrive from the same core the puck runs, as PGM files.
   Build: cc -O2 -I../core frames.c ../core/arrive.c -o frames && ./frames OUTDIR */
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "arrive.h"

static arrive_t A;
static uint8_t fb[AR_W * AR_H];
static uint32_t T = 1000;
static int32_t DAY = 9000;
static const char *out;

static void step(uint32_t ms) { for (uint32_t e = 0; e < ms; e += 20) { T += 20; arrive_tick(&A, T, DAY, 600); } }
static void shot(const char *name)
{
    char p[512]; snprintf(p, sizeof p, "%s/%s.pgm", out, name);
    arrive_render(&A, fb);
    FILE *f = fopen(p, "wb"); fprintf(f, "P5\n%d %d\n255\n", AR_W, AR_H); fwrite(fb, 1, sizeof fb, f); fclose(f);
}
static void hold(uint32_t ms) { arrive_touch(&A, 1, T); step(ms); }
static void lift(void) { arrive_touch(&A, 0, T); }

int main(int argc, char **argv)
{
    out = argc > 1 ? argv[1] : ".";
    arrive_init(&A, NULL, T, DAY, 600);
    step(100); shot("01-start");
    hold(3000); shot("02-begin-hold");
    step(3000); lift(); step(2000); shot("03-begin-wave-three");
    step(6000); shot("04-begin-wave-days");
    step(12000); shot("05-journey-day1");
    /* a sit */
    hold(1500); shot("06-hold-half"); step(1520); lift();
    step(1200); shot("07-sit-start");
    step(5000); shot("08-sit-breath-full");
    step(9000); shot("09-sit-breath");
    step(180000 - 15800); shot("10-sit-end-veil");
    step(4000); shot("11-after-black");
    step(4200); shot("12-stone-returns");
    step(4000); shot("13-one-sit");
    /* a few days on, mid-day */
    for (int d = 0; d < 8; d++) { for (int s = 0; s < AR_SITS; s++) { arrive_test_quick_sit(&A); step(12000); } arrive_test_next_day(&A); step(50); }
    arrive_test_quick_sit(&A); step(12000);
    shot("14-day9-one-sit");
    arrive_test_quick_sit(&A); step(12000);
    shot("14b-day9-two-sits");
    arrive_test_quick_sit(&A); step(5200 + 4250 + 1200 + 500 + 1000); shot("15-third-light");
    step(6000); shot("16-day-complete");
    /* the rest of the journey */
    while (!A.j.closed) { arrive_test_next_day(&A); step(50); for (int s = 0; s < AR_SITS; s++) { arrive_test_quick_sit(&A); step(12000); } step(9000); }
    step(10000); shot("17-journey-complete");
    /* a journal saved before the change (Dec 22): days 1-4 had 7, 5, 3 and 7 sits; the change reached the puck on day 5 */
    {
        ar_journal_t j; memset(&j, 0, sizeof j);
        j.magic = AR_MAGIC; j.number = 1; j.start_day = DAY - 4;
        j.count[0] = 7; j.count[1] = 5; j.count[2] = 3; j.count[3] = 7;
        arrive_init(&A, &j, T, DAY, 600); arrive_set_from3(&A, DAY);
        int ok = arrive_need(&A, 0) == 7 && arrive_need(&A, 2) == 7 && arrive_need(&A, 4) == 3;
        arrive_test_quick_sit(&A); step(12000); arrive_test_quick_sit(&A); step(12000);
        shot("18-before-the-change");
        printf("migration check: %s (days 1 and 4 full, 2 and 3 not; today needs %d)\n", ok ? "ok" : "FAILED", arrive_need(&A, 4));
    }
    return 0;
}
