# NULL Ep. 1 — Launch package (output paths)
Media is NOT in git (gitignored). It lives in `/home/user/geotrainer/null-anthology/output/` (this container; copy off before it is reclaimed).

| Asset | Path |
|---|---|
| Full animatic 540p (659 s, scratch voices) | `output/NULL_Ep01_ANIMATIC_540p.mp4` |
| 80 s benchmark (1080p, approved) | `output/BENCHMARK_0-80s.mp4` |
| 30 s trailer (1920×1080) | `output/trailer/NULL_Ep01_trailer_30s.mp4` |
| NULL / EVA character intros (20 s each) | `output/characters/` |
| 8 vertical clips 1080×1920 (20–36 s, burned-in subtitles) | `output/vertical/V1…V8-*.mp4` |
| 3 alternative opening hooks (15 s) | `output/hooks/HOOK-{A,B,C}-*.mp4` |
| 3 posters / 3 thumbnails | `output/posters/`, `output/thumbnails/` |
| 5 quote cards | `output/quotes/quote_1..5.png` |
| Avatars, YouTube + Facebook banners | `output/brand/` |
| 5 representative frames | `output/frames/` |
| Captions for YouTube/Instagram/TikTok/Facebook | `launch/CAPTIONS.md` (+ `.json`) |

Known notes: vertical crops of wide plaque shots are tight in places (focus pan follows the speaker). Do not publish until the scratch voices are replaced (see `ASSET_AND_VOICE_LICENSING_REPORT.md`). Rebuild everything with `production/tools/render_launch.sh`.
