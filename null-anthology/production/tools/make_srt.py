#!/usr/bin/env python3
"""English SRT files from timeline.json (+ per-vertical-clip SRTs). Usage: make_srt.py OUTDIR"""
import json, sys, os, textwrap
FPS = 24
T = json.load(open('src/data/timeline.json')); P = json.load(open('src/launch/plan.json'))
TAG = {'SYSTEM': 'SYSTEM: ', 'MIRA': 'MIRA (phone): ', 'NULL_VO': 'NULL (V.O.): '}
def ts(s):
    s = max(0, s); ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{sec:02},{ms:03}'
def chunks(txt, n=84):
    """split long text at sentence/word boundaries into pieces of <= n chars"""
    import re
    if len(txt) <= n: return [txt]
    parts = re.split(r'(?<=[.!?…—])\s+', txt); out = []; cur = ''
    for p in parts:
        if len(cur) + len(p) + 1 <= n: cur = (cur + ' ' + p).strip()
        else:
            if cur: out.append(cur)
            cur = p
    if cur: out.append(cur)
    res = []
    for o in out:
        while len(o) > n:
            k = o.rfind(' ', 0, n); res.append(o[:k]); o = o[k + 1:]
        res.append(o)
    return res
def cues(lo=0, hi=1e9):
    ls = sorted(T['lines'], key=lambda l: l['start']); out = []
    for i, l in enumerate(ls):
        a = l['start'] / FPS; b = max(l['end'] / FPS, a + l['dur']) + 0.15
        if i + 1 < len(ls): b = min(b, ls[i + 1]['start'] / FPS - 0.04)
        b = max(b, a + 0.6)
        if b < lo or a > hi: continue
        txt = ' '.join(l['text'].split()); tag = TAG.get(l['cls'], '')
        ps = chunks(txt); tot = sum(len(p) for p in ps); t0 = a
        for k, p in enumerate(ps):
            t1 = t0 + (b - a) * len(p) / tot
            w = textwrap.wrap((tag if k == 0 else '') + p, 42)
            if len(w) > 2: w = textwrap.wrap((tag if k == 0 else '') + p, 46)
            out.append((max(t0, lo) - lo, min(t1, hi) - lo, '\n'.join(w))); t0 = t1
    return out
def write(path, cs):
    with open(path, 'w', encoding='utf-8') as f:
        for i, (a, b, t) in enumerate(cs, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
    return len(cs)
if __name__ == '__main__':
    d = sys.argv[1]; os.makedirs(d, exist_ok=True)
    print('episode', write(f'{d}/NULL_Ep01_The_Museum_of_Unlived_Lives.en.srt', cues()))
    sh = {s['id']: s['start'] for s in T['shots']}
    for c in P['vclips']:
        s0 = (sh[c['start'][0]] + c['start'][1] * FPS) / FPS
        print(c['id'], write(f"{d}/{c['id']}.en.srt", cues(s0, s0 + c['len'])))
