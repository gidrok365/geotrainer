"""NULL VIRAL EXPERIMENT audio. Voices: Piper en_US-john-medium (NULL/VOID/narrator; LibriVox PD, rdh CC0) and en_US-ljspeech-medium (EVA; LJ Speech PD).
VOID = john pitched down + echo. Music/SFX are 100% synthesized (numpy, tools/synth.py). Writes out/viral/<ID>.wav and src/viral/lines.json."""
import numpy as np, wave, subprocess, os, sys, json
sys.path.insert(0, os.path.dirname(__file__)); import synth as S
from piper import PiperVoice, SynthesisConfig
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/out/viral'; os.makedirs(OUT, exist_ok=True)
SR = S.SR; n = S.nf
V = {k: PiperVoice.load(f'{ROOT}/voices/en_US-{k}-medium.onnx') for k in ('john', 'ljspeech')}
NFX = 'highpass=f=75,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=1.5,acompressor=threshold=0.1:ratio=3:attack=8:release=120'
GFX = 'highpass=f=120,equalizer=f=3500:t=q:w=1.2:g=2,highshelf=f=7500:g=-3,acompressor=threshold=0.1:ratio=2.5'
VFX = 'asetrate=27560,aresample=44100,atempo=0.8,equalizer=f=110:t=q:w=1:g=4,highshelf=f=5000:g=-2,aecho=0.8:0.5:14:0.22,acompressor=threshold=0.1:ratio=3'
SPK = {'NULL': ('john', NFX, 1.22, 0.5, 0.6), 'NAR': ('john', NFX, 1.28, 0.45, 0.55), 'VOID': ('john', VFX, 1.08, 0.5, 0.6), 'EVA': ('ljspeech', GFX, 1.15, 0.45, 0.55), 'OTHER': ('john', NFX + ',asetrate=23500,aresample=44100,atempo=0.9371', 1.15, 0.5, 0.6)}
def synth_line(spk, text, name):
    vn, fx, ls, ns, nw = SPK[spk]; raw = f'{OUT}/{name}_r.wav'; out = f'{OUT}/{name}.wav'
    with wave.open(raw, 'wb') as w: V[vn].synthesize_wav(text.replace('’', "'"), w, SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw, sentence_silence=0.25))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ar', str(SR), '-ac', '1', '-af', fx + ',silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse', out], check=True)
    with wave.open(out) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    return x / (np.abs(x).max() + 1e-6) * 0.85
class Mix:
    def __init__(s, dur): s.N = int(dur * SR); s.L = np.zeros(s.N); s.R = np.zeros(s.N); s.rl = np.zeros(s.N); s.rr = np.zeros(s.N); s.dur = dur
    def put(s, x, t, g=1.0, pan=0.0):
        l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); S.mix_into(s.L, x * g * l, t); S.mix_into(s.R, x * g * r, t)
    def wet(s, x, t, g): S.mix_into(s.rl, x * g, t); S.mix_into(s.rr, x * g, t)
    def render(s, name, rt=2.8, wg=0.9, fade=0.25, post=None):
        ir = S.reverb_ir(rt, 3000); L = s.L + S.fftconv(s.rl, ir[0])[:s.N] * wg; R = s.R + S.fftconv(s.rr, ir[1])[:s.N] * wg
        sig = np.stack([L, R]); sig = np.tanh(sig * 0.85) / 0.85
        f = int(fade * SR); sig[:, :f] *= np.linspace(0, 1, f); sig[:, -f:] *= np.linspace(1, 0, f)
        if post: sig = post(sig)
        pcm = (np.clip(sig, -1, 1) * 32767).astype(np.int16).T.copy(); raw = f'{OUT}/{name}_raw.wav'
        with wave.open(raw, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; m = json.loads(r[r.rindex('{'):])
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000", '-ac', '2', f'{OUT}/{name}.wav'], check=True)
def mbox(f, vel=0.5, d=2.2, bright=1.0):
    t = S.t_(d); x = (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.2 * bright * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9)) * np.exp(-t * 2.4)
    return S.fade(x * vel * 0.5, 0.002, 0.3)
