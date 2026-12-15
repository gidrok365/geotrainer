"""Numpy-only synthesis library (no samples, no downloads): every sound in the animatic is generated here."""
import numpy as np
SR = 44100
rng = np.random.default_rng(7)
def t_(d): return np.arange(int(d * SR)) / SR
def fftconv(x, k):
    n = len(x) + len(k) - 1; N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(k, N), N)[:n]
def lp(x, fc):
    if fc >= SR / 2 - 100: return x
    a = np.exp(-2 * np.pi * fc / SR); n = int(min(len(x), 6 / (1 - a)))
    k = (1 - a) * a ** np.arange(max(8, n)); return fftconv(x, k)[:len(x)]
def hp(x, fc): return x - lp(x, fc)
def bp(x, f1, f2): return lp(hp(x, f1), f2)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float64)
def env(n, a=0.005, d=0.2, curve=4):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * curve / max(d, 1e-3)); return e
def fade(x, i=0.01, o=0.02):
    x = x.copy(); a = int(i * SR); b = int(o * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
def mix_into(buf, x, t0):
    i = int(t0 * SR); 
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i]
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def nf(n):
    p = NOTE[n[0]]; o = int(n[-1]); acc = 1 if '#' in n else (-1 if 'b' in n else 0)
    return 440.0 * 2 ** ((p + acc + 12 * (o + 1) - 69) / 12)
# ---------------- instruments ----------------
def piano(f, d=2.4, vel=0.7):   # felt piano: additive partials, short hammer thump, soft top
    t = t_(d); x = np.zeros_like(t)
    for i, (a, dec) in enumerate([(1, 1.6), (.55, 2.2), (.3, 3.0), (.17, 4.0), (.1, 5.0), (.05, 6.5)], 1):
        x += a * np.sin(2 * np.pi * f * i * (1 + 0.0004 * i * i) * t + i) * np.exp(-t * dec)
    th = lp(noise(0.03), 700) * np.exp(-t_(0.03) * 120) * 2.0; x[:len(th)] += th * vel
    x = lp(x, 2600 + 1800 * vel); return fade(x * vel * 0.6, 0.002, 0.05)
def bell(f, d=3.0, vel=0.5):
    t = t_(d); x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dc) for a, r, dc in [(1, 1, 1.2), (.5, 2.76, 1.8), (.25, 5.4, 2.8), (.12, 8.93, 4.0)])
    return fade(x * vel * 0.5, 0.002, 0.2)
def organ(freqs, d, vol=0.5, a=1.2, r=1.5, trem=0.04):
    t = t_(d); x = np.zeros_like(t)
    for f in freqs:
        for h, g in [(1, 1), (2, .6), (3, .35), (4, .3), (6, .15), (8, .08)]: x += g * np.sin(2 * np.pi * f * h * t * (1 + 0.0007 * (h % 3 - 1)))
    x *= (1 + trem * np.sin(2 * np.pi * 5.1 * t)); x += 0.02 * lp(noise(d), 1800)
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r); return x * e * vol / max(1, len(freqs)) * 0.6
def pad(freqs, d, vol=0.4, bright=1800, a=2.0, r=2.5, vib=0.0):
    t = t_(d); x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.006, 0.0, 0.006):
            ph = 2 * np.pi * f * (1 + det) * t + (0.003 * f * np.sin(2 * np.pi * 5.2 * t) if vib else 0)
            x += (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.33 * np.sin(3 * ph) + 0.25 * np.sin(4 * ph)) / 3
    x = lp(x, bright); e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r); return x * e * vol / max(1, len(freqs)) * 0.7
def sub(f, d, vol=0.5, a=0.5, r=1.0):
    t = t_(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / a) * np.minimum(1, (d - t) / r) * vol
# ---------------- foley ----------------
def chime(f=880, d=0.55):
    t = t_(d); x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2 * t)) * np.minimum(1, t / 0.004) * np.exp(-t * 9); return x * 0.42
def thump(f=70, d=0.35, vol=1.0):
    t = t_(d); return np.sin(2 * np.pi * (f + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 12) * vol
def click(d=0.012, hpf=2500, vol=1.0):
    x = hp(noise(d), hpf) * np.exp(-t_(d) * 380); return x * vol * 1.6
def phone_buzz(d=0.45):
    t = t_(d); car = np.sign(np.sin(2 * np.pi * 168 * t)) * 0.5 + np.sin(2 * np.pi * 336 * t) * 0.25
    x = car * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 26 * t))); x = bp(x, 120, 1800) * 2.0
    x += thump(90, d, 0.18) * 0.6; return fade(x * 0.45, 0.01, 0.03)
def pen_scratch(d=3.0, seed=0):
    r = np.random.default_rng(seed); x = np.zeros(int(d * SR)); t = 0.0
    while t < d - 0.2:
        L = r.uniform(0.08, 0.3); n = noise(L); n = bp(n, 1100, 4200) * (np.sin(np.pi * np.arange(len(n)) / len(n)) ** 1.2) * r.uniform(0.3, 1)
        mix_into(x, n * 0.5, t); t += L + r.uniform(0.03, 0.22)
    return x * 0.5
