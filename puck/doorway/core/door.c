/* referent on the puck: dream as the doorway, drawn into a grey buffer.
   A line-for-line port of puck/doorway/index.html (mockup v0.9, at its defaults: the point and its words at night,
   the compass watch, the crossing into white, the quick bloom; from mockup v0.12, Kevin's drawn eye, closed all night,
   and the 1 s hold that opens the day's resting face). Sizes are the mockup's CSS px, which are the puck's px. */
#include "door.h"
#include "../../arrive/core/pmath.h"
#include "glyphs.h"
#include "signs.h"

#define N 466
#define C 233.0f

/* ---- maths the shared pmath.h doesn't have ---- */
typedef union { float f; uint32_t u; } fu_t;
static float pm_log(float x)
{
    if (x <= 0) return -80;
    fu_t v = { x };
    int e = (int)((v.u >> 23) & 255) - 127;
    v.u = (v.u & 0x007FFFFF) | 0x3F800000;          /* m in [1, 2) */
    float m = v.f;
    if (m > 1.41421356f) { m *= .5f; e++; }
    float s = (m - 1) / (m + 1), s2 = s * s;
    return 2 * s * (1 + s2 * (1.f / 3 + s2 * (1.f / 5 + s2 * (1.f / 7 + s2 / 9)))) + e * .69314718f;
}
static float pm_exp(float x)
{
    if (x < -80) return 0;
    if (x > 80) x = 80;
    int n = (int)(x / .69314718f + (x < 0 ? -.5f : .5f));
    float r = x - n * .69314718f;
    float y = 1 + r * (1 + r / 2 * (1 + r / 3 * (1 + r / 4 * (1 + r / 5 * (1 + r / 6 * (1 + r / 7))))));
    fu_t v = { 0 };
    v.u = (uint32_t)(n + 127) << 23;
    return y * v.f;
}
static float pm_pow(float a, float b) { return a <= 0 ? 0 : pm_exp(b * pm_log(a)); }
static float pm_acos(float x) { x = pm_clamp(x, -1, 1); return pm_atan2(pm_sqrt(1 - x * x), x); }