def padn(m, notes, t, d, g=0.5, bright=1400, a=1.5, r=1.5, vib=0.0, pan=0.0): m.put(S.pad([n(x) for x in notes], d, 0.5, bright, a, r, vib=vib), t, g, pan)
rng = np.random.default_rng(5); S.rng = rng
LINES = {}
def run_dialog(m, vid, items, vg=1.0, wet=0.3):
    out = []; t = 0
    for i, (spk, text, start) in enumerate(items):
        x = synth_line(spk, text, f'{vid}_{i}'); pan = {'NULL': -0.12, 'NAR': 0.0, 'VOID': 0.18, 'EVA': 0.2, 'OTHER': 0.1}[spk]
        m.put(x, start, vg, pan); m.wet(x, start, wet * (1.3 if spk == 'VOID' else 1)); out.append(dict(t=round(start, 2), e=round(start + len(x) / SR, 2), text=text, who=spk if spk in ('VOID', 'EVA') else 'NULL', spk=spk)); t = start + len(x) / SR
    return out
def narrate(m, vid, items, start=0.8, wet=0.4):  # items: (text, gap_before)
    t = start; out = []
    for i, (text, gap) in enumerate(items):
        t += gap; x = synth_line('NAR', text, f'{vid}_{i}'); m.put(x, t, 1.0); m.wet(x, t, wet); out.append(dict(t=round(t, 2), e=round(t + len(x) / SR, 2), text=text, who='NULL')); t += len(x) / SR
    return out, t
def card(txt, a, b): return dict(t=a, e=b, text=txt, card=True, who='NULL')
# ===== A1 =====
m = Mix(7.0); padn(m, ['F3', 'A3', 'C4', 'E4'], 0, 7.0, 0.5, 1200, 1.4, 1.4)
for i, (nt, t0) in enumerate([('C5', 0.9), ('E5', 1.7), ('A4', 2.6), ('G4', 3.6), ('E5', 4.5), ('C5', 5.4)]): m.put(mbox(n(nt), 0.5), t0, 0.5, -0.3 + i * 0.12); m.wet(mbox(n(nt), 0.5), t0, 0.5)
m.put(S.lp(S.noise(7.0), 380) * 0.04 * np.sin(np.linspace(0, np.pi, int(7 * SR))) ** 1, 0, 1.0)
m.render('A1', 3.0, 1.0, 0.3); LINES['A1'] = [card('You miss a life\nyou never lived.', 1.0, 6.1)]
# ===== A2 =====
m = Mix(7.0); padn(m, ['C3', 'G3', 'E4', 'B4'], 0, 7.0, 0.4, 1500, 1.3, 1.3)
for i, nt in enumerate(['E5', 'G5', 'C5', 'D5', 'E5', 'G5', 'A5']): 
    t0 = 0.6 + i * 0.78; x = mbox(n(nt), 0.45, 2.2, bright=1.0 - 0.8 * (1 - abs(np.cos(np.pi * t0 / 7)))); m.put(x, t0, 0.5, 0.2 * (-1) ** i); m.wet(x, t0, 0.5)
