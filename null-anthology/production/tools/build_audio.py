"""Mix the whole animatic soundtrack from timeline.json: dialogue (Piper) + synthesised foley/music/beds,
per-room convolution reverb, speech ducking, loudness normalisation. $0, no samples."""
import json, os, sys, wave, subprocess
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import synth as S
from synth import SR, mix_into, nf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(f'{ROOT}/src/data/timeline.json')); FPS = TL['fps']
SH = {s['id']: s for s in TL['shots']}; total = TL['total'] / FPS + 2.0
n = int(total * SR)
dry = np.zeros((2, n)); rev_m = np.zeros((2, n)); rev_w = np.zeros((2, n)); music = np.zeros((2, n)); duckmask = np.zeros(n)
def st(shot, off=0.0): return SH[shot]['start'] / FPS + off
def en(shot): return (SH[shot]['start'] + SH[shot]['dur']) / FPS
def put(bus, x, t, gain=1.0, pan=0.0, send=None, sendbus=None, sg=0.0):
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    for ch, g in enumerate((l, r)): mix_into(bus[ch], x * gain * g * 1.414, t)
    if sendbus is not None and sg > 0:
        for ch, g in enumerate((l, r)): mix_into(sendbus[ch], x * sg * g * 1.414, t)
def sfx(x, t, g=1.0, pan=0.0, room=None, send=0.0):
    put(dry, x, t, g, pan, sendbus={'m': rev_m, 'w': rev_w}.get(room), sg=send)
def mus(x, t, g=1.0, pan=0.0, send=0.18): put(music, x, t, g, pan, sendbus=rev_m, sg=send)
# ---------------- DIALOGUE ----------------
PAN = {'NULL': -0.15, 'NULL_VO': 0.0, 'EVA': 0.22, 'VOID': 0.12, 'VOID_NULL': 0.0, 'MIRA': 0.0, 'CROWD': 0.0}
GAIN = {'NULL': 1.0, 'NULL_VO': 1.05, 'EVA': 1.0, 'VOID': 0.95, 'VOID_NULL': 0.95, 'MIRA': 0.9, 'CROWD': 0.6}
chimes = {'S004': 880, 'S005': 784, 'S006': 698, 'S007': 587}
for L in TL['lines']:
    t0 = L['start'] / FPS; sc = int(L['shot'][:2])
    if L['cls'] == 'SYSTEM':
        sfx(S.chime(chimes.get(L['id'], 880)), t0, 0.55, 0, 'm', 0.35); continue
    with wave.open(f"{ROOT}/audio/voices/{L['id']}.wav") as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    x = x / (np.abs(x).max() + 1e-6) * 0.8
    room = None; send = 0.0
    if sc in (2, 3, 4, 5): room, send = 'm', 0.30
    if sc == 6: room, send = 'w', 0.34
    if sc == 1 and L['cls'] != 'NULL_VO': room, send = 'm', 0.2
    if L['cls'] == 'VOID_NULL': send = 0.42
    if L['cls'] == 'MIRA': room = None; send = 0
    sfx(x, t0, GAIN[L['cls']], PAN[L['cls']], room, send)
    a = int(t0 * SR); duckmask[a:a + len(x)] = 1.0
# ---------------- BEDS ----------------
def bed(x, t0, g=1.0): mus(x, t0, g, 0, 0.1)
def seg(a, b): return max(0.5, en(b) - st(a))
# apartment room tone (real world): scene 1 shots 001-004, hard return at scene 7
rt = S.room_tone(seg('01-001', '01-004'), 0.05); rt = S.fade(rt, 1.2, 0.05); sfx(rt, st('01-001'), 1.0)
sfx(S.bus_pass(5.5), st('01-001', 3.2), 0.5, 0.4)
sfx(S.fade(S.room_tone(seg('07-058', '07-066'), 0.06), 0.02, 2.5), st('07-058'), 1.0)   # reality slams back in
sfx(S.bus_pass(6), st('07-058', 0.2), 0.7, -0.3)
# museum ambience: air + sub drone from scene 2 to the end (low in 8/10, ducked in the dark)
def museum_bed(a, b, lvl=1.0, f=55.0):
    d = en(b) - st(a); x = S.air_hiss(d, 0.035) + S.sub(f, d, 0.22, 3, 3) + S.sub(f * 1.5, d, 0.08, 4, 4) + S.pad([f * 2, f * 3], d, 0.06, 700, 4, 4)
    bed(x, st(a), lvl)
