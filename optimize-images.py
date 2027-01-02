"""Build smaller delivery assets; preserve PNG masters and five edit rectangles."""
import json
import re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / 'assets'
LEVELS = [('001', 'room', 'game.js'), ('002', 'student', 'level-002.js'),
          ('003', 'collector', 'level-003.js'),
          ('005', 'shadow-charcoal', 'level-005.js'), ('006', 'anime-room', 'level-006.js'), ('007', 'observatory', 'level-007.js'), ('008', 'tailor', 'level-008.js'), ('009', 'block-room', 'level-009.js'), ('012', 'radio', 'level-012.js'), ('013', 'attic', 'level-013.js'), ('014', 'sleeper', 'level-014.js'), ('015', 'beacon', 'level-015.js'), ('016', 'bakery', 'level-016.js'), ('017', 'sento', 'level-017.js'), ('018', 'diary', 'level-018.js'), ('019', 'yearbook', 'level-019.js'), ('020', 'midnight', 'level-020.js'), ('021', 'firstlight', 'level-021.js'), ('022', 'prototype', 'level-022.js')]

def build():
    report = []
    replacements = {}
    for number, stem, config_name in LEVELS:
        a_path, b_path = ASSETS / f'{stem}-a.png', ASSETS / f'{stem}-b.png'
        a, b = Image.open(a_path).convert('RGB'), Image.open(b_path).convert('RGBA')
        assert a.size == b.size
        text = (ROOT / config_name).read_text(encoding='utf-8')
        clips = [list(map(int, m.split(','))) for m in re.findall(r'[\"\']?clip[\"\']?\s*:\s*\[([\d,\s]+)\]', text)]
        assert len(clips) == 5, (config_name, clips)
        a.save(ASSETS / f'{stem}-a.webp', quality=94, method=6)
        patch = Image.new('RGBA', a.size)
        for x, y, w, h in clips:
            assert x >= 0 and y >= 0 and x + w <= a.width and y + h <= a.height
            patch.paste(b.crop((x, y, x+w, y+h)), (x, y))
        patch_path = ASSETS / f'{stem}-edits.webp'
        patch.save(patch_path, lossless=True, method=6, exact=True)
        # Lossless edit layer must contain the exact original B pixels.
        decoded = Image.open(patch_path).convert('RGBA')
        for x, y, w, h in clips:
            box = (x, y, x+w, y+h)
            assert decoded.crop(box).tobytes() == b.crop(box).tobytes()
        thumb = a.copy()
        thumb.thumbnail((640, 640), Image.Resampling.LANCZOS)
        thumb.save(ASSETS / f'{stem}-thumb.webp', quality=84, method=6)
        replacements[f'assets/{stem}-a.png'] = f'assets/{stem}-a.webp'
        replacements[f'assets/{stem}-b.png'] = f'assets/{stem}-edits.webp'
        before = a_path.stat().st_size + b_path.stat().st_size
        after = (ASSETS / f'{stem}-a.webp').stat().st_size + patch_path.stat().st_size
        report.append(dict(level=number, width=a.width, height=a.height,
                           before_bytes=before, after_bytes=after,
                           reduction_percent=round((1-after/before)*100, 1)))

    cover = Image.open(ASSETS / 'room-3d-cover.png').convert('RGB')
    cover.thumbnail((640, 640), Image.Resampling.LANCZOS)
    cover.save(ASSETS / 'room-3d-cover-thumb.webp', quality=84, method=6)
    # Never rewrite original source images or publish-preview master references.
    for path in list(ROOT.glob('*.html')) + [ROOT / x[2] for x in LEVELS]:
        text = path.read_text(encoding='utf-8')
        for old, new in replacements.items():
            text = text.replace(old, new)
        if path.name in ('index.html', 'hall.html'):
            for _, stem, _ in LEVELS:
                text = text.replace(f'assets/{stem}-a.webp', f'assets/{stem}-thumb.webp')
            text = text.replace('assets/room-3d-cover.png', 'assets/room-3d-cover-thumb.webp')
            counter = [0]
            def hall_img(m):
                counter[0] += 1
                tag = m.group(0)
                tag = re.sub(r'\s(?:loading|decoding|fetchpriority)="[^"]*"', '', tag)
                priority = 'loading="eager" fetchpriority="high"' if counter[0] == 1 else 'loading="lazy"'
                return tag[:-1] + ' decoding="async" ' + priority + '>'
            text = re.sub(r'<img\b[^>]*>', hall_img, text)
        else:
            # B's <img> reuses A. Only the five verified edits are fetched as an SVG layer.
            for _, stem, _ in LEVELS:
                text = text.replace(f'<img src="assets/{stem}-edits.webp"', f'<img src="assets/{stem}-a.webp"')
            text = re.sub(r'<img\b([^>]*?)>', lambda m: m.group(0) if 'decoding=' in m.group(0) else '<img'+m.group(1)+' decoding="async">', text)
        # Bust cached config/game files when asset URLs change.
        text = re.sub(r'src="((?:level-00[2356789]|game)\.js)(?:\?[^"]*)?"', r'src="\1?v=20261220-webp"', text)
        path.write_text(text, encoding='utf-8')
    (ROOT / 'image-optimization-report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    from website_seo import build as build_seo
    build_seo(ROOT)
    print(json.dumps(report))

if __name__ == '__main__':
    build()
