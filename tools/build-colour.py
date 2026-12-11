#!/usr/bin/env python3
"""Make colour/: the same app with its own saved journey (and its own icons path). Since v0.61 it starts
in the Light Phone mode like the main link; stone mode is a switch in the test menu (hold the ? for 15 s).
Run after every change to index.html:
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