museum_bed('02-010', '02-015', 1.0); museum_bed('03-016', '04-042', 0.9, 55); museum_bed('05-043', '05-043', 1.0, 49)
museum_bed('06-044', '06-057', 1.0, 46); museum_bed('08-067', '10-070', 0.8, 52)
# ---------------- COLD OPEN ----------------
sfx(S.pen_scratch(5.0, 1), st('01-001', 0.8), 0.7, -0.2)
sfx(S.pen_scratch(3.0, 2), st('01-002', 0.0), 0.9, -0.1)
for k, off in enumerate([0.3, 1.25, 2.2, 3.1]): sfx(S.phone_buzz(0.5), st('01-003', off), 0.9, 0.3)
for k, off in enumerate([0.0, 0.95]): sfx(S.phone_buzz(0.5), st('01-004', off), 0.9, 0.3)
# buzz stretches into an organ drone while the amber drains
d = 5.0; t = S.t_(d); gl = np.sin(2 * np.pi * np.cumsum(np.linspace(168, 110, len(t))) / SR) * np.minimum(1, t / 0.05); gl = S.lp(gl + 0.5 * np.sign(gl), 900)
sfx(S.fade(gl * 0.25, 0.05, 1.0), st('01-004', 1.8), 1.0)
mus(S.organ([nf('A2'), nf('E3'), nf('A3')], seg('01-004', '01-008') + 1.0, 0.8, 3.2, 3.0), st('01-004', 2.4), 1.0, 0.25)
mus(S.sub(55, seg('01-005', '01-008'), 0.4, 1.5, 3.0), st('01-005'), 1.0, 0, 0.0)
sfx(S.paper_flutter(7.4, 60), st('01-006', 0.1), 0.85, 0, 'm', 0.2)
sfx(S.brass_clunk(), st('01-006', 7.3), 1.0, 0, 'm', 0.3)
for k in range(5): sfx(S.footstep(0.8), st('01-008', 0.1 + k * 0.62), 0.7, 0, 'm', 0.2)
sfx(S.thump(40, 1.2, 1.0), st('01-009'), 0.9)
mus(S.bell(nf('A4'), 4.0, 0.4) + S.bell(nf('E5'), 4.0, 0.25), st('01-009', 0.15), 0.8, 0, 0.5)
# ---------------- LOBBY ----------------
sfx(S.cloth(), st('02-011', 2.3), 0.9, 0.1, 'm', 0.1); sfx(S.paper_slap(), st('02-012', 0.15), 1.0, 0.1, 'm', 0.15)
for k in range(6): sfx(S.footstep(0.6), st('02-015', 6.8 + k * 0.58), 0.6, 0.0, 'm', 0.35)
sfx(S.thump(80, 0.2, 0.4), st('02-015', 11.5), 0.5, 0.3, 'm', 0.1)
D15 = [l for l in TL['lines'] if l['id'] == 'D015'][0]['start'] / FPS - 0.2
sfx(S.click(0.02, 2000, 0.6), D15, 0.7); sfx(S.click(0.02, 2400, 0.5), D15 + 0.06, 0.6)   # pen cap
# ---------------- GALLERY ONE ----------------
D = nf('D4'); lyd = [nf(x) for x in ['D4', 'F#4', 'A4', 'E5', 'G#4', 'B4']]
def wonder(a, b, minor=False):
    d = en(b) - st(a); notes = [nf('D4'), nf('A4'), nf('E5'), nf('F#4') if not minor else nf('F4'), nf('B4')]
    x = np.zeros(int(d * SR))
    for i in range(int(d / 1.6)): mix_into(x, S.bell(notes[i % len(notes)] * (1 if i % 7 else 0.5), 3.2, 0.5), i * 1.6)
    x += S.pad([nf('D3'), nf('A3'), nf('F#3') if not minor else nf('F3')], d, 0.35, 1500, 2.5, 3.0)
    mus(x, st(a), 0.9, 0.0, 0.5)
