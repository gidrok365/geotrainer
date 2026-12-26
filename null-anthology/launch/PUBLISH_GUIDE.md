# NULL Ep. 1 — публикация (YouTube / Instagram / TikTok / Facebook)

Тексты (английские) — `CAPTIONS.md` / `CAPTIONS.json`. Субтитры — `subtitles/*.srt`.

| Платформа | Что загрузить | Формат | Субтитры | Метки |
|---|---|---|---|---|
| YouTube | полный эпизод `final/…1080p.mp4` (659 с, 16:9); трейлер; превью `thumbnails/thumbnail_1..3.png`; аватар `brand/avatar_series.png`; баннер `brand/banner_youtube_2560x1440.png`; Shorts — вертикальные V1–V8 (≤ 60 с) | H.264 + AAC, 1080p | загрузить `NULL_Ep01_….en.srt` как English CC | «Altered or synthetic content» = Да; возрастное ограничение 18+ (adult animation) |
| Instagram | Reels: V1–V8 (1080×1920), обложка — `posters/`; аватар `brand/avatar_series.png`; карточки цитат `quotes/` для ленты | 9:16, ≤ 90 с | субтитры вшиты; SRT для каждого клипа в `subtitles/` | «AI info»/«Made with AI» |
| TikTok | V1–V8 по одному в день; трейлер | 9:16 | вшиты; можно загрузить SRT | «AI-generated content» |
| Facebook | трейлер + полный эпизод; баннер `brand/banner_facebook_1640x624.png`; постеры | 16:9 и 9:16 | загрузить SRT | «AI info» |

Рекомендованный порядок: день 0 — трейлер + постер; дни 1–8 — вертикальные клипы V1…V8 (хук-текст уже в кадре); день 3 — полный эпизод на YouTube; цитаты `quotes/1–5` — между клипами.
Три альтернативных хука (`hooks/`, 15 с) — для A/B-теста первых секунд (YouTube/Facebook).

**Важно перед публикацией:** озвучка — синтетическая (Piper, локальные модели). Часть моделей имеет нековерческую лицензию (подробно в `ASSET_AND_VOICE_LICENSING_REPORT.md`). Вы утвердили озвучку; для коммерческой монетизации лицензии голосов нужно проверить/заменить. Обязательно включите метки о синтетическом контенте.
