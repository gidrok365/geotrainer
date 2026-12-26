"""NULL AND VOID (Ep105): cut the takes into lines, lay out the timeline, mix sound.
Takes, foley: ElevenLabs flow J2z1LgGXPALr8SbnYLZN; music, fridge, poof: flow ZCMtAoD1lXQgaotqZlo8 -> voices/el_nv/.
Writes src/nullvoid/nv.json, out/nv/nv.wav, out/nv/nv.en.srt. Run from production/."""
import numpy as np, json, os, re, sys, subprocess
sys.path.insert(0, os.path.dirname(__file__)); import sound as W
SR, FPS, V = W.SR, W.FPS, 'voices/el_nv/'
words = json.load(open('tools/nv_words.json'))
CUTS = {'vo': [3.04, 8.07, 12.06, 13.68, 16.13, 18.2, 20.37, 24.36, 26.48, 30.51, 31.9, 33.63, 36.41]}
def ff(path_or_x, af=None):
    if isinstance(path_or_x, str): src, inp = ['-i', path_or_x], None
    else: src, inp = ['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-'], path_or_x.astype(np.float32).tobytes()
    r = subprocess.run(['ffmpeg', '-v', 'error', *src, '-ac', '1', '-ar', str(SR), *(['-af', af] if af else []), '-f', 'f32le', '-'], input=inp, capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)
def clean(seg):
    loud = np.where(np.abs(seg) > 0.006)[0]; seg = seg[max(0, loud[0] - 480):loud[-1] + 2400].copy()
    seg *= 0.8 / np.abs(seg).max(); r = 480; seg[:r] *= np.linspace(0, 1, r); seg[-r:] *= np.linspace(1, 0, r); return seg
