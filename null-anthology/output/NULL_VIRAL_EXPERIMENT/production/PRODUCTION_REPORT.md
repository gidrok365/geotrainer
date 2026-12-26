# Production report

Cost: **$0** for every video (local Remotion render, local Piper TTS, numpy-synthesized music, SIL OFL fonts). No stock footage, no paid APIs.

Render settings: single-thread (`--concurrency=1`) to avoid light-layer flicker; H.264 CRF 17, AAC 48 kHz, loudness −14 LUFS.

| ID | Video | Length | Final render time (this machine) | Cost |
|---|---|---|---|---|
| A1 | You miss a life you never lived | 7 s | ≈90 s | $0 |
| A2 | Ordinary became a memory | 7 s | 21 s | $0 |
| A3 | What if silence is the answer | 8 s | 22 s | $0 |
| B1 | The Person You Never Became | 26 s | 75 s | $0 |
| B2 | The Last Time | 28 s | 77 s | $0 |
| B3 | You Are Not Your Thoughts | 26 s | 67 s | $0 |
| C1 | The Memory Paradox | 38 s | 109 s | $0 |
| C2 | The Paradox of Happiness | 38 s | 112 s | $0 |
| C3 | The Door to Your Unlived Life | 40 s | 108 s | $0 |

A1 time is approximate (from file timestamps). Render times cover the video only (after the final subtitle-scrim pass for B/C); scene design, writing, and audio synthesis took additional authoring time that was not individually timed — roughly 10–25 min of work per video in this session.

## QC results (automated)

- All 9 decode without errors; 1080×1920, 30 fps, H.264 + AAC.
- Loudness −13.9…−14.2 LUFS.
- No rapid luminance reversals (strobe check) in any video.
- A1–A3 loop seam difference small (A1 0.26, A2 0.08, A3 2.2 vs typical 0.15–1).
- **Not verified by ear:** audio was checked by level/loudness analysis only — please listen before publishing.
- Subtitles: bottom third with soft dark scrim; B2 facade overlaps are now dimmed.

## Licences

- Voices: Piper `en_US-john-medium` (LibriVox public domain) and `en_US-ljspeech-medium` (LJ Speech, public domain).
- Piper engine is GPL-3.0 (tool only; output not affected).
- Music/SFX: synthesized in code (tools/synth.py), original.
- Fonts: Inter, IBM Plex Mono, Caveat (SIL OFL).
- Not used: ryan, hfc_male (NC), alan.
