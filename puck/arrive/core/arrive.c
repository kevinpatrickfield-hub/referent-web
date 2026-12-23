/* referent · arrive on the puck: the practice, drawn into a grey buffer.
   Every size and timing below comes from index.html (v0.70) in referent-web; the comments say where. */
#include "arrive.h"
#include "pmath.h"

/* ---- geometry: the web app's units (viewBox -200..200) scaled to the 466 px screen ---- */
#define S 1.1f                      /* px per web unit: the ring of days sits ~26 px inside the round edge */
#define LW 1.25f                    /* lines a little heavier than on iPhone: the puck is 44 mm across */
#define CX 233.0f
#define CY 233.0f
static const float SWu = 178, Ku = 178.0f / 700;          /* SW, k */
#define OX (-SWu / 2)
#define OY (-950 * Ku / 2)
#define WXu (OX + 350 * Ku)
#define WYu (OY + 370 * Ku)
#define WRu (128 * Ku)
#define DOTRu (WRu * .63f)          /* arrive's mark: a dot where the window ring was (v0.70) */
#define RINGu 174.0f
#define DOTu 6.2f
#define PX(u) (CX + (u) * S)
#define PY(u) (CY + (u) * S)

static float day_ang(float i) { return -PM_PI / 2 + (i + .5f) * 2 * PM_PI / AR_DAYS; }

/* ---- small animation helper: CSS transitions ---- */
enum { C_EASE, C_LIN, C_GROW, C_OUT };
static float curve(int c, float x)
{
    switch (c) {
    case C_LIN: return x;
    case C_GROW: return pm_ease_grow(x);
    case C_OUT: return pm_ease_out(x);
    default: return pm_ease(x);
    }
}
static float av(const ar_anim_t *an, uint32_t now)
{
    if (!an->dur || (int32_t)(now - an->t0) >= (int32_t)an->dur) return an->to;
    if ((int32_t)(now - an->t0) < 0) return an->from;
    float x = (float)(now - an->t0) / an->dur;
    return an->from + (an->to - an->from) * curve(an->curve, x);
}
static void aset(ar_anim_t *an, float to, uint32_t now, uint32_t dur, int c)
{
    if (an->to == to && av(an, now) == to) return;
    an->from = av(an, now); an->to = to; an->t0 = now; an->dur = dur; an->curve = c;
}
static void ajump(ar_anim_t *an, float v) { an->from = an->to = v; an->dur = 0; }
static int adone(const ar_anim_t *an, uint32_t now) { return !an->dur || (int32_t)(now - an->t0) >= (int32_t)an->dur; }

/* ---- the journal ---- */
static int32_t today(const arrive_t *a) { return a->day + a->j.day_off; }
static int day_idx(const arrive_t *a) { return a->j.start_day < 0 ? 0 : (int)(today(a) - a->j.start_day); }
static int count_at(const arrive_t *a, int i) { return (a->j.start_day < 0 || i < 0 || i >= AR_DAYS) ? 0 : a->j.count[i]; }
static int count_today(const arrive_t *a) { return count_at(a, day_idx(a)); }
static int shown_at(const arrive_t *a, int i) { return count_at(a, i) - (a->hide_one && i == day_idx(a) ? 1 : 0); }
static int shown_today(const arrive_t *a) { return shown_at(a, day_idx(a)); }
static int started(const arrive_t *a) { return a->j.start_day >= 0; }
int arrive_need(const arrive_t *a, int i) { return a->j.start_day >= 0 && a->j.start_day + i < a->from3 ? AR_SITS_OLD : AR_SITS; }
static int need_today(const arrive_t *a) { return arrive_need(a, day_idx(a)); }

static void blank(ar_journal_t *j)
{
    uint8_t n = j->number ? j->number : 1;
    for (unsigned i = 0; i < sizeof *j; i++) ((uint8_t *)j)[i] = 0;
    j->magic = AR_MAGIC; j->start_day = -1; j->number = n;
}
static void check_end(arrive_t *a)
{
    if (!started(a) || a->j.closed) return;
    int i = day_idx(a);
    if (i >= AR_DAYS || (i == AR_DAYS - 1 && count_at(a, AR_DAYS - 1) >= arrive_need(a, AR_DAYS - 1))) { a->j.closed = 1; a->events |= AR_EV_SAVE; }
}

