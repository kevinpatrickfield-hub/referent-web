"""Turn the PGM frames from frames.c into PNGs on a round screen, and one contact sheet.
   python3 sheet.py FRAMEDIR OUTDIR"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
# the same warm white the puck uses (see palette in firmware/main/display.c)
lut_r = [l for l in range(256)]
lut_g = [round(l * .985) for l in range(256)]
lut_b = [round(l * (.93 + .055 * l / 255)) for l in range(256)]
names = sorted(f[:-4] for f in os.listdir(src) if f.endswith('.pgm'))
mask = Image.new('L', (466, 466), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 465, 465), fill=255)
tiles = []
for n in names:
    g = Image.open(f'{src}/{n}.pgm')
    im = Image.merge('RGB', (g.point(lut_r), g.point(lut_g), g.point(lut_b)))
    tile = Image.new('RGB', (500, 500), (24, 24, 24))
    ImageDraw.Draw(tile).ellipse((8, 8, 491, 491), fill=(40, 40, 40))
    tile.paste(im, (17, 17), mask)
    tile.save(f'{dst}/{n}.png')
    tiles.append((n, tile))
cols = 4
rows = (len(tiles) + cols - 1) // cols
sheet = Image.new('RGB', (cols * 520 + 20, rows * 560 + 20), (24, 24, 24))
d = ImageDraw.Draw(sheet)
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
except Exception:
    font = ImageFont.load_default()
for k, (n, t) in enumerate(tiles):
    x, y = 20 + (k % cols) * 520, 20 + (k // cols) * 560
    sheet.paste(t, (x, y))
    d.text((x + 6, y + 506), n[3:].replace('-', ' '), fill=(200, 200, 200), font=font)
sheet.save(f'{dst}/sheet.png')
