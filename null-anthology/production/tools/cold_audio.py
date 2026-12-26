"""MONDAYS cold open (city hall): audio + timing. Run from production/."""
import numpy as np, json, os, sys
sys.path.insert(0, os.path.dirname(__file__)); import sound as W
SR, FPS = W.SR, W.FPS; D = 'voices/el_cold/'; os.makedirs('out/mondays', exist_ok=True)
L = [('NULL', 'null1', "What is happening?!", 0), ('EVA', 'eva', "You're marrying the city to another city.", .5), ('NULL', 'null2', "Why is there a goose?", .8), ('LAWYER', 'lawyer', "My client IS the other city.", .45)]
cues, clips, t = [], [], 2.9
for spk, n, text, gap in L:
    x = W.load(D + n + '.mp3', 0.8); t += gap; cues.append(dict(spk=spk, text=text, a=round(t, 2), b=round(t + len(x) / SR, 2))); clips.append(x); t += len(x) / SR
freeze = round(t + 1.35, 2); dur = round(freeze + 3.0, 2); mix = np.zeros(int(dur * SR)); env = {k: np.zeros(int(dur * FPS)) for k in ('NULL', 'EVA', 'LAWYER')}
for x, c in zip(clips, cues): W.put(mix, x, c['a']); W.envelope(env[c['spk']], x, c['a'])
cr = W.load(D + 'crowd.mp3', 0.45, dur=7.0, fin=0.02, fout=1.0); crowd = np.zeros(int(freeze * SR))
for k in range(3): W.put(crowd, cr, k * 6.0)
tt = np.arange(len(crowd)) / SR
W.put(mix, crowd * np.interp(tt, [0, 2.4, 3.0, freeze - 0.08, freeze], [1, 1, 0.2, 0.2, 0]), 0.0)   # loud, then behind the talking, cut on the freeze
goose = W.load(D + 'goose.mp3', 0.4); W.put(mix, goose, cues[2]['a'] - 0.7); honk = round(cues[3]['b'] + 0.35, 2); W.put(mix, goose, honk)
W.put(mix, W.load(D + 'poof.mp3', 0.25, fout=0.3), freeze)
W.bed(mix, W.load(D + 'music.mp3', 1.0, trim=False, start=24.0), freeze + 0.3, dur, [], rms=0.04, fin=0.2, fout=0.4)
W.save(mix, 'out/mondays/cold.wav'); W.srt(cues, 'out/mondays/cold.en.srt')
json.dump(dict(dur=dur, freeze=freeze, honk=honk, goose=round(cues[2]['a'] - 0.7, 2), cues=cues, env={k: [round(float(v), 2) for v in e] for k, e in env.items()}), open('src/mondays/cold.json', 'w'))
print(dur, freeze, honk); [print(c['a'], c['b'], c['spk']) for c in cues]
