# NULL — Series Bible

> An original animated anthology for adults.
> 10 × 8–12 min · English · 2D vector (SVG) animation · Season 1

---

## 1. Logline

A quiet philosopher named **NULL** keeps falling into the gaps between his own decisions. These are pocket realities called **Annexes**, governed by an impersonal intelligence called **SYSTEM**, haunted by **VOID** (a shape-shifter made of what he won't admit he wants) and argued with by **EVA**, a stranger who seems to know the rules better than anyone should.

## 2. The engine (why this is a series)

Every episode opens on a **hesitation**: a moment in NULL's ordinary life where he is about to choose, or avoid choosing. Time stops. An Annex opens. Each Annex is built around one question: what we owe the lives we didn't live, whether a belief is something you *have* or something you *do*, what an apology is worth if it never arrives.

The episode is a complete story: NULL enters, is tested, decides, and comes back changed in one specific way. When the hesitation resolves, the Annex closes and real time resumes **exactly where it stopped**.

> **The promise to the audience:** every episode ends. Something is decided, and it costs something. Only the season's larger question about Eva stays open, and no episode's own payoff depends on it.

## 3. Format

| Element | Spec |
|---|---|
| Runtime | 8–12 min (target 10:30) |
| Structure | Cold open (hesitation) → Annex (3 movements) → Return (real time) → Stinger (optional, ≤30 s) |
| Acts | Compressed three-act structure with Save the Cat beats scaled to ~10 min |
| Narration | NULL voice-over **only** in the cold open and the return. Never inside the Annex. |
| Rating target | TV-14 / 12+: adult themes, mild language, no gore |
| Language | English |

## 4. Tone

**"A philosophy lecture interrupted by a very good joke."**

- **Speculative fiction.** Each Annex has firm, discoverable rules (see `WORLD_RULES.md`).
- **Psychological mystery.** Every Annex has a question the audience can solve one beat ahead of NULL, using only what's been shown on screen.
- **Philosophical drama.** Ideas are dramatized as choices, never delivered as lectures.
- **Dark comedy.** It comes mostly from SYSTEM's literalism and VOID's honesty, never from mocking someone's pain.
- **Emotional storytelling.** Every episode lands on one small, specific, human moment in real time: a phone call, a door, a note.

**Tonal ratio per episode (approx.):** 40% wonder/mystery · 25% comedy · 25% ache · 10% quiet.

## 5. Recurring elements

| Element | Function |
|---|---|
| **The Hesitation** | Every cold open freezes on a human micro-moment (thumb over a button, hand on a door). |
| **SYSTEM's corrections** | When anyone states a falsehood as fact, a caption corrects it in clean sans-serif type. SYSTEM corrects **facts only**, never opinions. Its silence on an opinion is itself a beat. |
| **The coat-check ticket #0** | NULL's admission token from Episode 1. The back reads *ONE EXCHANGE REMAINING*. It's a season-long Chekhov's gun. |
| **Amber** | The color of the real world calling NULL back: phone glow, a door's light, a kettle. Inside Annexes amber appears only where reality is leaking in. |
| **4:12** | The time NULL's first hesitation froze. Clocks in Annexes sometimes show it, as a clue that SYSTEM is keeping track. |
| **VOID's forms** | VOID can only take shapes NULL has hidden from himself. What VOID becomes tells the audience what NULL is avoiding. |

## 6. Season-level mystery

**"Why is EVA in every Annex, and what is SYSTEM anticipating?"**

Every Annex belongs to NULL's hesitations, yet Eva is always already there. She has no wing in the Museum, she knows the rules too well, and she once "touched something." Episode 1 ends with SYSTEM's label maker printing her name beside *ACQUISITION: ANTICIPATED*.

The season answers this fairly (see `SEASON_01.md`). Every clue is on screen before the reveal, and the reveal changes how earlier episodes read rather than contradicting them.

## 7. Visual identity (summary; see Director Notes)

- **Flat vector, deliberately limited.** Built from SVG primitives so a solo artist can animate it in React/Remotion.
- **Each Annex is a single dominant geometry**: the Museum is rectangles and frames; later Annexes use circles, grids, spirals.
- **Desaturated blue-grey world, one accent color per story**, amber for reality.
- **Typography is a character.** SYSTEM has no body. It speaks through placards, signage and captions.
- **No lip-sync.** NULL has no mouth; his face is the empty-set symbol (∅), and the slash tilts and vibrates with speech and emotion.

## 8. Storytelling principles (house rules)

1. **Earn every twist.** Each reveal must be supported by at least two earlier on-screen setups. A twist that only works because we hid information unfairly is cut.
2. **No deceptive hooks.** We don't end on fake cliffhangers or withhold an episode's own resolution to force the next click. The stinger may raise a season question but never undoes the episode's ending.
3. **No fabricated psychology.** Characters may hold mistaken beliefs, but the show never presents invented scientific "facts" as real. SYSTEM's corrections concern story facts, not real-world science claims.
4. **Ideas as choices.** If a philosophical point can't be turned into something a character *does*, it doesn't go in.
5. **The small thing wins.** The climax of each episode is resolved in real time by a small, concrete human act. It doesn't have to be the "right" act, but it has to be a decided one.
6. **VOID is never simply the villain.** What VOID wants is real and partly legitimate. NULL's growth comes from integrating that desire, not defeating it.
7. **Eva is never a prize or a lesson.** She has her own agenda, and she's often right where NULL is wrong.

## 9. Audience

Adults 18–45 who like idea-driven short fiction and animated shorts, and who'll rewatch for clues. The show is accessible without any philosophy background: every concept is grounded in a domestic situation (a missed call, a lease, a dinner party).

## 10. Originality statement

NULL, VOID, EVA, SYSTEM, the Annexes, the Museum, the coat-check exchange, SYSTEM's correction captions and the ∅-head design are original to this project. The series borrows no characters, scripts, settings or visual styles from existing franchises. Anthology and "liminal space" storytelling are genres, and our execution is our own.

## 11. Deliverables index

| File | Contents |
|---|---|
| `SERIES_BIBLE.md` | This document |
| `CHARACTER_BIBLE.md` | Characters, arcs, voice, design specs |
| `WORLD_RULES.md` | Annex physics, SYSTEM's laws, continuity rules |
| `SEASON_01.md` | 30 premises → evaluation → 10 selected → full outlines + alternative endings |
| `EPISODE_01_SCREENPLAY.md` | Final shooting script, "The Museum of Unlived Lives" |
| `EPISODE_01_DIALOGUE.txt` | Timecoded dialogue and caption list for recording and subtitles |
| `EPISODE_01_STORYBOARD.json` | Shot-by-shot board mapped to SVG assets and Remotion compositions |
| `EPISODE_01_EMOTIONAL_ARC.json` | Beat-level emotional and tension mapping |
| `EPISODE_01_DIRECTOR_NOTES.md` | Visual style, animation pipeline, audio, render plan and approval gates |
| `SCRIPT_QUALITY_REPORT.md` | Critique, rewrites, writers' room debate, final scores |
| `designs/character_model_sheet.svg` | Character designs **for approval before production** |
