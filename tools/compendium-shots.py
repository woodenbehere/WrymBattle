#!/usr/bin/env python3
"""Copies the smoke test's screenshots into the compendium as small WebP images.
   Usage:  node tools/smoke.js --out=/tmp/smk   then   python3 tools/compendium-shots.py /tmp/smk
   Existing captions and file links in docs/compendium/shots.json are kept; new screenshots get a caption made from
   their name, and old ones that the smoke test no longer takes are left alone."""
import json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]
out = os.path.join(ROOT, 'compendium', 'img')
meta_path = os.path.join(ROOT, 'docs', 'compendium', 'shots.json')
meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
os.makedirs(out, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):
        continue
    name = f[:-4].replace('+', '_')
    im = Image.open(os.path.join(src, f)).convert('RGB')
    if im.width > 960:
        im = im.resize((960, round(im.height * 960 / im.width)), Image.NEAREST)
    im.save(os.path.join(out, name + '.webp'), 'WEBP', quality=72, method=6)
    meta.setdefault(name, {'caption': name.replace('_', ' ').replace('-', ' ').capitalize(), 'files': []})
json.dump(dict(sorted(meta.items())), open(meta_path, 'w'), indent=1, ensure_ascii=False)
print(f'{len(meta)} screenshots in compendium/img')