wonder('03-016', '03-019'); wonder('03-020', '03-021', True)
mus(S.piano(nf('D4'), 3, .5) + 0 * S.piano(nf('A4'), 3), st('03-023', 1.0), 0.5, -0.3, 0.6); mus(S.piano(nf('F#4'), 3, .4), st('03-023', 3.5), 0.45, -0.3, 0.6)
for i, f in enumerate(['D5', 'F#5', 'A5', 'G5', 'E5', 'D5']): sfx(S.piano(nf(f), 0.9, 0.65), st('03-025', 0.8 + i * 0.13), 0.8, 0.1, 'm', 0.2)
sfx(S.wood_knock(), st('03-025', 0.8 + 6 * 0.13 + 0.12), 1.1, 0.1, 'm', 0.15)
sfx(S.paper_slap(), st('03-019', 5.1), 0.5); sfx(S.slap(), st('03-019', 5.4), 1.0, 0.0, 'm', 0.12)
sfx(S.squelch(), st('03-019', 0.2), 0.8, 0.1, 'm', 0.2)
for s_, o in [('03-020', 1.0), ('04-035', 0.4), ('04-035', 3.4)]: sfx(S.velvet(), st(s_, o), 0.9, 0, 'm', 0.2)
# diorama cost flaps (lifted): 03-020 (astronaut), 03-033 (prodigy), 03-030 (beloved)
for s_ in ['03-026', '03-030']: sfx(S.velvet(), st(s_, 0.3), 0.9, 0, 'm', 0.2)
# pop muffled (Beloved) = lowpassed 4-on-the-floor + stabs; detuned on the reveal
def pop(a, b, detune=0.0):
    d = en(b) - st(a); x = np.zeros(int(d * SR)); 
    for i in range(int(d / 0.5)): mix_into(x, S.thump(55, 0.3, 0.9) * (1 if i % 2 == 0 else 0.0), i * 0.5)
    for i in range(int(d / 2.0)):
        for f in ('E4', 'G#4', 'B4'): mix_into(x, S.pad([nf(f) * (1 - 0.03 * detune)], 1.8, 0.4, 3000, 0.05, 0.6), i * 2.0)
    mus(S.lp(x, 700 if not detune else 520), st(a), 0.8, 0, 0.3)
pop('03-027', '03-029', 0.0)
for k in range(6): sfx(S.crowd_ooh(0.8), st('03-028', 0.3 + k * 0.5), 0.2, (k - 3) * 0.2, 'm', 0.2)
# ---------------- GALLERY TWO ----------------
def small_lives(a, b):
    d = en(b) - st(a); x = np.zeros(int(d * SR)); ns = ['C4', 'E4', 'G4', 'E4', 'A3', 'C4', 'F4', 'E4']
    for i in range(int(d / 1.3)): mix_into(x, S.piano(nf(ns[i % 8]), 2.0, 0.42), i * 1.3)
    x += S.pad([nf('C3'), nf('G3')], d, 0.25, 900, 2, 2.5); mus(x, st(a), 0.9, 0, 0.35)
small_lives('04-032', '04-033')
AMB = ['E4', 'C4', 'A3', 'D4']
def amber(t0, gap=False, vel=0.7, g=0.9, pan=0.0, send=0.4):
    for i, nn in enumerate(AMB):
        if gap and i == 1: continue
        mus(S.piano(nf(nn), 2.6, vel), t0 + i * 0.72, g, pan, send)
amber(st('04-034', 0.4), False, 0.7, 1.0)
for s_ in ['04-037']: sfx(S.whoosh(), st(s_, 0.1), 0.6, -0.4); sfx(S.whoosh(), st(s_, 0.45), 0.6, 0.4)
def sleaze(a, b):
    d = en(b) - st(a); x = np.zeros(int(d * SR)); line = ['E2', 'G2', 'A2', 'B2', 'A2', 'G2']
    for i in range(int(d / 0.4)):
        f = nf(line[i % 6]); mix_into(x, S.lp(S.pad([f, f * 2], 0.34, 0.5, 700, 0.01, 0.12), 900), i * 0.4)
        if i % 2: mix_into(x, S.click(0.015, 2500, 0.5) * 0.4, i * 0.4 + 0.2)
    mus(x, st(a), 0.8, 0, 0.2)
