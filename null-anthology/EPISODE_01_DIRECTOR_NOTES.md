# Episode 101 — Director's Notes
## "The Museum of Unlived Lives"

**Status: PRE-PRODUCTION.** Rendering is blocked until **Gate 1 (screenplay)** and **Gate 2 (character designs)** are approved. See §9.

---

## 1. The film in one sentence

A man walks through every life he didn't live, and finds the museum is quietly building a new exhibit out of the one he's not living right now.

**Directing priorities, in order:**
1. **Clarity of the rules.** The audience must be able to *read* every placard. Hold text on screen for at least (word count × 0.3 s) + 1 s.
2. **The wave.** The 1.3-second-late wave in the Astronaut diorama is the emotional thesis in miniature. If one shot gets extra polish, it's this one (shot 03-021).
3. **Silence as punctuation.** SYSTEM's *absence* (no chime after a true statement) has to be felt, so cut the music under those beats.
4. **Amber is reality.** It's the only warm light in the museum, so never use it decoratively.

---

## 2. Visual language

### Palette

| Token | Hex | Use |
|---|---|---|
| `museum.bg` | `#1F2430` | Lobby and gallery walls |
| `museum.mid` | `#3B4252` | Floors, frames, VOID edge glow |
| `museum.light` | `#D8DEE9` | Placard paper, highlights |
| `null.coat` | `#2E3440` | NULL body |
| `null.head` | `#ECEFF4` | NULL head ring, slash, eyes |
| `void.body` | `#0B0D12` | VOID |
| `void.features` | `#F5F5F0` | VOID eyes and mouth |
| `eva.coat` | `#C8913A` | Eva (the only warm character inside the museum) |
| `eva.pen` | `#BF616A` | Red pen and edits |
| `system.accent` | `#88C0D0` | `CORRECTION:` prefix |
| `amber` | `#F2A93B` | Reality: phone, apartment light, *The Man Who Answered* |
| `exhibit.astronaut` | `#CFE3F2` | Cold white-blue |
| `exhibit.prodigy` | `#9E2A2B` | Deep red |
| `exhibit.beloved` | `#E86FA0` | Hot pink |

**Grade transitions:** apartment → museum is a 48-frame grade from amber to blue-grey, done as a full-frame `<rect>` with `mix-blend-mode: color` animated from amber to `museum.bg` at 35% opacity, plus a saturation filter on the root `<svg>`.

### Shape language
- **Museum = rectangles.** Frames, plinths, placards, doors. No circles in the architecture, so the characters' round heads and VOID's blob read as alien to the space.
- **NULL = vertical rectangle + circle.** **Eva = triangle.** **VOID = no fixed edge.**
- **Scale ladder:** Great Lives dioramas are 60% of frame height; Small Lives are 18%; the Workshop diorama is 30%, so his present sits between the grand and the small.

### Typography (all OFL, free)
- **Inter** for placards, signage and SYSTEM captions. All caps, +6% tracking.
- **IBM Plex Mono** for the label maker, the ticket and clocks.
- **Caveat** for NULL's sticky-note handwriting.

### Camera
- **Mostly locked-off frames**, like a museum: we look at things. Moves are slow pushes (≤8% scale over a shot) or lateral parallax dollies.
- The only fast moves are the two **whip pans** to clocks (shot 04-037). They're the moment the museum stops feeling safe.
- **Symmetry** for NULL vs. Mirror-VOID (shot 06-051): centered, mirrored blocking, a perfect two-shot.
- The Workshop diorama shots push **into** the glass. The final touch (06-057) carries the camera through the glass to white.

---

## 3. Character performance notes

### NULL — acting with a slash
NULL has no mouth. His slash is his face:

| Emotion | Slash angle | Eyes | Notes |
|---|---|---|---|
| Neutral/thinking | −30° | dots | default |
| Amused | −38° | dots slightly up | |
| Defensive | −20° | dots narrow (ellipse ry 0.6) | |
| Stunned | 0° (vertical) | dots wide | used **3 times only**: 2019 correction, workshop reveal, DECLINE tap |
| Tender | −34°, slow 0.5 Hz sway | dots soft | final call |
| Speaking | ±2° oscillation at 10 Hz, amplitude from audio RMS | — | replaces lip sync |

Body acting is minimal and readable: head tilts, hands in pockets (hiding) versus hands out (offering). **He takes his hands out of his pockets for the first time at 07:52**, when he names his wants.

### VOID — keep the eyes
Every morph keeps both eyes at the same relative position, so the audience never loses track of who VOID is. The morph to Mirror-NULL is the **slowest in the episode (48 frames)**, and it's the only form where VOID's mouth is a plain flat line.

### EVA — stillness is power
Eva moves less than anyone. She sits, stands, walks and points. Her biggest action is the hand-slap (3 frames, snappy), which is why it's funny. In the final shot her pen uncaps, and then she doesn't use it. Hold 2 full seconds.

