# NULL — Asset & Voice Licensing Report

**Status: the animatic voices are SCRATCH tracks. Do not publish publicly until replaced (see Recommendation).**

## Voices (Piper TTS local ONNX models)
| Role | Model | License (per model card) | Public/commercial use |
|---|---|---|---|
| NULL, NULL_VO, VOID-as-NULL | en_US-ryan-medium | CC BY-NC-SA 4.0 | **No** (non-commercial; share-alike; attribution) |
| EVA | en_GB-jenny_dioco-medium | "See URL" — unverified | Unverified |
| MIRA | en_US-amy-medium | "See URL" — unverified | Unverified |
| VOID, CROWD | en_US-lessac-medium | Blizzard 2013 licence — likely non-commercial, unverified | Unverified |
| (unused/test) | en_GB-alan-medium | All rights reserved (Mycroft) | **No** |

Tooling: `piper-tts` pip package v1.9.1 is **GPL-3.0-or-later**. It is used only as a local tool and is not redistributed in this repo.

## Other assets
- Fonts: Inter, IBM Plex Mono, Caveat via @fontsource — SIL OFL 1.1 (free for commercial use).
- Sound effects, ambiences, piano/tone beds, risers: synthesized by our own numpy code (`tools/build_audio.py`, `tools/launch_audio.py`) — owned by the project.
- Artwork, characters, sets, scripts: original, vector, created in this project.
- Remotion 4.0.261: free for individuals and companies of ≤3 people; verify the current terms at remotion.dev before commercial use.
- No stock footage, photos, or third-party music.

## Recommendation
1. Before any public release, replace the scratch voices with licensed human actors or a TTS service whose terms permit commercial publication (voice lines are in `src/data/timeline.json`; swapping WAVs requires only re-running `tools/build_audio.py`).
2. Enable the platforms' "altered/synthetic content" labels; the caption pack includes a disclosure line.
3. Keep attribution for any CC BY material if you retain it (not recommended for public release).