sleaze('04-040', '04-040')
def tension(a, b):
    d = en(b) - st(a); x = np.zeros(int(d * SR))
    for i in range(int(d / 1.2)): mix_into(x, S.sub(41.2, 1.0, 0.5, 0.05, 0.5), i * 1.2)
    x += S.pad([nf('A2'), nf('Eb3'.replace('Eb', 'D#'))], d, 0.2, 800, 2, 2); mus(x, st(a), 0.9, 0, 0.2)
tension('04-041', '05-043')
for k in range(6): sfx(S.footstep(0.55), st('04-042', 6.0 + k * 0.6), 0.5, 0.0, 'm', 0.35)
for k in range(7): sfx(S.footstep(0.7), st('05-043', 0.2 + k * 0.62), 0.6, -0.1, 'm', 0.35)
# ---------------- WORKSHOP ----------------
d = en('06-057') - st('06-044'); mus(S.pad([nf('D2'), nf('A2'), nf('C3')], d, 0.35, 700, 3, 3) , st('06-044'), 0.9, 0, 0.55)
for k in range(14): sfx(S.label_click(), st('06-047', 0.3 + k * 0.33), 0.9, 0.2, 'w', 0.12)
amber(st('06-046', 1.5), False, 0.45, 0.45, 0.0, 0.7)
mus(S.pad([nf('D3'), nf('A3'), nf('F#3'), nf('D4')], seg('06-049', '06-049') + 1.5, 0.45, 2200, 5, 2.5, 0.6), st('06-049', 3), 0.9, 0, 0.5)
mus(S.tone(nf('A3'), seg('06-050', '06-050') + 1.0, 0.18, 0.5, 1.0), st('06-050'), 1.0, 0, 0.5)
mus(S.pad([nf('D2'), nf('A2')], seg('06-051', '06-053') + 1.0, 0.45, 1000, 3, 2, 0.5), st('06-051', 2), 0.9, 0, 0.5)
for i, nn in enumerate(['E4', 'C4', 'A3', 'D4']): mus(S.piano(nf(nn), 2.8, 0.55 + i * 0.07), st('06-053', 6 + i * 0.85), 1.0, 0, 0.5)
mus(S.pad([nf('A3'), nf('E4'), nf('C5')], 6.0, 0.4, 2400, 4, 2, 0.5), st('06-053', 7), 0.8, 0, 0.5)
sfx(S.hop(), st('06-054', 2.8), 0.9, 0, 'w', 0.1)
sfx(S.breaker(), st('06-055', 0.8), 1.0, 0, 'w', 0.4); sfx(S.breaker(), st('06-055', 2.0), 0.7, 0.3, 'w', 0.4); sfx(S.breaker(), st('06-055', 3.2), 0.8, -0.3, 'w', 0.4); sfx(S.breaker(), st('06-055', 4.4), 0.7, 0.2, 'w', 0.4)
sfx(S.breaker(), st('06-056', 5.0), 0.9, -0.5, 'w', 0.4)
sfx(S.glass(), st('06-057', 2.0), 1.0, 0, 'w', 0.3)
org = S.organ([nf('A2'), nf('E3'), nf('A3')], 6.0, 0.8, 3.2, 0.3); mus(org[::-1].copy(), st('06-057', 0.2), 1.0, 0, 0.3)
# ---------------- RETURN ----------------
sfx(S.click(0.02, 800, 0.7), st('07-058', 1.0), 0.7)       # thumb tap
sfx(S.pen_scratch(3.0, 5), st('07-060', 0.4), 0.8, -0.1)
sfx(S.ring_tone(1.0), st('07-061', 0.3), 0.5, 0.2)
mus(S.piano(nf('E4'), 2.4, 0.5), st('07-063', 0.5), 0.6, 0, 0.1); mus(S.piano(nf('A3'), 2.4, 0.5), st('07-063', 2.0), 0.6, 0, 0.1)
amber(st('07-063', 6.0), True, 0.55, 0.9, 0.0, 0.15)
amber(st('07-064', 0.0), False, 0.75, 1.0, 0.0, 0.2); mus(S.pad([nf('A3'), nf('C4'), nf('E4'), nf('G4')], 9.0, 0.5, 2000, 2.5, 4), st('07-064', 0.3), 0.8, 0, 0.3)
amber(st('07-066', 0.0), False, 0.6, 0.8, 0.0, 0.2); mus(S.pad([nf('A2'), nf('E3'), nf('A3')], 8.0, 0.45, 1400, 2, 5), st('07-066', 0.0), 0.8, 0, 0.3)
# ---------------- CODA ----------------
for k in range(26): sfx(S.label_click(), st('09-068', 0.4 + k * 0.1), 0.8, 0.2, 'w', 0.1)
for k in range(24): sfx(S.label_click(), st('09-068', 4.0 + k * 0.18), 0.8, 0.2, 'w', 0.1)
sfx(S.thump(50, 1.0, 0.7), st('09-068', 10.9), 0.5)
for k in range(5): sfx(S.label_click(), st('09-069', 1.4 + k * 0.44), 0.6, 0.4, 'w', 0.3)
for k in range(25): sfx(S.label_click(), st('09-069', 6.2 + k * 0.184), 0.5, 0.4, 'w', 0.3)
sfx(S.label_click(), st('10-070', 3.6), 0.3, 0.5, 'm', 0.5)
sfx(S.click(0.02, 2000, 0.6), st('10-070', 7.1), 0.6); sfx(S.click(0.02, 2400, 0.5), st('10-070', 7.16), 0.5)
mus(S.bell(nf('E5'), 6.0, 0.35), st('10-070', 4.0), 0.9, 0.2, 0.7)
# ---------------- BUS PROCESSING ----------------
def reverb(bus, rt, damp, g):
    ir = S.reverb_ir(rt, damp); out = np.zeros_like(bus)
    for ch in range(2):
        for i in range(0, bus.shape[1], 1 << 20):
            blk = bus[ch, i:i + (1 << 20)]
            if not blk.any(): continue
            y = S.fftconv(blk, ir[ch]); j = min(out.shape[1], i + len(y)); out[ch, i:j] += y[:j - i]
    return out * g