### SYSTEM — typography performance
- Caption in: 8-frame opacity fade plus a 4 px upward drift. Chime on frame 1.
- Signs in the staff corridor pop in with descending chime pitch (880 → 784 → 698 → 587 Hz). *FINE.* appears at 60% size.
- The `CORRECTION: MARCH 14, 2019.` caption **holds for 96 frames** with no music. Don't trim it.

---

## 4. Sets and asset plan

| Set | Layers | Reuse |
|---|---|---|
| Apartment (day) | 5: wall, sticky wall, desk, props, blind-light overlay | Sc 1, 7; also miniaturized for 2 dioramas |
| Lobby | 4 | Sc 2, 10 (dim variant via filter) |
| Gallery One | 4 + 3 diorama frames | Sc 3 |
| Gallery Two | 3 + small-box component ×4 | Sc 4, 8 (dark variant) |
| Staff corridor | 2 + sign component | Sc 5 |
| Workshop | 4 + instanced shelf of ~300 tiny boxes | Sc 6, 9 |

**Total unique SVG asset components: 75** (see `asset_manifest` in the storyboard JSON). Many are variants of one parametric component, e.g. `<Diorama variant="astronaut">`, `<Placard lines={[...]}/>`.

**Biggest cost savers**
- **The apartment is built once.** The *Man Who Answered* and the frozen Workshop diorama are the same component, scaled and re-lit.
- **Shelves of almosts** are a single `<TinyBox label>` instanced from an array of generated labels (a few hand-written, the rest procedural *THE MAN WHO ALMOST …*), with a fog gradient overlay to hide repetition.
- **Crowds** (Prodigy audience, Beloved crowd) are one silhouette path repeated with seeded jitter.
- **No lip-sync** for NULL or VOID. Eva's 3-shape mouth is automatic.

---

## 5. Technical pipeline ($0)

### Stack
| Tool | Role | Cost / license |
|---|---|---|
| **Remotion** (React) | Animation and render | Free for individuals, non-profits and companies of up to 3 people. Check the current license on remotion.dev before commercial use by a larger team. |
| `@remotion/paths` | `interpolatePath` for VOID morphs | Same as Remotion |
| `@remotion/noise` | `noise2D` for VOID's boiling edge, dust | Same |
| `@remotion/media-utils` | `useAudioData` and `visualizeAudio` for slash and Eva's mouth | Same |
| **FFmpeg** | Concat, loudness, subtitles, delivery encodes | LGPL/GPL, free |
| **Inkscape** | Drawing and cleaning SVG paths | GPL, free |
| **Audacity** | Dialogue edit and cleanup | GPL, free |
| **LMMS** or **MuseScore** | Score (sparse organ, piano, strings) | GPL, free |
| **Piper TTS** (local) | *Scratch* voices for the animatic only. Check each voice model's license. | MIT engine; voices vary |

No paid plugins, stock or cloud renders.

### Project structure (to be created after approval)

```
null-ep101/
├─ src/
│  ├─ Root.tsx                 # registers Ep101 + Scene01..Scene10
│  ├─ Ep101.tsx                # <Series> of scenes
│  ├─ scenes/Scene01.tsx …     # each reads its shots from storyboard JSON
│  ├─ characters/
│  │  ├─ Null.tsx              # props: pose, slashAngle, eyes, talkingAudio?
│  │  ├─ Void.tsx              # props: form, scale, mouth
│  │  └─ Eva.tsx               # props: pose, mouthFromAudio
│  ├─ system/SystemCaption.tsx # caption + chime <Audio>
│  ├─ sets/ props/ dioramas/
│  └─ lib/
│     ├─ timing.ts             # loads EPISODE_01_STORYBOARD.json → <Sequence> data
│     └─ palette.ts            # tokens from §2
├─ public/audio/ (dialogue stems, sfx, score)
└─ public/fonts/
```

The storyboard JSON is the **single source of truth for timing**: `start_frame` and `duration_frames` feed `<Sequence>` directly, so re-timing a shot means editing one number.

### Key techniques (sketch)

```tsx
// VOID's boiling outline
const frame = useCurrentFrame();
const step = Math.floor(frame / 3); // re-noise every 3 frames, which looks hand-drawn
const pts = basePts.map(([x, y], i) => [
  x + noise2D('vx', i * 0.3, step * 0.2) * 3,
  y + noise2D('vy', i * 0.3, step * 0.2) * 3,
]);

// VOID morph (form A → form B)
const p = spring({ frame: frame - start, fps, config: { damping: 18 } });
const d = interpolatePath(p, FORMS.blob, FORMS.helmet);

// NULL's speaking slash
const audio = useAudioData(staticFile('audio/null_D033.wav'));
const amp = audio ? visualizeAudio({ fps, frame, audioData: audio, numberOfSamples: 16 })[2] : 0;
const slash = baseAngle + Math.sin(frame * (2 * Math.PI * 10 / fps)) * 2 * Math.min(1, amp * 8);
```