def paper_flutter(d=7.0, n=60, seed=1):
    r = np.random.default_rng(seed); x = np.zeros(int(d * SR))
    for i in range(n):
        t0 = abs(r.normal(d * 0.42, d * 0.22)) % (d - 0.4); L = r.uniform(0.05, 0.18)
        s = bp(noise(L), 1800, 7500) * np.exp(-t_(L) * 14) * r.uniform(0.2, 0.7); mix_into(x, s, t0)
    sw = bp(noise(d), 300, 2200) * (np.sin(np.pi * np.arange(len(x)) / len(x)) ** 2) * 0.22
    return x * 0.8 + sw
def brass_clunk(vol=1.0):
    d = 1.6; t = t_(d); x = thump(62, d, 0.9)
    for f, a, dc in [(412, .4, 5), (733, .28, 7), (1180, .16, 9), (1730, .08, 12)]: x += a * np.sin(2 * np.pi * f * t) * np.exp(-t * dc)
    c = click(0.02, 1200, 0.6); x[:len(c)] += c; return x * vol * 0.42
def footstep(vol=1.0, soft=True):
    d = 0.22; x = lp(noise(d), 260 if soft else 700) * np.exp(-t_(d) * 24) * 3.0 + thump(58, d, 0.7); return x * vol * 0.4
def cloth(d=0.5):
    x = lp(noise(d), 900) * np.sin(np.pi * np.arange(int(d * SR)) / int(d * SR)) ** 1.5 * 0.5; th = thump(60, 0.3, 0.2); x[:len(th)] += th; return x
def paper_slap(): return bp(noise(0.09), 900, 5200) * np.exp(-t_(0.09) * 55) * 1.1
def velvet(d=0.45): n = int(d * SR); return bp(noise(d), 250, 1400) * np.sin(np.pi * np.arange(n) / n) ** 1.3 * 0.9
def whoosh(d=0.35): n = int(d * SR); s = np.sin(np.pi * np.arange(n) / n) ** 2; return bp(noise(d), 500, 5000) * s * 0.9
def squelch(d=0.5):
    n = int(d * SR); t = t_(d); sweep = np.sin(2 * np.pi * np.cumsum(200 + 900 * np.sin(np.pi * np.arange(n) / n)) / SR); return fade(lp(noise(d), 1500) * 0.4 + sweep * 0.3, 0.01, 0.1) * 0.8
def slap(): return bp(noise(0.05), 1200, 6000) * np.exp(-t_(0.05) * 90) * 0.8
def wood_knock(): t = t_(0.18); return (np.sin(2 * np.pi * 190 * t) + 0.4 * np.sin(2 * np.pi * 410 * t)) * np.exp(-t * 38) * 0.9
def breaker(): d = 1.8; t = t_(d); x = thump(38, d, 1.1) + 0.3 * np.sin(2 * np.pi * 120 * t) * np.exp(-t * 3); c = click(0.03, 500, 0.9); x[:len(c)] += c; x += lp(noise(d), 300) * np.exp(-t * 3) * 0.3; return x * 0.4
def label_click(): c = click(0.014, 1800, 1.0); out = np.zeros(int(0.09 * SR)); out[:len(c)] += c; c2 = click(0.01, 1200, 0.5); out[int(.04 * SR):int(.04 * SR) + len(c2)] += c2; return out * 0.45
def hop(): n = int(0.14 * SR); t = t_(0.14); return np.sin(2 * np.pi * np.cumsum(300 + 900 * np.arange(n) / n) / SR) * np.exp(-t * 18) * 0.5
def glass(d=1.4): t = t_(d); x = sum(np.sin(2 * np.pi * f * t * (1 + 0.05 * np.sin(6 * t))) * a for f, a in [(1900, .3), (2711, .25), (3320, .2), (4210, .12)]) * np.exp(-t * 2.2) * np.minimum(1, t / 0.1); return x * 0.6
def tone(f, d, vol=0.3, a=0.2, r=0.6): t = t_(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / a) * np.minimum(1, (d - t) / r) * vol
def crowd_ooh(d=0.9):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t * (1 + 0.01 * i)) for i, f in enumerate([220, 277, 330, 392, 262])) * 0.2; x = x * (1 + 0.5 * lp(noise(d), 20)); return fade(lp(x, 1800), 0.1, 0.3) * 0.6
def room_tone(d, level=0.05):
    x = lp(noise(d), 380) * level * 2.2 + hp(lp(noise(d), 3800), 1800) * level * 0.25; t = t_(d); x += np.sin(2 * np.pi * 50 * t) * level * 0.6 + np.sin(2 * np.pi * 100 * t) * level * 0.2; return x
def air_hiss(d, level=0.03): return hp(lp(noise(d), 9000), 3000) * level
def bus_pass(d=5.0):
    n = int(d * SR); s = np.sin(np.pi * np.arange(n) / n) ** 3; return lp(noise(d), 240) * s * 0.35 + sub(46, d, 0.05)
def ring_tone(d=1.0):
    t = t_(d); x = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * 0.25; return bp(x, 300, 3400) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.03)
def reverb_ir(rt=2.5, damp=3500, pre=0.02, seed=3):
    r = np.random.default_rng(seed); n = int(rt * 1.1 * SR); out = []
    for ch in range(2):
        x = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / rt); x = lp(x, damp); x[:int(pre * SR)] = 0; x[:1] = 0; out.append(x / np.sqrt(np.sum(x ** 2)) * 0.9)
    return np.stack(out)
