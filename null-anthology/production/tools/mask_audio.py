"""THE MASK audio: Piper voice en_US-john-medium (LibriVox public domain, rdh CC0 base) + 100% synthesized
music/SFX (numpy, tools/synth.py). Output: out/mask/mask_audio.wav (48 kHz stereo, 27.5 s, loop-safe)."""
import numpy as np, wave, subprocess, os, sys
sys.path.insert(0, os.path.dirname(__file__)); import synth as S
from piper import PiperVoice, SynthesisConfig
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/out/mask'; os.makedirs(OUT, exist_ok=True)
SR = S.SR; D = 27.5; N = int(D * SR); rng = np.random.default_rng(11); S.rng = rng
L = np.zeros(N); R = np.zeros(N)
def put(buf, x, t, g=1.0): S.mix_into(buf, x * g, t)
def st(x, t, g=1.0, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); put(L, x, t, g * l); put(R, x, t, g * r)
# -------- voice --------
LINES = [(0.40, 'Everyone loved him.', 0.28, 2.6), (3.25, 'So he became whatever they wanted.', 0.30, 2.6), (7.20, 'A different face for every person.', 0.34, 2.6),
         (12.40, 'Until one night, he took them all off.', 0.46, 4.0), (17.30, 'But there was nobody underneath.', 0.56, 4.0), (22.60, 'They never noticed.', 0.5, 3.0)]
v = PiperVoice.load(f'{ROOT}/voices/en_US-john-medium.onnx'); vo_dry = np.zeros(N); vo_wet = {}
sub_times = []
for i, (t0, txt, send, rt) in enumerate(LINES):
    raw = f'{OUT}/vo{i}_raw.wav'; out = f'{OUT}/vo{i}.wav'
    with wave.open(raw, 'wb') as w: v.synthesize_wav(txt, w, SynthesisConfig(length_scale=1.14, noise_scale=0.5, noise_w_scale=0.6, sentence_silence=0.2))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ar', str(SR), '-ac', '1', '-af', 'highpass=f=75,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=1.5,highshelf=f=7000:g=-3,acompressor=threshold=0.1:ratio=3:attack=8:release=120,silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse', out], check=True)
    with wave.open(out) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    x = x / (np.abs(x).max() + 1e-6) * 0.85; sub_times.append((t0, len(x) / SR, txt))
    put(vo_dry, x, t0); w_ = np.zeros(N); put(w_, x, t0, send); vo_wet[i] = (w_, rt)
for i, (w_, rt) in vo_wet.items():
    ir = S.reverb_ir(rt, 3000 if rt < 3 else 2200); y = S.fftconv(w_, ir[0])[:N]; y2 = S.fftconv(w_, ir[1])[:N]; L += y * 0.9; R += y2 * 0.9
L += vo_dry * 1.0; R += vo_dry * 1.0
duck = np.zeros(N)
for t0, d, _ in sub_times: duck[int(t0 * SR):int((t0 + d + 0.3) * SR)] = 1
k = np.exp(-np.arange(int(0.5 * SR)) / (0.12 * SR)); k /= k.sum(); duck = np.minimum(1, S.fftconv(duck, k)[:N] * 1.8); dk = 1 - 0.45 * duck
# -------- applause (synthesized claps) --------
def applause(d, dens, bright=1.0):
    n = int(d * SR); x = np.zeros(n); cnt = int(dens * d)
    for _ in range(cnt):
        t = rng.random() * (d - 0.1); c = S.bp(S.noise(0.05), 1200, 4200 * bright) * np.exp(-S.t_(0.05) * 90); S.mix_into(x, c * (0.3 + rng.random() * 0.7), t)
    return x + 0.05 * S.lp(S.noise(d), 1500)
def level(points):
    t = np.arange(N) / SR; return np.interp(t, [p[0] for p in points], [p[1] for p in points])
ap = applause(D + 0.1, 260)[:N]
ap_env = level([(0, 0.55), (0.4, 0.9), (3.0, 1.0), (4.0, 0.35), (7.0, 0.25), (9.5, 0.45), (11.6, 0.5), (12.3, 0.0), (20.6, 0.0), (21.4, 0.35), (22.4, 1.0), (24.8, 0.9), (26.6, 0.7), (27.5, 0.55)])
apL = ap * ap_env * dk * 0.30; apR = np.roll(ap, 4000) * ap_env * dk * 0.30
dark = np.clip((np.arange(N) / SR - 22.6) / 2.5, 0, 1)  # applause gets thinner / lowpassed as it turns uncanny
apL = apL * (1 - 0.4 * dark) + S.lp(apL, 1800) * 0.4 * dark; apR = apR * (1 - 0.4 * dark) + S.lp(apR, 1800) * 0.4 * dark
L += apL; R += apR
# -------- music: warm music-box + pad -> detuned minor -> drone -> return --------
def musicbox(f, vel=0.5, d=2.2):
    t = S.t_(d); x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9)) * np.exp(-t * 2.2)
    return S.fade(x * vel * 0.5, 0.002, 0.3)
n = S.nf
major = ['F4', 'A4', 'C5', 'E5', 'C5', 'A4']; minor = ['F4', 'Ab4', 'C5', 'E5', 'Db5', 'Ab4']
t = 0.2; step = 0.5
while t < 12.0:
    sp = step if t < 3.2 else max(0.12, step * (1 - (t - 3.2) / 10))
    idx = int((t / 0.5)) % 6; prog = np.clip((t - 6.0) / 6.0, 0, 1)
    f = n((minor if rng.random() < prog else major)[idx]); st(musicbox(f, 0.5 if t > 3 else 0.62), t, 0.45, rng.uniform(-0.5, 0.5)); t += sp