cr = (rng.random(int(7 * SR)) > 0.9985).astype(float) * rng.standard_normal(int(7 * SR)) * 0.5; cr = S.lp(cr, 6000); m.put(cr * (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(int(7 * SR)) / SR / 7)) * 0.2, 0, 1.0)
m.render('A2', 2.4, 0.9, 0.3); LINES['A2'] = [card('One day, ordinary\nbecame a memory.', 1.0, 6.2)]
# ===== A3 (silence 4.0–6.8) =====
m = Mix(8.0); padn(m, ['D3', 'A3', 'D4', 'F#4'], 0, 3.6, 0.5, 1000, 1.2, 0.9)
for i, (nt, t0) in enumerate([('A5', 0.5), ('D5', 1.4), ('F#5', 2.3), ('A4', 3.1)]): x = S.bell(n(nt), 3.0, 0.4); m.put(x, t0, 0.6, -0.4 + i * 0.25); m.wet(x, t0, 0.6)
padn(m, ['D3', 'A3', 'D4', 'F#4'], 7.0, 1.0, 0.5, 1000, 0.5, 0.5); m.put(S.bell(n('A5'), 2.0, 0.35), 7.35, 0.5)
m.render('A3', 3.2, 1.0, 0.1, post=lambda s: (s.__setitem__((slice(None), slice(int(4.3 * SR), int(6.9 * SR))), 0) or s)); LINES['A3'] = [card('What if silence\nis the answer?', 1.0, 7.4)]
# ===== B1 =====
m = Mix(26.0); items = [("There's a version of you who said yes.", 0.4), ("Moved cities. Stayed. Left. Called back.", 0.7), ("You think about them on quiet nights.", 0.8), ("They aren't ghosts. They're maps of what you wanted.", 0.8), ("And every one of them points the same way.", 0.6), ("Forward.", 0.7), ("Toward whoever you're still allowed to become.", 0.5)]
ln, tend = narrate(m, 'B1', items, 1.0, 0.45); LINES['B1'] = ln; print('B1 voice end', round(tend, 1))
for i, (ch, t0) in enumerate([(['C3', 'G3', 'E4'], 0), (['A2', 'E3', 'C4', 'E4'], 6.5), (['F2', 'C3', 'A3', 'C4'], 13), (['G2', 'D3', 'B3', 'D4'], 19)]): padn(m, ch, t0, 7.5 + (3 if i == 3 else 0), 0.35 + 0.1 * i, 1000 + 400 * i, 2.0, 2.0)
for k, t0 in enumerate(np.arange(1.0, 24.0, 0.75)): nt = ['E4', 'G4', 'C5', 'B4', 'D5', 'G4'][k % 6]; x = S.piano(n(nt), 2.2, 0.3 + 0.15 * (t0 / 24)); m.put(x, t0, 0.35, (-1) ** k * 0.3); m.wet(x, t0, 0.4)
for t0 in np.arange(1.2, 24.0, 6.2 / 6.0 * 0.5): m.put(S.thump(110, 0.1, 0.4) * 0.35 + S.lp(S.noise(0.1), 800) * 0.05, t0, 0.35)
m.render('B1', 3.0, 0.9, 0.4)
# ===== B2 =====
m = Mix(28.0); items = [("Nobody tells you when it's the last time.", 0.3), ("The last time you were carried.", 0.8), ("The last time you ran to the door.", 0.7), ("The last time someone called you by that name.", 0.7), ("It was an ordinary Tuesday. It always is.", 0.9), ("So if tonight someone is still here,", 0.8), ("Be there. It might be the last time.", 0.6)]
ln, tend = narrate(m, 'B2', items, 0.8, 0.45); LINES['B2'] = ln; print('B2 voice end', round(tend, 1))
padn(m, ['A2', 'E3', 'A3', 'C4'], 0, 12, 0.4, 1000, 2.5, 2.5); padn(m, ['F2', 'C3', 'A3', 'E4'], 11, 14, 0.5, 1300, 3.0, 2.5)
for k, t0 in enumerate([2.0, 5.0, 8.4, 12.2, 15.6, 19.6]): nt = ['A4', 'C5', 'E5', 'D5', 'C5', 'A4'][k]; x = S.piano(n(nt), 3.5, 0.45); m.put(x, t0, 0.45, 0.2 * (-1) ** k); m.wet(x, t0, 0.5)
for t0 in (3.4 + 3.0, 6.4 + 3.0, 9.5 + 3.0, 13.2 + 2.0): m.put(S.chime(660, 1.4) * 0.5, t0 + 0.4, 0.4); m.put(S.thump(80, 0.2, 0.3), t0 + 0.4, 0.3)
m.render('B2', 3.4, 0.9, 0.4)
# ===== B3 =====
m = Mix(26.0); items = [("You've had thousands of thoughts today.", 0.3), ("Some cruel. Some loud. Some about things that never happened.", 0.8), ("But notice: you heard them.", 0.8), ("Something in you was listening.", 0.7), ("Something quiet. Something that didn't flinch.", 0.6), ("Thoughts are weather. You are the sky.", 0.8)]
ln, tend = narrate(m, 'B3', items, 0.8, 0.45); LINES['B3'] = ln; print('B3 voice end', round(tend, 1))
padn(m, ['D3', 'A3', 'F4'], 0, 14, 0.4, 800, 2.5, 2.5); padn(m, ['D3', 'A3', 'D4', 'F#4', 'A4'], 15, 11, 0.55, 1800, 3.0, 2.5)
rainenv = np.interp(np.arange(m.N) / SR, [0, 2, 8, 15, 19, 26], [0, 0.05, 0.9, 0.7, 0.0, 0.0]); m.L += S.bp(S.noise(26.0), 1800, 7000)[:m.N] * rainenv * 0.07; m.R += S.bp(S.noise(26.0), 1800, 7000)[:m.N] * rainenv * 0.07
for k, t0 in enumerate([1.5, 5, 9, 13, 17, 20.5, 23]): x = S.piano(n(['D4', 'F4', 'A4', 'D5', 'F#5', 'A5', 'D5'][k]), 3.5, 0.4); m.put(x, t0, 0.4); m.wet(x, t0, 0.5)
for t0 in (19.5, 20.2, 21.0, 22.3): m.put(S.bell(n(['A5', 'D6', 'F#6', 'A6'][int(t0 * 3) % 4]), 1.5, 0.2) * 0.5, t0, 0.3, rng.uniform(-0.5, 0.5))
m.render('B3', 3.0, 0.9, 0.4)
# ===== C1 =====
m = Mix(38.0)
C1 = [('VOID', "Here's a paradox.", 0.8), ('NULL', 'I remember her perfectly.', 3.0), ('VOID', 'Every time you remember, you rewrite.', 6.0), ('NULL', "Then it's getting clearer.", 10.4), ('VOID', 'Clearer. Not truer.', 13.2), ('EVA', 'I never wore a scarf.', 24.0), ('NULL', 'But I can see it.', 27.0), ('VOID', "That's how you know.", 29.4)]
LINES['C1'] = run_dialog(m, 'C1', C1, 1.0, 0.3) + [card('Clear is not\nthe same as true.', 33.2, 37.4)]
padn(m, ['E3', 'B3', 'G4'], 0, 13, 0.35, 900, 2.5, 2.0); padn(m, ['E3', 'Bb3', 'Gb4', 'C5'], 13, 12, 0.5, 1200, 2.0, 2.0, vib=0.4); padn(m, ['C3', 'G3', 'E4', 'G4'], 29.5, 8.5, 0.5, 1500, 2.5, 3.0)
prog = ['E5', 'G5', 'B5', 'G5', 'E5', 'B4']; t = 0.4; k = 0
while t < 30: nt = prog[k % 6]; det = 1 + 0.002 * (t / 30) * (k % 5 - 2) * 8; x = mbox(n(nt) * det, 0.4, 2.2, 1 - 0.2 * (t / 30)); m.put(x, t, 0.45, 0.4 * np.sin(t)); m.wet(x, t, 0.5); t += 0.62 if t < 14 else 0.36; k += 1
for t0 in np.arange(15, 22, 0.45): m.put(S.bell(n(['E6', 'B5', 'G6', 'D6'][int(t0 * 5) % 4]), 1.2, 0.3), t0, 0.28, rng.uniform(-0.8, 0.8))
for t0 in np.arange(7, 30, 1.1): m.put(S.thump(55, 0.35, 0.6), t0, 0.35)
m.render('C1', 3.2, 0.9, 0.4)
# ===== C2 =====
m = Mix(38.0)
C2 = [('NULL', "I'll be happy when I catch it.", 0.7), ('VOID', 'How long have you been running?', 5.2), ('NULL', 'Since I can remember.', 8.6), ('VOID', 'And does it get closer?', 11.0), ('NULL', 'No. It never does.', 13.8), ('VOID', 'Then try something stupid. Stop.', 16.6), ('NULL', 'It was never ahead of me.', 27.2), ('VOID', 'It was behind you, waiting for you to slow down.', 30.0)]
LINES['C2'] = run_dialog(m, 'C2', C2, 1.0, 0.3) + [card("Happiness isn't something\nyou catch. It's something\nthat catches up.", 34.0, 37.8)]
arp = ['A3', 'C4', 'E4', 'A4', 'E4', 'C4']; t = 0.2; k = 0
while t < 19.9: sp = 0.28 - 0.12 * (t / 20); x = S.piano(n(arp[k % 6]) , 1.0, 0.35 + 0.2 * (t / 20)); m.put(x, t, 0.4, 0.5 * np.sin(t * 1.5)); t += sp; k += 1
for t0 in np.arange(1.0, 19.9, 0.36 - 0.12 * np.arange(0, 1, 1 / 52)[:1][0]): m.put(S.thump(75, 0.12, 0.5) * 0.8, t0, 0.3)
for t0 in np.arange(0.5, 19.9, 0.62): m.put(S.lp(S.noise(0.06), 2500) * np.exp(-S.t_(0.06) * 50) * 0.8, t0 + 0.1, 0.25, (-1) ** int(t0 / 0.62) * 0.3)
m.put(S.pad([n('A2'), n('E3'), n('A3')], 20, 0.5, 1100, 2.0, 0.05), 0, 0.5)
padn(m, ['A2', 'E3', 'C4', 'E4'], 21.8, 16, 0.5, 1100, 3.0, 3.0)
for k2, (nt, t0) in enumerate([('A4', 22.5), ('C5', 24.2), ('E5', 26.2), ('G5', 28.6), ('E5', 31.5), ('A5', 34.5)]): x = S.piano(n(nt), 4.0, 0.4); m.put(x, t0, 0.5); m.wet(x, t0, 0.6)
m.render('C2', 3.2, 0.9, 0.4, post=lambda s: (s.__setitem__((slice(None), slice(int(20.05 * SR), int(21.5 * SR))), s[:, int(20.05 * SR):int(21.5 * SR)] * np.linspace(0.0, 0.3, int(21.5 * SR) - int(20.05 * SR))) or s))
# ===== C3 =====
m = Mix(40.0)
C3 = [('NULL', 'A door. In the middle of nowhere.', 0.8), ('VOID', "It leads to the life you didn't choose.", 4.0), ('NULL', 'Can I go in?', 8.0), ('VOID', 'You can look. Looking is free.', 10.0), ('OTHER', 'I watch your life through a door, too.', 16.0), ('NULL', 'You do?', 19.6), ('OTHER', 'Yours looks quieter.', 21.6), ('VOID', "Funny. Everyone's door is someone else's window.", 26.0)]
LINES['C3'] = run_dialog(m, 'C3', C3, 1.0, 0.3) + [card("Somewhere, you are the life\nsomeone else didn't choose.", 35.2, 39.2)]
m.L += S.lp(S.noise(40.0), 420)[:m.N] * 0.05 * np.interp(np.arange(m.N) / SR, [0, 3, 12, 20, 40], [0.4, 1, 0.5, 0.5, 0.3]); m.R += S.lp(S.noise(40.0), 420)[:m.N] * 0.05 * np.interp(np.arange(m.N) / SR, [0, 3, 12, 20, 40], [0.4, 1, 0.5, 0.5, 0.3])
padn(m, ['B2', 'F#3', 'B3'], 0, 12, 0.4, 700, 3.0, 2.0); padn(m, ['G3', 'B3', 'D4', 'F#4'], 11, 12, 0.5, 1800, 2.0, 2.0, vib=0.2); padn(m, ['E3', 'B3', 'G4', 'D5'], 22, 18, 0.5, 1400, 3.0, 3.5)
creak = S.bp(S.noise(2.6), 300, 1600) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(np.linspace(40, 90, int(2.6 * SR))) / SR)) * np.sin(np.linspace(0, np.pi, int(2.6 * SR))) ** 0.6; m.put(creak, 11.0, 0.4)
for t0, nt in [(13.6, 'D5'), (14.4, 'F#5'), (15.2, 'A5'), (24.0, 'F#5'), (27.0, 'D5'), (33.0, 'B4')]: x = S.piano(n(nt), 4.0, 0.4); m.put(x, t0, 0.5); m.wet(x, t0, 0.6)
m.put(S.thump(60, 0.8, 1.0), 24.2, 0.7)
m.render('C3', 3.4, 0.9, 0.4)
# ===== D1 (60 s short film) =====
m = Mix(60.0)
D1 = [('VOID', "Five a.m. Nobody's watching. Sleep.", 1.8), ('NULL', "I said I'd get up.", 5.6), ('VOID', 'You said that yesterday.', 8.0), ('NULL', 'I know.', 10.4), ('VOID', 'So why start now?', 11.6), ('NULL', "Because I'm tired of saying it.", 13.6),
      ('NAR', 'Day one, he got up and hated every second.', 17.0), ('NAR', 'Day nine, the voice was louder than the alarm.', 21.5), ('NAR', 'Day twenty, it was only a whisper.', 25.8), ('VOID', "Fine. I'll walk with you.", 29.4),
      ('NAR', "Discipline isn't punishment.", 32.0), ('NAR', "It's a promise to someone you haven't met yet.", 35.0), ('VOID', 'Who is that?', 40.0), ('NULL', 'Him.', 42.2), ('NAR', 'The voice never leaves. It just gets smaller than the road.', 45.0)]
