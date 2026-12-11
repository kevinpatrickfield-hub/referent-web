#!/usr/bin/env python3
"""Make colour/: the same app with stone mode (colour) on from the start, its own saved journey,
and the test menu behind 15 quick taps instead of 5. Run after every change to index.html:
(v0.61: TEST_MENU is false in index.html, so the colour edition shows the Light Phone mode with no test menu, like the main link.)
    python3 tools/build-colour.py
"""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / "index.html").read_text()

def swap(a, b, n=1):
    global s
    if s.count(a) != n:
        sys.exit(f"build-colour: expected {n} of {a!r}, found {s.count(a)}")
    s = s.replace(a, b)

swap("K='referent-web-1'", "K='referent-web-colour-1'")
swap("stone:false,seenHow:false})", "stone:true,seenHow:false})")
swap("taps=taps.filter(x=>t-x<1500);taps.push(t);if(TEST_MENU&&taps.length>=5)", "taps=taps.filter(x=>t-x<6000);taps.push(t);if(TEST_MENU&&taps.length>=15)", 2)
swap('<link rel="apple-touch-icon" href="apple-touch-icon.png">', '<link rel="apple-touch-icon" href="../apple-touch-icon.png">')
swap('<link rel="icon" type="image/png" href="icon-192.png">', '<link rel="icon" type="image/png" href="../icon-192.png">')

out = root / "colour"
out.mkdir(exist_ok=True)
(out / "index.html").write_text(s)
m = json.loads((root / "manifest.webmanifest").read_text())
for icon in m["icons"]:
    icon["src"] = "../" + icon["src"]
(out / "manifest.webmanifest").write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n")
print("colour/ written")
