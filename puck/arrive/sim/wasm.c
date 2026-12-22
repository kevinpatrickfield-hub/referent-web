/* The browser simulator's side of the core: the same arrive.c, compiled to WebAssembly.
   Build: tools/build-sim.sh */
#include "arrive.h"

void *memset(void *d, int c, unsigned long n) { unsigned char *p = d; while (n--) *p++ = (unsigned char)c; return d; }
void *memcpy(void *d, const void *s, unsigned long n) { unsigned char *p = d; const unsigned char *q = s; while (n--) *p++ = *q++; return d; }

static arrive_t A;
static uint8_t FB[AR_W * AR_H];
static ar_journal_t J;

__attribute__((export_name("init"))) void sim_init(int has_saved, uint32_t now, int32_t day, int minute) { arrive_init(&A, has_saved ? &J : 0, now, day, minute); }
__attribute__((export_name("set_from3"))) void sim_from3(int32_t d) { arrive_set_from3(&A, d); }
__attribute__((export_name("journal"))) void *sim_journal(void) { return &A.j; }
__attribute__((export_name("saved"))) void *sim_saved(void) { return &J; }
__attribute__((export_name("journal_size"))) int sim_journal_size(void) { return sizeof(ar_journal_t); }
__attribute__((export_name("touch"))) void sim_touch(int down, uint32_t now) { arrive_touch(&A, down, now); }
__attribute__((export_name("tick"))) uint32_t sim_tick(uint32_t now, int32_t day, int minute) { return arrive_tick(&A, now, day, minute); }
__attribute__((export_name("render"))) void *sim_render(void) { arrive_render(&A, FB); return FB; }
__attribute__((export_name("busy"))) int sim_busy(void) { return arrive_busy(&A); }
__attribute__((export_name("short_sits"))) int sim_short(void) { arrive_test_short(&A); return A.short_sits; }
__attribute__((export_name("next_day"))) void sim_next(void) { arrive_test_next_day(&A); }
__attribute__((export_name("quick_sit"))) void sim_quick(void) { arrive_test_quick_sit(&A); }
__attribute__((export_name("reset"))) void sim_reset(void) { arrive_test_reset(&A); }