static float cl(float x) { return pm_clamp(x, 0, 1); }
static float mix(float a, float b, float t) { return a + (b - a) * t; }
static float sm(float a, float b, float x) { float t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
static float ez(float t) { return .5f - .5f * pm_cos(PM_PI * cl(t)); }

typedef struct { float x, y, z; } v3;
typedef struct { float m[3][3]; } m3;
static m3 mul(m3 A, m3 B)
{
    m3 r;
    for (int i = 0; i < 3; i++)
        for (int j = 0; j < 3; j++) r.m[i][j] = A.m[i][0] * B.m[0][j] + A.m[i][1] * B.m[1][j] + A.m[i][2] * B.m[2][j];
    return r;
}
static m3 rot(v3 u, float a)
{
    float n = pm_sqrt(u.x * u.x + u.y * u.y + u.z * u.z), x = u.x / n, y = u.y / n, z = u.z / n, c = pm_cos(a), s = pm_sin(a), K = 1 - c;
    m3 r = { { { c + x * x * K, x * y * K - z * s, x * z * K + y * s },
               { y * x * K + z * s, c + y * y * K, y * z * K - x * s },
               { z * x * K - y * s, z * y * K + x * s, c + z * z * K } } };
    return r;
}
static v3 ap(m3 M, v3 v)
{
    v3 r = { M.m[0][0] * v.x + M.m[0][1] * v.y + M.m[0][2] * v.z, M.m[1][0] * v.x + M.m[1][1] * v.y + M.m[1][2] * v.z,
             M.m[2][0] * v.x + M.m[2][1] * v.y + M.m[2][2] * v.z };
    return r;
}
static v3 nrm(v3 v) { float n = pm_sqrt(v.x * v.x + v.y * v.y + v.z * v.z); v3 r = { v.x / n, v.y / n, v.z / n }; return r; }

/* ================= drawing on the grey buffer ================= */
static uint8_t *FB;
static door_t *D;

static inline void blend(uint8_t *p, float v, float a)
{
    if (a <= 0) return;
    if (a > 1) a = 1;
    *p = (uint8_t)(*p + (v - *p) * a + .5f);
}
static void clear(void) { for (int i = 0; i < N * N; i++) FB[i] = 0; }

/* a filled disc; rows are walked as spans, so the white that fills the screen stays cheap */
static void disc(float cx, float cy, float r, float v, float a)
{
    if (a <= .002f || r <= 0) return;
    int y0 = (int)(cy - r - 1), y1 = (int)(cy + r + 2);
    if (y0 < 0) y0 = 0;
    if (y1 > N) y1 = N;
    for (int y = y0; y < y1; y++) {
        float dy = y + .5f - cy, ro = r + 1, ri = r - 1;
        if (dy * dy >= ro * ro) continue;
        float xo = pm_sqrt(ro * ro - dy * dy), xi = ri > pm_abs(dy) ? pm_sqrt(ri * ri - dy * dy) : 0;
        int a0 = (int)(cx - xo), a1 = (int)(cx + xo + 1), b0 = (int)(cx - xi + 1), b1 = (int)(cx + xi);
        if (a0 < 0) a0 = 0;
        if (a1 > N) a1 = N;
        uint8_t *row = FB + y * N;
        for (int x = a0; x < a1; x++) {
            if (x >= b0 && x < b1) { blend(&row[x], v, a); continue; }
            float dx = x + .5f - cx, d = pm_sqrt(dx * dx + dy * dy);
            float c = pm_clamp(r - d + .5f, 0, 1);
            if (c > 0) blend(&row[x], v, c * a);
        }
    }
}
/* a ring of width w centred on radius r; frac < 1 draws only an arc from the top, clockwise (butt ends) */
static void ring(float cx, float cy, float r, float w, float v, float a, float frac)
{
    if (a <= .002f || frac <= 0 || w <= 0) return;
    float ro = r + w / 2 + 1, ri = r - w / 2 - 1, circ = 2 * PM_PI * r;
    int y0 = (int)(cy - ro), y1 = (int)(cy + ro + 1);
    if (y0 < 0) y0 = 0;
    if (y1 > N) y1 = N;
    for (int y = y0; y < y1; y++) {
        float dy = y + .5f - cy;
        if (dy * dy >= ro * ro) continue;
        float xo = pm_sqrt(ro * ro - dy * dy), xi = ri > pm_abs(dy) ? pm_sqrt(ri * ri - dy * dy) : 0;
        for (int side = 0; side < 2; side++) {
            int x0 = side ? (int)(cx + xi) : (int)(cx - xo), x1 = side ? (int)(cx + xo + 1) : (int)(cx - xi + 1);
            if (x0 < 0) x0 = 0;
            if (x1 > N) x1 = N;
            if (side && xi == 0) x0 = (int)(cx - xi + 1) > x0 ? (int)(cx - xi + 1) : x0;   /* no inner hole: the left pass covered it */
            for (int x = x0; x < x1; x++) {
                float dx = x + .5f - cx, d = pm_sqrt(dx * dx + dy * dy);
                float c = pm_clamp(w / 2 - pm_abs(d - r) + .5f, 0, 1);
                if (c <= 0) continue;
                if (frac < 1) {
                    float th = pm_atan2(dx, -dy) / (2 * PM_PI);
                    if (th < 0) th += 1;
                    c *= pm_clamp((frac - th) * circ + .5f, 0, 1) * pm_clamp(th * circ + .5f, 0, 1);
                }
                if (c > 0) blend(&FB[y * N + x], v, c * a);
            }
        }
    }
}
/* coverage of a round-ended line from p1 to p2 whose width runs w1 -> w2, at one pixel */
static float cap_cov(float px, float py, float x1, float y1, float x2, float y2, float w1, float w2)
{
    float dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
    float t = L2 > 1e-6f ? pm_clamp(((px - x1) * dx + (py - y1) * dy) / L2, 0, 1) : 0;
    float qx = x1 + dx * t - px, qy = y1 + dy * t - py, r = mix(w1, w2, t) / 2;
    return pm_clamp(r - pm_sqrt(qx * qx + qy * qy) + .5f, 0, 1);
}
static void bbox(float x1, float y1, float x2, float y2, float m, int *a0, int *a1, int *b0, int *b1)
{
    *a0 = (int)(pm_min(x1, x2) - m); *a1 = (int)(pm_max(x1, x2) + m + 1);
    *b0 = (int)(pm_min(y1, y2) - m); *b1 = (int)(pm_max(y1, y2) + m + 1);
    if (*a0 < 0) *a0 = 0;
    if (*b0 < 0) *b0 = 0;
    if (*a1 > N) *a1 = N;
    if (*b1 > N) *b1 = N;
}
/* a line straight onto the screen (the canvas fills each one on its own) */
static void line(float x1, float y1, float x2, float y2, float w1, float w2, float v, float a)
{
    if (a <= .002f) return;
    int a0, a1, b0, b1;
    bbox(x1, y1, x2, y2, pm_max(w1, w2) / 2 + 1, &a0, &a1, &b0, &b1);
    for (int y = b0; y < b1; y++)
        for (int x = a0; x < a1; x++) {
            float c = cap_cov(x + .5f, y + .5f, x1, y1, x2, y2, w1, w2);
            if (c > 0) blend(&FB[y * N + x], v, c * a);
        }
}
/* a stroke of several lines: into the mask (kept all zero between strokes), then onto the screen once */
static void mask_begin(void) { D->mx0 = N; D->my0 = N; D->mx1 = 0; D->my1 = 0; }
static void mask_line(float x1, float y1, float x2, float y2, float w)
{
    int a0, a1, b0, b1;
    bbox(x1, y1, x2, y2, w / 2 + 1, &a0, &a1, &b0, &b1);
    if (a0 >= a1 || b0 >= b1) return;
    if (a0 < D->mx0) D->mx0 = a0;
    if (b0 < D->my0) D->my0 = b0;
    if (a1 > D->mx1) D->mx1 = a1;
    if (b1 > D->my1) D->my1 = b1;
    for (int y = b0; y < b1; y++)
        for (int x = a0; x < a1; x++) {
            float c = cap_cov(x + .5f, y + .5f, x1, y1, x2, y2, w, w);
            uint8_t q = (uint8_t)(c * 255 + .5f), *m = &D->mask[y * N + x];
            if (q > *m) *m = q;
        }
}
static void mask_end(float v, float a)
{
    for (int y = D->my0; y < D->my1; y++)
        for (int x = D->mx0; x < D->mx1; x++) {
            uint8_t *q = &D->mask[y * N + x];
            if (*q) { if (a > .002f) blend(&FB[y * N + x], v, *q / 255.f * a); *q = 0; }
        }
}
/* an alpha bitmap, placed by an affine map: screen = (ax, ay) + rot(r) * s * (local), local = (i + lx, j + ly) */
static float bil(const uint8_t *b, int w, int h, float u, float v)
{
    u -= .5f; v -= .5f;
    int i = (int)(u + 1) - 1, j = (int)(v + 1) - 1;
    float fu = u - i, fv = v - j;
    float a = (i >= 0 && j >= 0 && i < w && j < h) ? b[j * w + i] : 0, c = (i + 1 < w && j >= 0 && i + 1 >= 0 && j < h) ? b[j * w + i + 1] : 0;
    float e = (i >= 0 && j + 1 < h && i < w && j + 1 >= 0) ? b[(j + 1) * w + i] : 0, f = (i + 1 < w && j + 1 < h && i + 1 >= 0 && j + 1 >= 0) ? b[(j + 1) * w + i + 1] : 0;
    return (a * (1 - fu) * (1 - fv) + c * fu * (1 - fv) + e * (1 - fu) * fv + f * fu * fv) / 255.f;
}
static void bitmap(const uint8_t *b, int w, int h, float lx, float ly, float ax, float ay, float r, float s, float v, float a)
{
    if (a <= .002f || !w || !h) return;
    float cs = pm_cos(r), sn = pm_sin(r);
    float xs[4] = { lx, lx + w, lx, lx + w }, ys[4] = { ly, ly, ly + h, ly + h }, X0 = 1e9f, X1 = -1e9f, Y0 = 1e9f, Y1 = -1e9f;
    for (int k = 0; k < 4; k++) {
        float X = ax + s * (cs * xs[k] - sn * ys[k]), Y = ay + s * (sn * xs[k] + cs * ys[k]);
        X0 = pm_min(X0, X); X1 = pm_max(X1, X); Y0 = pm_min(Y0, Y); Y1 = pm_max(Y1, Y);
    }
    int a0, a1, b0, b1;
    bbox(X0, Y0, X1, Y1, 1, &a0, &a1, &b0, &b1);
    for (int y = b0; y < b1; y++)
        for (int x = a0; x < a1; x++) {
            float dx = (x + .5f - ax) / s, dy = (y + .5f - ay) / s;
            float u = cs * dx + sn * dy - lx, q = -sn * dx + cs * dy - ly;
            if (u < -1 || q < -1 || u > w + 1 || q > h + 1) continue;
            float c = bil(b, w, h, u, q);
            if (c > 0) blend(&FB[y * N + x], v, c * a);
        }
}

/* ---- type ---- */
static const dg_glyph_t *glyph(const dg_font_t *f, unsigned code)
{
    for (int i = 0; i < f->n; i++) if (f->g[i].code == code) return &f->g[i];
    return &f->g[0];
}
/* the next character of a UTF-8 string (only ASCII and the apostrophe ’ are in the fonts) */
static unsigned next_char(const char **s)
{
    const unsigned char *p = (const unsigned char *)*s;
    if (p[0] < 0x80) { (*s)++; return p[0]; }
    if ((p[0] & 0xF0) == 0xE0) { *s += 3; return ((p[0] & 15u) << 12) | ((p[1] & 63u) << 6) | (p[2] & 63u); }
    (*s) += 2;
    return ((p[0] & 31u) << 6) | (p[1] & 63u);
}
static float adv(const dg_font_t *f, unsigned c) { return glyph(f, c)->adv16 / 16.f; }
static float measure(const dg_font_t *f, const char *s) { float w = 0; while (*s) w += adv(f, next_char(&s)); return w; }
/* one character, rotated by r about the point (x, y), which is the middle of its advance and of the em box */
static void put_char(const dg_font_t *f, unsigned c, float x, float y, float r, float s, float v, float a)
{
    const dg_glyph_t *g = glyph(f, c);
    bitmap(f->bits + g->off, g->w, g->h, g->x - g->adv16 / 32.f, g->y + f->mid, x, y, r, s, v, a);
}
/* a line of text, centred on (x, y) (textAlign center, textBaseline middle), scaled by s */
static void text(const dg_font_t *f, const char *str, float x, float y, float s, float v, float a)
{
    if (a <= .002f) return;
    float pen = x - measure(f, str) * s / 2;
    while (*str) {
        unsigned c = next_char(&str);
        const dg_glyph_t *g = glyph(f, c);
        if (g->w) bitmap(f->bits + g->off, g->w, g->h, g->x, g->y, pen, y + f->mid * s, 0, s, v, a);
        pen += g->adv16 / 16.f * s;
    }
}

/* ================= the doorway ================= */
static const float INK = DG_INK, GREY = DG_GREY;

/* ---- home's axes, from the opening sketch, in its units; HS scales them to the puck ---- */
#define HS 1.25f
#define s23 .81649658f
#define i3 .57735027f
#define KF (1 / s23)
#define U (170.f / 320)
#define AR 28.f
#define AG 12.f
#define AW 11.f
#define DW 8.f
#define AL (4 * AR + 3 * AG)
#define TK .24f
#define DOT (AW * U / 2)
#define SIGN_R (AL * 134 / (AL * U * KF * s23))
static const m3 RF = { { { .70710678f, -.70710678f, 0 }, { .40824829f, .40824829f, -s23 }, { i3, i3, i3 } } };
static const v3 E[6] = { { 0, 0, 1 }, { 0, 0, -1 }, { 1, 0, 0 }, { -1, 0, 0 }, { 0, 1, 0 }, { 0, -1, 0 } };   /* arrive become notice know wonder witness */
static const float TLg[3][2] = { { 7.2f, 10.2f }, { 10.2f, 13.2f }, { 14.4f, 17.4f } };
#define TL_TILT 14.f
#define TL_LOCK0 18.f
#define TL_LOCK1 23.f
#define TL_SPIN 23.f
#define TL_END 28.6f
static const float LOOSE[3][3] = { { 0, .35f, -.25f }, { .3f, 0, .3f }, { -.3f, .25f, 0 } };
static float ANGLE;
static v3 AXIS;

typedef struct { v3 v; float a, b, al, c, z; } seg_t;
static seg_t SEG[40];
static int NSEG;
static void seg_add(v3 v, float a, float b, float al, float c, float z)
{
    if (NSEG < 40) { seg_t s = { v, a, b, al, c, z }; SEG[NSEG++] = s; }
}
static void seg_sort(void)   /* stable, by z */
{
    for (int i = 1; i < NSEG; i++) {
        seg_t s = SEG[i];
        int j = i - 1;
        while (j >= 0 && SEG[j].z > s.z) { SEG[j + 1] = SEG[j]; j--; }
        SEG[j + 1] = s;
    }
}
static float SX(float x) { return C + HS * x; }
static float col(float k) { return mix(250, 74, k); }                                   /* white to dim grey */
static void rod(v3 v, float a, float b, float w1, float w2, float grey, float al)
{
    float x1 = v.x * a * KF * U, y1 = v.y * a * KF * U, x2 = v.x * b * KF * U, y2 = v.y * b * KF * U;
    line(SX(x1), SX(y1), SX(x2), SX(y2), w1 * HS, w2 * HS, col(grey), al);
}
static void sign(int i, v3 q, float a)   /* a sign, centred on q (home units), at the size the mockup draws it */
{
    if (a <= .002f) return;
    bitmap(dg_signs[i], DG_SIGN, DG_SIGN, -DG_SIGN / 2.f, -DG_SIGN / 2.f, SX(q.x), SX(q.y), 0, 1, INK, a);
}
static v3 P(v3 v, float r) { v3 p = { v.x * r * KF * U, v.y * r * KF * U, v.z * r * KF }; return p; }

/* waking: one line, then two, then all three, loosely joined, turning until they lock into home's pose */
/* the swell (Kevin): the lines grow out of the point to cover most of the puck, then shrink as they turn, home size as they lock; the weight stays */
#define SWELL 1.85f
static float swell(float tb) { return 1 + (SWELL - 1) * sm(7.2f, 11.5f, tb) * (1 - sm(14.4f, 22.6f, tb)); }
static void axes(float tb, int showDot)
{
    float sw = swell(tb);
    float k = sm(TL_TILT, TL_SPIN, tb), wob = pm_sin(PM_PI * k);
    v3 w1 = { .2f, 1, .1f };
    m3 R = mul(RF, mul(rot(AXIS, ANGLE * (1 - k)), rot(w1, .9f * wob * pm_sin((tb - TL_TILT) * .45f))));
    float loose = sm(TL_TILT, TL_TILT + 2, tb) * (1 - sm(TL_LOCK0, TL_LOCK1, tb));
    float grey = sm(TL_SPIN, TL_SPIN + 1.4f, tb), open = sm(TL_SPIN + 2, TL_SPIN + 5, tb), gap = sm(TL_SPIN, TL_SPIN + 1.2f, tb), dash = grey, settle = dash;
    NSEG = 0;
    for (int ai = 0; ai < 3; ai++) {
        float gw = sm(TLg[ai][0], TLg[ai][1], tb);
        if (gw <= 0) continue;
        float e[3] = { ai == 0, ai == 1, ai == 2 }, d[3];
        for (int j = 0; j < 3; j++) d[j] = e[j] + LOOSE[ai][j] * loose * pm_sin(tb * (.3f + .07f * ai) + j * 2.1f + ai);
        v3 dv = { d[0], d[1], d[2] };
        v3 dir = nrm(ap(R, dv));
        for (int sg = 1; sg >= -1; sg -= 2) {
            v3 v = { dir.x * sg, dir.y * sg, dir.z * sg };
            float len = AL * s23 * gw / (1 - (1 - s23) * k);
            float near = 1 - dash * (1 - sm(-.14f, .14f, v.z));
            float arm = pm_min(len, AR - 5.5f);
            seg_add(v, 0, arm, 1, grey * (1 - open), 0);
            if (len > arm) {
                float st = arm + (AR + AG + 5.5f - arm) * gap;
                if (near > 0) seg_add(v, st, len, near, grey, v.z);
                if (near < 1)
                    for (int j = 1; j <= 3; j++) {
                        float a = j * (AR + AG) + DW / 2, b = j * (AR + AG) + AR - DW / 2;
                        seg_add(v, pm_max(a, st), b, 1 - near, grey, v.z - .001f);
                    }
            }
        }
    }
    seg_sort();
    for (int i = 0; i < NSEG; i++) {
        seg_t *s = &SEG[i];
        if (s->b <= s->a) continue;
        float wa = AW * U * (1 + TK * s->v.z * s->a / (AL * i3) * settle), wb = AW * U * (1 + TK * s->v.z * s->b / (AL * i3) * settle);
        rod(s->v, s->a * sw, s->b * sw, wa, wb, s->c, s->al);
    }
    if (showDot && tb < TLg[0][1] + .1f) disc(C, C, DOT * HS, INK, 1);
    float sa = sm(TL_SPIN, TL_SPIN + 1.4f, tb) * .3f;
    if (sa > 0) for (int i = 0; i < 6; i++) sign(i, P(ap(R, E[i]), SIGN_R), sa);
}
/* night: it turns round and draws into the point (the opening sketch's closing); ff >= 0: a plain fold to length ff */
static void gather(float tc, float hp, float ff)
{
    float w = ff >= 0 ? 1 - ff : tc >= 0 ? 1 : ez(hp);
    float th = (ff >= 0 || tc < 0) ? 0 : pm_pow(sm(0, 6.5f, tc), 1.6f) * 1.3f * PM_PI * 2;
    float f = ff >= 0 ? ff : tc < 0 ? 1 : 1 - ez((tc - 1) / 5.5f);
    v3 ax = { .35f, 1, .25f };
    m3 R = mul(RF, rot(ax, th));
    float sa = .3f * (1 - w);
    if (sa > 0) for (int i = 0; i < 6; i++) sign(i, P(ap(RF, E[i]), SIGN_R), sa);
    if (f <= .002f) return;
    NSEG = 0;
    for (int ai = 0; ai < 3; ai++)
        for (int sg = 1; sg >= -1; sg -= 2) {
            v3 e = { (ai == 0) * (float)sg, (ai == 1) * (float)sg, (ai == 2) * (float)sg };
            v3 v = ap(R, e);
            float len = AL * f, far = 1 - sm(-.14f, .14f, v.z), dash = far * (1 - w);
            float arm = pm_min(len, AR - 5.5f);
            seg_add(v, 0, arm, 1, 0, 0);
            float st = arm + (AR + AG + 5.5f - arm) * (1 - w) * f;
            if (len > arm) {
                if (dash < 1) seg_add(v, st, len, 1 - dash, 1 - w, v.z);
                if (dash > 0)
                    for (int j = 1; j <= 3; j++) seg_add(v, pm_max(j * (AR + AG) + DW / 2, st), j * (AR + AG) + AR - DW / 2, dash, 1 - w, v.z - .001f);
            }
        }
    seg_sort();
    for (int i = 0; i < NSEG; i++) if (SEG[i].b > SEG[i].a) rod(SEG[i].v, SEG[i].a, SEG[i].b, AW * U, AW * U, SEG[i].c, SEG[i].al);
}

/* ---- dream's eye, at the puck's size; the open pupil sits at the centre of the screen ---- */
#define POINT (DOT * HS)
#define WEIGHT (2 * POINT)
/* ---- Kevin's drawn eye (mockup v0.12): white lines on black, a solid white iris and a black pupil; the lid an oblong cubic,
   each lash halfway between square to the lid and square to the rim; the lid turns about the eye's horizontal axis.
   Units: the screen's radius is 100 ---- */
static const float LIDP[4][2] = { { -72, -2 }, { -40, -42 }, { 40, -42 }, { 72, -2 } };
#define LID_IRIS 19.f
#define LID_PUP 8.5f
#define LID_OFF 13.f
#define LID_LEN 18.f
static float bzc(float t, int i) { float u = 1 - t; return u * u * u * LIDP[0][i] + 3 * u * u * t * LIDP[1][i] + 3 * u * t * t * LIDP[2][i] + t * t * t * LIDP[3][i]; }
static float LASH[5][4];   /* x0 y0 x1 y1, open */
#define LIDN 128
static float LIDY[LIDN + 1];   /* the lid's height at evenly spaced x across -72..72 */
static void lid_init(void)
{
    static const float at[5] = { .16f, .34f, .5f, .66f, .84f };
    enum { M = 400 };
    static float px[M + 1], py[M + 1], acc[M + 1];
    for (int i = 0; i <= M; i++) { px[i] = bzc(i / (float)M, 0); py[i] = bzc(i / (float)M, 1); }
    acc[0] = 0;
    for (int i = 1; i <= M; i++) { float dx = px[i] - px[i - 1], dy = py[i] - py[i - 1]; acc[i] = acc[i - 1] + pm_sqrt(dx * dx + dy * dy); }
    for (int j = 0; j < 5; j++) {
        float L = at[j] * acc[M];
        int i = 1;
        while (i < M && acc[i] < L) i++;
        float tx = px[i] - px[i - 1], ty = py[i] - py[i - 1], tm = pm_sqrt(tx * tx + ty * ty), nx = ty / tm, ny = -tx / tm;
        if (ny > 0) { nx = -nx; ny = -ny; }
        float rm = pm_sqrt(px[i] * px[i] + py[i] * py[i]), dx = nx + px[i] / rm, dy = ny + py[i] / rm, dm = pm_sqrt(dx * dx + dy * dy);
        dx /= dm; dy /= dm;
        LASH[j][0] = px[i] + dx * LID_OFF; LASH[j][1] = py[i] + dy * LID_OFF;
        LASH[j][2] = px[i] + dx * (LID_OFF + LID_LEN); LASH[j][3] = py[i] + dy * (LID_OFF + LID_LEN);
    }
    int i = 0;
    for (int q = 0; q <= LIDN; q++) {
        float x = -72 + 144.f * q / LIDN;
        while (i < M && px[i + 1] < x) i++;
        float f = px[i + 1] > px[i] ? (x - px[i]) / (px[i + 1] - px[i]) : 0;
        LIDY[q] = mix(py[i], py[i + 1], pm_clamp(f, 0, 1));
    }
}
static float lid_y(float x)   /* screen units; 0 outside the lid */
{
    if (x <= -72 || x >= 72) return 0;
    float f = (x + 72) / 144 * LIDN;
    int i = (int)f;
    if (i >= LIDN) i = LIDN - 1;
    return mix(LIDY[i], LIDY[i + 1], f - i);
}
/* a disc, shown only below the turned lid (and a hair of black under it) */
static void disc_under_lid(float r, float v, float k, float cp, float lift, float gap)
{
    int y0 = (int)(C - r - 1), y1 = (int)(C + r + 2), x0 = y0, x1 = y1;
    for (int y = y0; y < y1; y++)
        for (int x = x0; x < x1; x++) {
            float dx = x + .5f - C, dy = y + .5f - C, d = pm_sqrt(dx * dx + dy * dy);
            float cv = pm_clamp(r - d + .5f, 0, 1);
            if (cv <= 0) continue;
            float edge = C + (lid_y(dx / k) * cp - lift) * k + gap;
            blend(&FB[y * N + x], v, cv * pm_clamp(y + .5f - edge + .5f, 0, 1));
        }
}
static void drawn_eye(float open, float light, float z, float lift, float la)
{
    float k = 2.33f * z, c = mix(GREY, INK, cl(light)), lw = pm_max(4, 5.5f * pm_min(z, 1.4f));
    float cp = pm_cos(PM_PI * (1 - ez(cl(open))));
    /* the iris is always there, full size: the lid uncovers it as it lifts (Kevin), with a hair of black between them */
    if (cp > .999f) { disc(C, C, LID_IRIS * k, c, 1); disc(C, C, LID_PUP * k, 0, 1); }
    else if (cp > -.995f) { float gap = lw / 2 + 3; disc_under_lid(LID_IRIS * k, c, k, cp, lift, gap); disc_under_lid(LID_PUP * k, 0, k, cp, lift, gap); }
    if (la <= .002f) return;
    mask_begin();
    float px = C + LIDP[0][0] * k, py = C + (LIDP[0][1] * cp - lift) * k;
    for (int i = 1; i <= 64; i++) {
        float t = i / 64.f, x = C + bzc(t, 0) * k, y = C + (bzc(t, 1) * cp - lift) * k;
        mask_line(px, py, x, y, lw);
        px = x; py = y;
    }
    for (int j = 0; j < 5; j++) {
        float ax = C + LASH[j][0] * k, ay = C + (LASH[j][1] * cp - lift) * k, bx = C + LASH[j][2] * k, by = C + (LASH[j][3] * cp - lift) * k;
        float dx = bx - ax, dy = by - ay;
        if (dx * dx + dy * dy >= 1) mask_line(ax, ay, bx, by, lw);
    }
    mask_end(c, la);
}

/* ---- the long press, and the doorway's circle ---- */
#define QUIET 3.f
#define WRAP 4.f
#define FULL (QUIET + WRAP)
#define EDGE 221.f
#define OUT_RING 3.2f
#define OUT_AXES 3.2f
#define AX_START 7.2f
#define AX_END (OUT_AXES + (TL_END - AX_START))
#define NZ_GATHER 6.5f
#define NZ_Z0 6.5f
#define NZ_Z1 9.5f
#define OUTSIDE 300.f
#define CLOSE_END 10.f
#define W_OPEN 3.5f
#define W_HOLD 1.2f
#define W_ZOOM 5.f
#define W_LIFT 6.f
#define W_LEN (W_OPEN + W_HOLD + W_ZOOM + .8f)
#define OPEN_HOLD 1.f
#define RIM 222.f   /* inside the pupil, a thin rim of the white iris stays round the edge (Kevin): you are inside the pupil */
static void rim(float a) { ring(C, C, RIM + 12, 24, INK, a, 1); }
/* the evening (Kevin): origin draws back into the point; the point opens into the iris, a black pupil at its centre, no lid yet;
   into the pupil (the white rim round the edge), where am I dreaming? is said; back out, and only then the lid and lashes; the lid closes */
#define EV_PUP0 6.6f
#define EV_PUP1 8.2f
#define EV_Z0 6.6f
#define EV_Z1 11.6f
#define EV_W0 11.4f
#define EV_W1 12.8f
#define EV_DUSK 12.8f
#define EV_END 12.8f
static void iris_at(float z, float pf)
{
    float k = 2.33f * z;
    disc(C, C, LID_IRIS * k, INK, 1);
    if (pf > 0) disc(C, C, LID_PUP * k * pf, 0, 1);
}
#define FOLD .9f
#define BLOOM .8f
static void edge_ring(float q, float a) { if (q > 0) ring(C, C, EDGE, 3.5f, INK, a, cl(q)); }
static float ring_of(float h) { return cl((h - QUIET) / WRAP); }
static void hole(float r, float band)
{
    if (r <= 0) return;
    if (r <= band / 2 + .01f) disc(C, C, r, INK, 1);
    else ring(C, C, r - band / 2, band, INK, 1, 1);
}

/* ---- what is inside: the dream, told; its words; the night's question ---- */
static void dream_view(float a, float t)
{
    if (a <= 0) return;
    float lv = .35f + .65f * pm_abs(pm_sin(t * 2.1f) * pm_sin(t * .73f + 1)), h = 12 * lv;
#define DX(x) (C + 1.6f * (x))
#define DY(y) (C - 14 + 1.6f * (y))
    float px = -45, py = h;
    mask_begin();
    for (int i = 1; i <= 5; i++) {
        float x = -45 + 18 * i;
        mask_line(DX(px), DY(py), DX(x), DY(-h), 8); px = x; py = -h;
        if (i < 5) { mask_line(DX(px), DY(py), DX(x), DY(h), 8); py = h; }
    }
    mask_end(INK, a);
    text(&R16, "tell it as if it\xe2\x80\x99s happening now", C, C + 54, 1, GREY, a * (1 - sm(5, 7, t)));
}
/* the dream's own words pass through the centre one at a time; a tap keeps the one showing. A sample dream stands in
   for speech to text, which the puck doesn't have yet */
static const char *WORDS[] = { "a", "white", "horse", "stood", "in", "the", "kitchen", "my", "father", "opened", "the", "door", "to", "the", "sea" };
#define NWORDS 15
#define WORD_T 1.5f
#define KEEP_SAMPLE ((1 << 2) | (1 << 8) | (1 << 14))
static float words_end(void) { return NWORDS * WORD_T + 1.2f; }
static void words_view(float t, uint16_t kept, float a)
{
    int i = (int)(t / WORD_T);
    float f = t / WORD_T - i;
    if (i < NWORDS && !(kept >> i & 1)) text(&R28, WORDS[i], C, C - 14, 1, GREY, sm(0, .25f, f) * (1 - sm(.75f, 1, f)) * a);
    int n = 0;
    for (int k = 0; k < NWORDS; k++) if ((kept >> k & 1) && k * WORD_T <= t) n++;
    int idx = 0;
    for (int k = 0; k < NWORDS; k++) {
        if (!(kept >> k & 1)) continue;
        float born = sm(k * WORD_T, k * WORD_T + .6f, t);
        if (k * WORD_T <= t) idx++;
        if (born <= 0) continue;
        float y = mix(C - 14, C + 56, ez(born)), sz = mix(28, 17, ez(born)), x = C + ((idx - 1) - (n - 1) / 2.f) * 72 * ez(born);
        text(&R28, WORDS[k], x, y, sz / 28, INK, a);
    }
}
static void night_view(float a, float t)
{
    text(&R26, "am I dreaming?", C, C - 8, 1, INK, a);
    text(&R16, "say it aloud, 3 times", C, C + 30, 1, GREY, a * (1 - sm(8, 10, t)));
}

/* ---- at rest: the point, "referent" (white) over the top and "am I dreaming?" (grey) under the bottom, upright,
   round a compass watch: 60 marks, the four points stronger; it tells neither the time nor north ---- */
#define TR 176.f
static void ring_words(float a)
{
    if (a <= 0) return;
    static const char *top = "referent", *bot = "am I dreaming?";
    float natural = 0, wt = 0, wb = 0;
    int letters = 0;
    for (const char *p = top; *p; p++, letters++) natural += adv(&L19, (unsigned)*p);
    for (const char *p = bot; *p; p++, letters++) natural += *p == ' ' ? 6 : adv(&L19, (unsigned)*p);
    float circ = 2 * PM_PI * TR, sp = (circ - natural) / (letters + 6);
    for (const char *p = top; *p; p++) wt += adv(&L19, (unsigned)*p) + sp;
    for (const char *p = bot; *p; p++) wb += (*p == ' ' ? 6 : adv(&L19, (unsigned)*p)) + sp;
    wt -= sp; wb -= sp;
    float th = -PM_PI / 2 - wt / 2 / TR;
    for (const char *p = top; *p; p++) {
        float w = adv(&L19, (unsigned)*p) / TR, mid = th + w / 2;
        put_char(&L19, (unsigned)*p, C + TR * pm_cos(mid), C + TR * pm_sin(mid), mid + PM_PI / 2, 1, INK, a);
        th += w + sp / TR;
    }
    th = PM_PI / 2 + wb / 2 / TR;
    for (const char *p = bot; *p; p++) {
        float w = (*p == ' ' ? 6 : adv(&L19, (unsigned)*p)) / TR, mid = th - w / 2;
        if (*p != ' ') put_char(&L19, (unsigned)*p, C + TR * pm_cos(mid), C + TR * pm_sin(mid), mid - PM_PI / 2, 1, GREY, a);
        th -= w + sp / TR;
    }
}
static void clock_face(float a)
{
    if (a <= 0) return;
    for (int i = 0; i < 60; i++) {
        float th = i / 60.f * 2 * PM_PI - PM_PI / 2, c = pm_cos(th), s = pm_sin(th);
        int hour = i % 5 == 0, card = hour && (i / 5) % 3 == 0;
        float r0 = !hour ? 216 : card ? 205 : 212, w = hour ? (card ? 3 : 2.4f) : 1.3f, al = card ? .85f : hour ? .55f : .4f;
        line(C + r0 * c, C + r0 * s, C + 221 * c, C + 221 * s, w, w, card ? INK : GREY, a * al);
    }
}
/* ---- one moment ---- */
static void frame(int m, float t, float h, uint16_t kept)
{
    clear();
    switch (m) {
    case DG_NIGHT: drawn_eye(0, 0, 1, 0, 1); edge_ring(ring_of(h), 1); return;   /* the closed eye, all night */
    case DG_WAKE:   /* the lid opens; a moment; into the pupil's black */
        if (t < W_OPEN) { drawn_eye(t / W_OPEN, t / W_OPEN, 1, 0, 1); edge_ring(1, 1 - sm(0, .8f, t)); return; }
        {
            float t2 = t - W_OPEN - W_HOLD, z = pm_exp(pm_log(RIM / (LID_PUP * 2.33f)) * pm_pow(sm(0, W_ZOOM, t2), 2));
            drawn_eye(1, 1, z, W_LIFT * sm(-W_HOLD, W_ZOOM * .6f, t2), 1);
            dream_view(sm(W_ZOOM - .2f, W_ZOOM + 1, t2), t2 - W_ZOOM);
        }
        return;
    case DG_DREAM: rim(1); dream_view(1, t + .8f); return;
    case DG_WORDS: rim(1); dream_view(1 - sm(0, .8f, t), t + 5); words_view(t, kept, 1); return;
    case DG_OUT:
        if (t < OUT_AXES) {
            float r = 0;
            (void)r;
            words_view(words_end(), kept, 1 - sm(0, 1, t));
            /* the white rim draws in and becomes the point (Kevin) */
            float q = ez(t / OUT_RING), ro = mix(RIM + 24, POINT, q), ri = pm_max(0, ro - mix(24, POINT, q));
            if (ri > 0) ring(C, C, (ro + ri) / 2, ro - ri, INK, 1, 1); else disc(C, C, ro, INK, 1);
            return;
        }
        axes(AX_START + (t - OUT_AXES), 1); return;
    case DG_DAY: axes(TL_END, 0); edge_ring(ring_of(h), 1); return;
    case DG_FOLD: gather(0, 1, 1 - ez(pm_min(1, t / FOLD))); hole(POINT, WEIGHT); { float k = .8f * sm(FOLD * .4f, FOLD, t); ring_words(k); clock_face(k); } return;
    case DG_REST: { float q = sm(0, OPEN_HOLD, h); disc(C, C, POINT * (1 + .8f * q), INK, 1); ring_words(.8f * (1 - .5f * q)); clock_face(.8f * (1 - .5f * q)); } return;   /* h: the 1 s hold */
    case DG_BLOOM: gather(0, 1, ez(pm_min(1, t / BLOOM))); hole(POINT, WEIGHT); { float k = .8f * (1 - sm(0, BLOOM * .5f, t)); ring_words(k); clock_face(k); } return;
    case DG_DUSK:
        if (t < NZ_GATHER) { gather(t, 1, -1); edge_ring(1, 1 - sm(0, .8f, t)); if (t > 5) hole(POINT, WEIGHT); return; }
        if (t < EV_PUP0) { hole(POINT, WEIGHT); return; }
        {
            float z0 = POINT / (LID_IRIS * 2.33f), zm = RIM / (LID_PUP * 2.33f), e = sm(EV_Z0, EV_Z1, t);
            iris_at(pm_exp(pm_log(z0) + (pm_log(zm) - pm_log(z0)) * e * e), ez(cl((t - EV_PUP0) / (EV_PUP1 - EV_PUP0))));
            night_view(sm(EV_W0, EV_W1, t), t - EV_W0);
        }
        return;
    case DG_INTENT: rim(1); night_view(1, t + 1.2f); return;
    case DG_CLOSE:   /* out of the pupil; the lid and lashes come into view; it closes */
        rim(1 - sm(1, 1.6f, t));
        night_view(1 - sm(0, 1, t), t + 3);
        {
            float e = sm(1, 6.5f, t), zm = pm_log(RIM / (LID_PUP * 2.33f));
            drawn_eye(1 - ez((t - 7.6f) / 3.5f), 1 - sm(9.8f, 12, t), pm_exp(zm * (1 - e) * (1 - e)), 0, sm(4.6f, 6.6f, t));
        }
        return;
    }
}

/* ================= the finger and the clock ================= */
static void go(door_t *d, int m) { d->mode = m; d->t0 = d->now; d->h = 0; d->tap = 0; }
/* the long press: time held at the centre; let go during the ring and it unwinds over about a second */
static int press(door_t *d, float dt, int ok)
{
    if (d->down && d->centre && ok) d->h += dt;
    else d->h = d->h > QUIET ? pm_max(QUIET, d->h - dt * WRAP / 1.1f) : 0;
    if (!d->down && d->h <= QUIET) d->h = 0;
    return d->h >= FULL;
}
static int morning(const door_t *d) { return d->day != d->closed_day; }

static void init_consts(void)
{
    m3 RT;
    for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) RT.m[i][j] = RF.m[j][i];
    ANGLE = pm_acos((RT.m[0][0] + RT.m[1][1] + RT.m[2][2] - 1) / 2);
    v3 a = { RT.m[2][1] - RT.m[1][2], RT.m[0][2] - RT.m[2][0], RT.m[1][0] - RT.m[0][1] };
    AXIS = a;
}
void door_init(door_t *d, uint32_t now_ms, int32_t day, int32_t closed_day)
{
    init_consts();
    lid_init();
    uint8_t *m = d->mask;
    for (int i = 0; i < DG_W * DG_H; i++) m[i] = 0;
    d->base = now_ms; d->now = 0; d->day = day; d->closed_day = closed_day;
    d->down = d->centre = d->tap = 0; d->kept = 0; d->events = 0; d->idle = 0;
    d->idle_s = 20;
    go(d, DG_NIGHT);
}
void door_touch(door_t *d, int down, int x, int y, uint32_t now_ms)
{
    (void)now_ms;
    if (down) {
        float dx = x - C, dy = y - C;
        d->down = 1; d->tap = 1; d->centre = dx * dx + dy * dy < 130 * 130;
    } else d->down = 0;
}
void door_test_morning(door_t *d) { d->closed_day = d->day - 1; d->events |= DG_EV_SAVE; }

