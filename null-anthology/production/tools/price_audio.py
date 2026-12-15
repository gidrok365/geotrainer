"""THE PRICE OF LOVE audio. Voices: Piper en_US-john-medium (NULL; LibriVox public domain, rdh CC0 base) and en_US-ljspeech-medium
(girl; LJ Speech, public domain). Music/SFX 100% synthesized (numpy). Everything except STOP is hard-gated at t=20.0, digital silence until 23.7."""
import numpy as np, wave, subprocess, os, sys, json
sys.path.insert(0, os.path.dirname(__file__)); import synth as S
from piper import PiperVoice, SynthesisConfig
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/out/price'; os.makedirs(OUT, exist_ok=True)
SR = S.SR; D = 30.0; N = int(D * SR); rng = np.random.default_rng(23); S.rng = rng
def bus(): return np.zeros(N), np.zeros(N)
CH = bus(); TL = bus()   # chaos bus (gated at 20.0) ; tail bus (after silence) ; STOP handled separately
def put(b, x, t, g=1.0, pan=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); S.mix_into(b[0], x * g * l, t); S.mix_into(b[1], x * g * r, t)
def synth_line(vname, text, ls, ns, nw, fx, name):
    v = V[vname]; raw = f'{OUT}/{name}_raw.wav'; out = f'{OUT}/{name}.wav'
    with wave.open(raw, 'wb') as w: v.synthesize_wav(text, w, SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw, sentence_silence=0.2))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ar', str(SR), '-ac', '1', '-af', fx + ',silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse', out], check=True)
    with wave.open(out) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    return x / (np.abs(x).max() + 1e-6) * 0.85
V = {n: PiperVoice.load(f'{ROOT}/voices/en_US-{n}-medium.onnx') for n in ('john', 'ljspeech')}
NFX = 'highpass=f=75,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=1.5,acompressor=threshold=0.1:ratio=3:attack=8:release=120'
GFX = 'highpass=f=120,equalizer=f=3500:t=q:w=1.2:g=2,highshelf=f=7500:g=-3,acompressor=threshold=0.1:ratio=2.5'
def resample(x, f): n = int(len(x) / f); return np.interp(np.arange(n) * f, np.arange(len(x)), x)
def reverb_send(b_in, rt, damp, g, tgt):
    ir = S.reverb_ir(rt, damp)
    for ch in range(2): tgt[ch][:] += S.fftconv(b_in[ch], ir[ch])[:N] * g
rv = bus()
# ---- NULL lines ----
l1 = synth_line('john', 'I wish you loved me more.', 1.2, 0.5, 0.6, NFX, 'n1')
put(CH, l1, 0.7, 1.0); put(rv, l1, 0.7, 0.35)
l2 = synth_line('john', 'But do you really love me?', 1.1, 0.5, 0.6, NFX, 'n2'); put(CH, l2, 6.7, 1.0); put(rv, l2, 6.7, 0.35)
for i, (t0, ls, g, f) in enumerate([(10.3, 1.0, 1.0, 1.0), (12.0, 0.85, 1.05, 1.06), (13.6, 0.7, 1.2, 1.14)]):
    m = synth_line('john', 'More.' if i < 2 else 'More!', ls, 0.6, 0.8, NFX, f'm{i}'); m = resample(m, f)
    if i == 2: m = np.tanh(m * 2.4) * 0.8
    put(CH, m, t0, g); put(rv, m, t0, 0.5)
stop = synth_line('john', 'Stop!', 0.78, 0.7, 0.9, NFX, 'stop'); stop = resample(stop, 1.1); stop = np.tanh(stop * 2.8) * 0.85
STOP = bus(); put(STOP, stop, 19.85, 1.25)
# ---- girl lines ----
g1 = synth_line('ljspeech', 'Of course, darling.', 1.15, 0.5, 0.6, GFX, 'g1'); put(CH, g1, 4.3, 1.0); put(rv, g1, 4.3, 0.3)
ily = synth_line('ljspeech', 'I love you.', 1.05, 0.55, 0.7, GFX, 'ily')
def ily_var(t0, pitch, g, pan, wet):
    x = resample(ily, pitch); put(CH, x, t0, g, pan); put(rv, x, t0, wet * g, pan)
