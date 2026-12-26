# NULL — production engine (Remotion 4)
`npm i` · `npx remotion studio` · compositions are registered in `src/Root.tsx`.

## Pipeline
`tools/build_voices.py` (Piper scratch voices) → `tools/build_timeline.py` (writes `src/data/timeline.json`, single source of truth) → `tools/build_audio.py` (→ `audio/mix_full.wav`) → Remotion render (`Episode`). Launch assets: `tools/render_launch.sh`, `tools/launch_audio.py`, `tools/make_captions.py`.

## Reusable components (for future episodes)
- `src/engine/world.tsx` — 3D-perspective SVG world (camera, Slab/Box/Quad/Shaft/Pool, lights, fog). Light colours are 0–1.
- `src/characters/` — NULL, EVA, VOID, MIRA rigs (FK/IK); `src/engine/cast.tsx` actor wrappers with contact/cast shadows.
- `src/sets/` — Lobby, Apartment, Halls (Gallery/Corridor/Workshop), Dioramas, generic `Room`.
- `src/engine/Inserts.tsx` — placard, tablet ECU etc. `src/lib/dir.ts` — timing/walk helpers.
- `src/scenes/Scene1…8.tsx` — shot-level direction, routed by `Episode.tsx` (props: `gf`, `bars`, `sys`, `fade`, `grain`).
- `src/launch/` — `plan.json` (clip shot ranges) + `Clip.tsx` (vertical clips, hooks, trailer) + `Brand.tsx` (posters, thumbs, quotes, avatars, banners, intros).

Composition IDs must use hyphens, not underscores. Rendered media are gitignored (`../output/`).
