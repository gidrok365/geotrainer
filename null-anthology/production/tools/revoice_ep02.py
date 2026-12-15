"""Episode 102 re-voice: local Piper, CFG/FX copied from build_voices.py; fits lines into cue slots,
mixes over clean music+effects stems. Usage: revoice_ep02.py PACK_DIR WORK_DIR"""
import json, wave, subprocess, sys, os, re
import numpy as np
from piper import PiperVoice, SynthesisConfig
PACK, WORK = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(f'{WORK}/raw', exist_ok=True); os.makedirs(f'{WORK}/vo', exist_ok=True)
src = open(f'{ROOT}/tools/build_voices.py', encoding='utf-8').read()
ns = {}
exec(re.search(r"^CFG = \{.*?\n\}\n", src, re.S | re.M).group(0).split('\nFX')[0] if False else
     re.search(r"CFG = \{.*?\}\n(?=FX)", src, re.S).group(0) + re.search(r"FX = \{.*?\n\}\n", src, re.S).group(0), ns)
CFG, FX = ns['CFG'], ns['FX']
cues = json.load(open(f'{PACK}/cues.json'))
total = 500.0; SR = 48000
voices = {}
def V(n):
    if n not in voices: voices[n] = PiperVoice.load(f'{ROOT}/voices/{n}.onnx')
    return voices[n]
GAP = 0.12; MAXT = 1.35
meta = {}; placed = []
for i, c in enumerate(cues):
    k = c['speaker']; vname, ls, ns_, nw = CFG[k]
    text = c['text'].replace('...', '. ').replace('—', ', ').replace('"', '')
    raw = f"{WORK}/raw/{c['id']}.wav"; out = f"{WORK}/vo/{c['id']}.wav"
    with wave.open(raw, 'wb') as w:
        V(vname).synthesize_wav(text, w, SynthesisConfig(length_scale=ls, noise_scale=ns_, noise_w_scale=nw, sentence_silence=0.22))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ar', str(SR), '-ac', '1', '-af', FX[k] + (',aecho=0.8:0.6:38:0.28' if k == 'VOID' else '') + ',silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse', out], check=True)
    def rd(p):
        with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    x = rd(out); dur = len(x) / SR
    nxt = cues[i + 1]['start'] if i + 1 < len(cues) else total
    slot = nxt - GAP - c['start']
    tempo = 1.0
    if dur > slot:
        tempo = min(MAXT, dur / slot)
        out2 = out.replace('.wav', '_t.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', out, '-af', f'atempo={tempo:.4f}', out2], check=True)
        x = rd(out2); dur = len(x) / SR
    hop = SR // 24; fr = int(np.ceil(len(x) / hop))
    env = np.array([np.sqrt(np.mean(x[j*hop:(j+1)*hop] ** 2) + 1e-9) for j in range(fr)])
    env = np.clip(env / (np.percentile(env, 92) + 1e-6), 0, 1.2); env = np.convolve(env, [.25, .5, .25], 'same')
    meta[c['id']] = dict(speaker=k, text=c['text'], start=c['start'], end=round(c['start'] + dur, 3), dur=round(dur, 3), tempo=round(tempo, 3), env=[int(round(v*100)) for v in env])
    placed.append((c, x))
    print(c['id'], k, f"{dur:.2f}s slot {slot:.2f} tempo {tempo:.2f}")
json.dump(meta, open(f'{WORK}/voice_meta_ep02.json', 'w'))
# ep1 voice staging: per-character pan + convolution-reverb send (same IR as build_audio.py 'm' room)
sys.path.insert(0, f'{ROOT}/tools'); import synth as S
PAN = {'NULL': -0.15, 'EVA': 0.22, 'VOID': 0.12}; SEND = {'NULL': 0.30, 'EVA': 0.30, 'VOID': 0.55}
n = int(total * SR); dry = np.zeros((2, n)); wet = np.zeros((2, n)); wetw = np.zeros((2, n))
for c, x in placed:
    k = c['speaker']; x = x / (np.abs(x).max() + 1e-6) * 0.8
    pan = PAN[k]; l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); s0 = int(c['start'] * SR); e = min(n, s0 + len(x))
    y = x[:e - s0]
    dry[0, s0:e] += y * l; dry[1, s0:e] += y * r; tb = wetw if k == 'VOID' else wet; tb[0, s0:e] += y * l * SEND[k]; tb[1, s0:e] += y * r * SEND[k]
rev = np.zeros_like(wet)
for bus, (rt, dm) in ((wet, (2.6, 3800)), (wetw, (4.0, 2400))):
    ir = S.reverb_ir(rt, dm)
    for ch in range(2):
        for i in range(0, n, 1 << 20):
            blk = bus[ch, i:i + (1 << 20)]
            if not blk.any(): continue
            y = S.fftconv(blk, ir[ch]); j = min(n, i + len(y)); rev[ch, i:j] += y[:j - i]
vo = (dry + rev * 0.9) * 0.5
with wave.open(f'{WORK}/vo_track.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(vo, -1, 1) * 32767).astype(np.int16).T.copy().tobytes())
# SRT from new timings
def ts(t):
    ms = int(round(t * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
with open(f'{WORK}/Small-Print-Piper.en.srt', 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1):
        m = meta[c['id']]; f.write(f"{n}\n{ts(m['start'])} --> {ts(max(m['end'], m['start'] + 0.8))}\n{c['text']}\n\n")