for t0 in (15.0, 16.0, 17.0): ily_var(t0, 1.0, 0.9, 0.0, 0.5)
t = 15.0
while t < 19.95:
    rate = 2 + 26 * ((t - 15) / 5) ** 2; t += rng.exponential(1 / rate)
    if t < 19.9: ily_var(t, rng.choice([0.72, 0.8, 0.9, 1.0, 1.1, 1.25, 1.45]), 0.22 + 0.4 * rng.random(), rng.uniform(-1, 1), 0.7)
for t0 in np.arange(15.3, 19.9, 0.37): x = resample(ily, 0.62)[::-1].copy() if rng.random() < 0.4 else resample(ily, 0.62); put(CH, x, t0, 0.18, rng.uniform(-1, 1)); put(rv, x, t0, 0.5)
final = synth_line('ljspeech', 'You never wanted love. You wanted proof.', 1.3, 0.35, 0.5, GFX + ',lowpass=f=7000', 'fin'); put(TL, final, 25.4, 1.1); put(rv, final, 25.4, 0.28)
# ---- music ----
n = S.nf
def mbox(f, vel=0.5, d=2.0):
    t = S.t_(d); x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9)) * np.exp(-t * 2.4)
    return S.fade(x * vel * 0.5, 0.002, 0.3)
CH_PROG = [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'F4']]
t = 0.1
while t < 20.0:
    prog = int(t / 1.5) % 4; ch = CH_PROG[prog]; dark = np.clip((t - 8) / 8, 0, 1)
    step = 0.5 if t < 6 else max(0.09, 0.5 * max(0.0, 1 - (t - 6) / 11) ** 1.6 + 0.09)
    idx = int(t / step) % 4; note = ch[[0, 1, 2, 3, 2, 1][int(t / step) % 6] if False else idx]
    f = n(note[0] + ('b' if (dark > 0.5 and note[0] in 'EB') else '') + note[1:]) * (2 if t > 10 and rng.random() < 0.4 else 1)
    st_pan = np.sin(t * 2.2) * min(1, max(0, (t - 8) / 4)) * 0.9
    put(CH, mbox(f, 0.55 if t < 10 else 0.4), t, 0.5, st_pan); t += step
put(CH, S.pad([n('C3'), n('E3'), n('G3'), n('B3')], 9.0, 0.5, 1500, 1.0, 1.0), 0.0, 0.55)
put(CH, S.pad([n('A2'), n('C3'), n('Eb3'), n('Gb3')], 7.0, 0.55, 1100, 2.0, 1.0), 8.0, 0.55)
put(CH, S.pad([n('C2'), n('Db3'), n('F#3'), n('B3'), n('Eb4')], 5.2, 0.6, 1600, 2.5, 0.1, vib=0.5), 14.8, 0.7)
# bass: sub pulse accelerating from 8, wobble drone
tt = 8.0; ph = 0
while tt < 20.0:
    iv = 0.5 * (1 - (tt - 8) / 12 * 0.8); amp = 0.4 + 0.5 * (tt - 8) / 12
    b = S.thump(52 if tt < 15 else 46, 0.4, 1.0); put(CH, b, tt, amp * 0.8); tt += iv
rise = S.bp(S.noise(5.0), 600, 9000) * (np.linspace(0, 1, int(5.0 * SR)) ** 2.2); put(CH, rise, 15.0, 0.5); put(CH, S.bp(S.noise(3), 300, 5000) * (np.linspace(0, 1, 3 * SR) ** 2), 17.0, 0.45)
# shepard-ish tone rise
for k in range(4):
    dur = 5.0; tm = S.t_(dur); f0 = 110 * 2 ** k; fr = f0 * 2 ** (np.linspace(0, 1, len(tm))); tone = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * np.linspace(0, 1, len(tm))) ** 1.5; put(CH, tone, 15.0, 0.12)
