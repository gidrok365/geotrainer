#!/usr/bin/env python3
"""Verifies the Moon-communication physics used in Episode 1 (placard 'delay of 1.3 seconds', tablet feed, hop timing)
and checks that the animation constants in the source agree with it."""
import json, math, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
C = 299_792.458                                   # km/s
D = {'perigee': 356_500, 'mean': 384_400, 'apogee': 406_700}   # Earth-Moon centre distances, km
FPS = 24
print('one-way light time, Earth <-> Moon')
for k, d in D.items(): print(f'  {k:8s} {d:>8,d} km  ->  {d / C:.3f} s  = {d / C * FPS:5.1f} frames @24   round trip {2 * d / C:.3f} s')
mean = D['mean'] / C
assert round(mean, 1) == 1.3, 'placard value 1.3 s must round from the mean one-way delay'
print(f'PLACARD: "1.3 seconds" == mean one-way latency {mean:.3f} s  [OK]  (range {D["perigee"]/C:.2f}-{D["apogee"]/C:.2f} s)')
# --- the scene logic (03-021): Earth feed is delayed by one-way light time; the astronaut waves after seeing the coffin;
#     the mourners on Earth see that wave one more light-time later.
src = (ROOT / 'src/engine/Inserts.tsx').read_text()
m = re.search(r'LIGHT_DELAY\s*=\s*([0-9.]+)', src); ld = float(m.group(1))
assert abs(ld - mean) < 0.005, f'LIGHT_DELAY {ld} disagrees with physics {mean:.3f}'
react = 0.5                                         # human reaction time used in animation (s)
coffin_earth = 1.2; seen = coffin_earth + ld; wave = seen + react; earth_sees_wave = wave + ld
print(f'ANIMATION: LIGHT_DELAY={ld} s matches physics  [OK]')
print(f'  coffin passes on Earth        t = {coffin_earth:.3f} s')
print(f'  astronaut sees it (tablet)    t = {seen:.3f} s   (+{ld:.3f} s light delay)')
print(f'  astronaut waves               t = {wave:.3f} s   (+{react} s human reaction)')
print(f'  mourners on Earth see the wave t = {earth_sees_wave:.3f} s   (total {earth_sees_wave - coffin_earth:.3f} s after the coffin; 2 x light time = {2 * ld:.3f} s)')
sb = json.load(open(ROOT.parent / 'EPISODE_01_STORYBOARD.json'))
s21 = [s for s in sb['shots'] if s['shot'] == '03-021'][0]
f = int(re.search(r'f\+(\d+)', ' '.join(s21['animation'])).group(1))
print(f'STORYBOARD 03-021: wave at f+{f} = {f / FPS:.3f} s  vs 1.282 s light delay (diff {abs(f / FPS - ld) * 1000:.0f} ms, < 1 frame = 41.7 ms)  [{"OK" if abs(f / FPS - ld) < 1 / FPS else "CHECK"}]')
# --- lunar hop: g = 1.62 m/s^2
g = 1.62
for h in (0.5, 1.0, 1.5):
    T = 2 * math.sqrt(2 * h / g); print(f'HOP apex {h:.1f} m: flight time {T:.2f} s ({T * FPS:.0f} frames); on Earth the same hop lasts {2 * math.sqrt(2 * h / 9.81):.2f} s')
art = (ROOT / 'src/sets/Dioramas.tsx').read_text(); hop = float(re.search(r'HOP\s*=\s*([0-9.]+)', art).group(1))
print(f'ANIMATION: hop period {hop} s  ~ a 1.0 m hop on the Moon ({2 * math.sqrt(2 / g):.2f} s)  [{"OK" if abs(hop - 2 * math.sqrt(2 / g)) < 0.1 else "CHECK"}]')
# --- stylisation notes (not errors)
print('STYLISATION (documented, deliberate):')
print('  * Earth is drawn larger than true scale (real angular diameter ~1.9 deg).')
print('  * Landing dust is drawn as a soft puff; on the real Moon ejecta would follow ballistic arcs.')
print('  * The Earth feed implies a 1-way delay only; a live two-way conversation would suffer ~2.56 s round trip.')