def split(take, texts):
    x = ff(f'{V}{take}.mp3')
    if take in CUTS:
        edge = [0] + CUTS[take] + [len(x) / SR]; assert len(edge) == len(texts) + 1
        return [clean(x[int(a * SR):int(b * SR)]) for a, b in zip(edge, edge[1:])]
    ws, depth = [], 0
    for w, a, b in words[take]:
        if w.startswith('['): depth = 1
        if not depth and re.search(r'\w', w): ws.append((w, a, b))
        if w.rstrip('.,').endswith(']'): depth = 0
    n = [len([w for w in t.split() if re.search(r'\w', w)]) for t in texts]
    assert sum(n) == len(ws), (take, sum(n), len(ws), [w[0] for w in ws])
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{V}{take}.mp3', '-af', 'silencedetect=noise=-40dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    gaps = [(float(e) - float(d) / 2, float(d)) for e, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', log)]
    edge, i = [0.0], 0
    for k in n[:-1]:
        i += k; est = (ws[i - 1][2] + ws[i][1]) / 2 - 0.1
        near = [g for g in gaps if edge[-1] + 0.2 < g[0] and abs(g[0] - est) < 0.8]
        assert near, (take, est, gaps); edge.append(max(near, key=lambda g: min(g[1], .6) - 1.0 * abs(g[0] - est))[0])
    edge.append(len(x) / SR)
    return [clean(x[int(a * SR):int(b * SR)]) for a, b in zip(edge, edge[1:])]
TEXT = {
 'vo': ["Okay. Elevator. Be normal.", "You're just a guy. In a box. With a woman whose name you should know by now.", "Is she laughing at me? No. Not everything is about you.", "Don't panic.",
        "That's the best I've ever done at anything.", "I am NOT fine with this.", "This is worse than the time I waved.", "\"You too\"? She's not having coffee. Move. Change your name.",
        "Why does he always smell like soup?", "One. Two. Three. And release.", "It's minestrone.", "That's really unhealthy.", "What if I just... didn't go to work tomorrow?", "I love my job. I can't wait to get to work."],
 'null1': ["What?", "You're broadcasting my THOUGHTS?!", "That was private!", "I told you things in confidence! You're worse at secrets than when you were a SPY!", "Out of how many?", "I'm fine with this.",
           "STOP LISTENING!", "Do YOU listen to it?", "Another city.", "You too.", "Great presentation.", "Okay. Okay.", "It's not for sale.", "VOID!", "It's my HEAD! You can't replace a voice!", "Who IS that?!",
           "It's WARM!", "I hate him.", "You sold my head for twenties!"],
 'null2': ["Why would you even START this?", "Who listens to that much of nothing?", "Mira.", "So it's over.", "I don't know how to hug! I count to three and LEAVE!",
           "In twenty eleven I waved back at someone who wasn't waving at me! I moved CITIES!", "Neighbor from the elevator! Six years! I don't know your NAME!", "That's a GREAT name!",
           "Eva. \"Coat, parts one through nine\" isn't about the coat.", "Goo-", "Not great, actually.", "I know you know. I wanted you to hear it from me.", "Soup.", "I'm fine.", "Huh."],
 'eva': ["Four point nine stars.", "Five.", "Here's your very first review. \"He sounds tired. Is he eating?\" Five stars.", "No.", "Episode one-forty is forty minutes about my coat.", "You're right about the buttons.",
         "I saw it.", "He's paced better than you.", "\"The Network owns everything Null thinks, and does not say.\"", "Null. Does not SAY. If you say it, it isn't theirs.", "I know. Who do you think EDITS this show?",
         "He has a nice laugh.", "Why did that echo?", "How did you print that already?"],
 'void1': ["Only the ones you don't say. The ones you say are terrible.", "It WAS private. Then it was weekly. Now it's daily, with merch.", "The bomb's in the cake.", "Kevin made the cake.",
           "This panic attack is brought to you by Regretly. Regretly: we text your ex, so it's not your fault.", "They had twenties."],
 'void2': ["Yeah.", "She calls every Sunday. She says, \"How are you?\" And you say, \"Good. Busy.\"", "Every Sunday. Busy with what, man? You alphabetized the soup.",
           "One night you were asleep, and she called back. I picked up. She said, \"How is he, really?\"", "I didn't know how to say it. So I held the phone up to your head.",
           "That's Episode Zero. That one was just for her.", "The suit said he'd keep the show on forever. I thought, great. She never has to hear \"good, busy\" again."],
 'dana': ["No, it's you.", "You're four seconds ahead of my earbuds. No spoilers.", "\"Don't panic.\" Oh, he's gonna panic.", "You thought \"skip work,\" and we all thought it was US! Fix it! Think that you love your job!",
          "Best episode yet.", "IT'S DANA!", "Glorp."],
 'exec': ["You told a city to stay home, and it stayed home. Do you know what advertisers PAY for that?", "It's sold.", "One tiny note. You can't sell a drink sounding like THAT. We're replacing the host.", "We do it all the time.",
          "That's you. He tested better.", "And we're live! Give me the tape!", "There's still the tape! Play Episode Zero!"],
 'big': ["In a world... where Null has to pee...", "One man... was thirsty... for Glorp.", "They entered the fridge. Dramatically.", "In a... in a world...", "In a world where... yeah, no. I got nothing.", "SUNDAY! SUNDAY! SUNDAY!"],
 'boss': ["I smell like soup?", "Six months. And NOBODY said ANYTHING?", "It is.", "Name.", "I just need it for the form.", "Kevin?"],
 'walter': ["We thought it was the carpet.", "Where to?", "He's not coming. I'm just here for the parking.", "That's one small step for ma-", "Glorp."],
 'fan': ["I listen eighteen hours a DAY! I can't even tell which thoughts are mine anymore!", "Huh. That's really unhealthy.", "See, THAT one was me.", "Enjoy your coffee!", "Glorp."],
 'patient': ["Hello? Does this go back in, or...", "THAT WAS YOU?!", "Glorp."],
 'mira': ["Hey, you! How are you?", "Yeah. I know.", "Are you eating?", "Alphabetically?"]}
SPK = dict(vo='THOUGHT', null1='NULL', null2='NULL', eva='EVA', void1='VOID', void2='VOID', dana='NEIGHBOR', exec='EXECUTIVE', big='BIG VOICE', boss='BOSS', walter='WALTER', fan='FAN', patient='PATIENT', mira='MIRA')
WHO = {('boss', 3): 'INTERROGATOR', ('boss', 4): 'INTERROGATOR', ('boss', 5): 'INTERROGATOR', ('walter', 0): 'COWORKER', ('walter', 1): 'DRIVER', ('walter', 2): 'CAMERAMAN', ('walter', 3): 'ASTRONAUT',
       ('fan', 3): 'BARISTA', ('patient', 1): 'MAN FROM 2011', ('big', 5): 'ANNOUNCER', ('eva', 11): 'EVA THINKS', ('eva', 12): 'EVA THINKS', ('dana', 5): 'DANA'}
CLIPS = {k: split(k, v) for k, v in TEXT.items()}
# words the synth said differently from the joke: only the start of "Good" survives
g = CLIPS['null2'][9]; g = g[:int(.24 * SR)].copy(); g[-900:] *= np.linspace(1, 0, 900); CLIPS['null2'][9] = g
THINK = 'highpass=f=130,lowpass=f=7500,aecho=0.8:0.35:38|61:0.16|0.1'
PHONE = 'highpass=f=320,lowpass=f=3300,acompressor=threshold=0.1:ratio=4'
FAR = 'highpass=f=250,lowpass=f=4200,aecho=0.8:0.4:90|170:0.25|0.15'
def treat(take, i, af, g=1.0): x = ff(CLIPS[take][i], af); CLIPS[take][i] = x / np.abs(x).max() * .8 * g
for i in range(14): treat('vo', i, THINK)
for i in (11, 12): treat('eva', i, THINK)
for i in range(5): treat('big', i, 'bass=g=4:f=110,aecho=0.8:0.4:55|110:0.2|0.12')
for i in range(4): treat('mira', i, PHONE)
for i in (5, 6): treat('exec', i, PHONE, .9)
treat('dana', 5, FAR, .75); treat('patient', 1, FAR, .75)

def say(take, i, shot, gap=.3, mood=None): return ('say', take, i, gap, shot, mood)
def wait(sec, shot=None, ev=None, mood=None): return ('wait', sec, shot, ev, mood)
def fx(name, peak=.25, at=0.0, **kw): return ('fx', name, peak, at, kw)
def card(text, sub, sec=1.5): return ('card', text, sub, sec)
def ev(name): return ('ev', name)
def four(*shots): return ('four', shots)     # the four-second delay; shots = (second, shot, mood)
SC = []
def scene(id, set_, music, *items): SC.append(dict(id=id, set=set_, music=music, items=items))

scene('lift', 'lift', None, say('vo', 0, 'wide', .35), say('vo', 1, 'null', .35), fx('giggle', .3, .1), wait(1.1, 'dana', ev='giggle', mood='confused'), say('vo', 2, 'nullc', .1),
      say('dana', 0, 'dana', .25), say('null1', 0, 'nullc', .3, 'shock'), say('dana', 1, 'dana', .3), wait(1.9, 'phone', ev='phone'), say('vo', 3, 'nullc', .2, 'shock'),
      four((0, 'nullc'), (2, 'dana'), (3, 'wide')), say('dana', 2, 'dana', .1), fx('ding', .3, .1), wait(1.1, 'wide', ev='open', mood='shock'), fx('laugh', .35, dur=3.6, fout=.8), wait(1.7, 'lobby'), wait(1.5, 'button', ev='press'), wait(.4, 'nullc', mood='sad'))
scene('title', 'title', 'sneaky', fx('poof', .2), wait(2.6, 'wide'))
scene('k1', 'kitchen', 'sneaky', wait(.5, 'wide', mood='angry'), say('null1', 1, 'null', .1), ev('rule'), say('void1', 0, 'void', .3), say('null1', 2, 'nullc', .3), say('void1', 1, 'void', .25), wait(1.0, 'shirt'), say('null1', 3, 'null', .2))
scene('spy', 'spy', None, fx('click', .3), wait(1.0, 'wide'), say('boss', 3, 'cop', .1), say('void1', 2, 'void', .25), say('boss', 4, 'cop', .9), say('void1', 3, 'void', .25), ev('turn'), say('boss', 5, 'cop', .7), wait(1.7, 'kevin', ev='kevin'))
scene('k2', 'kitchen', 'sneaky', say('eva', 0, 'eva', .4), say('null1', 4, 'null', .3, 'confused'), say('eva', 1, 'eva', .3), say('vo', 4, 'nullc', .4, 'happy'), four((0, 'nullc'), (3, 'wide')), fx('aww', .38, 0, muffle=1), wait(2.2, 'wide', ev='aww', mood='shock'),
      say('null1', 5, 'null', .2, 'neutral'), say('vo', 5, 'nullc', .3, 'angry'), four((0, 'nullc'), (3, 'wide')), fx('laugh', .4, 0, muffle=1, dur=3.0, fout=.6), wait(1.6, 'wide', ev='haha', mood='shock'), say('null1', 6, 'null', .1, 'angry'),
      wait(.5), say('eva', 2, 'eva', .2), wait(1.8, 'review', ev='review'), say('null1', 7, 'null', .2, 'confused'), say('eva', 3, 'eva', .35), say('eva', 4, 'eva', 1.1), wait(.8, 'nullc', mood='shock'), say('eva', 5, 'evac', .3), say('void1', 4, 'void', .5), say('vo', 6, 'nullc', .4, 'sad'))
scene('wave', 'wave', None, card('2011', 'a normal street', 1.2), wait(1.3, 'wide', ev='man', mood='happy'), wait(1.5, 'wide', ev='null'), wait(1.7, 'far', ev='friend', mood='shock'), wait(1.5, 'null', ev='stretch', mood='neutral'), wait(1.4, 'wide', ev='cab'),
      wait(.9, 'cab', ev='in'), say('walter', 1, 'cab', .1), say('null1', 8, 'cab', .5, 'sad'), wait(1.5, 'wide', ev='go'))
scene('cafe', 'cafe', 'sneaky', card('TUESDAY', 'coffee'), say('fan', 3, 'barista', .3), say('null1', 9, 'null', .25, 'happy'), wait(.5, 'nullc', mood='shock'), say('vo', 7, 'nullc', .1), four((0, 'nullc'), (2, 'wide')), fx('applause', .4, dur=4.2, fout=1.2), wait(3.4, 'wide', ev='clap', mood='sad'))
scene('meet', 'meet', 'sneaky', card('WEDNESDAY', 'work'), wait(1.0, 'slide'), say('null1', 10, 'null', .2, 'happy'), say('vo', 8, 'nullc', .4, 'neutral'), four((0, 'nullc'), (2, 'boss'), (3, 'wide')), ev('turn'), wait(.7, 'wide', mood='shock'), say('boss', 0, 'boss', .2),
      say('walter', 0, 'co', .5), say('boss', 1, 'boss', .4))
scene('hug', 'meet', None, wait(.8, 'hug', ev='hug', mood='shock'), say('vo', 9, 'hugc', .3), wait(2.2, 'hug', mood='confused'), wait(2.6, 'wide', ev='leave'), fx('click', .4), wait(2.2, 'wide', ev='dark', mood='sleepy'), fx('vacuum', .22, dur=7.0, fin=1.0, fout=1.4), wait(6.6, 'wide', ev='janitor'),
      say('vo', 10, 'hugc', .4), four((0, 'hugc')), say('boss', 2, 'hugc', .1), wait(.9))
scene('fan', 'street', 'sneaky', card('THURSDAY', 'fans'), say('fan', 0, 'fan', .4), say('vo', 11, 'nullc', .3, 'confused'), four((0, 'two')), say('fan', 1, 'fan', .1), wait(.9, 'two'), say('fan', 2, 'fan', .1), wait(1.3, 'nullc', mood='shock'))
scene('bed', 'bed', 'tender', wait(1.6, 'wide', mood='sleepy'), say('vo', 12, 'nullc', .3), four((0, 'nullc'), (2, 'window')), fx('click', .22, 0), fx('click', .2, .35), fx('click', .2, .6), fx('click', .18, .8), fx('click', .18, .95), fx('click', .16, 1.1), fx('click', .16, 1.25), fx('click', .16, 1.4), fx('click', .3, 2.4), wait(3.3, 'window', ev='off'))
scene('news', 'news', None, card('FRIDAY', 'nobody came'), wait(3.6, 'wide', ev='tick'), say('walter', 2, 'wide', .1), wait(.8, 'wide'))
scene('op', 'op', None, wait(1.0, 'wide'), say('patient', 0, 'pat', .1), wait(1.1, 'pat'))
scene('fire', 'fire', None, wait(1.2, 'wide'), wait(2.0, 'sign'))
scene('mob', 'street', 'sneaky', wait(.6, 'mob', mood='shock'), say('dana', 3, 'dana', .1), say('null1', 11, 'null', .3, 'sad'), say('vo', 13, 'nullc', .4, 'happy'), four((0, 'nullc'), (1, 'mob'), (3, 'dana')), fx('laugh', .5, dur=5.0, fout=1.2), wait(3.0, 'mob', ev='lol', mood='sad'), say('dana', 4, 'dana', .1), wait(.4))
scene('suit', 'kitchen', 'sneaky', fx('fridge', .35, .2, dur=2.6, fout=.6), wait(2.4, 'fridge', ev='fridge', mood='shock'), say('exec', 0, 'exec', .1), say('null1', 12, 'null', .3, 'angry'), say('exec', 1, 'exec', .3), wait(1.7, 'contract', ev='contract', mood='shock'), say('null1', 13, 'nullc', .1, 'angry'), say('void1', 5, 'voidc', .5),
      say('exec', 2, 'exec', .5), say('null1', 14, 'null', .2, 'angry'), say('exec', 3, 'exec', .3))
scene('moon', 'moon', None, card('1969', 'the moon', 1.2), wait(1.4, 'wide'), say('walter', 3, 'astro', .1), say('big', 5, 'astro', 0), wait(1.6, 'face'))
scene('big', 'kitchen', None, fx('click', .35, .5), wait(1.7, 'nullc', ev='snap', mood='neutral'), say('big', 0, 'nullc', .1), say('null1', 15, 'null', .15, 'shock'), say('exec', 4, 'exec', .2), say('big', 1, 'nullc', .3, 'confused'), four((0, 'nullc'), (2, 'street/pj')), ev('march'), fx('march', .3, 0, dur=4.0, fout=.8), wait(1.2, 'street/pj'), ('glorp',), wait(1.7, 'street/pj'), wait(1.0, 'glorp', ev='can', mood='confused'), say('null1', 16, 'nullc', .1, 'shock'))
scene('net', 'net', 'sneaky', fx('fridge', .25, 0, dur=2.0, fout=.6), wait(2.0, 'wide', ev='in', mood='neutral'), wait(2.6, 'shelf'), wait(1.9, 'coat', mood='shock'), say('eva', 6, 'eva', .2), say('big', 2, 'wide', .4), say('null1', 17, 'null', .2, 'angry'), say('eva', 7, 'eva', .25), wait(.5))
scene('booth', 'booth', None, wait(2.0, 'wide', mood='angry'), say('null1', 18, 'null', .1), say('void2', 0, 'voidc', .6), say('null2', 0, 'nullc', .4, 'angry'), wait(3.0, 'graph', ev='graph'), say('null2', 1, 'null', .2, 'confused'), say('void2', 1, 'voidc', .9), say('void2', 2, 'voidc', .7), wait(1.3, 'nullc', mood='sad'),
      say('void2', 3, 'voidc', .1), say('void2', 4, 'voidc', .9), wait(1.0, 'two'), say('void2', 5, 'tape', .1), say('null2', 2, 'nullc', .8, 'sad'), say('void2', 6, 'voidc', 1.0), wait(1.6, 'two'), fx('click', .5), wait(1.0, 'air', ev='air', mood='shock'))
scene('say', 'booth', 'sneaky', ev('air'), say('exec', 5, 'air', .1), ev('page'), say('eva', 8, 'eva', .4), say('null2', 3, 'null', .3, 'sad'), say('eva', 9, 'eva', .35), wait(1.4, 'mic', ev='mic', mood='neutral'),
      say('null2', 4, 'nullc', .1, 'angry'), fx('glitch', .25, 0, dur=1.2), wait(1.3, 'meter', ev='d1'), say('null2', 5, 'nullc', .1, 'shock'), say('patient', 1, 'street/man', .3), fx('glitch', .2, 0, dur=1.0), ev('d2'), say('big', 3, 'meter', .2), say('null2', 6, 'nullc', .2, 'angry'), say('dana', 5, 'street/danaup', .3),
      say('null2', 7, 'nullc', .2, 'happy'), ev('d3'), say('null2', 8, 'two2', .8, 'sad'), wait(.9, 'evac'), say('eva', 10, 'evac', .1), wait(2.4, 'two2', mood='shock'), say('big', 4, 'nullc', .1), ev('bag'), wait(1.7, 'nullc', ev='leave', mood='neutral'), say('exec', 6, 'air', .1))
scene('call', 'booth', 'tender', wait(1.6, 'give', ev='give', mood='sad'), fx('ring', .16, .2, dur=2.6, fout=.3), wait(2.7, 'phone', ev='dial'), say('mira', 0, 'phone', .1), say('null2', 9, 'nullc', .4, 'neutral'), four((0, 'nullc'), (2, 'nullx')), say('null2', 10, 'nullx', .1, 'sad'), say('mira', 1, 'phone', 1.2), say('null2', 11, 'nullc', .7, 'sad'),
      wait(2.6, 'street/buds', ev='buds'), wait(1.0, 'blank', ev='blank'), say('mira', 2, 'phone', .2), say('null2', 12, 'nullc', .5, 'neutral'), say('mira', 3, 'phone', .5), ('laughnull',), wait(1.2, 'wide', ev='zero'), fx('click', .3), wait(1.2, 'wide', ev='lampoff'), wait(3.4, 'street/end', ev='dana'))
scene('tag', 'kitchen', 'sneaky', wait(1.0, 'table', mood='happy'), say('null2', 13, 'null', .1, 'neutral'), four((0, 'null')), say('null2', 14, 'nullc', .1, 'happy'), wait(1.0, 'table'), say('eva', 11, 'evac', .2), say('eva', 12, 'evac', .6), wait(1.1, 'bud', ev='bud', mood='neutral'), four((0, 'evac'), (2, 'nullc'), (3, 'bud')),
      wait(1.5, 'nullc', mood='happy'), wait(1.8, 'ladle', ev='ladle'), say('eva', 13, 'evac', .3), fx('poof', .2, .1), wait(1.6, 'table', ev='run'), wait(4.2, 'black', ev='end'))

# ---------- timeline + mix ----------
CACHE = {}
def snd(n, peak, muffle=0, **kw):
    x = W.load(V + n + '.mp3', peak, **kw)
    return ff(x, 'lowpass=f=900,lowpass=f=1200') * 1.5 if muffle else x
def tick(k):
    t = np.arange(int(.05 * SR)) / SR; return np.sin(2 * np.pi * (1050 if k < 3 else 1400) * t) * np.exp(-t * 90) * .1
t = 0.0; out_sc, cues, voices, fxs, music, env = [], [], [], [], [], {}
for sc in SC:
    t0 = t; shots, events, moods, cards, pips = [[0, 'wide']], {}, [], [], []
    def put_line(x, spk, text, gap, shot, mood):
        global t
        t += gap; a = round(t, 3); shots.append([round(a - t0 - min(gap, .15), 2), shot])
        if mood: moods.append([round(a - t0 - .2, 2), mood])
        cues.append(dict(spk=spk, text=text, a=a, b=round(a + len(x) / SR, 3))); voices.append((x, a, spk)); t += len(x) / SR
    for it in sc['items']:
        rel = round(t - t0, 2); k = it[0]
        if k == 'say':
            _, take, i, gap, shot, mood = it; put_line(CLIPS[take][i], WHO.get((take, i), SPK[take]), TEXT[take][i], gap, shot, mood)
        elif k == 'wait':
            _, sec, shot, e, mood = it
            if shot: shots.append([rel, shot])
            if e: events[e] = rel
            if mood: moods.append([rel, mood])
            t += sec
        elif k == 'four':
            pips.append(rel); shots += [[round(rel + s, 2), sh] for s, sh in it[1]]
            if sc['id'] != 'call': fxs += [(tick(j), t + j) for j in range(4)]   # with Mira there is no counter, only silence
            t += 4.0
        elif k == 'fx': _, n, peak, at, kw = it; fxs.append((snd(n, peak, **kw), max(0, t + at)))
        elif k == 'card': _, text, sub, sec = it; cards.append([rel, sec, text, sub]); fxs.append((snd('poof', .14, fout=.3), t)); t += sec
        elif k == 'ev': events[it[1]] = rel
        elif k == 'glorp':
            a = t
            for j, (tk, i) in enumerate([('dana', 6), ('walter', 4), ('fan', 4), ('patient', 2)] * 2): x = CLIPS[tk][i]; fxs.append((x * .42, a + .03 * j + (.04 if j > 3 else 0)))
            L_ = max(len(CLIPS[q][i]) for q, i in [('dana', 6), ('walter', 4), ('fan', 4), ('patient', 2)]) / SR
            cues.append(dict(spk='CROWD', text='Glorp.', a=round(a, 3), b=round(a + L_, 3))); voices.append((CLIPS['walter'][4] * 0, a, 'CROWD')); events['glorp'] = rel; t += L_
        elif k == 'laughnull': put_line(W.load(V + 'laughnull.mp3', .6), 'NULL', '(laughs)', .3, 'nullx', 'happy')
    t += 0.12; t = round(t * FPS) / FPS
    out_sc.append(dict(id=sc['id'], set=sc['set'], a=round(t0, 3), b=round(t, 3), shots=shots, events=events, moods=moods, cards=cards, pips=pips))
    if sc['music']:
        if music and music[-1][0] == sc['music'] and abs(music[-1][2] - t0) < .01: music[-1][2] = t
        else: music.append([sc['music'], t0, t])
dur = t; mix = np.zeros(int(dur * SR))
for x, a, spk in voices:
    W.put(mix, x, a); e = env.setdefault(spk, np.zeros(int(dur * FPS) + 1)); W.envelope(e, x, a)
for x, a in fxs: W.put(mix, x, a)
M = {'sneaky': (W.load(V + 'music.mp3', 1.0, trim=False), .045), 'tender': (W.load(V + 'tender.mp3', 1.0, trim=False), .038)}
duck = [(c['a'], c['b']) for c in cues] + [(s['a'] + p, s['a'] + p + 4) for s in out_sc for p in s['pips']]   # the delay is nearly silent: that is the joke
for name, a, b in music: W.bed(mix, M[name][0], a, b, duck, rms=M[name][1], fin=.4, fout=.6)
W.save(mix, 'out/nv/nv.wav')
LAB = {'THOUGHT': 'NULL (thinking)', 'EVA THINKS': 'EVA (thinking)'}
W.srt([dict(c, spk=LAB.get(c['spk'], c['spk'])) for c in cues], 'out/nv/nv.en.srt')
os.makedirs('src/nullvoid', exist_ok=True)
json.dump(dict(dur=round(dur, 3), scenes=out_sc, cues=cues, env={k: [round(float(v), 2) for v in e] for k, e in env.items()}), open('src/nullvoid/nv.json', 'w'))
print('dur', dur); [print(s['id'], s['a'], s['b']) for s in out_sc]
if '-v' in sys.argv: [print(k, i, round(len(x) / SR, 2), TEXT[k][i]) for k in CLIPS for i, x in enumerate(CLIPS[k])]
