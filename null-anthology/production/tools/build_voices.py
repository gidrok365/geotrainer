"""Synthesise every dialogue line with local Piper voices ($0), post-process with ffmpeg, extract
per-frame amplitude envelopes (drives NULL's slash / Eva's & VOID's mouths).
Scratch voices only: see LICENSING_REPORT.md (two voices are non-commercial)."""
import re, json, wave, subprocess, sys, os
import numpy as np
from piper import PiperVoice, SynthesisConfig
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DLG = os.path.join(ROOT, '..', 'EPISODE_01_DIALOGUE.txt')
V = lambda n: PiperVoice.load(f'{ROOT}/voices/{n}.onnx')
voices = {k: V(k) for k in ['en_US-ryan-medium', 'en_GB-jenny_dioco-medium', 'en_US-amy-medium', 'en_US-lessac-medium']}
lines = []; cur = None
for raw in open(DLG, encoding='utf-8'):
    m = re.match(r'^(D\d+|S\d+) \| (\d\d:\d\d\.\d) \| (\S+) \| (.+?) \| (.*)$', raw.rstrip('\n'))
    if m: cur = dict(id=m[1], shot=m[3], speaker=m[4].strip(), delivery=m[5].strip()); continue
    if cur and raw.startswith('      '): cur['text'] = raw.strip(); lines.append(cur); cur = None
def cls(spk):
    if spk.startswith('SYSTEM'): return 'SYSTEM'
    if spk.startswith('NULL (V.O.)'): return 'NULL_VO'
    if spk.startswith('NULL'): return 'NULL'
    if spk.startswith('EVA'): return 'EVA'
    if spk.startswith('MIRA'): return 'MIRA'
    if 'AS NULL' in spk: return 'VOID_NULL'
    if 'CROWD' in spk: return 'CROWD'
    if spk.startswith('VOID'): return 'VOID'
    raise ValueError(spk)
CFG = {  # voice, length_scale, noise_scale, noise_w
    'NULL': ('en_US-ryan-medium', 1.10, 0.55, 0.70), 'NULL_VO': ('en_US-ryan-medium', 1.16, 0.45, 0.60),
    'EVA': ('en_GB-jenny_dioco-medium', 1.04, 0.62, 0.80), 'MIRA': ('en_US-amy-medium', 0.90, 0.75, 0.85),
    'VOID': ('en_US-lessac-medium', 0.90, 0.80, 0.90), 'VOID_NULL': ('en_US-ryan-medium', 1.22, 0.45, 0.55),
    'CROWD': ('en_US-lessac-medium', 0.92, 0.80, 0.90)}
FX = {
    'NULL': 'highpass=f=70,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.5,acompressor=threshold=0.1:ratio=3:attack=8:release=120',
    'NULL_VO': 'highpass=f=80,equalizer=f=170:t=q:w=1:g=3.5,highshelf=f=6500:g=-4,acompressor=threshold=0.08:ratio=4:attack=6:release=160',
    'EVA': 'highpass=f=90,equalizer=f=2800:t=q:w=1:g=2,acompressor=threshold=0.1:ratio=2.5',
    'MIRA': 'highpass=f=320,lowpass=f=3300,equalizer=f=1200:t=q:w=1:g=3,acompressor=threshold=0.06:ratio=5,volume=1.4',
    'VOID': 'asetrate=38808,aresample=44100,atempo=1.1364,equalizer=f=110:t=q:w=1:g=4,highshelf=f=5000:g=-2,aecho=0.8:0.5:14:0.22',
    'VOID_NULL': 'asetrate=42336,aresample=44100,atempo=1.0417,equalizer=f=140:t=q:w=1:g=3,highshelf=f=6000:g=-5,aecho=0.8:0.6:38:0.28',
    'CROWD': 'asetrate=48510,aresample=44100,atempo=0.9091,highpass=f=200,chorus=0.6:0.9:50|60|40:0.4|0.32|0.3:0.25|0.4|0.3:2|2.3|1.3',
}
meta = {}
for L in lines:
    k = cls(L['speaker']); L['cls'] = k
    if k == 'SYSTEM': meta[L['id']] = dict(cls=k, text=L['text'], speaker=L['speaker'], dur=0, env=[]); continue
    vname, ls, ns, nw = CFG[k]; text = L['text']
    text = text.replace('...', '. ').replace('—', ', ').replace('"', '')
    raw = f"{ROOT}/audio/raw/{L['id']}.wav"; out = f"{ROOT}/audio/voices/{L['id']}.wav"
    with wave.open(raw, 'wb') as w:
        voices[vname].synthesize_wav(text, w, SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw, sentence_silence=0.22))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ar', '44100', '-ac', '1', '-af', FX[k] + ',silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse', out], check=True)
    with wave.open(out) as w: n = w.getnframes(); sr = w.getframerate(); x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    hop = sr // 24; fr = int(np.ceil(len(x) / hop)); env = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-9) for i in range(fr)])
    env = env / (np.percentile(env, 92) + 1e-6); env = np.clip(env, 0, 1.2); env = np.convolve(env, [0.25, 0.5, 0.25], 'same')
    meta[L['id']] = dict(cls=k, text=L['text'], speaker=L['speaker'], dur=len(x) / sr, env=[int(round(v * 100)) for v in env], shot=L['shot'])
json.dump(meta, open(f'{ROOT}/src/data/voice_meta.json', 'w'))
tot = sum(m['dur'] for m in meta.values())
print(len(meta), 'lines', f'{tot:.1f}s speech')
for k in sorted({m['cls'] for m in meta.values()}): print(k, f"{sum(m['dur'] for m in meta.values() if m['cls']==k):.1f}s")
