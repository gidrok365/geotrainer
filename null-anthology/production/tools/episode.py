"""MONDAYS acts 2-6 + resolution + tag: cut the per-character takes into lines, lay out the timeline, mix sound.
Writes src/mondays/episode.json, out/mondays/acts.wav, out/mondays/acts.en.srt. Run from production/."""
import numpy as np, json, os, re, sys, subprocess
sys.path.insert(0, os.path.dirname(__file__)); import sound as W
SR, FPS = W.SR, W.FPS
V, S = 'voices/el_acts/', 'voices/el_cold/'
words = json.load(open(V + 'words.json'))   # take -> [[word, start, end], ...]
CUTS = {'null': [1.32, 3.52, 6.86, 8.17, 9.71, 11.87, 14.51, 17.94, 19.80, 21.79, 22.99, 24.36, 28.21, 30.18, 32.23, 34.46, 37.05, 38.80, 40.92, 42.68]}
def clean(seg):
    loud = np.where(np.abs(seg) > 0.006)[0]; seg = seg[max(0, loud[0] - 480):loud[-1] + 2400].copy()
    seg *= 0.8 / np.abs(seg).max(); r = 480; seg[:r] *= np.linspace(0, 1, r); seg[-r:] *= np.linspace(1, 0, r); return seg
