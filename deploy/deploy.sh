#!/usr/bin/env bash
# Заливает собранное приложение на VPS. Фото и photos.json на сервере НЕ трогает.
# Использование: ./deploy/deploy.sh user@IP
set -euo pipefail
HOST="${1:?укажи user@IP}"
DIR=/srv/geotrainer
ssh "$HOST" "mkdir -p $DIR/photos"
rsync -az --delete --exclude photos/ --exclude photos.json dist/ "$HOST:$DIR/"
scp tools/fetch_mapillary.py "$HOST:$DIR/../fetch_mapillary.py"
echo "Готово: файлы в $DIR"
