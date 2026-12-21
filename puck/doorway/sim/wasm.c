/* The browser simulator's side of the core: the same door.c, compiled to WebAssembly. Build: tools/build-sim.sh */
#include "door.h"

void *memset(void *d, int c, unsigned long n) { unsigned char *p = d; while (n--) *p++ = (unsigned char)c; return d; }
void *memcpy(void *d, const void *s, unsigned long n) { unsigned char *p = d; const unsigned char *q = s; while (n--) *p++ = *q++; return d; }

static door_t D;
static uint8_t FB[DG_W * DG_H];

__attribute__((export_name("init"))) void sim_init(uint32_t now, int32_t day, int32_t closed) { door_init(&D, now, day, closed); }
__attribute__((export_name("touch"))) void sim_touch(int down, int x, int y, uint32_t now) { door_touch(&D, down, x, y, now); }
__attribute__((export_name("tick"))) uint32_t sim_tick(uint32_t now, int32_t day) { return door_tick(&D, now, day); }
__attribute__((export_name("render"))) void *sim_render(void) { door_render(&D, FB); return FB; }
__attribute__((export_name("render_at"))) void *sim_render_at(float s) { door_render_at(&D, s, FB); return FB; }
__attribute__((export_name("seq_len"))) float sim_seq_len(void) { return door_seq_len(); }
__attribute__((export_name("busy"))) int sim_busy(void) { return door_busy(&D); }
__attribute__((export_name("closed_day"))) int32_t sim_closed(void) { return D.closed_day; }
__attribute__((export_name("mode"))) int sim_mode(void) { return D.mode; }
__attribute__((export_name("morning"))) void sim_morning(void) { door_test_morning(&D); }
__attribute__((export_name("idle_s"))) void sim_idle(float s) { D.idle_s = s; }
