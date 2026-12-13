# Bollard: Geo Clue Trainer — тренажёр для GeoGuessr (тестовая PWA)

4 режима × 5 уровней: письменность на вывесках, окончания названий, солнце и тени, реальные фото Mapillary.
Плюс справочник номеров. Уровни 4–5, работа над ошибками и шпаргалки к сложным уровням — «премиум» (в тесте открывается бесплатно кнопкой).
Интерфейс RU/EN. Вес приложения ~35 КБ (gzip), после первого запуска работает офлайн.

## Деплой на VPS (Caddy)

1. Залей папку `dist/` на сервер в `/srv/geotrainer`:
   `rsync -az dist/ user@IP:/srv/geotrainer/`  (или `./deploy/deploy.sh user@IP`)
2. Добавь блок из `deploy/Caddyfile` в свой Caddyfile, замени домен.
   Без домена: `geo.<IP-через-дефисы>.sslip.io` — бесплатно, HTTPS выдаст сам Caddy.
   HTTPS обязателен, иначе Android не даст «установить» приложение.
   Если Caddy в Docker — примонтируй папку: `-v /srv/geotrainer:/srv/geotrainer:ro`.
3. `caddy reload` (или `docker exec caddy caddy reload --config /etc/caddy/Caddyfile`).

## Фото улиц (Mapillary, бесплатно)

1. Зарегистрируйся на mapillary.com → https://www.mapillary.com/dashboard/developers → Register application → скопируй **Client Token** (`MLY|...`).
2. На VPS (нужен только Python 3):
   `python3 fetch_mapillary.py --token 'MLY|...' --out /srv/geotrainer --per-country 30`
   Скачает ~1100 фото (~150 МБ) в `/srv/geotrainer/photos/` и создаст `photos.json`.
   Повторный запуск докачивает. Только часть стран: `--countries JP,BR,PL`.
3. Фото — CC BY-SA 4.0, автор подписан на каждом фото в приложении.

## Как другу установить

Открыть ссылку в Chrome на Android → меню ⋮ → «Установить приложение» / «Добавить на главный экран».
Обновления приходят сами при следующем запуске.

## Разработка

`npm install` → `npm run dev` / `npx vite build` (результат в `dist/`).
Контент: `src/modes/*Data.ts`, `src/facts.ts`. Точки для фото: `POINTS` в `tools/fetch_mapillary.py`.

## Разделы (v2)

- **Столбики, Номера (размытые), Гидранты** — викторины на схемах, которые рисует само приложение (`src/objects.ts`, `src/drawings.tsx`, `src/modes/objectModes.ts`).
- **Энциклопедия** — `src/encyclopedia.ts`: статьи (стратегия, сторона движения, солнце, машина Google и камеры, разметка, знаки, природа) + разделы, собранные из данных викторин, поиск и карточки стран.
- **Премиум** заложен, но в тестовой версии кнопка «Открыть всё сейчас» бесплатно открывает премиум и все уровни (`unlockEverything` в `src/store.ts`).