/* ---- the stone outline, rasterised once (the web app's SP path) ---- */
static const float SP[][8] = {
    {350, 8, 258, 8, 196, 18, 160, 40},   {160, 40, 104, 78, 22, 196, 6, 300},
    {6, 300, 0, 342, 12, 386, 30, 432},   {30, 432, 82, 566, 196, 774, 268, 900},
    {268, 900, 302, 952, 398, 952, 432, 900}, {432, 900, 504, 774, 618, 566, 670, 432},
    {670, 432, 688, 386, 700, 342, 694, 300}, {694, 300, 678, 196, 596, 78, 540, 40},
    {540, 40, 504, 18, 442, 8, 350, 8},
};
#define NSEG (9 * 24)
static void build_stone(arrive_t *a)
{
    static float px[NSEG + 1], py[NSEG + 1];
    int n = 0;
    for (int s = 0; s < 9; s++)
        for (int k = (s ? 1 : 0); k <= 24; k++) {
            float t = k / 24.0f, u = 1 - t;
            const float *c = SP[s];
            float x = u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6];
            float y = u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7];
            px[n] = PX(OX + x * Ku); py[n] = PY(OY + y * Ku); n++;
        }
    float minx = 1e9f, miny = 1e9f, maxx = -1e9f, maxy = -1e9f;
    for (int i = 0; i < n; i++) { minx = pm_min(minx, px[i]); maxx = pm_max(maxx, px[i]); miny = pm_min(miny, py[i]); maxy = pm_max(maxy, py[i]); }
    a->sx0 = (int)minx - 3; a->sy0 = (int)miny - 3;
    a->sw = (int)(maxx - minx) + 7; a->sh = (int)(maxy - miny) + 7;
    if (a->sw > 220) a->sw = 220;
    if (a->sh > 290) a->sh = 290;
    float hw = 2 * S * LW / 2;   /* stroke 2 units, as on the web */
    for (int y = 0; y < a->sh; y++)
        for (int x = 0; x < a->sw; x++) {
            float qx = a->sx0 + x + .5f, qy = a->sy0 + y + .5f, best = 1e9f;
            for (int i = 0; i < n - 1; i++) {
                float ex = px[i + 1] - px[i], ey = py[i + 1] - py[i], wx = qx - px[i], wy = qy - py[i];
                float l2 = ex * ex + ey * ey, t = l2 > 0 ? pm_clamp((wx * ex + wy * ey) / l2, 0, 1) : 0;
                float dx = wx - t * ex, dy = wy - t * ey, d = dx * dx + dy * dy;
                if (d < best) best = d;
            }
            float cov = pm_clamp(hw - pm_sqrt(best) + .5f, 0, 1);
            a->stone[y * a->sw + x] = (uint8_t)(cov * 255 + .5f);
        }
}

/* ---- drawing primitives on the grey buffer ---- */
static inline void blend(uint8_t *p, float v, float a)
{
    if (a <= 0) return;
    if (a > 1) a = 1;
    float r = *p + (v - *p) * a;
    *p = (uint8_t)(r + .5f);
}
/* a filled disc (r) and/or a ring of width w centred on radius rr; alpha multiplies both */
static void disc(uint8_t *fb, float cx, float cy, float r, float v, float alpha)
{
    if (alpha <= 0.002f || r <= 0) return;
    int x0 = (int)(cx - r - 1), x1 = (int)(cx + r + 2), y0 = (int)(cy - r - 1), y1 = (int)(cy + r + 2);
    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x1 > AR_W) x1 = AR_W;
    if (y1 > AR_H) y1 = AR_H;
    for (int y = y0; y < y1; y++)
        for (int x = x0; x < x1; x++) {
            float dx = x + .5f - cx, dy = y + .5f - cy, d = pm_sqrt(dx * dx + dy * dy);
            float c = pm_clamp(r - d + .5f, 0, 1);
            if (c > 0) blend(&fb[y * AR_W + x], v, c * alpha);
        }
}
/* a ring; frac < 1 draws only an arc from the top, clockwise (the hold ring) */
static void ring(uint8_t *fb, float cx, float cy, float r, float w, float v, float alpha, float frac)
{
    if (alpha <= 0.002f || frac <= 0) return;
    float o = r + w / 2 + 1;
    int x0 = (int)(cx - o), x1 = (int)(cx + o + 1), y0 = (int)(cy - o), y1 = (int)(cy + o + 1);
    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x1 > AR_W) x1 = AR_W;
    if (y1 > AR_H) y1 = AR_H;
    float circ = 2 * PM_PI * r;
    for (int y = y0; y < y1; y++)
        for (int x = x0; x < x1; x++) {
            float dx = x + .5f - cx, dy = y + .5f - cy, d = pm_sqrt(dx * dx + dy * dy);
            float c = pm_clamp(w / 2 - pm_abs(d - r) + .5f, 0, 1);
            if (c <= 0) continue;
            if (frac < 1) {
                float th = pm_atan2(dx, -dy) / (2 * PM_PI);   /* 0 at the top, clockwise */
                if (th < 0) th += 1;
                c *= pm_clamp((frac - th) * circ + .5f, 0, 1) * pm_clamp(th * circ + .5f, 0, 1);
            }
            if (c > 0) blend(&fb[y * AR_W + x], v, c * alpha);
        }
}

