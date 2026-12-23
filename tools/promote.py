#!/usr/bin/env python3
"""Promotes the newest version to the field copy, only when Kevin says it's ready (Dec 23).

Copies src/home, src/flow and src/dream over home, flow and dream: the field copy, where real journeys are kept.
Saved progress lives on each phone, not here, so promoting changes the app and never the journeys; but every change
must still keep the days already done (see README). Prints the version before and after. Commit home/, flow/, dream/.
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ver = lambda d: (re.search(r"VERSION='([0-9.]+)'", open(os.path.join(ROOT, d, 'home', 'index.html'), encoding='utf-8').read()) or [None, '?'])[1]
old, new = ver('.'), ver('src')
if '--yes' not in sys.argv:
    print('field copy is v%s; src is v%s. Run again with --yes once Kevin has said v%s is ready.' % (old, new, new))
    sys.exit(1)
for part in ('home', 'flow', 'dream'):
    dst = os.path.join(ROOT, part)
    shutil.rmtree(dst)
    shutil.copytree(os.path.join(ROOT, 'src', part), dst)
print('field copy: v%s -> v%s' % (old, ver('.')))