### Render plan (after Gate 3)

```bash
# 1. Render each scene separately (cheap to re-render one)
for s in 01 02 03 04 05 06 07 08 09 10; do
  npx remotion render src/index.ts Scene$s out/scene$s.mp4 --codec=h264 --crf=16
done

# 2. Concatenate scenes losslessly
printf "file 'scene%s.mp4'\n" 01 02 03 04 05 06 07 08 09 10 > out/list.txt
ffmpeg -f concat -safe 0 -i out/list.txt -c copy out/ep101_picture.mp4

# 3. Mix and normalize the final audio (web delivery: -16 LUFS integrated, -1 dBTP)
ffmpeg -i out/ep101_mix.wav -af loudnorm=I=-16:TP=-1:LRA=11 out/ep101_mix_norm.wav

# 4. Mux the delivery master
ffmpeg -i out/ep101_picture.mp4 -i out/ep101_mix_norm.wav -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 256k -movflags +faststart out/NULL_101_master.mp4

# 5. Optional burned-in subtitles (SRT generated from EPISODE_01_DIALOGUE.txt)
ffmpeg -i out/NULL_101_master.mp4 -vf subtitles=ep101_en.srt -c:a copy out/NULL_101_subbed.mp4
```

**Local performance budget:** at 1080p24 this is ~15,960 frames. Vector scenes typically render at several frames per second per core on a modern laptop, so expect hours rather than days. Use `--concurrency` to match your CPU. Render the animatic at 540p first (`--scale=0.5`).

---

## 6. Sound design

- **The museum has no room tone**, only a faint high air hiss. The return to the apartment **slams** real room tone back in (distant bus, fridge hum): the audio is the reality cue.
- **Organ drone (A2)** starts when time freezes. It plays reversed at the exit.
- **Amber motif:** four notes on a felt piano. The final version in Scene 7 is played **with a gap where middle C would be**, the episode's one musical joke.
- **The dead key thunk** (03-025) is a recorded wooden tap, no pitch.
- **Chime:** 880 Hz sine, 120 ms, short exponential decay, −18 dB. One per SYSTEM text, no exceptions.
- **Voices:** record locally (any USB mic, blanket fort). Phone EQ on Mira in post. Use scratch TTS only for the animatic, and never in the final mix.

**Free SFX sourcing:** record foley yourself (paper, velvet, pen, footsteps, breaker clunk = a stapler near the mic), or use only CC0-licensed libraries. Keep a license log.

---

## 7. Accessibility

- Subtitles generated from `EPISODE_01_DIALOGUE.txt`. SYSTEM text is already on screen, so don't duplicate it in subtitles. Mark it `[on-screen text]` in the SDH version.
- Placards meet ≥4.5:1 contrast (`#1F2430` on `#D8DEE9` ≈ 11:1).
- No strobing. The white flash at 06-057 ramps over 6 frames and stays well below 3 flashes per second.
- Color is never the *only* cue: amber scenes also carry room tone, and SYSTEM corrections carry a chime.

---

## 8. Production schedule (solo creator, estimate)

| Phase | Output | Est. effort |
|---|---|---|
| A. Approvals | Gate 1 + Gate 2 sign-off | — |
| B. Character rigs | `Null.tsx`, `Void.tsx` (7 forms), `Eva.tsx` | 3–4 days |
| C. Sets & props | 6 sets, dioramas, placards | 5–6 days |
| D. Scratch audio + animatic | 540p blocking render, timing check | 2–3 days |
| **Gate 3** | Animatic approval | — |
| E. Final voices | Volunteer or self-recorded | 2 days |
| F. Animation polish | Shot by shot | 8–10 days |
| G. Sound + mix | Score, SFX, mix, loudness | 3 days |
| **Gate 4** | Picture lock + mix approval | — |
| H. Render + deliver | Master + subtitled version | 1 day |

---

## 9. Approval gates (rendering is blocked until these pass)

- [ ] **Gate 1: Screenplay.** `EPISODE_01_SCREENPLAY.md` (Draft 4) approved, or notes returned.
- [ ] **Gate 2: Character designs.** `designs/character_model_sheet.svg` approved: NULL's ∅ head, VOID's base form, Eva's silhouette and palette, SYSTEM's typographic look.
- [ ] **Gate 3: Animatic.** 540p scratch-audio render reviewed for timing and readability.
- [ ] **Gate 4: Picture lock and mix.**

**Nothing in this repository renders video yet. No Remotion project has been scaffolded. That starts after Gates 1 and 2.**