/* ---- the sit ---- */
static void release_hold(arrive_t *a, uint32_t ms)
{
    a->hold_fade.from = 1; a->hold_fade.to = 0; a->hold_fade.t0 = a->now; a->hold_fade.dur = ms; a->hold_fade.curve = C_EASE;
}
static void begin_sit(arrive_t *a)
{
    a->sitting = 1; a->sit_t0 = a->now; a->sit_dur = a->short_sits ? AR_SHORT_MS : AR_SIT_MS;
    a->hold_rest = 1;
    aset(&a->fade, 0, a->now, 4000, C_EASE);          /* .sitting .fade: opacity 0 over 4 s */
}
static void cancel_sit(arrive_t *a)
{
    a->sitting = 0; a->hold_rest = 0;
    aset(&a->fade, 1, a->now, 1600, C_EASE);
}
static void finish(arrive_t *a, int minute)
{
    a->sitting = 0;
    if (!started(a)) { a->j.start_day = today(a); a->j.closed = 0; }
    int i = day_idx(a);
    if (i >= 0 && i < AR_DAYS && a->j.count[i] < arrive_need(a, i) && a->j.count[i] < AR_SLOTS) {
        a->j.minute[i][a->j.count[i]] = (uint16_t)minute;
        a->j.count[i]++;
    }
    a->events |= AR_EV_SAVE | AR_EV_BELL;
    a->ring_left = 20; a->ring_next = a->now + 3000;   /* rings again every 3 s, up to a minute, until touched */
    release_hold(a, 1400);
    /* the whole screen fades to black; on the puck there is no question to write, so a quiet pause stands in for it */
    a->veiled = 1; a->hush = 1; a->hide_one = 1; ajump(&a->fade, 0);
    aset(&a->veil, 1, a->now, 1400, C_EASE);
    a->fin_t = a->now; a->close_t = a->now + 2200 + 3000; a->phase = 1;
}

/* ---- public ---- */
void arrive_set_from3(arrive_t *a, int32_t day)
{
    a->from3 = day;
    ajump(&a->win_col, count_today(a) >= need_today(a) ? 1 : 0);
}

void arrive_init(arrive_t *a, const ar_journal_t *saved, uint32_t now, int32_t day, int minute)
{
    for (unsigned i = 0; i < sizeof *a - sizeof a->stone; i++) ((uint8_t *)a)[i] = 0;
    if (saved && saved->magic == AR_MAGIC) a->j = *saved;
    else { a->j.number = 1; blank(&a->j); }
    a->now = now; a->day = day; a->minute = minute;
    ajump(&a->fade, 1); ajump(&a->veil, 0); ajump(&a->win_op, 1);
    ajump(&a->win_col, count_today(a) >= need_today(a) ? 1 : 0); ajump(&a->grow, 1); ajump(&a->today_g, 1);
    a->hold_fade.to = 1; a->grow_i = -1; a->cel_day = -1;
    a->last_count = count_today(a);
    build_stone(a);
}