LINES['D1'] = run_dialog(m, 'D1', D1, 1.0, 0.3) + [card('Do it tired.\nDo it anyway.\nDo it kind.', 51.6, 59.0)]
padn(m, ['C3', 'G3', 'Eb4'], 0, 16, 0.4, 800, 2.0, 2.5); padn(m, ['Ab2', 'Eb3', 'C4', 'Eb4'], 15, 24, 0.5, 1200, 3.0, 3.0); padn(m, ['F2', 'C3', 'A3', 'C4', 'G4'], 38, 22, 0.55, 1800, 3.0, 3.5)
for k, t0 in enumerate(np.arange(1.0, 15.0, 3.2)): m.put(S.thump(60, 0.5, 0.9), t0, 0.3)
for t0 in (1.0, 1.6, 2.2, 2.8, 3.4, 4.0): m.put(S.chime(1800, 0.3) * 0.4, t0, 0.35, 0.3)
for t0 in np.arange(16.0, 38.0, 0.5): m.put(S.thump(70, 0.1, 0.4) * 0.7, t0, 0.22)
for k, t0 in enumerate(np.arange(18.0, 51.0, 1.6)): x = S.piano(n(['C5', 'Eb5', 'G5', 'Bb4', 'Ab4', 'G4'][k % 6]), 3.0, 0.3 + 0.2 * (t0 / 51)); m.put(x, t0, 0.4, (-1) ** k * 0.3); m.wet(x, t0, 0.5)
m.render('D1', 3.4, 0.9, 0.4)
HOOKS = {'B1': 'THE PERSON YOU NEVER BECAME', 'B2': 'THE LAST TIME', 'B3': 'YOU ARE NOT YOUR THOUGHTS', 'C1': 'THE MEMORY PARADOX', 'C2': 'THE PARADOX OF HAPPINESS', 'C3': 'THE DOOR TO YOUR UNLIVED LIFE', 'D1': 'THE VOICE AT 5 A.M.'}
for k, v in HOOKS.items(): LINES[k].insert(0, dict(t=0.1, e=1.6, text=v, card=True, hook=True, who='NULL'))
json.dump(LINES, open(f'{ROOT}/src/viral/lines.json', 'w'), indent=1)
print('ok')
