# NULL — Production Time & Resource Report (Episode 1 animatic)

Additional spend: **$0.00**. All tools are local/open-source; no paid APIs, stock, or cloud rendering.

## Hardware (cloud container)
4 CPU cores, 16 GB RAM, no GPU (Chromium + swangle software GL), Remotion concurrency 4.

## Measured render times
| Job | Frames | Resolution | Wall time | Output |
|---|---|---|---|---|
| 80 s benchmark (approved) | 1,920 | 1920×1080 | 6 m 30 s (~0.20 s/frame) | 54 MB |
| Full animatic | 15,816 (659.0 s @ 24 fps) | 960×540, crf 23 | 23 m 01 s (~11.5 fps) | 74 MB silent, 61 MB with audio |
| Audio build (TTS + synth + mix) | 112 lines | 48 kHz | ≈65 s | 661 s WAV |
| Launch package | see launch/README.md | mixed | 1–2 h (background) | see output/ |

**Estimate for final 1080p** (NOT rendered; awaiting animatic approval): ~0.20 s/frame → ≈53 min wall, ≈400 MB at crf 18–20.

## Resource use
- RAM during render ≈1.8 GB (4 × Chromium ≈330 MB + Node ≈210 MB).
- Disk: audio 619 MB (gitignored), voice models 302 MB (gitignored), node_modules 225 MB, out/ ≈150 MB+.
- Speech: 112 voice lines, 166 s of dialogue.

## Why it is cheap
Everything is vector (SVG) drawn from code; one timeline JSON (`src/data/timeline.json`) drives animation, audio and captions; rigs/sets are reusable. No raster assets, no stock footage, no paid voices or music.

## Final production pass (фактические данные)
| Job | Frames | Resolution | Wall time | Output |
|---|---|---|---|---|
| Final episode render (crf 17) | 15,816 (659.0 s) | 1920×1080 | **39 m 21 s** (≈6.7 fps, shared CPU with small side jobs) | 463 MB (with AAC 256k audio) |
| Audio loudness normalisation (2-pass EBU R128, linear) | — | 48 kHz | ≈1 min | episode −16.0 LUFS, TP −1.3 dBFS |
| 6 vertical clips re-render (fit-mode for text inserts) | 4 × ~720 f … | 1080×1920 | see ФИНАЛЬНЫЙ_ОТЧЁТ.md | — |
Peak RAM during renders ≈2.8 GB of 16 GB; disk: out/ 1.3 GB, output/ ≈0.8 GB, audio 619 MB, voices 302 MB. Additional spend: $0.
