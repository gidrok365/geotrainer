"""MONDAYS kitchen scene audio + timing. Piper john (public domain) only; SFX/music synthesized."""
import numpy as np, wave, subprocess, json, sys, os
sys.path.insert(0, os.path.dirname(__file__)); import synth as S
from piper import PiperVoice, SynthesisConfig
SR = S.SR; FPS = 30; V = PiperVoice.load('voices/en_US-john-medium.onnx'); os.makedirs('out/mondays', exist_ok=True)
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
dur = round(t + 1.8, 2); N = int(dur * SR); mix = np.zeros(N); env = {k: np.zeros(int(dur * FPS)) for k in FX}; h = SR // FPS
def put(x, at, g=1.0): S.mix_into(mix, x * g, at)
for (x, at), c in zip(clips, cues):
    put(x, at)
    for f in range(int(at * FPS), min(int(dur * FPS), int((at + len(x) / SR) * FPS))):
        seg = x[int((f / FPS - at) * SR):int((f / FPS - at) * SR) + h]
        if len(seg): env[c['spk']][f] = min(1, np.sqrt(np.mean(seg ** 2)) / 0.16)
door = cues[2]['a'] - 1.3; midnight = cues[10]['b'] + 0.9
put(S.thump(70, 0.5, 1.0), door, 0.6)
creak = S.bp(S.noise(0.9), 400, 1800) * np.sin(np.linspace(0, np.pi, int(0.9 * SR))) ** 0.7; put(creak, door + 0.1, 0.25)
for k, f in enumerate([392, 494, 587, 784]): put(S.bell(f, 1.6, 0.3), door + 0.35 + k * 0.09, 0.35)
for k in range(int(midnight / 0.5)): put(S.lp(S.noise(0.04), 3500) * np.exp(-S.t_(0.04) * 90), k * 0.5, 0.12)
for k in range(14): put(S.bp(S.noise(0.07), 2000, 6000) * np.hanning(int(0.07 * SR)), cues[10]['a'] + k * 0.11, 0.18)
for k in range(3): put(S.bell(660, 1.8, 0.4), midnight + k * 0.45, 0.45)
put(S.thump(120, 0.25, 0.6), midnight + 1.45, 0.5)
# light comedic pizzicato bass
notes = ['C2', 'G2', 'Eb2', 'G2', 'Ab1', 'Eb2', 'G1', 'D2']; k = 0; at = door + 1.0
while at < dur - 1.5:
    put(S.fade(S.piano(S.nf(notes[k % 8]), 0.5, 0.5), 0.003, 0.2), at, 0.22); at += 0.55; k += 1
for k, n in enumerate(['C4', 'E4', 'G4', 'C5']): put(S.piano(S.nf(n), 2.0, 0.4), midnight + 1.5 + k * 0.1, 0.35)
mix[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
with wave.open('out/mondays/kitchen_raw.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'out/mondays/kitchen_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', 'out/mondays/kitchen.wav'], check=True)
json.dump(dict(dur=dur, door=round(door, 2), midnight=round(midnight, 2), cues=cues, env={k: [round(float(v), 2) for v in e] for k, e in env.items()}), open('src/mondays/kitchen.json', 'w'))
def ts(s): return f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(s*1000%1000):03}'
open('out/mondays/kitchen.en.srt', 'w').write(''.join(f"{i+1}\n{ts(c['a'])} --> {ts(c['b']+.2)}\n{c['spk']}: {c['text']}\n\n" for i, c in enumerate(cues)))
print(dur, door, midnight); [print(c['a'], c['b'], c['spk']) for c in cues]
