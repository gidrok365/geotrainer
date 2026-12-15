#!/usr/bin/env python3
"""Generates launch/CAPTIONS.md (+ .json): individual English captions per asset for YouTube, Instagram, TikTok and Facebook."""
import json, pathlib
OUT = pathlib.Path(__file__).resolve().parents[2] / 'launch'; OUT.mkdir(exist_ok=True)
SERIES = 'NULL'; EP = 'The Museum of Unlived Lives'
DISC = 'Original animated fiction. Voices are synthetic (text-to-speech); images are original vector animation.'
TAGS = {'yt': ['#NULL', '#AnimatedSeries', '#OriginalAnimation', '#PsychologicalSciFi', '#AnimationAnthology'],
        'ig': ['#animation', '#originalanimation', '#scifi', '#psychologicalthriller', '#animatedshortfilm', '#motiondesign', '#cinematic', '#anthology'],
        'tt': ['#animation', '#scifi', '#cinematic', '#shortfilm', '#philosophy'],
        'fb': ['#OriginalAnimation', '#SciFi', '#AnimatedSeries']}
A = [
 dict(id='Trailer', file='trailer/NULL_Ep01_trailer_30s.mp4', fmt='16:9 · 30 s', what='official trailer',
  yt=('NULL — Official Trailer | The Museum of Unlived Lives', 'A man declines a phone call, and the door that opens leads to a museum of the lives he never lived. NULL is an original adult animated anthology: psychological mystery, speculative fiction and dark comedy. Episode 1: The Museum of Unlived Lives.'),
  ig='A museum that keeps the lives you didn’t live. Rule one: touch nothing you are not prepared to live. NULL — original animated anthology, Episode 1.',
  tt='Touch nothing you are not prepared to live. 🖤 NULL, Episode 1.', fb='Meet NULL: an original animated anthology about the lives we leave unlived. Episode 1, “The Museum of Unlived Lives”, is the first look at a quiet, strange, funny and unsettling world. Watch the trailer and tell us which exhibit you would never lift the flap on.'),
 dict(id='NULL introduction', file='characters/NULL_character_introduction.mp4', fmt='16:9 · 20 s', what='character introduction',
  yt=('Meet NULL — the Observer | NULL character introduction', 'NULL has no face and no mouth: one slash is all he has to tell the truth. Meet the Observer at the centre of an original animated anthology.'),
  ig='No face. No mouth. One slash that tells the truth. Meet NULL.', tt='He has no face — just a slash. Meet NULL. ∅', fb='Meet NULL, the Observer: no face, no mouth, and one slash that gives everything away. Which expression do you read first?'),
 dict(id='EVA introduction', file='characters/EVA_character_introduction.mp4', fmt='16:9 · 20 s', what='character introduction',
  yt=('Meet EVA — the Red Pen | EVA character introduction', 'EVA knows the rules of the museum and corrects what she can. A first look at her expressions and her red pen.'),
  ig='She knows the rules. She carries a red pen. Meet EVA.', tt='She knows the rules. She has a red pen. Meet EVA. 🖊️', fb='Meet EVA: the visitor who already knows the rules, and who carries a red pen. What do you think she corrects?'),
 dict(id='V1 — The notes become a door', file='vertical/V1-notes-door.mp4', fmt='9:16 · 24 s', what='cold open: sticky notes become a door',
  yt=('The sticky notes became a door | NULL #Shorts', 'A man ignores a phone call to finish one sentence — and the questions on his wall start to move. NULL, Episode 1.'),
  ig='Who keeps the lives I don’t use? The notes on his wall had a different idea. 🗒️', tt='He wouldn’t answer the phone. The notes had other plans.', fb='Cold open from NULL, Episode 1: one sentence, one ringing phone, and a wall of questions that rearranges itself into a door.'),
 dict(id='V2 — Ticket zero', file='vertical/V2-ticket-zero.mp4', fmt='9:16 · 22 s', what='coat check, ticket zero',
  yt=('The coat check gives you ticket zero | NULL #Shorts', 'The museum takes your coat, and gives you one exchange. Use it wisely.'),
  ig='One exchange per visit. Ticket zero. 🎟️', tt='the museum took his coat and gave him one exchange 🎟️', fb='At the Museum of Unlived Lives the coat check keeps more than coats. One exchange per visit — that’s the rule.'),
 dict(id='V3 — They keep putting it back', file='vertical/V3-plaque-edit.mp4', fmt='9:16 · 20 s', what='the plaque with the red edit',
  yt=('“They keep putting it back.” | NULL #Shorts', 'Someone has crossed out a rule on the museum plaque. Someone else keeps restoring it.'),
  ig='Rule three had a correction. “They keep putting it back.” 🔴', tt='someone keeps editing the rules of this museum', fb='A red pen, a plaque and a rule that won’t stay crossed out. From NULL, Episode 1.'),
 dict(id='V4 — A funeral, 1.3 seconds late', file='vertical/V4-delay-funeral.mp4', fmt='9:16 · 30 s', what='astronaut diorama and the Moon delay',
  yt=('A funeral attended 1.3 seconds late | NULL #Shorts', 'Cost: eleven birthdays. One funeral, attended at a delay of 1.3 seconds — the real one-way light-travel time between Earth and the Moon. From NULL, Episode 1.'),
  ig='The Moon is about 1.3 light-seconds away. So the funeral reaches you 1.3 seconds late. 🌕', tt='the moon is 1.3 light-seconds away. the funeral is too. 🌕', fb='Earth to Moon is about 1.28 light-seconds, so a live feed from home always arrives a beat late. This exhibit’s price: eleven birthdays and one funeral, attended at that delay.'),
 dict(id='V5 — The museum fact-checks you', file='vertical/V5-prodigy-correction.mp4', fmt='9:16 · 30 s', what='the prodigy and the SYSTEM correction',
  yt=('“It fact-checks you?” | NULL #Shorts', 'He tells a story about the life he didn’t choose. The museum corrects the date.'),
  ig='He says he never wanted to play. The museum has the receipts. 🎹', tt='“It fact-checks you?” “Apparently.”', fb='What if the museum could fact-check your memories? A scene from NULL, Episode 1.'),
 dict(id='V6 — Look at their eyes', file='vertical/V6-look-at-their-eyes.mp4', fmt='9:16 · 36 s', what='the beloved and the crowd',
  yt=('“Look at their eyes.” | NULL #Shorts', 'Everyone loves him. Cost: no one has told him the truth since 2011.'),
  ig='Everyone loves him. Look at their eyes. 👀', tt='everyone loves him. look at their eyes.', fb='A crowd that adores him, and eyes that aren’t on him at all. “It’s cowardice with good posture.” — from NULL, Episode 1.'),
 dict(id='V7 — That’s not a life. That’s a phone call.', file='vertical/V7-phone-call-life.mp4', fmt='9:16 · 36 s', what='the smallest box and March 14, 2019',
  yt=('“That’s not a life. That’s a phone call.” | NULL #Shorts', 'The smallest exhibit in the museum is a man on a couch, laughing on the phone. Cost: none recorded.'),
  ig='“That’s not a life. That’s a phone call.” “Most lives are.” ☎️', tt='“that’s not a life. that’s a phone call.” “most lives are.”', fb='The smallest box in the museum holds the quietest life — and a date the SYSTEM won’t let him skip.'),
 dict(id='V8 — You brought you here', file='vertical/V8-you-brought-you.mp4', fmt='9:16 · 28 s', what='mirror scene in the workshop',
  yt=('“You brought you here.” | NULL #Shorts', 'In the workshop of almosts, the temptation takes his shape and tells him the whole problem in one sentence.'),
  ig='“I’m the part of you that wanted ten more seconds with that thought.”', tt='the temptation looked exactly like him', fb='A workshop of unfinished lives, and the part of him that wanted ten more seconds with one good thought. From NULL, Episode 1.'),
]
Q = [("“It’s cowardice with good posture.”", 'EVA'), ("“I’m not visiting. I’m stocking it.”", 'NULL'), ("“I’m the part of you that wanted ten more seconds with that thought.”", 'VOID'),
     ("“That’s not a life. That’s a phone call.” — “Most lives are.”", 'NULL & EVA'), ("“We are not the choices we make. We are the ones we come back to.”", 'the note')]
