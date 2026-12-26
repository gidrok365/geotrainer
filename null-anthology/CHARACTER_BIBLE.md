# NULL — Character Bible

Each entry covers **want** (conscious goal), **need** (what the story gives him or her), **flaw**, **wound** (what's under the flaw; revealed sparingly), **voice**, a **season arc**, and **design** specs built from SVG primitives.

Model sheet for approval: `designs/character_model_sheet.svg`

---

## NULL

**Role:** Protagonist and observer. The audience's point of view, though not always a reliable one.

**One line:** A man who would rather understand his life than be interrupted by it.

| | |
|---|---|
| **Age** | Late 30s |
| **Want** | To think a thought all the way through, undisturbed, and so to be right. |
| **Need** | To accept that a life is made of interruptions he chooses to answer. |
| **Flaw** | Hovering. He treats indecision as neutrality, as if not choosing kept every option alive at no cost. |
| **Wound** | *March 14, 2019*: a call from his sister Mira that he let ring out. It was about their mother. It's never fully explained on screen in Season 1; SYSTEM only corrects him about the date. |
| **Strength** | Genuinely brilliant at noticing. He sees patterns others miss, which makes his blind spots (himself) all the more painful. |
| **Fallibility rule** | NULL is wrong at least once per episode in a way the audience can catch before he does. |

**Voice**
- Precise, dry, a little formal. He uses complete sentences when nervous.
- Asks questions instead of answering them.
- Rarely swears; when he does, it lands.
- Humor: understatement. *"That's not a life. That's a phone call."*
- In voice-over he sounds calmer than he is, which is the root of his unreliable narration.

**Arc (Season 1):** from *observer* to *participant*. Ep. 1 teaches him that hovering is a choice; by Ep. 10 he chooses something for someone else's sake at real cost to himself.

**Design**
- **Head:** a circle outline (stroke 6 px, no fill) crossed by a diagonal slash, the empty-set symbol **∅**. Two small dot eyes sit inside the circle.
- **The slash is his face.** It tilts −30° (calm) to +10° (alarmed), vibrates at 8–12 Hz while he speaks, and goes vertical when he's stunned. **No mouth, no lip-sync.**
- **Body:** a long, narrow charcoal coat (a single rounded-rectangle path) with two thin-line legs and hands drawn as simple teardrop shapes.
- **Palette:** coat `#2E3440`, head stroke `#ECEFF4`, eyes `#ECEFF4`.
- **Silhouette test:** a tall rectangle with a circle on top and a slash through it. It reads at 32 px.
- **Rig:** 9 parts (head ring, slash, eye×2, coat, arm×2, leg×2). All transforms in Remotion, no frame-by-frame.

---

## VOID

**Role:** Shape-shifter, the embodiment of NULL's hidden desires and impulses.

**One line:** Everything NULL wants and won't say, wearing whatever shape gets the point across.

| | |
|---|---|
| **Want** | For NULL to *have* things: greatness, silence, applause, uninterrupted thought. |
| **Need (dramatic function)** | To be acknowledged rather than defeated. VOID shrinks when NULL admits what he wants out loud. |
| **Flaw** | No sense of cost. VOID genuinely can't see the price tags. |
| **Truth** | VOID is often *right* about NULL's desires, just wrong about what to do with them. |

**Voice**
- Fast, warm, sarcastic, a salesman who also happens to be your best friend.
- Speaks in offers: *"Imagine the view, though."*
- Drops the act exactly once per episode and tells the plain truth. That moment is the episode's emotional hinge.
- Never lies outright (SYSTEM would correct him), but is a master of true things said at the wrong time.

**Rules of form**
- VOID can only become shapes drawn from NULL's suppressed wants. What VOID turns into is a clue.
- VOID's default size scales with NULL's denial: large when NULL is in denial, pebble-sized when NULL is honest.
- VOID has no physical effect outside an Annex, apart from sitting on desks looking smug.

**Design**
- **Base form:** a soft black blob (`#0B0D12`) whose outline "boils": the path is re-noised every 3 frames with low-amplitude simplex noise. Two white oval eyes and a white crescent mouth (3 shapes: closed, open, grin).
- **Morphs:** done with SVG path interpolation (`flubber` or `@remotion/paths` `interpolatePath`). Every alternate form keeps the eyes, so VOID is always recognizable.
- **Episode 1 forms:** coat-check attendant (with a bow tie that slides), Astronaut (helmet bubble), Prodigy (tailcoat silhouette), Crowd (many small blobs), Salesman (flat cap), **Mirror-NULL** (exact NULL silhouette, black-filled; used once), Pebble.
- **Palette:** body `#0B0D12`, eyes/mouth `#F5F5F0`, edge glow `#3B4252` at 40% to separate it from dark backgrounds.

---

## EVA

**Role:** Independent thinker who challenges NULL's conclusions. She's a fellow visitor, and the center of the season mystery.

**One line:** The only person in any Annex who refuses to be impressed by it.

| | |
|---|---|
| **Age** | Mid 30s (on the surface) |
| **Want** (ep. level) | Varies: to find an exit, to fix a typo, to be left alone with a good bench. |
| **Want** (season) | To find out what she gave up when she "touched something." |
| **Flaw** | Detachment as armor. She won't lift the cost placard because she's afraid of what her own would say. |
| **Strength** | She asks the second question. Where NULL asks *"Is this real?"*, Eva asks *"Who benefits if you think so?"* |

**Voice**
- Short sentences, often questions. Wry, not cruel.
- She corrects NULL's *reasoning*, while SYSTEM corrects his facts. Keep the two lanes separate.
- She carries a red pen and copy-edits signage. (A running bit with a payoff: she has been editing SYSTEM's rules for a very long time.)
- Signature lines: *"You're reading them like receipts. They're obituaries."* · *"Is that the most interesting question you've got?"*

**Mystery rules (writers only, see `SEASON_01.md`):**
Eva is the one visitor who **used her exchange**. Years ago she traded her life for an exhibit, so she is literally living an unlived life. That's why she has "no wing" (no unlived lives of her own left to display), why she isn't allowed back into the workshop, and why SYSTEM is "anticipating" her: her original life is due to be permanently acquired. All of this must stay consistent with what she says on screen in every episode. **She never lies.** She omits.

**Design**
- **The only warm color in the Museum:** ochre coat `#C8913A`, which makes her visually allied with amber/reality. That's a clue hiding in plain sight.
- **Silhouette:** an A-line triangle coat, round glasses (two circles, 2 px stroke), and an asymmetric bob drawn as a single bezier wedge.
- **Mouth:** a simple line with 3 shapes (rest, open, "O"), driven automatically by audio amplitude. She's the only main character with a conventional mouth: she's the most "real" person in any Annex.
- **Prop:** a red pen `#BF616A`.

---

## SYSTEM

**Role:** The impersonal intelligence that maintains the rules of reality inside Annexes.

**One line:** A museum's wayfinding signage that happens to run the universe.

| | |
|---|---|
| **Want** | Order. Correct labels. Every life filed. |
| **Nature** | Not evil, not kind. SYSTEM has no opinions and cannot state one. |
| **Voice** | Text only, with no spoken voice. Captions appear with a single soft chime (−18 dB, 880 Hz sine, 120 ms). |

**The Three Laws of SYSTEM** (see `WORLD_RULES.md`)
1. **SYSTEM never lies.**
2. **SYSTEM corrects factual falsehoods stated as fact.** It never corrects opinions, feelings or predictions.
3. **SYSTEM never explains itself.** It labels; it doesn't justify.

**Comedy engine:** absolute literalism. Signage escalates (*STAFF ONLY → PLEASE TURN BACK → THIS MEANS YOU → FINE.*), but each sign is still technically just a sign.

**Design**
- Typeface: **Inter** (OFL) for placards and captions, **IBM Plex Mono** (OFL) for labels and the label maker.
- Placards: off-white `#E5E9F0` cards, 1 px hairline border `#4C566A`, all caps, letter-spacing +6%.
- Correction captions: lower third, prefixed `CORRECTION:` in `#88C0D0`, which fade in over 8 frames.
- SYSTEM never appears as a face, eye, light or body. If storyboards drift toward "an AI eye", reject them.

---

## Supporting: MIRA (Episode 1)

NULL's younger sister. Heard only on the phone: we never see her in Episode 1, which is a deliberate budget and story choice (she's the outside world). Practical, funny, tired, loving. She calls every week, about nothing, on purpose.

- **Voice:** quick, overlapping herself, warm sarcasm. *"That's the most you thing you've ever said."*
- **Design (future episodes):** a phone-glow amber silhouette until the season finale, where she appears in full color.

---

## Relationship map

```
           SYSTEM (labels everything)
              │ corrects facts
              ▼
  VOID ◀──── NULL ────▶ EVA
 (wants)  denies/owns  argues/allies
              │
              ▼
            MIRA (the real world; amber)
```

- **NULL ↔ VOID:** denial → negotiation → integration (one step per episode).
- **NULL ↔ EVA:** sparring partners whose respect is earned through being wrong in front of each other. **Not** a romance in Season 1; the bond is intellectual and protective.
- **EVA ↔ SYSTEM:** a long, quiet war over spelling. She edits SYSTEM's signs, and SYSTEM never corrects her edits. Why not? (Season clue: technically, she's an exhibit.)
