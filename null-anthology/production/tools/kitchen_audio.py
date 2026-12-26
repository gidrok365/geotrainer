"""MONDAYS kitchen scene audio + timing. Piper john (public domain) only; voices, foley and music from ElevenLabs."""
import numpy as np, wave, subprocess, json, sys, os
sys.path.insert(0, os.path.dirname(__file__)); import sound as W
from piper import PiperVoice, SynthesisConfig
SR = W.SR; FPS = 30; V = PiperVoice.load('voices/en_US-john-medium.onnx'); os.makedirs('out/mondays', exist_ok=True)
BASE = 'highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=1.5,acompressor=threshold=0.1:ratio=3'
FX = {'NULL': (1.08, BASE + ',asetrate=23600,aresample=48000,atempo=0.934'),
      'SALESMAN': (1.12, 'asetrate=19000,aresample=48000,atempo=1.16,' + BASE + ',equalizer=f=140:t=q:w=1:g=3,aecho=0.8:0.4:25:0.18'),
      'VOID': (1.05, 'asetrate=30000,aresample=48000,atempo=0.8,' + BASE + ',aecho=0.8:0.5:14:0.22')}
# (speaker, text, pause before)
L = [('NULL', "In two minutes, it's Monday.", 1.0), ('NULL', "I'd rather be hit by a bus.", .25), ('SALESMAN', "I can't do a bus.", 1.7), ('SALESMAN', "I can do, never have a Monday again.", .25),
     ('NULL', "What's the catch?", .45), ('SALESMAN', "No catch. Forty pages of small print, which is completely different.", .35), ('NULL', "How much?", .4), ('SALESMAN', "Fifty dollars.", .4),
     ('NULL', "Per Monday?", .4), ('SALESMAN', "For all of them.", .7), ('NULL', "Do you have it in twenties?", .8), ('NULL', "Best financial decision of my life.", 3.0), ('VOID', "It's the only one.", .5)]
cues = []; clips = []; t = 0
for i, (spk, text, gap) in enumerate(L):
    ls, fx = FX[spk]
    el = f'voices/el_mondays/{i:02d}.mp3'  # ElevenLabs takes (flow ZCMtAoD1lXQgaotqZlo8); Piper is the fallback
    if os.path.exists(el):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', el, '-ac', '1', '-ar', str(SR), '-af', 'silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse', 'out/mondays/k.wav'], check=True)
    else:
        with wave.open('out/mondays/k_r.wav', 'wb') as w: V.synthesize_wav(text, w, SynthesisConfig(length_scale=ls))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'out/mondays/k_r.wav', '-ac', '1', '-ar', str(SR), '-af', 'aresample=22050,' + fx + f',aresample={SR},silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse', 'out/mondays/k.wav'], check=True)
    with wave.open('out/mondays/k.wav') as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    x = x / np.abs(x).max() * 0.8; t += gap; cues.append(dict(spk=spk, text=text, a=round(t, 2), b=round(t + len(x) / SR, 2))); clips.append((x, t)); t += len(x) / SR
dur = round(t + 1.8, 2); mix = np.zeros(int(dur * SR)); env = {k: np.zeros(int(dur * FPS)) for k in FX}
for (x, at), c in zip(clips, cues):
    W.put(mix, x, at); W.envelope(env[c['spk']], x, at)
door = cues[2]['a'] - 1.3; midnight = cues[10]['b'] + 0.9
S_ = 'voices/el_cold/'
W.put(mix, W.load(S_ + 'fridge.mp3', 0.3, dur=2.2, fout=0.6), door)
W.put(mix, W.load(S_ + 'poof.mp3', 0.16, fout=0.3), door + 0.2)
W.put(mix, W.load(S_ + 'pen.mp3', 0.22, dur=1.5, fout=0.3), cues[10]['a'])
W.put(mix, W.load(S_ + 'chime.mp3', 0.2, dur=4.0, fout=2.0), midnight)
W.put(mix, W.load(S_ + 'poof.mp3', 0.22, fout=0.3), midnight + 0.75)
W.bed(mix, W.load(S_ + 'music.mp3', 1.0, trim=False), 0.0, dur, [(c['a'], c['b']) for c in cues], rms=0.045)
W.save(mix, 'out/mondays/kitchen.wav')
json.dump(dict(dur=dur, door=round(door, 2), midnight=round(midnight, 2), cues=cues, env={k: [round(float(v), 2) for v in e] for k, e in env.items()}), open('src/mondays/kitchen.json', 'w'))
W.srt(cues, 'out/mondays/kitchen.en.srt')
print(dur, door, midnight); [print(c['a'], c['b'], c['spk']) for c in cues]