print('reverb...'); rm = reverb(rev_m, 2.6, 3800, 1.0); rw = reverb(rev_w, 4.0, 2400, 1.0)
# ducking of music under speech
k = np.exp(-np.arange(int(0.6 * SR)) / (0.15 * SR)); k /= k.sum()
dm = np.minimum(1, S.fftconv(duckmask, k)[:n] * 2.2); duck = 1 - 0.42 * dm
for nm, b in [('dry', dry), ('rev_m', rm), ('rev_w', rw), ('music', music)]: print(nm, 'peak', round(float(np.abs(b).max()), 2), 'p99.9', round(float(np.percentile(np.abs(b), 99.9)), 2), 'rms', round(float(np.sqrt((b ** 2).mean())), 4))
master = dry + (rm + rw) * 0.9 + music * duck * 0.62
p999 = np.percentile(np.abs(master), 99.9); master = master * (0.85 / max(p999, 1e-6)); print('p99.9 scaled; peak now', round(float(np.abs(master).max()), 2))
master = np.where(np.abs(master) > 0.85, np.sign(master) * (0.85 + 0.15 * np.tanh((np.abs(master) - 0.85) / 0.15)), master)
out16 = (np.clip(master, -1, 1) * 32767).astype(np.int16).T.copy()
with wave.open(f'{ROOT}/audio/mix_full_raw.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out16.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{ROOT}/audio/mix_full_raw.wav', '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11,highpass=f=25', f'{ROOT}/audio/mix_full.wav'], check=True)
print('mix ok', round(total, 1), 's')
