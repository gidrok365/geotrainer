"""Join cold open, rewind, kitchen and the rest into the finished episode (run from production/ after rendering)."""
import numpy as np, json, subprocess, os, sys
sys.path.insert(0, os.path.dirname(__file__)); import sound as W
SR = W.SR; O = 'out/mondays/'
mix = np.zeros(int(3.6 * SR)); W.put(mix, W.load('voices/el_acts/rewind.mp3', 0.4, dur=3.5, fin=0.1, fout=0.5), 0.0); W.save(mix, O + 'rewind.wav')
parts = ['cold', 'rewind', 'kitchen', 'acts']
def run(*a): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)
def vdur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'default=nw=1:nk=1', p], capture_output=True, text=True).stdout.split()[0])
inputs, graph, offs, t = [], '', {}, 0.0
for i, p in enumerate(parts):
    d = vdur(f'{O}{p}_v.mp4'); offs[p] = t; t += d
    inputs += ['-i', f'{O}{p}_v.mp4', '-i', f'{O}{p}.wav']
    graph += f'[{2*i+1}:a]apad,atrim=0:{d:.4f}[a{i}];'
graph += ''.join(f'[{2*i}:v][a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=1:a=1[v][c];[c]volume=0.5dB,alimiter=limit=0.82:level=false,aresample=48000[a]'
out = O + 'NULL_Mondays_full.mp4'
run(*inputs, '-filter_complex', graph, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out)
def sec(s): h, m, x = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(x.replace(',', '.'))
def ts(v): ms = int(round(v * 1000)); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
subs = []
for p in ('cold', 'kitchen', 'acts'):
    for b in open(f'{O}{p}.en.srt').read().strip().split('\n\n'):
        _, tm, txt = b.split('\n', 2); a, z = tm.split(' --> '); subs.append(f'{len(subs)+1}\n{ts(sec(a)+offs[p])} --> {ts(sec(z)+offs[p])}\n{txt}\n')
open(O + 'NULL_Mondays_full.en.srt', 'w').write('\n'.join(subs))
print('duration', t, {k: round(v, 1) for k, v in offs.items()})