int arrive_busy(const arrive_t *a)
{
    return a->sitting || a->holding || a->veiled || a->starting || a->celebrating || a->ring_left > 0 ||
           !adone(&a->fade, a->now) || !adone(&a->grow, a->now) || !adone(&a->hold_fade, a->now) || !adone(&a->today_g, a->now);
}

void arrive_touch(arrive_t *a, int down, uint32_t now)
{
    a->now = now;
    if (down) {
        a->ring_left = 0;                     /* a touch stops the bell */
        if (a->starting || a->veiled || a->holding) return;
        int can_begin = !started(a) || a->j.closed;   /* the puck has no report: after 21 days a slow hold begins the next journey */
        int can_sit = started(a) && !a->j.closed && count_today(a) < need_today(a);  /* after the 3rd sit the stone rests until tomorrow */
        if (!a->sitting && !can_begin && !can_sit) return;
        a->holding = 1; a->hold_t0 = now; a->hold_was_sitting = a->sitting;
        a->hold_d = (!a->sitting && can_begin) ? AR_BEGIN_MS : AR_HOLD_MS;
        a->hold_fade.dur = 0; a->hold_fade.to = 1;
    } else if (a->holding) {
        a->holding = 0;
        a->hold_rest = (a->sitting || a->starting) ? 1 : 0;
    }
}

static void begin_journey(arrive_t *a)
{
    if (a->j.closed) { a->j.number++; blank(&a->j); }
    a->starting = 1; a->begin_t0 = a->now + 400; a->hold_rest = 1;
}

uint32_t arrive_tick(arrive_t *a, uint32_t now, int32_t day, int minute)
{
    a->now = now; a->day = day; a->minute = minute;
    check_end(a);

    /* the hold */
    if (a->holding) {
        float p = pm_min(1, (float)(now - a->hold_t0) / a->hold_d);
        if (p >= 1) {
            a->holding = 0;
            if (a->sitting) cancel_sit(a);
            else if (!started(a) || a->j.closed) begin_journey(a);
            else begin_sit(a);
        }
    }
    if (a->hold_fade.dur && adone(&a->hold_fade, now)) { a->hold_fade.dur = 0; a->hold_fade.to = 1; if (!a->holding) a->hold_rest = 0; }

    /* the sit ends */
    if (a->sitting && now - a->sit_t0 >= a->sit_dur) finish(a, minute);

    /* after a sit: the question's place, then the stone returns (closeNote in the web app) */
    if (a->phase == 1 && (int32_t)(now - a->close_t) >= 0) { a->phase = 2; }
    if (a->phase == 2 && (int32_t)(now - (a->close_t + 950)) >= 0) { aset(&a->veil, 0, now, 1400, C_EASE); a->phase = 3; }
    if (a->phase == 3 && (int32_t)(now - (a->close_t + 2450)) >= 0) { a->hush = 0; aset(&a->fade, 1, now, 1600, C_EASE); a->phase = 4; }
    if (a->phase == 4 && (int32_t)(now - (a->close_t + 4250)) >= 0) {
        a->phase = 0; a->veiled = 0; a->hide_one = 0;
        int n = count_today(a);
        a->fresh = n > a->last_count; a->last_count = n;
        if (a->fresh && n <= need_today(a)) { a->grow_i = n - 1; a->grow.from = 0; a->grow.to = 1; a->grow.t0 = now; a->grow.dur = 1400; a->grow.curve = C_GROW; }
        if (a->fresh && n == need_today(a)) {   /* the 3rd: a light travels the ring to today */
            int t = day_idx(a);
            a->celebrating = 1; a->cel_day = t; a->cel_t0 = now + 1200 + 500; a->cel_d = pm_min(2600, 900 + t * 90);
            ajump(&a->today_g, 0);
        }
    }
    if (a->celebrating && (int32_t)(now - a->cel_t0) >= (int32_t)a->cel_d) {
        a->celebrating = 0;
        a->today_g.from = 0; a->today_g.to = 1; a->today_g.t0 = now; a->today_g.dur = 1800; a->today_g.curve = C_GROW;
    }

    /* beginning a journey: the wave, then the journey starts */
    if (a->starting && (int32_t)(now - a->begin_t0) >= 3600 + 200 + 9600 + 600 + 3400) {
        a->starting = 0; a->j.start_day = today(a); a->j.closed = 0; a->last_count = 0;
        a->events |= AR_EV_SAVE; release_hold(a, 1800);
    }

    /* the window dot: grey, white once the day is complete; it gives way to the breath (0.9 s) */
    aset(&a->win_op, a->sitting ? 0 : 1, now, 900, C_EASE);
    aset(&a->win_col, shown_today(a) >= need_today(a) ? 1 : 0, now, 900, C_EASE);

    /* the bell again, every 3 s */
    if (a->ring_left > 0 && (int32_t)(now - a->ring_next) >= 0) { a->ring_left--; a->ring_next += 3000; a->events |= AR_EV_BELL; }

    if (!a->sitting && !a->holding && !a->starting && !a->veiled) {
        int n = count_today(a);
        if (n != a->last_count && !a->celebrating) a->last_count = n;
    }

    uint32_t ev = a->events;
    a->events = 0;
    return ev;
}

