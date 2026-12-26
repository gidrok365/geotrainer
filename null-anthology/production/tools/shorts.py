"""Three vertical shorts cut from the finished episode: picture plan (shorts.json) and audio. Run from production/."""
import json, subprocess
J = {'cold': json.load(open('src/mondays/cold.json')), 'kitchen': json.load(open('src/mondays/kitchen.json')), 'acts': json.load(open('src/mondays/episode.json'))}
# segments: (source, start, end, focus_x in the 16:9 frame)
S = {
 'deal': dict(hook=['HE SOLD EVERY MONDAY', 'FOR $50'], segs=[('kitchen', 19.75, 27.6, 960), ('kitchen', 0.8, 4.3, 830), ('kitchen', 6.7, 13.4, 1080), ('kitchen', 13.5, 19.6, 1050), ('kitchen', 27.7, 37.6, 960)]),
 'tuesday': dict(hook=['YOUR BODY LIVES', 'MONDAY WITHOUT YOU'], segs=[('acts', 14.3, 18.4, 960), ('acts', 1.9, 11.2, 960), ('acts', 21.7, 34.5, 700), ('acts', 37.2, 42.3, 620), ('acts', 42.3, 45.73, 1690)]),
 'goose': dict(hook=['HE WOKE UP', 'AS THE MAYOR?!'], segs=[('cold', 0.0, 13.6, 960), ('acts', 186.8, 194.4, 960), ('acts', 194.4, 196.7, 1480)]),
}
out = {}
for name, d in S.items():
    t, segs, cues, graph = 0.0, [], [], []
    for i, (src, a, b, fx) in enumerate(d['segs']):
        a, b = round(a * 30) / 30, round(b * 30) / 30
        segs.append(dict(src=src, a=a, t=round(t, 4), d=round(b - a, 4), fx=fx))
        for c in J[src]['cues']:
            if c['a'] >= a - 0.1 and c['a'] < b - 0.2: cues.append(dict(spk=c['spk'], text=c['text'], a=round(t + c['a'] - a, 3), b=round(t + min(c['b'], b) - a, 3)))
        graph.append(f"[{['cold', 'kitchen', 'acts'].index(src)}:a]atrim={a}:{b},asetpts=N/SR/TB,afade=t=in:d=0.04,afade=t=out:st={b - a - 0.06}:d=0.06[s{i}]")
        t += b - a
    total = t + 1.8
    out[name] = dict(dur=round(total, 3), hook=d['hook'], segs=segs, cues=cues)
    graph.append(''.join(f'[s{i}]' for i in range(len(d['segs']))) + f'concat=n={len(d["segs"])}:v=0:a=1,apad,atrim=0:{total},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'out/mondays/cold.wav', '-i', 'out/mondays/kitchen.wav', '-i', 'out/mondays/acts.wav', '-filter_complex', ';'.join(graph), '-map', '[a]', f'out/mondays/short_{name}.wav'], check=True)
    print(name, round(total, 1), len(cues))
json.dump(out, open('src/mondays/shorts.json', 'w'))
