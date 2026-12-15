#!/usr/bin/env python3
"""Cuts the sound for every launch asset from audio/mix_full.wav (same clock as the picture) and synthesises the trailer sting. Usage: launch_audio.py <outdir>"""
import json, sys, subprocess, pathlib, numpy as np, wave
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import synth as S
ROOT = pathlib.Path(__file__).resolve().parents[1]; OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
TL = json.load(open(ROOT / 'src/data/timeline.json')); PL = json.load(open(ROOT / 'src/launch/plan.json'))
SH = {s['id']: s['start'] / TL['fps'] for s in TL['shots']}
at = lambda p: SH[p[0]] + p[1]
MIX = ROOT / 'audio/mix_full.wav'
def ff(*a): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)
for c in PL['vclips']:   # verticals: slice + short fades
    s = at(c['start']); ff('-ss', f'{s:.3f}', '-t', f"{c['len']}", '-i', str(MIX), '-af', f"afade=t=in:d=0.15,afade=t=out:st={c['len'] - 0.7}:d=0.7", '-c:a', 'pcm_s16le', str(OUT / f"{c['id']}.wav"))
for h in PL['hooks']:    # hooks: concatenate with 0.1 s dips
    parts = []; fc = []
    for i, (st, ln) in enumerate(h['segs']):
        parts += ['-ss', f'{at(st):.3f}', '-t', f'{ln}', '-i', str(MIX)]; fc.append(f'[{i}:a]afade=t=in:d=0.1,afade=t=out:st={ln - 0.1}:d=0.1[a{i}]')
    n = len(h['segs']); ff(*parts, '-filter_complex', ';'.join(fc) + ';' + ''.join(f'[a{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1[o]', '-map', '[o]', '-c:a', 'pcm_s16le', str(OUT / f"{h['id']}.wav"))
# trailer: dialogue/ambience/music from the episode + riser + sub-hit + bell on the title card
parts = []; fc = []; tot = 0
for i, t in enumerate(PL['trailer']):
    parts += ['-ss', f'{at(t["src"]):.3f}', '-t', f'{t["len"]}', '-i', str(MIX)]; fc.append(f'[{i}:a]afade=t=in:d=0.12,afade=t=out:st={t["len"] - 0.2}:d=0.2,volume=0.8[a{i}]'); tot += t['len']
n = len(PL['trailer']); ff(*parts, '-filter_complex', ';'.join(fc) + ';' + ''.join(f'[a{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1[o]', '-map', '[o]', '-c:a', 'pcm_s16le', str(OUT / '_trailer_body.wav'))
TT = PL['trailer_title_len']; total = tot + TT; SR = S.SR
buf = np.zeros(int(total * SR))
d = 6.0; x = S.bp(S.noise(d), 200, 6000) * np.linspace(0, 1, int(d * SR)) ** 3 * 0.25; S.mix_into(buf, S.fade(x, 0.5, 0.02), tot - d)       # riser into the title
S.mix_into(buf, S.thump(48, 2.2, 0.9) * 0.9 if hasattr(S, 'thump') else np.zeros(10), tot)                                                      # sub hit on the title
S.mix_into(buf, S.bell(S.nf('E5'), 3.2, 0.4) * 0.7, tot + 0.6)
S.mix_into(buf, S.pad([S.nf('D2'), S.nf('A2')], TT, 0.4, 900, 1.5, 2.0) * 0.6, tot)
buf /= max(1, np.abs(buf).max() / 0.8)
pcm = (np.clip(buf, -1, 1) * 32767).astype('<i2')
with wave.open(str(OUT / '_trailer_fx.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
ff('-i', str(OUT / '_trailer_body.wav'), '-i', str(OUT / '_trailer_fx.wav'), '-filter_complex', f'[0:a]apad=whole_dur={total}[a];[1:a]aformat=sample_fmts=s16:channel_layouts=stereo[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.9,afade=t=out:st={total - 0.8}:d=0.8[o]', '-map', '[o]', '-t', f'{total}', '-c:a', 'pcm_s16le', str(OUT / 'Trailer.wav'))
# character intros: pad + soft ticks per beat (NULL: cool, EVA: warm)
def intro(name, root, notes, beats, tick):
    d = 20.0; b = np.zeros(int(d * SR))
    S.mix_into(b, S.pad([S.nf(n) for n in root], d, 0.45, 1400, 3, 4) * 0.8, 0)
    for i, t in enumerate(beats): S.mix_into(b, S.bell(S.nf(notes[i % len(notes)]), 3.0, 0.25) * 0.7, t)
    for t in beats: S.mix_into(b, tick() * 0.5, t - 0.02)
    S.mix_into(b, S.thump(55, 1.4, 0.6) * 0.6 if hasattr(S, 'thump') else np.zeros(10), 18.2)
    b = S.fade(b, 0.8, 1.2); b /= max(1, np.abs(b).max() / 0.7)
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b, -1, 1) * 32767).astype('<i2').tobytes())
intro('IntroNULL', ['D2', 'A2', 'F3'], ['D5', 'A4', 'F#5', 'E5', 'A5'], [3.4, 6.0, 8.4, 10.8, 13.2], lambda: S.click(0.02, 1800, 0.6))
intro('IntroEVA', ['A2', 'E3', 'C4'], ['A4', 'C5', 'E5', 'G4', 'A5'], [3.2, 6.0, 8.6, 11.2, 13.6], lambda: S.click(0.02, 2400, 0.6))
print('audio ok ->', OUT)
