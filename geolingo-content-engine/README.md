# GeoLingo Content Engine

Независимый модуль для GeoLingo (GeoGuessr × Duolingo). Он собирает **реальные уличные локации** из
открытых источников, анализирует изображения **локальными бесплатными моделями**, ведёт
**энциклопедию стран** и генерирует **упражнения и уроки** со ссылками на источники и лицензиями.
Основное приложение подключает движок по REST API. Файлы основного приложения не изменялись.

* Стек: Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy 2, PostgreSQL 16 + PostGIS 3, Docker;
  админка на React + TypeScript + Leaflet.
* Документы: [RESEARCH](RESEARCH.md) · [ECONOMICS](ECONOMICS.md) · [INTEGRATION](INTEGRATION.md) ·
  [API_SPEC](API_SPEC.md) · [CONTENT_SCHEMA.json](CONTENT_SCHEMA.json) · [openapi.json](openapi.json) ·
  [LICENSES](LICENSES.md) · [examples/](examples/)

## Быстрый старт

```bash
cd geolingo-content-engine
cp .env.example .env              # поменяйте GEOLINGO_ADMIN_TOKEN и пароль БД
docker compose up -d --build      # PostGIS + движок на 127.0.0.1:8090, seed загружается автоматически
open http://localhost:8090/admin/ # админка (введите токен)
open http://localhost:8090/docs   # Swagger
```

Без Docker:

```bash
pip install -e .[ocr,dev]                      # + apt install tesseract-ocr tesseract-ocr-script-*
export GEOLINGO_DATABASE_URL=postgresql+psycopg://geolingo:geolingo@localhost/geolingo
geolingo fetch-data                            # открытые датасеты → data/cache (~57 МБ)
geolingo init-db && geolingo build-encyclopedia
geolingo import-bundle                         # 1109 фото Mapillary, уже лежащих в ../public
geolingo generate                              # упражнения + уроки
geolingo serve                                 # http://localhost:8000
```

Сбор новых сбалансированных локаций (нужен бесплатный токен Mapillary):

```bash
export GEOLINGO_MAPILLARY_TOKEN='MLY|...'      # https://www.mapillary.com/dashboard/developers
geolingo harvest --target 1000 --plan-only     # показать квоты по странам
geolingo harvest --target 1000                 # собрать (возобновляемо)
geolingo enrich-mapillary                      # координаты и регионы для импортированного бандла
geolingo generate && geolingo export --out data/seed
```

## Архитектура

```
geolingo/
  geo/          datasets.py   открытые датасеты (REST Countries, CLDR, Natural Earth, samayo)
                countries.py  факты по странам с provenance и перекрёстной проверкой
                scripts.py    официальные языки → письменности (CLDR)
                reverse.py    офлайн страна/регион + расстояние до границы (Shapely STRtree)
                sampling.py   сбалансированные квоты по континентам, регион → случайная точка
  sources/      mapillary · panoramax · kartaview · wikimedia (официальные API, учёт вызовов)
  vision/       quality.py    резкость/экспозиция/контраст/оверлеи видеорегистратора → quality score
                scene.py      небо, растительность, снег, засушливость, рельеф, город/село, покрытие
                text_script.py RapidOCR + Tesseract → письменность с confidence
                priors.py     ожидаемые признаки страны (сторона движения, письменность) = kind:prior
                clip_plugin.py OpenCLIP zero-shot (опционально)
                analyzer.py   оркестрация + pHash
  pipeline/     harvest.py    страна → регион → точка → поиск → фильтры → гео → CV → дедуп → сложность → БД
                bundle.py     импорт существующего фото-бандла приложения (read-only)
                dedupe.py · difficulty.py · store.py · usage.py (учёт и бюджет API)
  encyclopedia/ build.py + curated_clues.json (оригинальные тексты, editorial_draft)
  content/      generator.py  10 типов упражнений · qa.py автопроверка · curriculum.json 50 уроков
  api/          public.py (/v1) · admin.py (/admin/v1) · app.py (/media, /admin UI)
admin-ui/       React + TS: дашборд, карта, проверка признаков, редактор упражнений, импорт/экспорт,
                лицензии и расходы
```

