"""Retime EPISODE_01_STORYBOARD.json to real voice durations -> src/data/timeline.json (single source of truth for
Remotion scenes AND the audio mixer)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 24
sb = json.load(open(f'{ROOT}/../EPISODE_01_STORYBOARD.json')); vm = json.load(open(f'{ROOT}/src/data/voice_meta.json'))
DUR_OVERRIDE = {'01-001': 5, '01-002': 3.5, '01-003': 4, '01-004': 4, '01-005': 5, '01-006': 8, '01-007': 4, '01-008': 3.5, '01-009': 4}
LEAD = {'01-001': 2.3, '01-003': 0.9, '01-007': 0.7, '04-044': 1.0, '06-064': 0.4, '03-025': 3.3}   # seconds before first line
GAP = {'NULL_VO': 0.7}
SYS_DUR = {'S001': 2.6, 'S002': 2.8, 'S003': 4.4, 'S004': 1.7, 'S005': 1.7, 'S006': 1.7, 'S007': 2.4, 'S008': 3.2, 'S009': 3.8}
shots = []; lines = []; t = 0.0
for s in sb['shots']:
    s = dict(s); s['dialogue_refs'] = [r for r in s['dialogue_refs'] if r != 'D001'] + (['D001'] if s['shot'] == '01-001' else [])
    dur = DUR_OVERRIDE.get(s['shot'], s['duration_s']); start = t; cur = start + LEAD.get(s['shot'], 0.5); end_lines = cur
    prev = None
    for r in s['dialogue_refs']:
        m = vm[r]; gap = 0.0
        if prev is not None: gap = 0.2 if r.startswith('S') else GAP.get(prev, 0.42)
        if r.startswith('S') and prev is None: gap = 0
        cur += gap
        d = SYS_DUR[r] if r.startswith('S') else m['dur']
        if r.startswith('S'):
            if r in ('S004', 'S005', 'S006', 'S007'): pass
        lines.append(dict(id=r, cls=m['cls'], text=m['text'], speaker=m['speaker'], shot=s['shot'], start=round(cur * FPS), end=round((cur + d) * FPS), dur=d))
        cur += d; end_lines = cur; prev = m['cls'] if not r.startswith('S') else 'SYS'
    if s['shot'] == '05-045':   # staff corridor: signs overlap their own timing (each ~1.7s apart)
        pass
    need = end_lines - start + (0.55 if s['dialogue_refs'] else 0)
    dur = max(dur, need)
    dur = round(dur * FPS) / FPS
    shots.append(dict(id=s['shot'], scene=s['scene'], start=round(start * FPS), dur=round(dur * FPS), framing=s['framing'], action=s['action'], sfx=s['audio'].get('sfx', []), music=s['audio'].get('music', ''), src_dur=s['duration_s']))
    t = start + dur
total = round(t * FPS)
scenes = {}
for sh in shots:
    sc = scenes.setdefault(sh['scene'], dict(n=sh['scene'], start=sh['start'], end=sh['start'] + sh['dur']))
    sc['end'] = sh['start'] + sh['dur']
for sc in scenes.values(): sc['dur'] = sc['end'] - sc['start']
env = {k: v['env'] for k, v in vm.items()}
json.dump(dict(fps=FPS, total=total, shots=shots, lines=lines, scenes=list(scenes.values())), open(f'{ROOT}/src/data/timeline.json', 'w'))
json.dump(env, open(f'{ROOT}/src/data/envelopes.json', 'w'))
print(f'total {total/FPS:.1f}s = {int(total/FPS//60)}:{total/FPS%60:04.1f}  ({total} frames, was 665 s)')
for sc in scenes.values(): print('scene', sc['n'], f"{sc['start']/FPS:6.1f}s", f"{sc['dur']/FPS:6.1f}s")
for sh in shots[:24]: print(sh['id'], f"{sh['start']/FPS:6.1f}", f"{sh['dur']/FPS:5.1f}", sh['framing'])