uint32_t door_tick(door_t *d, uint32_t now_ms, int32_t day)
{
    float now = (now_ms - d->base) / 1000.f, dt = pm_min(.05f, now - d->now);
    if (dt < 0) dt = 0;
    d->now = now; d->day = day;
    float t = now - d->t0;
    switch (d->mode) {
    case DG_NIGHT: if (press(d, dt, morning(d))) go(d, DG_WAKE); break;
    case DG_WAKE: if (t > W_LEN) go(d, DG_DREAM); break;
    case DG_DREAM: if (d->tap && t > .6f) { go(d, DG_WORDS); d->kept = 0; } d->tap = 0; break;
    case DG_WORDS: {
        int i = (int)(t / WORD_T);
        if (d->tap && i < NWORDS) d->kept |= (uint16_t)(1 << i);
        d->tap = 0;
        if (t > words_end()) go(d, DG_OUT);
        break;
    }
    case DG_OUT: if (t > AX_END) { go(d, DG_DAY); d->idle = now; } break;
    case DG_DAY:
        if (d->down) d->idle = now;
        if (press(d, dt, 1)) go(d, DG_DUSK);
        else if (!d->down && d->h == 0 && now - d->idle > d->idle_s) go(d, DG_FOLD);
        break;
    case DG_FOLD: if (d->down) go(d, DG_BLOOM); else if (t > FOLD) go(d, DG_REST); break;
    case DG_REST:   /* a 1 s hold at the centre opens it (a tap does nothing: not in a pocket); held on, the long press carries on in the day */
        if (d->down && d->centre) d->h += dt; else d->h = 0;
        if (d->h >= OPEN_HOLD) go(d, DG_BLOOM);
        break;
    case DG_BLOOM: if (t > BLOOM) { go(d, DG_DAY); d->idle = now; } break;
    case DG_DUSK: if (t > EV_DUSK) go(d, DG_INTENT); break;
    case DG_INTENT: if (d->tap && t > .6f) go(d, DG_CLOSE); d->tap = 0; break;
    case DG_CLOSE: if (t > EV_END) { go(d, DG_NIGHT); d->down = 0; d->closed_day = day; d->events |= DG_EV_SAVE; } break;
    }
    uint32_t e = d->events;
    d->events = 0;
    return e;
}
void door_render(door_t *d, uint8_t *fb)
{
    FB = fb; D = d;
    frame(d->mode, d->now - d->t0, d->h, d->mode == DG_OUT || d->mode == DG_WORDS ? d->kept : 0);
}
int door_busy(const door_t *d)
{
    /* at rest (night, or the day's resting face) the screen may sleep; everything else moves or waits on a touch */
    return !((d->mode == DG_NIGHT || d->mode == DG_REST) && d->h == 0 && !d->down);
}