# ---- SFX ----
for j in range(26): S.mix_into(CH[0], S.bell(2000 + 2500 * rng.random() + 0, 0.6, 0.4) * 0.5, 3.0 + abs(rng.normal(0, 0.35))); S.mix_into(CH[1], S.bell(2200 + 2600 * rng.random(), 0.6, 0.4) * 0.5, 3.0 + abs(rng.normal(0, 0.35)))
crack = S.bp(S.noise(0.6), 2500, 11000) * np.exp(-S.t_(0.6) * 7); put(CH, crack, 3.0, 0.9); put(CH, S.thump(90, 0.5, 1.0), 3.0, 0.6)
for tk in np.arange(3.9, 5.6, 0.07): put(CH, S.bell(1800 + 3000 * rng.random(), 0.4, 0.3), tk, 0.25 * np.exp(-(tk - 3.9)), rng.uniform(-1, 1))
sw = S.bp(S.noise(0.9), 300, 5000) * np.sin(np.linspace(0, np.pi, int(0.9 * SR))) ** 2; put(CH, sw, 3.3, 0.6, 0.3)
put(CH, S.sub(60, 1.6, 0.6, 0.5, 1.0), 6.3, 0.6)
for k in range(6):  # clone doublings
    ts = 10.0 + k; put(CH, S.bell(n('E6') * (1 + k * 0.06), 1.0, 0.5), ts, 0.5, (-1) ** k * 0.6); put(CH, S.thump(70, 0.3, 1.0), ts, 0.5)
# apply rotating stereo (camera orbit) to the chaos bus between 10 and 20
tt_ = np.arange(N) / SR; orb = np.where((tt_ > 10) & (tt_ < 20), np.sin(2 * np.pi * (tt_ - 10) / 10 * 1.0 * 1.0) * np.clip((tt_ - 10) / 3, 0, 1) * 0.5, 0)
mid = (CH[0] + CH[1]) / 2; sd = (CH[0] - CH[1]) / 2
Lc = mid * (1 + orb * 0.9) * 0.5 + sd + mid * 0.5; Rc = mid * (1 - orb * 0.9) * 0.5 + (-sd) * -1 * 0 + mid * 0.5 - sd * 0 + sd * -1 * 0
Lc = CH[0] * (1 + orb * 0.8); Rc = CH[1] * (1 - orb * 0.8)
# reverb
RV = bus(); reverb_send(rv, 3.2, 2800, 0.9, RV)
gate = np.ones(N); g0 = int(20.0 * SR); gate[g0:] = 0; fd = int(0.004 * SR); gate[g0 - fd:g0] = np.linspace(1, 0, fd)
Lc = (Lc + RV[0] * 1.0) * gate; Rc = (Rc + RV[1] * 1.0) * gate
# tail bus (silent until 23.7): single piano note, soft pad, last chord
put(TL, S.piano(n('E4'), 4.0, 0.55), 23.8, 0.8); put(TL, S.pad([n('C3'), n('G3'), n('E4')], 7.0, 0.22, 900, 1.8, 2.5), 25.0, 0.5)
put(TL, S.piano(n('C4'), 4.0, 0.4), 28.8, 0.6); put(TL, S.piano(n('A3'), 3.0, 0.35), 29.1, 0.5)
Lt = TL[0] + RV[0] * 0 ; Rt = TL[1]
RV2 = bus(); tl_rv = (TL[0] * 0, TL[1] * 0)
rvt = bus(); rvt2 = (np.zeros(N), np.zeros(N)); put(rvt2, final, 25.4, 0.28); ir = S.reverb_ir(2.6, 3500)
Lt += S.fftconv(rvt2[0], ir[0])[:N]; Rt += S.fftconv(rvt2[1], ir[1])[:N]
tgate = np.zeros(N); a = int(23.7 * SR); tgate[a:] = 1
Lt *= tgate; Rt *= tgate
Lf = Lc + Lt + STOP[0]; Rf = Rc + Rt + STOP[1]
sig = np.stack([Lf, Rf]); sig = np.tanh(sig * 0.8) / 0.8
fo = int(0.8 * SR); sig[:, -fo:] *= np.linspace(1, 0, fo)
sig[:, int(20.62 * SR):int(23.7 * SR)] = 0  # absolute silence after STOP tail
sig[:, :int(20.0 * SR)] = sig[:, :int(20.0 * SR)]
pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16).T.copy()
with wave.open(f'{OUT}/price_raw.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
def meas(p): 
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return json.loads(r[r.rindex('{'):])
m = meas(f'{OUT}/price_raw.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{OUT}/price_raw.wav', '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000", '-ac', '2', f'{OUT}/price_audio.wav'], check=True)
print('ok')