md = [f'# {SERIES} — Launch captions (English)\n', f'Every caption ends with the disclosure line where the platform allows it: *{DISC}*\n',
      'Posting notes: switch on each platform’s “AI-generated / altered content” label (YouTube “altered or synthetic content”, TikTok “AI-generated content”, Meta “AI info”) because the voices are synthetic. **Do not publish publicly before the scratch voices are replaced** — see `ASSET_AND_VOICE_LICENSING_REPORT.md`.\n']
js = []
for a in A:
    t, d = a['yt']; md += [f"\n---\n## {a['id']}  \n`{a['file']}` · {a['fmt']} · {a['what']}\n", f"**YouTube** — title: `{t}`  \n{d}\n\n{DISC}\n\n{' '.join(TAGS['yt'])}\n",
        f"**Instagram** (Reels/feed)  \n{a['ig']}\n\n{DISC}\n\n{' '.join(TAGS['ig'])}\n", f"**TikTok**  \n{a['tt']} {' '.join(TAGS['tt'])}\n", f"**Facebook**  \n{a['fb']}\n\n{DISC}\n\n{' '.join(TAGS['fb'])}\n"]
    js.append({'asset': a['id'], 'file': a['file'], 'youtube': {'title': t, 'description': d + ' ' + DISC, 'tags': TAGS['yt']}, 'instagram': a['ig'] + ' ' + ' '.join(TAGS['ig']), 'tiktok': a['tt'] + ' ' + ' '.join(TAGS['tt']), 'facebook': a['fb']})
md += ['\n---\n## Posters (3) and quote cards (5)\n']
for i, (q, w) in enumerate(Q, 1):
    md += [f"\n### quotes/quote_{i}.png — {q} ({w})\n", f"**Instagram**: {q} — {w}. NULL, Episode 1. {' '.join(TAGS['ig'][:5])}\n", f"**TikTok**: {q} {' '.join(TAGS['tt'][:3])}\n", f"**Facebook**: {q} — {w}, from NULL, Episode 1 “{EP}”. Which line stayed with you?\n", f"**YouTube community post**: {q} — {w}. NULL · {EP}.\n"]
md += [f"\n### posters/poster_1..3.png\n**Instagram**: The Museum of Unlived Lives. An original animated anthology. {' '.join(TAGS['ig'][:5])}\n\n**TikTok**: three posters, one museum. {' '.join(TAGS['tt'][:3])}\n\n**Facebook**: Three posters for NULL, Episode 1, “{EP}”. Which one would you hang?\n\n**YouTube community post**: New key art for NULL — Episode 1: {EP}.\n"]
(OUT / 'CAPTIONS.md').write_text('\n'.join(md)); (OUT / 'CAPTIONS.json').write_text(json.dumps(js, indent=1, ensure_ascii=False)); print('captions ok', len(A), 'assets')