/* the whole day as one sequence (the mockup's SEQ) */
typedef struct { int m; float len; int hold; } seq_t;
static const seq_t SEQ[] = {
    { DG_NIGHT, 1.5f, 0 }, { DG_NIGHT, FULL, 1 }, { DG_WAKE, W_LEN, 0 }, { DG_DREAM, 4, 0 }, { DG_WORDS, NWORDS * WORD_T + 1.2f, 0 },
    { DG_OUT, AX_END, 0 }, { DG_DAY, 2, 0 }, { DG_FOLD, FOLD, 0 }, { DG_REST, 3, 0 }, { DG_BLOOM, BLOOM, 0 }, { DG_DAY, 1.5f, 0 }, { DG_DAY, FULL, 1 },
    { DG_DUSK, EV_DUSK, 0 }, { DG_INTENT, 4, 0 }, { DG_CLOSE, EV_END, 0 }, { DG_NIGHT, 2, 0 } };
float door_seq_len(void) { float s = 0; for (unsigned i = 0; i < sizeof SEQ / sizeof SEQ[0]; i++) s += SEQ[i].len; return s; }
void door_render_at(door_t *d, float s, uint8_t *fb)
{
    FB = fb; D = d;
    init_consts();
    lid_init();
    for (unsigned i = 0; i < sizeof SEQ / sizeof SEQ[0]; i++) {
        if (s < SEQ[i].len) { frame(SEQ[i].m, s, SEQ[i].hold ? s : 0, KEEP_SAMPLE); return; }
        s -= SEQ[i].len;
    }
    frame(DG_NIGHT, 0, 0, 0);
}
