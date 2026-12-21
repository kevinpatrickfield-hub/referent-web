/* Host frame renderer: draws moments of the doorway's day to PGM files, to compare with the mockup.
   cc -O2 -Icore -o /tmp/dframes tools/frames.c core/door.c && /tmp/dframes out-dir t1 t2 ... */
#include <stdio.h>
#include <stdlib.h>
#include "door.h"
int main(int argc, char **argv)
{
    static door_t d;
    static uint8_t fb[DG_W * DG_H];
    door_init(&d, 0, 1, 0);
    if (argc < 3) { printf("sequence %.1f s\n", door_seq_len()); return 0; }
    for (int i = 2; i < argc; i++) {
        float s = (float)atof(argv[i]);
        door_render_at(&d, s, fb);
        char p[512];
        snprintf(p, sizeof p, "%s/c_%02d.pgm", argv[1], i - 2);
        FILE *f = fopen(p, "wb");
        fprintf(f, "P5 %d %d 255\n", DG_W, DG_H);
        fwrite(fb, 1, sizeof fb, f);
        fclose(f);
    }
    return 0;
}
