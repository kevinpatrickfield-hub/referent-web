#!/usr/bin/env python3
"""Builds the workshop copy (Dec 22): workshop/home, workshop/flow and workshop/dream, from home, flow and dream.

The field copy (/home/) is what Kevin and the field test use; the workshop copy (/workshop/home/) is where changes can be
tried. They live on the same site, so they would share saved data; here every storage name is renamed, so each copy keeps
its own and neither can touch the other's. Run after changing home, flow or dream, and commit workshop/ too.
"""
import os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'workshop')

# quoted storage names only (keys, prefixes, IndexedDB names); file names like referent-reflect.txt are left alone
NAMES = re.compile(r"""(['"`])referent-(home|gather-|flow-1|dream|timer-)""")
def rename(m):
    q, n = m.group(1), m.group(2)
    return q + 'referent-workshop' + ('' if n == 'home' else '-' + n)

def build_text(path, text):
    text = NAMES.sub(rename, text)
    if path.endswith('index.html') and 'COPYNAME=' in text:
        text = text.replace("COPYNAME='field test no.1'", "COPYNAME='workshop'")
    if path.endswith('manifest.webmanifest'):
        text = text.replace('"name": "referent"', '"name": "referent workshop"').replace('"short_name": "referent"', '"short_name": "workshop"')
    return text

if os.path.isdir(OUT):
    shutil.rmtree(OUT)
for part in ('home', 'flow', 'dream'):
    src, dst = os.path.join(ROOT, part), os.path.join(OUT, part)
    for dirpath, _, files in os.walk(src):
        rel = os.path.relpath(dirpath, src)
        os.makedirs(os.path.join(dst, rel), exist_ok=True)
        for f in files:
            s, d = os.path.join(dirpath, f), os.path.join(dst, rel, f)
            if f.endswith(('.html', '.js', '.webmanifest', '.css', '.json')):
                with open(s, encoding='utf-8') as fh:
                    t = fh.read()
                with open(d, 'w', encoding='utf-8') as fh:
                    fh.write(build_text(f, t))
            else:
                shutil.copy2(s, d)

# check: nothing in the workshop copy still names the field copy's storage
left = []
for dirpath, _, files in os.walk(OUT):
    for f in files:
        if f.endswith(('.html', '.js')):
            t = open(os.path.join(dirpath, f), encoding='utf-8').read()
            left += [(f, m.group(0)) for m in NAMES.finditer(t)]
print('workshop built' if not left else 'LEFT: %r' % left[:10])