### Конвейер локации
1. **Страна:** квоты `allocate_quotas` по весам континентов (Европа 20 %, Азия 26 %, Африка 20 %,
   Северная и Южная Америка по 13 %, Океания 8 %); внутри континента доля ∝ √площади с потолком.
   Поэтому Европа и США не доминируют.
2. **Регион:** перебор регионов admin-1 по кругу в случайном порядке; случайная точка внутри полигона.
3. **Поиск** изображений вокруг точки; радиус растёт: 1,5 → 5 → 15 км.
4. **Фильтры:** координаты, дата съёмки ≥ 2015, по одному кадру на последовательность, опция
   «предпочитать панорамы 360°» (`is_pano`).
5. **Координаты → страна и регион** офлайн; кадр должен лежать внутри целевой страны.
   Confidence учитывает расстояние до сухопутной границы.
6. **CV-анализ** → признаки с confidence; ворота качества (`quality ≥ 0.45`).
7. **Дубликаты:** pHash (≤ 6 бит из 64), < 30 м в той же последовательности.
8. **Сложность 1–5:** редкость письменности, виден ли текст, город или село, число похожих стран,
   качество кадра.
9. **Сохранение:** `auto_checked` / `rejected`, учёт вызовов API в `api_usage`.

### Принципы достоверности
* Правильный ответ всегда берётся из метаданных источника (координаты и страна) или проверенных
  датасетов.
* Детекции CV хранятся как гипотезы (`review_status=unverified`). Публично и в упражнениях как факт
  используются только подтверждённые.
* Редакционные подсказки (номера, знаки, болларды, архитектура) помечены `editorial_draft`.
  Упражнения на их основе получают `needs_review`.
* Публичный API отдаёт только `auto_verified` и `approved`. Правка человеком всегда возвращает
  упражнение на ревью; повторная генерация решения человека не перетирает.

## Текущее наполнение (реальные данные, см. `geolingo stats`)

<!-- STATS:BEGIN -->
_Снимок от 2026-12-13._

* Энциклопедия: **250** стран и территорий (факты проверены по 2 источникам, для 38 стран есть редакционные визуальные подсказки).
* Локации: **1109** реальных фото Mapillary (CC BY-SA 4.0): auto_checked 1091, rejected 18; стран: 37.
  По континентам: Europe 503, Asia 230, South America 209, North America 60, Africa 59, Oceania 30. Максимальная доля одной страны: 2.7 %.
* Автоматические признаки: climate 59, image_quality 1109, road_surface 492, script 474, settlement 1109, terrain 624, vegetation 1109.
* Упражнения: **1375**; публикуемых (`auto_verified`): **1009**; на ревью: 366; отклонено QA: 0.
  По типам: architecture_country 6, bollard_country 1, choose_explanation 24, compare_countries 341, find_clue 72, guess_country 272, guess_region 148, identify_script 310, place_on_map 195, sign_country 6.
* Уроки: draft 2, planned 30, ready 18 (из 50).
<!-- STATS:END -->

(обновляется `python scripts/fill_readme_stats.py`)

## Тесты

```bash
pytest -q                                               # SQLite, офлайн, на выдержках реальных данных
GEOLINGO_TEST_DATABASE_URL=postgresql+psycopg://geolingo:geolingo@localhost/geolingo_test pytest -q
```

## Ограничения, о которых нужно знать
* В среде разработки сетевой доступ к Mapillary, Panoramax, KartaView, Wikimedia и HuggingFace был
  закрыт. Поэтому каталог собран из **1109 уже скачанных фото Mapillary** этого репозитория (37 стран).
  Новые сбалансированные локации появятся после `geolingo harvest` с токеном (или CI-шаблона
  `ci/geolingo-harvest.yml`).
* У фото бандла нет координат: страна известна по области выборки (`country_method=sampling_bbox`).
  Для стран, где точки выборки лежат у границы (например, MX), confidence понижен до 0.75, и такие
  упражнения идут на ревью. `geolingo enrich-mapillary` подтянет точные координаты и регионы.
* Интеграции KartaView и Panoramax написаны по документации, но вживую из этой среды не проверялись
  (сеть закрыта). Разбор ответов покрыт тестами на моках.
* Детекторы боллардов, столбов, номеров и знаков в виде моделей пока не подключены. Эти признаки
  есть в энциклопедии (редакционно); путь к автоматике описан в RESEARCH.md (OWLv2, детекции Mapillary).
