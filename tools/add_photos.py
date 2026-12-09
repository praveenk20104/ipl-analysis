"""
Bulk-add player photos to the dashboard.

Usage (from project root):
    pip install pillow
    python tools/add_photos.py path/to/your/photos

Name each photo after the player in ANY of these ways:
    virat-kohli.jpg   |  Virat Kohli.png   |  V Kohli.webp   |  v-kohli.jpeg
The script matches it to the right player, crops it square (keeping the face/top),
resizes to 400x400, saves as WebP in public/players/<slug>.webp and prints a report.
Then run `npm run build` (or just deploy) – photos appear everywhere automatically.
Only use photos you have the rights to use.
"""
import json, re, sys, difflib, os
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
meta = json.loads((ROOT / 'public/data/meta.json').read_text(encoding='utf-8'))
norm = lambda s: re.sub(r'[^a-z0-9]+', '', s.lower())
lookup = {}
for slug, short, full, *_ in meta['players']:
    for key in {slug, short, full}: lookup.setdefault(norm(key), slug)
keys = list(lookup)

def match(stem):
    k = norm(stem)
    if k in lookup: return lookup[k], 'exact'
    close = difflib.get_close_matches(k, keys, n=1, cutoff=0.86)
    return (lookup[close[0]], 'fuzzy') if close else (None, None)

def main(folder):
    out = ROOT / 'public/players'; out.mkdir(parents=True, exist_ok=True)
    files = [p for p in Path(folder).iterdir() if p.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp'}]
    ok = fuzzy = 0; missed = []; added = []
    for p in sorted(files):
        slug, how = match(p.stem)
        if not slug: missed.append(p.name); continue
        im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
        w, h = im.size; s = min(w, h)
        im = im.crop(((w - s) // 2, 0, (w - s) // 2 + s, s)).resize((400, 400), Image.LANCZOS)  # keep top (face)
        im.save(out / f'{slug}.webp', 'WEBP', quality=82, method=6)
        ok += 1; fuzzy += how == 'fuzzy'; added.append(slug)
        print(f'  ✓ {p.name:40s} → {slug}.webp' + ('   (fuzzy match – please check)' if how == 'fuzzy' else ''))
    # keep a credits file next to the photos: fill in the credit/licence for each photo
    cf = out / 'photo-credits.csv'
    have = {l.split(',')[0] for l in cf.read_text(encoding='utf-8').splitlines()[1:]} if cf.exists() else set()
    new = [s for s in added if s not in have]
    if new:
        write_header = not cf.exists() or cf.stat().st_size == 0
        with cf.open('a', encoding='utf-8') as fh:
            if write_header: fh.write('slug,credit\n')
            for s_ in new: fh.write(f'{s_},\n')
    print(f'\nAdded {ok} photos ({fuzzy} fuzzy matches).')
    print(f'Credits: fill in public/players/photo-credits.csv (e.g. "Photo: Jane Doe / CC BY-SA 4.0").')
    if missed: print('Not matched (rename to the player name or slug from players list):\n  ' + '\n  '.join(missed))

if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    main(sys.argv[1])
