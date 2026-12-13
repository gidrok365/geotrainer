# Интеграция с основным приложением GeoLingo

Движок — отдельный сервис со своей БД. Основное приложение его **не встраивает**, а читает по REST
(или из статических JSON-выгрузок). Архитектуру основного приложения менять не нужно.

```
┌──────────────────────┐   GET /v1/...  (JSON, CORS, без авторизации)   ┌─────────────────────────┐
│  GeoLingo app (Codex) │ ─────────────────────────────────────────────▶ │  Content Engine (FastAPI)│
│  web / PWA / mobile   │ ◀───────────── images: GET /media/... ──────── │  PostgreSQL + PostGIS    │
└──────────────────────┘                                                 │  Admin UI  /admin/       │
                                                                         └─────────────────────────┘
```

## Варианты подключения

### A. Онлайн REST (рекомендуется)
1. Поднять движок: `cp .env.example .env && docker compose up -d --build` (порт `127.0.0.1:8090`,
   отдельная сеть и тома, другие сервисы и Caddy не затрагиваются).
2. Если нужен внешний доступ, владелец VPS сам добавляет блок в свой Caddyfile (движок этого не делает):
   ```
   content.example.com {
       reverse_proxy 127.0.0.1:8090
   }
   ```
3. В приложении задать базовый URL, например `CONTENT_API=https://content.example.com`.

### B. Офлайн / статические файлы
`geolingo export --out data/seed --statuses approved,auto_verified` → файлы `exercises.json`,
`locations.json`, `countries.json`, `lessons.json` (формат `Envelope` из `CONTENT_SCHEMA.json`).
Их можно положить в бандл PWA или на CDN. Картинки: `image_url` указывает на `/media/...` движка.

## Минимальный клиент (TypeScript)

```ts
const API = import.meta.env.VITE_CONTENT_API ?? 'http://localhost:8090'

export type I18n = { en: string; ru: string }
export type Exercise = {
  id: string; type: string; level: 'beginner'|'intermediate'|'advanced'|'expert'; difficulty: number
  prompt: I18n; explanation: I18n; answer_format: 'single_choice'|'map_point'
  options?: { id: string; value: unknown; label: I18n }[]; correct_option_id?: string
  correct_answer: any; media?: { image_url: string; attribution: string; license: string; source_url: string } | null
  sources: { title: string; url?: string }[]; qa_status: string; tips?: { text: string }[]
}

export async function training(opts: { country?: string; skill_category?: string; level?: string; count?: number }) {
  const r = await fetch(`${API}/v1/training/generate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: 10, ...opts }),
  })
  return (await r.json()).exercises as Exercise[]
}

export const lesson = (id: string) => fetch(`${API}/v1/lessons/${id}`).then(r => r.json())
export const curriculum = () => fetch(`${API}/v1/curriculum`).then(r => r.json())
export const randomLocations = (count = 5) => fetch(`${API}/v1/locations/random?count=${count}`).then(r => r.json())
```

## Правила отображения (обязательно)

1. **Атрибуция:** если есть `media`, показывайте `media.attribution` и ссылку `media.source_url`
   рядом с фото. Этого требует CC BY-SA 4.0.
2. **Проверка ответа:**
   * `single_choice`: правильный ответ — `correct_option_id`;
   * `map_point`: расстояние до `correct_answer.lat/lon`; баллы
     `score = 5000 * exp(-max(0, d - full_km) / (zero_km / 5))` (или своя формула по `scoring`).
3. `explanation` — проверенное объяснение. `tips` — редакционные советы: показывайте их как
   «совет», а не как факт.
4. Публичный API отдаёт только `qa_status ∈ {auto_verified, approved}`. Неподтверждённые детекции CV
   наружу не попадают.
5. Язык: все тексты в `{en, ru}`.

## Сопоставление со структурами приложения

| В приложении | В движке |
|---|---|
| урок | `GET /v1/lessons/{id}` → `exercises[]` |
| тренировка по стране, навыку или уровню | `POST /v1/training/generate` |
| режим «реальные фото» | `GET /v1/locations/random?balanced=true` или упражнения `guess_country` |
| энциклопедия / карточка страны | `GET /v1/countries/{code}` |
| прогресс пользователя | хранится **в приложении**: id упражнений стабильны и детерминированы |

## Версионирование
`schema_version` (сейчас `1.0`) есть в каждом упражнении и в каждой выгрузке. Новые поля добавляются
обратно совместимо. Несовместимое изменение — это `2.0` и новый префикс `/v2`.

## Обновление контента
* Модерация: `/admin/` (токен `GEOLINGO_ADMIN_TOKEN`).
* Новые локации: `geolingo harvest --target N` (нужен бесплатный Mapillary-токен) → `geolingo generate`.
* CI-шаблон для GitHub Actions лежит в `ci/geolingo-harvest.yml`. Он использует существующий секрет
  `MAPILLARY_TOKEN`; включить его может только владелец репозитория.
