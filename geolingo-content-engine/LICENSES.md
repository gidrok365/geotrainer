# Лицензии

## Код движка
Код в `geolingo-content-engine/` написан для GeoLingo и принадлежит владельцу репозитория.
Сторонние компоненты подключаются как зависимости, их код не копируется.

## Изображения (контент)

| Источник | Лицензия | Обязанности при показе | Коммерческое использование |
|---|---|---|---|
| Mapillary | CC BY-SA 4.0 | Рядом с фото: автор + «Mapillary, CC BY-SA 4.0» + ссылка (`attribution`, `source_url` в каждом объекте). Изменённые кадры (кроп, блюр) распространяются под CC BY-SA. | да |
| KartaView | CC BY-SA 4.0 | то же | да |
| Panoramax | CC BY-SA 4.0 или Etalab 2.0 (по коллекции, хранится в `license`) | указать автора или производителя | да |
| Wikimedia Commons | только CC0 / Public domain / CC BY / CC BY-SA (остальное отбрасывается при загрузке) | автор + лицензия + ссылка на страницу файла | да |
| Google Street View | — | **не используется** | ToS запрещает хранение |

Каждая локация и каждое упражнение с фото содержат `license`, `attribution` и `source_url`.
Админка (вкладка Licenses & costs) показывает разбивку по лицензиям, записи без атрибуции и
запрещённые лицензии. Массовый импорт отклоняет несвободные лицензии.

Mapillary размывает лица и номера автоматически, но решение не идеально. Для кадров, которые попадают
в упражнения, рекомендуется ручная проверка.

## Данные

| Датасет | Лицензия | Обязанности |
|---|---|---|
| Natural Earth | Public domain | нет |
| REST Countries | MPL-2.0 | при изменении файлов датасета публиковать изменения; ссылка на проект (есть в `sources`) |
| mledoze/countries | ODbL-1.0 | атрибуция; производная **база** распространяется под ODbL (share-alike касается выгрузок фактов, не кода приложения) |
| samayo/country-json | MIT | атрибуция |
| Unicode CLDR | Unicode License v3 | сохранять уведомление об авторских правах |
| OpenStreetMap (план) | ODbL | «© OpenStreetMap contributors» |
| Wikidata (план) | CC0 | нет |

## Библиотеки и модели

| Компонент | Лицензия | Где |
|---|---|---|
| FastAPI, Pydantic, SQLAlchemy, Uvicorn, httpx | MIT / BSD | API |
| psycopg | LGPL-3.0 (используется как библиотека — допустимо) | БД |
| PostGIS | GPL-2.0 (отдельный сервер, код не линкуется) | БД |
| Shapely, GEOS | BSD / LGPL | гео |
| OpenCV | Apache-2.0 | CV |
| ImageHash | BSD-2 | дедупликация |
| RapidOCR + PP-OCR модели | Apache-2.0 | OCR |
| ONNX Runtime | MIT | OCR |
| Tesseract + tessdata | Apache-2.0 | OCR |
| OpenCLIP (опционально) + веса LAION-2B | MIT | zero-shot CV |
| React, Leaflet | MIT / BSD-2 | админка |
| Тайлы OpenStreetMap в админке | ODbL, Tile Usage Policy | только внутренняя админка с малым трафиком; для продакшена использовать свой тайл-сервер или коммерческого провайдера |

## Не используем (несовместимо с коммерцией)
WorldGuessr (PolyForm Noncommercial), StreetCLIP и PIGEON (CC BY-NC), Ultralytics YOLO (AGPL-3.0, без
коммерческой лицензии), тексты Plonk It и GeoHints (авторские; только как материал для исследования).