def split(take, texts):
    """slice one long take into lines using the word timestamps (audio direction tags are skipped)"""
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{V}{take}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    if take not in words:   # no word timings came back for this take: cut at the measured pauses between lines
        edge = [0] + CUTS[take] + [len(x) / SR]; assert len(edge) == len(texts) + 1
        return [clean(x[int(a * SR):int(b * SR)]) for a, b in zip(edge, edge[1:])]
    ws, depth = [], 0
    for w, a, b in words[take]:
        if w.startswith('['): depth = 1
        if not depth and re.search(r'\w', w): ws.append((w, a, b))
        if w.rstrip('.,').endswith(']'): depth = 0
    n = [len([w for w in t.split() if re.search(r'\w', w)]) for t in texts]
    assert sum(n) == len(ws), (take, sum(n), len(ws), [w[0] for w in ws])
    # word timings drift by a few tenths, so each boundary snaps to the longest real pause near it
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{V}{take}.mp3', '-af', 'silencedetect=noise=-40dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gaps = [(float(e) - float(d) / 2, float(d)) for e, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', log)]
    edge, i = [0.0], 0
    for k in n[:-1]:
        i += k; est = (ws[i - 1][2] + ws[i][1]) / 2 - 0.15
        near = [g for g in gaps if edge[-1] + 0.3 < g[0] and abs(g[0] - est) < 0.9]
        assert near, (take, est, gaps); edge.append(max(near, key=lambda g: g[1] - 0.25 * abs(g[0] - est))[0])
    edge.append(len(x) / SR)
    return [clean(x[int(a * SR):int(b * SR)]) for a, b in zip(edge, edge[1:])]
TEXT = {
 'null': ["What promotion?", "Asked? With words?", "Something's wrong with my stomach. It's organized.", "I cried.", "Is that legal?", "Then I'll get in there and stop him.", "What if I just don't fall asleep?",
          "I can hear colors. Beige is screaming.", "Get out of my body!", "You don't have the chorus.", "You're me.", "The end of what?", "You could've bought Saturdays. Birthdays. Why Mondays?",
          "You're not better at this than me.", "Contract. Page forty?", "You get one more. We split it.", "I don't remember what I said to you last Monday.", "So this is the first time.",
          "Do you want to hear a really bad song?", "I came back for THIS?", "With what money?"],
 'eva': ["Congratulations on the promotion.", "You walked into your boss's office yesterday and asked for it.", "Page thirty-nine. Buyer may run for office in Seller's body.", "He passed the law. On Monday. As you.",
         "Into Monday? You don't have one.", "Void, if Seller shows up in person.", "Not you.", "That wasn't you.", "No."],
 'old': ["At the end.", "Of the days. I ran out. So I came back to shop.", "They were the cheapest. You were practically giving them away.",
         "At the end, you don't miss the big days. You miss a Monday. Bad coffee. Your mother calling at a stupid time. Someone at your door with a red pen.", "No. I'm just out of spares.", "What'll we do with it?"],
 'void': ["Don't take it personally. I like him better too. He makes pancakes.", "You're welcome.", "Good news. I bought a fridge.", "I sold your Thursdays."],
 'mom': ["Hi, it's your mom. Lovely talking yesterday. Two hours! I cried. Do it again, never or Monday."],
 'anchor': ["Ninety percent of the city has sold their Mondays. Monday crime is down. Monday kindness is up. Tuesday people are furious, and cannot explain why."],
 'neighbor': ["You seem kind of... Tuesday.", "I'm sorry. I'm really sorry. No... I'm SO sorry."],
 'monday': ["One minute. I've almost got the chorus.", "No. I really don't."]}
SPK = {'null': 'NULL', 'eva': 'EVA', 'old': 'OLD NULL', 'void': 'VOID', 'mom': 'MOM', 'anchor': 'ANCHOR', 'neighbor': 'NEIGHBOR', 'monday': 'MONDAY NULL'}
CLIPS = {k: split(k, v) for k, v in TEXT.items()}
SPK = {'null': 'NULL', 'eva': 'EVA', 'old': 'OLD NULL', 'void': 'VOID', 'mom': 'MOM', 'anchor': 'ANCHOR', 'neighbor': 'NEIGHBOR', 'monday': 'MONDAY NULL'}

# ---------- script ----------
def say(take, i, shot, gap=.3, mood=None, **kw): return ('say', take, i, gap, shot, mood, kw)
def wait(sec, shot=None, ev=None, mood=None): return ('wait', sec, shot, ev, mood)
def fx(name, peak=.25, at=0.0, **kw): return ('fx', name, peak, at, kw)
def card(text, sub, sec=1.6): return ('card', text, sub, sec)
def ev(name): return ('ev', name)
SC = []
def scene(id, set_, music, *items, **kw): SC.append(dict(id=id, set=set_, music=music, items=items, **kw))
scene('t1', 'office', 'sneaky', card('TUESDAY #1', 'you did things yesterday'), wait(.5, 'wide', mood='neutral'),
      say('eva', 0, 'eva', .2), say('null', 0, 'null', .25, 'confused'), say('eva', 1, 'two', .3), say('null', 1, 'nullc', .35, 'shock'), wait(.8))
scene('t2', 'bath', 'sneaky', card('TUESDAY #2', 'something is different'), wait(1.0, 'wide', ev='poke', mood='confused'), say('null', 2, 'abs', .2, 'shock'), wait(.9, 'nullc'))
scene('t3', 'flat', 'sneaky', card('TUESDAY #3', 'he has a dog now'), fx('beep', .2, -.1), wait(.6, 'wide', mood='sleepy'), fx('accordion', .12, dur=1.6),
      say('mom', 0, 'machine', 1.2, None), wait(.7, 'nullc', mood='sad'), ('replay', 'mom', 0, 'machine'), wait(.6, 'nullc'), say('null', 3, 'nullc', .1, 'sad'),
      wait(.5), fx('accordion', .2, start=1.0, dur=1.4), wait(1.4, 'accordion', ev='wheeze', mood='neutral'), fx('growl', .28), wait(1.2, 'dog', ev='growl', mood='confused'),
      say('void', 0, 'void', .2, 'sad'), ev('neighbor'), say('neighbor', 0, 'neighbor', .7, 'confused'), wait(1.0, 'nullc'))
scene('street', 'street', 'sneaky', wait(1.6, 'wide'), say('anchor', 0, 'screen', .1), wait(.5, 'bill', mood=None))
scene('law', 'office', 'sneaky', fx('knock', .2), wait(.7, 'wide', ev='slam', mood='neutral'), say('eva', 2, 'paper', .2), say('null', 4, 'null', .3, 'confused'), say('eva', 3, 'eva', .35), wait(.5, 'nullc', mood='shock'),
      say('null', 5, 'null', .1, 'angry'), say('eva', 4, 'eva', .25), say('null', 6, 'nullc', .5, 'happy'), wait(1.0))
scene('coffee', 'coffee', 'sneaky', card('SUNDAY NIGHT', '40 coffees deep'), wait(.8, 'wide', mood='shock'), say('null', 7, 'nullc', .1), fx('chime', .2, .2, dur=3.5, fout=1.5),
      wait(2.2, 'clock', ev='midnight'), fx('tear', .4, dur=3.0, fout=.8), wait(1.8, 'wide', ev='tear'))
scene('monday', 'monday', 'tender', card('MONDAY', 'you have never seen one like this'), wait(2.0, 'phones', mood='neutral'), say('neighbor', 1, 'mail', .1), wait(.4, 'skater', ev='fall'),
      wait(1.6), fx('accordion', .3, dur=5.0), wait(2.2, 'bench', ev='play'), fx('crack', .35, -.2), wait(.9, 'window', ev='crack', mood='angry'),
      say('null', 8, 'nullc', .1, 'angry'), say('monday', 0, 'bench', .35), say('null', 9, 'null', .3, 'neutral'), say('monday', 1, 'bench', .7), wait(1.4, 'bench'))
scene('truth', 'truth', 'tender', wait(1.4, 'wide', ev='hat', mood='neutral'), wait(1.6, 'oldc'), say('null', 10, 'nullc', .3, 'shock'), say('old', 0, 'oldc', .9), say('null', 11, 'nullc', .7, 'confused'), say('old', 1, 'oldc', .6),
      say('null', 12, 'two', .9, 'sad'), say('old', 2, 'oldc', .8), say('old', 3, 'oldc', 1.6), say('null', 13, 'nullc', 1.2, 'angry'), say('old', 4, 'oldc', 1.0), fx('accordion', .09, .6, start=4.0, dur=1.4, fout=.9), wait(2.6, 'wide', mood='sad'))
scene('fine', 'office', 'sneaky', wait(.6, 'wide', mood='neutral'), say('null', 14, 'null', .1, 'confused'), say('eva', 5, 'paper', .3), ev('void'), say('void', 1, 'void', .4, 'happy'), say('eva', 6, 'eva', .35),
      say('null', 15, 'nullold', .9, 'happy'), say('old', 5, 'oldc', .6), wait(.8))
scene('door', 'door', 'tender', fx('knock', .3, .4), wait(1.8, 'wide', ev='knock', mood='neutral'), ev('open'), wait(.7, 'two'), say('null', 16, 'null', .2, 'sad'), say('eva', 7, 'eva', .7), say('null', 17, 'nullc', .6, 'neutral'),
      wait(1.4, 'behind', ev='fade'), say('null', 18, 'nullc', .2, 'happy'), say('eva', 8, 'eva', .5), fx('accordion', .22, .2, dur=4.6, fout=1.2), wait(5.0, 'two', ev='play'))
scene('tag', 'hall', None, fx('crowd', .3, dur=4.0, fout=2.0), fx('goose', .35, .3), card('THE NEXT TUESDAY', 'still the mayor'), wait(.8, 'wide', mood='shock'), say('null', 19, 'nullc', .2, 'angry'),
      say('void', 2, 'voidh', .35), say('null', 20, 'null', .3, 'confused'), say('void', 3, 'voidh', .5), wait(.9, 'nullc', mood='shock'), fx('fridge', .35, dur=2.4, fout=.6), wait(2.6, 'fridge', ev='hand'),
      fx('accordion', .2, .3, start=1.0, dur=4.0, fout=1.5), wait(5.0, 'black', ev='end'))

# ---------- timeline + mix ----------
sfx = {}
def snd(n, peak, **kw):
    path = (V if n in ('accordion', 'crack', 'tear', 'growl', 'knock') else S) + n + '.mp3'
    if n == 'beep':
        t = np.arange(int(.35 * SR)) / SR; return np.sin(2 * np.pi * 880 * t) * np.minimum(1, np.minimum(t, t[::-1]) * 60) * peak * .6
    return W.load(path, peak, **kw)
t = 0.0; out_sc, cues, voices, fxs, music = [], [], [], [], []
env = {}
for sc in SC:
    t0 = t; shots, events, moods, cards = [[0, 'wide']], {}, [], []
    for it in sc['items']:
        rel = round(t - t0, 2)
        if it[0] == 'say' or it[0] == 'replay':
            if it[0] == 'say': _, take, i, gap, shot, mood, kw = it; x = CLIPS[take][i]; text = TEXT[take][i]; spk = SPK[take]
            else:
                _, take, i, shot = it; gap = .1; mood = None; spk = SPK[take]; text = 'I cried.'
                # the machine replays the two words
                ws = [w for w in words[take] if w[0].startswith(('I', 'cried'))]; k = next(j for j, w in enumerate(words[take]) if w[0].startswith('cried'))
                a, b = words[take][k - 1][1], words[take][k][2]; raw = W.load(V + take + '.mp3', .7, trim=False, start=a - .08, dur=b - a + .3); x = raw
            t += gap; a = round(t, 3); shots.append([round(a - t0 - min(gap, .15), 2), shot])
            if mood: moods.append([round(a - t0 - .2, 2), mood])
            cues.append(dict(spk=spk, text=text, a=a, b=round(a + len(x) / SR, 3))); voices.append((x, a, spk)); t += len(x) / SR
        elif it[0] == 'wait':
            _, sec, shot, e, mood = it
            if shot: shots.append([rel, shot])
            if e: events[e] = rel
            if mood: moods.append([rel, mood])
            t += sec
        elif it[0] == 'fx': _, n, peak, at, kw = it; fxs.append((snd(n, peak, **kw), max(0, t + at)))
        elif it[0] == 'card': _, text, sub, sec = it; cards.append([rel, sec, text, sub]); fxs.append((snd('poof', .14, fout=.3), t)); t += sec
        elif it[0] == 'ev': events[it[1]] = rel
    t += 0.25; t = round(t * FPS) / FPS
    out_sc.append(dict(id=sc['id'], set=sc['set'], a=round(t0, 3), b=round(t, 3), shots=shots, events=events, moods=moods, cards=cards))
    if sc['music']:
        if music and music[-1][0] == sc['music'] and abs(music[-1][2] - t0) < .01: music[-1][2] = t
        else: music.append([sc['music'], t0, t])
dur = t; mix = np.zeros(int(dur * SR))
for x, a, spk in voices:
    W.put(mix, x, a); e = env.setdefault(spk, np.zeros(int(dur * FPS) + 1)); W.envelope(e, x, a)
for x, a in fxs: W.put(mix, x, a)
M = {'sneaky': (W.load(S + 'music.mp3', 1.0, trim=False), .045), 'tender': (W.load(V + 'tender.mp3', 1.0, trim=False), .038)}
for name, a, b in music: W.bed(mix, M[name][0], a, b, [(c['a'], c['b']) for c in cues], rms=M[name][1], fin=.5, fout=.7)
W.save(mix, 'out/mondays/acts.wav'); W.srt(cues, 'out/mondays/acts.en.srt')
json.dump(dict(dur=round(dur, 3), scenes=out_sc, cues=cues, env={k: [round(float(v), 2) for v in e] for k, e in env.items()}), open('src/mondays/episode.json', 'w'))
print('dur', dur); [print(s['id'], s['a'], s['b']) for s in out_sc]