/* ---- the picture ---- */
static float sm(float x) { x = pm_clamp(x, 0, 1); return x * x * (3 - 2 * x); }
static float wave(float p, int n, int i) { const float W = 3.2f; return sm((p * (n + W - 1) - i) / W); }

void arrive_render(arrive_t *a, uint8_t *fb)
{
    uint32_t now = a->now;
    for (int i = 0; i < AR_W * AR_H; i++) fb[i] = 0;

    const float dot = DOTu * S, wx = PX(WXu), wy = PY(WYu), wr = WRu * S;
    const float lw16 = 1.6f * S * LW, lw14 = 1.4f * S * LW;
    int st = started(a), t = st && !a->j.closed ? day_idx(a) : -1;
    float fade = a->hush ? 0 : av(&a->fade, now);

    /* beginning a journey: a slow wave lights the 7, then the 21, then fades in the same order */
    float e = 0, er = 0, fe = 0, fp = 0;
    if (a->starting) {
        e = (float)(int32_t)(now - a->begin_t0); er = e - 3600 - 200; fe = er - 9600 - 600;
        fp = pm_clamp(fe / 3400, 0, 1);
    }

    /* the 21 days */
    for (int i = 0; i < AR_DAYS; i++) {
        float x = CX + RINGu * S * pm_cos(day_ang(i)), y = CY + RINGu * S * pm_sin(day_ang(i));
        if (a->starting) {
            float shown = wave(pm_clamp(er / 9600, 0, 1), AR_DAYS, i), out = fe > 0 ? wave(fp, AR_DAYS, i) : 0;
            ring(fb, x, y, dot - .8f * S, lw16, AR_DIM, shown, 1);
            disc(fb, x, y, dot, AR_INK, shown * (1 - out));
            continue;
        }
        if (!st) continue;   /* before a journey only the stone shows */
        int n = shown_at(a, i), full = n >= arrive_need(a, i);
        float op = fade;
        if (full) disc(fb, x, y, dot, AR_SOFT, op);
        else ring(fb, x, y, dot - .8f * S, lw16, AR_DIM, op, 1);
        float g = full ? 1 : 0;
        if (i == a->cel_day && full) g = av(&a->today_g, now);
        if (g > 0) disc(fb, x, y, dot * g, AR_INK, op);
        if (i == t) ring(fb, x, y, dot - .8f * S, lw16, AR_INK, op, 1);
    }

    /* the stone */
    for (int y = 0; y < a->sh; y++) {
        int py = a->sy0 + y;
        if (py < 0 || py >= AR_H) continue;
        for (int x = 0; x < a->sw; x++) {
            uint8_t c = a->stone[y * a->sw + x];
            int px = a->sx0 + x;
            if (c && px >= 0 && px < AR_W) blend(&fb[py * AR_W + px], AR_INK, c / 255.0f);
        }
    }

    /* arrive's dot in the window */
    {
        float c = av(&a->win_col, now), v = AR_SOFT + (AR_INK - AR_SOFT) * c;
        disc(fb, wx, wy, DOTRu * S, v, av(&a->win_op, now));
    }

    /* the breath: scale .3 -> 1, opacity .12 -> .95, over 10 s, fading in over 2.5 s */
    if (a->sitting) {
        float ts = (float)(now - a->sit_t0) / 1000.0f;
        float ph = ts / 10.0f; ph -= (int)ph;
        float k = ph < .5f ? pm_ease_io(ph * 2) : pm_ease_io((1 - ph) * 2);
        float scale = .3f + .7f * k, op = .12f + .83f * k;
        float in = pm_ease_out(pm_clamp(ts / 2.5f, 0, 1));
        disc(fb, wx, wy, (wr - 4 * S) * scale, AR_INK, op * in);
    }

    /* the 3 (app 2.93): upper right, bottom, upper left, filling clockwise; on a day from before the change, the old 7 */
    {
        int n = shown_today(a), m = st ? need_today(a) : AR_SITS;
        for (int i = 0; i < m; i++) {
            float an = (-90 + (i + .5f) * 360.0f / m) * PM_PI / 180, r = (WRu + 19) * S;
            float x = wx + r * pm_cos(an), y = wy + r * pm_sin(an);
            if (a->starting) {
                float shown = wave(pm_clamp(e / 3600, 0, 1), m, i), out = fe > 0 ? wave(fp, m, i) : 0;
                float lit = shown * (1 - out), rr = (3.2f + .8f * lit) * S;
                disc(fb, x, y, rr, AR_INK, shown * lit);
                ring(fb, x, y, rr, lw14, AR_DIM, shown * (1 - lit), 1);
                continue;
            }
            if (!st) continue;
            if (i < n) {
                float g = (i == a->grow_i) ? av(&a->grow, now) : 1;
                disc(fb, x, y, 4.6f * S * g, AR_INK, fade);
            } else {
                int next = i == n && st && !a->j.closed;   /* the next sit: a white rim (v0.68) */
                ring(fb, x, y, 3.7f * S, lw14, next ? AR_INK : AR_DIM, fade, 1);
            }
        }
    }

    /* the light that travels the ring on the 7th sit */
    if (a->celebrating && (int32_t)(now - a->cel_t0) >= 0) {
        float p = pm_min(1, (now - a->cel_t0) / a->cel_d), q = 1 - (1 - p) * (1 - p), pos = q * a->cel_day;
        float x = CX + RINGu * S * pm_cos(day_ang(pos)), y = CY + RINGu * S * pm_sin(day_ang(pos));
        disc(fb, x, y, 10.8f * S, AR_INK, .25f);
        disc(fb, x, y, dot, AR_INK, 1);
    }

    /* the hold ring, bold, around the window */
    {
        float frac = a->hold_rest;
        if (a->holding) {
            float p = pm_min(1, (float)(now - a->hold_t0) / a->hold_d);
            frac = a->hold_was_sitting ? 1 - p : p;
        }
        float op = a->holding ? 1 : av(&a->hold_fade, now);
        ring(fb, wx, wy, wr - 1.4f * S, 3 * S * LW, AR_INK, op, frac);
    }

    /* the veil: everything fades to black after a sit */
    float v = av(&a->veil, now);
    if (v > 0.001f) {
        int m = (int)((1 - v) * 256);
        for (int i = 0; i < AR_W * AR_H; i++) fb[i] = (uint8_t)((fb[i] * m) >> 8);
    }
}

/* ---- tests ---- */
void arrive_test_short(arrive_t *a) { a->short_sits = !a->short_sits; }
void arrive_test_next_day(arrive_t *a)
{
    if (a->sitting) cancel_sit(a);
    a->j.day_off++; a->events |= AR_EV_SAVE; a->last_count = count_today(a);
    ajump(&a->win_col, count_today(a) >= need_today(a) ? 1 : 0);
}
void arrive_test_quick_sit(arrive_t *a)
{
    if (a->sitting || a->veiled || a->starting || !started(a) || a->j.closed || count_today(a) >= need_today(a)) return;
    int n = count_today(a);
    finish(a, 390 + n * 125);
}
void arrive_test_reset(arrive_t *a)
{
    a->j.number = 1; blank(&a->j); a->j.number = 1;
    a->sitting = a->holding = a->veiled = a->hush = a->hide_one = a->starting = a->celebrating = 0;
    a->phase = 0; a->hold_rest = 0; a->ring_left = 0; a->cel_day = -1; a->grow_i = -1; a->last_count = 0;
    ajump(&a->fade, 1); ajump(&a->veil, 0); ajump(&a->win_col, 0); ajump(&a->win_op, 1);
    a->events |= AR_EV_SAVE;
}
