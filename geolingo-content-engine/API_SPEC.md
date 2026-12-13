# API specification (v1)

Machine-readable: [`openapi.json`](openapi.json) (OpenAPI 3.1, generated from the code) · live Swagger at
`/docs` · JSON Schema of the payloads: [`CONTENT_SCHEMA.json`](CONTENT_SCHEMA.json) · real request/response
samples: [`examples/`](examples/).

* Base URL: `http://localhost:8090` (docker compose) / `http://localhost:8000` (`geolingo serve`)
* Format: JSON, UTF-8. All learner-facing text is bilingual `{ "en": ..., "ru": ... }`.
* Public endpoints (`/v1`): read-only, no auth, CORS enabled, safe to cache.
* Admin endpoints (`/admin/v1`): header `X-Admin-Token: <GEOLINGO_ADMIN_TOKEN>`; otherwise `401`.
* Errors: `{"detail": ...}` with `400/401/404/422`.
* Pagination: `limit` (≤ 500) and `offset`; responses are `{"total", "limit", "offset", "items"}`.

## Public API

| Method | Path | Description |
|---|---|---|
| GET | `/v1/health` | liveness + `engine_version`, `schema_version` |
| GET | `/v1/countries?continent=` | compact list (code, names, driving side, scripts) |
| GET | `/v1/countries/{code}` | full encyclopedia entry (`CountryEntry`) |
| GET | `/v1/locations?country=&difficulty=&landscape=&has_coords=&pano=&limit=&offset=` | playable locations |
| GET | `/v1/locations/random?count=&country=&difficulty=&balanced=true&seed=` | random locations; `balanced` draws countries uniformly first |
| GET | `/v1/locations/{id}` | one location + **public** features (country priors + reviewer-confirmed detections) |
| GET | `/v1/exercises?type=&country=&skill_category=&level=&difficulty=&limit=&offset=` | published exercises (`auto_verified`, `approved`) |
| GET | `/v1/exercises/{id}` | one exercise |
| GET | `/v1/curriculum` | 4 levels, 50 lessons with status and counts |
| GET | `/v1/lessons/{id}` | lesson with its exercises |
| POST | `/v1/training/generate` | personalised session (see below) |
| GET | `/media/{path}` | images (own cache, the app's photo bundle, or lazy Mapillary fetch) |

### POST /v1/training/generate

```json
{ "country": "JP", "skill_category": "scripts_languages", "difficulty": 2, "level": "beginner",
  "types": ["guess_country", "identify_script"], "count": 10, "seed": 42, "include_unreviewed": false }
```
All fields optional. Returns `{ "count", "filters", "exercises": [Exercise] }`. The session never uses
the same photo twice and is sorted by difficulty.

### Exercise (abridged; full contract in CONTENT_SCHEMA.json)

```json
{
  "id": "ex_3f2a9c1d0b7e4a55", "schema_version": "1.0", "type": "guess_country",
  "skill_category": "country_recognition", "difficulty": 2, "level": "beginner", "country_code": "JP",
  "prompt": {"en": "In which country was this photo taken?", "ru": "В какой стране сделано это фото?"},
  "media": {"kind": "photo", "location_id": "loc_…", "image_url": "http://…/media/mapillary/JP/….jpg",
            "source_url": "https://www.mapillary.com/app/?pKey=…", "license": "CC-BY-SA-4.0",
            "attribution": "aHS / Mapillary, CC BY-SA 4.0"},
  "answer_format": "single_choice",
  "options": [{"id": "a", "value": "KR", "label": {"en": "South Korea", "ru": "Южная Корея"}}, "…"],
  "correct_option_id": "c", "distractor_option_ids": ["a", "b", "d"],
  "correct_answer": {"country_code": "JP"},
  "explanation": {"en": "This photo is from Japan. Traffic drives on the left …", "ru": "…"},
  "tips": [{"text": "left-hand traffic", "status": "editorial_draft"}],
  "sources": [{"title": "Image location from source metadata", "url": "https://www.mapillary.com/…", "type": "image_source"}],
  "image_license": "CC-BY-SA-4.0", "qa_status": "auto_verified",
  "evidence": {"verification": "verified", "facts_used": ["driving_side", "scripts", "languages"]}
}
```

Exercise types: `guess_country`, `guess_region` (admin-1 region when coordinates exist, otherwise world
subregion), `identify_script` (fact / photo text / distinctive letters), `sign_country`,
`bollard_country`, `find_clue`, `compare_countries`, `architecture_country`, `place_on_map`
(`answer_format=map_point`, photo or capital), `choose_explanation`.

## Admin API (`X-Admin-Token`)

| Method | Path | Description |
|---|---|---|
| GET | `/admin/v1/stats` | coverage by status, source, country, continent, difficulty; exercises by type, status, level |
| GET | `/admin/v1/map?country=&status=` | points for the map (`approx=true` = no coordinates yet) |
| GET | `/admin/v1/locations?country=&status=&unverified_features=` | locations with all features |
| GET / PATCH | `/admin/v1/locations/{id}` | details / edit (country, region, landscape, difficulty, status) |
| POST | `/admin/v1/locations/{id}/review` | `{"action": "approve"\|"reject"\|"needs_review"}` |
| POST | `/admin/v1/features/{id}/review` | `{"action": "confirm"\|"reject"\|"needs_review"}` |
| GET | `/admin/v1/exercises?qa_status=&type=&country=` | all exercises incl. `needs_review` |
| GET / PATCH | `/admin/v1/exercises/{id}` | details / edit (prompt, explanation, options, difficulty); edit resets status to `needs_review` |
| POST | `/admin/v1/exercises/{id}/review` | `approve` / `reject` / `needs_review` (approval refused if QA errors) |
| POST | `/admin/v1/import` | `{"kind": "exercises"\|"locations", "items": [...]}`; imported content lands in review |
| GET | `/admin/v1/export?entity=&format=json\|csv&statuses=` | downloads (`Envelope` JSON or CSV) |
| GET | `/admin/v1/licenses` | license breakdown, missing attribution, non-allowed licenses, obligations |
| GET | `/admin/v1/costs` | API calls and cost per provider, budget guard, cost projections |
| POST | `/admin/v1/pipeline/generate` | regenerate exercises and lessons (keeps human decisions) |
| PUT | `/admin/v1/countries/{code}/clues` | edit editorial clues of a country |

## Status model

```
location: candidate ─▶ auto_checked ─▶ approved
                    └─▶ rejected (quality / duplicate / reviewer)
feature:  unverified ─▶ confirmed | rejected          (kind=prior: from verified data, no review needed)
exercise: draft ─▶ auto_verified (only verified facts) ─▶ approved
               └─▶ needs_review (editorial or unconfirmed CV) ─▶ approved | rejected
```
