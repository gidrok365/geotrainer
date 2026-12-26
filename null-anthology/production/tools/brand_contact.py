#!/usr/bin/env python3
"""Contact sheets for fast approval. usage: brand_contact.py KITROOT OUTDIR"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
root, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf') else ImageFont.load_default()
def sheet(files, name, cell_h=320, cols=4, maxw=700):
    ims = []
    for f in files:
        im = Image.open(f).convert('RGBA'); bg = Image.new('RGBA', im.size, (60, 64, 72, 255)); bg.alpha_composite(im); im = bg.convert('RGB')
        s = min(cell_h / im.height, maxw / im.width); ims.append((im.resize((max(1, int(im.width * s)), max(1, int(im.height * s)))), os.path.basename(f)))
    cw = max(i.width for i, _ in ims) + 24; rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cw * cols + 24, rows * (cell_h + 56) + 24), (18, 20, 26)); d = ImageDraw.Draw(S)
    for n, (im, nm) in enumerate(ims):
        x = 24 + (n % cols) * cw; y = 24 + (n // cols) * (cell_h + 56); S.paste(im, (x, y)); d.text((x, y + im.height + 8), nm[:48], fill=(200, 208, 222), font=FONT)
    S.save(f'{out}/{name}.png'); return S.size
pages = [('01_YOUTUBE_banners_avatars', ['YOUTUBE_BANNERS', 'YOUTUBE_AVATARS'], 3), ('02_YOUTUBE_thumbnails_playlists', ['EPISODE_THUMBNAILS'], 3), ('03_SHORTS_covers', ['SHORTS_COVERS'], 5),
         ('04_INSTAGRAM_posts', ['INSTAGRAM'], 6), ('05_TIKTOK_FACEBOOK', ['TIKTOK', 'FACEBOOK'], 5), ('06_LOGOS', ['LOGOS'], 4), ('07_PROFILE_mockups', ['BRAND_GUIDELINES'], 2)]
for name, dirs, cols in pages:
    fs = []
    for d in dirs: fs += sorted(glob.glob(f'{root}/{d}/*.png') + glob.glob(f'{root}/{d}/*/PNG/*.png'))
    fs = [f for f in fs if 'safe_zone' not in f and 'contact' not in f and 'brandbook_pages' not in f and 'model_sheet' not in f]
    if name.startswith('06'): fs = [f for f in fs if 'color_transparent' not in f]
    if fs: print(name, len(fs), sheet(fs, name, cols=cols, cell_h=360 if cols <= 3 else 300))
