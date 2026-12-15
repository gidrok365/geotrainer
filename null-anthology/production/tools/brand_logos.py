#!/usr/bin/env python3
"""NULL ANTHOLOGY logo set -> SVG (text converted to outlines, no font dependency). Usage: brand_logos.py OUTDIR NULL_STATIC_SVG"""
import sys, re, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
OUT, NULLSVG = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
FD = 'node_modules/@fontsource/inter/files/'
F7 = TTFont(FD + 'inter-latin-700-normal.woff'); F4 = TTFont(FD + 'inter-latin-400-normal.woff')
def text_path(font, text, size, track=0):
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm; k = size / upm; x = 0; ds = []
    for ch in text:
        gn = cmap.get(ord(ch))
        if gn is None: continue
        pen = SVGPathPen(gs); tp = TransformPen(pen, (k, 0, 0, -k, x, 0)); gs[gn].draw(tp); ds.append(pen.getCommands())
        x += gs[gn].width * k + track
    return ' '.join(ds), x - track
INK = '#ECEFF4'; CY = '#88C0D0'; MUT = '#8892A6'; BG = '#05070B'
def symbol(cx, cy, s, c):  # the series mark: circle + 30-degree slash (exactly as in the film's bug)
    return f'<g transform="translate({cx},{cy}) scale({s})" fill="none" stroke="{c}" stroke-width="10" stroke-linecap="round"><circle r="70"/><line x1="0" y1="-86" x2="0" y2="86" transform="rotate(30)"/></g>'
def word(x, y, text, size, track, c, font=F7, anchor='start'):
    d, w = text_path(font, text, size, track); ox = x - (w / 2 if anchor == 'middle' else 0)
    return f'<path transform="translate({ox:.1f},{y})" d="{d}" fill="{c}"/>', w
# ---- palettes per variant: (ink, accent, muted, bg or None)
VAR = {'color': (INK, CY, MUT, BG), 'color_transparent': (INK, CY, MUT, None), 'mono_black': ('#000', '#000', '#000', None), 'mono_white': ('#fff', '#fff', '#fff', None)}
def svg(w, h, body, bg):
    r = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{r}{body}</svg>'
def logo_symbol(v):
    ink, ac, mu, bg = VAR[v]; return svg(1000, 1000, symbol(500, 500, 4.4, ink), bg)
def logo_text(v):
    ink, ac, mu, bg = VAR[v]; W, H = 2400, 900
    n, nw = word(W / 2 + 40, 520, 'NULL', 440, 120, ink, anchor='middle')
    a, aw = word(W / 2, 660, 'ANIMATED ANTHOLOGY', 74, 40, ac, anchor='middle')
    rule = f'<line x1="{W/2-nw/2:.0f}" y1="590" x2="{W/2+nw/2:.0f}" y2="590" stroke="{mu}" stroke-width="3" opacity="0.7"/>'
    return svg(W, H, n + rule + a, bg)
def recolor(svgtxt, v):
    ink = VAR[v][0]
    inner = re.sub(r'^<svg[^>]*>|</svg>$', '', svgtxt)
    if v.startswith('mono'):
        inner = re.sub(r'<ellipse[^>]*rx="11"[^>]*></ellipse>', '', inner)  # shoe shadows
        inner = re.sub(r'<defs>.*?</defs>', '', inner)
        inner = re.sub(r'<(circle|line|path|ellipse)[^>]*blur[^>]*>(</\1>)?', '', inner)
        inner = re.sub(r'fill="url\([^)]*\)"', 'fill="none"', inner)
        inner = re.sub(r'<circle([^>]*?) fill="[^"]*"([^>]*stroke=)', r'<circle\1 fill="none"\2', inner)
        inner = re.sub(r'<circle([^>]*stroke=[^>]*?) fill="[^"]*"', r'<circle\1 fill="none"', inner)
        inner = re.sub(r'(fill|stroke)="rgba\([^)]*\)"', lambda m: f'{m.group(1)}="{ink}"', inner)
        inner = re.sub(r'(fill|stroke)="(?!none)#[0-9a-fA-F]{3,6}"', lambda m: f'{m.group(1)}="{ink}"', inner)
        # remove coat-detail lines that would vanish in a flat silhouette
    return inner
def logo_char(v):
    ink, ac, mu, bg = VAR[v]; W, H = 2400, 1000
    src = open(NULLSVG).read(); fig = recolor(src, v)
    s = 0.86 * H / 440  # viewBox is 280x440 centred on x=0; feet at y=0
    halo = '' if v.startswith('mono') or v == 'color_transparent' else ''
    fg = f'<g transform="translate(420,{H-70}) scale({s:.3f})">{fig}</g>'
    n, nw = word(930, 560, 'NULL', 330, 90, ink); a, aw = word(938, 680, 'ANIMATED ANTHOLOGY', 62, 30, ac)
    rule = f'<line x1="938" y1="610" x2="{938+max(nw,aw)-10:.0f}" y2="610" stroke="{mu}" stroke-width="3" opacity="0.7"/>'
    disc = '' if v.startswith('mono') else f'<circle cx="420" cy="{H/2+10}" r="400" fill="#16233a" opacity="0.55"/>' if bg else ''
    return svg(W, H, disc + fg + n + rule + a, bg)
for name, fn in [('1_symbol', logo_symbol), ('2_wordmark', logo_text), ('3_with_NULL_character', logo_char)]:
    for v in VAR:
        open(f'{OUT}/NULL_logo_{name}_{v}.svg', 'w').write(fn(v))
print(len(os.listdir(OUT)), 'svg')
# watermark 150x150 (white symbol, transparent) for the YouTube video watermark
open(f'{OUT}/NULL_youtube_watermark_150.svg', 'w').write(svg(150, 150, symbol(75, 75, 0.62, '#ffffff'), None))