for tt in (0.0, 6.0, 12.0):   # pad swells
    pass
pad_major = S.pad([n('F3'), n('A3'), n('C4'), n('E4')], 12.5, 0.5, 1600, 0.6, 2.0); st(pad_major, 0.0, 0.55 * 1.0)
pad_tense = S.pad([n('F3'), n('Ab3'), n('B3'), n('E4')], 11.0, 0.5, 900, 3.0, 3.0, vib=0.4); st(pad_tense, 8.0, 0.5)
drone = S.pad([n('F2'), n('C3'), n('Gb3')], 10.5, 0.55, 700, 1.5, 2.5); st(drone, 12.0, 0.6)
# mirror section: sparse glass bells + low heartbeat-like pulse
for t0 in (13.1, 14.6, 16.4, 18.0, 19.4, 20.4): st(S.bell(n(['Db5', 'F5', 'Ab5', 'E5', 'Db6', 'C5'][int(t0) % 6]), 3.0, 0.3), t0, 0.4, rng.uniform(-0.6, 0.6))
for t0 in np.arange(14.0, 21.6, 0.9): st(S.thump(52, 0.5, 0.5), t0, 0.5 * (0.5 + 0.5 * np.clip((t0 - 14) / 6, 0, 1)))
# return: warm pad again (wrong, too bright), music-box melody in major, ending on the opening chord (loop-safe)
pad_ret = S.pad([n('F3'), n('A3'), n('C4'), n('E4'), n('A4')], 7.0, 0.55, 2600, 1.5, 0.05, vib=0.2); st(pad_ret, 20.5, 0.6)
for i, nt in enumerate(['A4', 'C5', 'E5', 'C5', 'A4', 'F4', 'A4', 'C5', 'E5']): st(musicbox(n(nt), 0.46), 22.4 + i * 0.55, 0.5, -0.3 + i * 0.07)
# -------- SFX --------
def pop(t0, g=1.0, pan=0.0):
    a = S.thump(150, 0.18, 0.9); b = S.bp(S.noise(0.06), 800, 5000) * np.exp(-S.t_(0.06) * 60) * 1.4; a[:len(b)] += b; st(a, t0, 0.55 * g, pan)
def whoosh(t0, d=0.35, g=1.0, pan=0.0, up=True):
    x = S.bp(S.noise(d), 400, 6000); e = np.sin(np.linspace(0, np.pi, len(x))) ** 2; st(x * e, t0, 0.38 * g, pan)
pop(0.40, 1.2)
from_swaps = [3.3, 4.5, 5.6, 6.6, 7.25, 7.6, 7.95, 8.3, 8.6, 8.9, 9.2, 9.45, 9.7, 9.95, 10.2, 10.45, 10.7, 10.95, 11.2, 11.45, 11.75]
for i, ts in enumerate(from_swaps):
    p = -0.5 if i % 2 == 0 else 0.5; ap_ = 0.55 if ts < 7 else 0.2
    whoosh(ts - ap_ + 0.02, ap_, 0.8 if ts < 7 else 0.55, p); pop(ts, 0.8 if ts < 7 else 0.55, p * 0.5)
# transition to mirror room
whoosh(11.8, 0.9, 0.9); st(S.sub(48, 2.2, 0.6, 0.6, 1.5), 12.2, 0.8)
# mask lift + drop (hollow clatter)
whoosh(14.0, 0.8, 0.6, 0.3)
for j, (dt, g) in enumerate([(0, 1.0), (0.22, 0.55), (0.40, 0.3)]):
    x = S.bp(S.noise(0.18), 300, 2400) * np.exp(-S.t_(0.18) * 28) + 0.6 * np.sin(2 * np.pi * (520 - 80 * j) * S.t_(0.18)) * np.exp(-S.t_(0.18) * 22); st(x, 15.78 + dt, 0.7 * g, 0.4)
# reflection dissolves: reversed bell shimmer + noise rise
sh = sum(S.bell(f, 2.2, 0.4) for f in (n('F5'), n('C6'), n('Ab5'))); st(sh[::-1].copy(), 16.2, 0.5); st(sh, 18.4, 0.35)
rise = S.bp(S.noise(3.0), 1500, 9000) * (np.linspace(0, 1, int(3.0 * SR)) ** 2); st(rise, 18.8, 0.2)
# flash/boom at the return, shimmer on the final reveal, soft reverse swell for the loop
bm = S.sub(40, 1.8, 0.9, 0.02, 1.6); th = S.thump(60, 0.6, 1.0); bm[:len(th)] += th; st(bm, 22.0, 0.8); whoosh(21.5, 0.9, 1.0)
for i in range(6): st(S.chime(1320 * 2 ** (i / 12 * 3), 1.0) * 0.8, 25.6 + i * 0.16, 0.25, -0.5 + i * 0.2)
# room tone
rt_ = S.lp(S.noise(D), 500) * 0.02; L += rt_; R += S.lp(S.noise(D), 500) * 0.02
# -------- master --------
sig = np.stack([L, R]); sig = np.tanh(sig * 0.9) / 0.9
a = int(0.12 * SR); sig[:, -a:] *= np.linspace(1, 0.85, a)  # tiny tail trim; levels at both ends are matched by design
pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16).T.copy()
with wave.open(f'{OUT}/mask_raw.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{OUT}/mask_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000', '-ac', '2', f'{OUT}/mask_audio.wav'], check=True)
import json; json.dump(sub_times, open(f'{OUT}/vo_times.json', 'w'))
print('ok', sub_times)
