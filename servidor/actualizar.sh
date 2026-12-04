#!/usr/bin/env bash
# Baja `main` de GitHub y, si hay cambios, actualiza colegios-frontend.
# Lo ejecuta colegios-frontend-actualizar.timer cada 2 minutos (como root),
# instalado en /usr/local/sbin/actualizar-colegios-frontend.
#
# Es solo el frontend ya compilado (dist/), que Nginx sirve tal cual:
# no hay que compilar ni reiniciar nada, basta con bajar los archivos.
# Si alguien ha cambiado archivos a mano en el VPS, se para y no pisa nada.
set -euo pipefail

APP=/var/www/colegios-frontend
ESTADO=/var/lib/colegios-frontend
export HOME=/root
export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"

mkdir -p $ESTADO
cd $APP

git fetch --quiet origin main
NUEVO="$(git rev-parse FETCH_HEAD)"
ACTUAL="$(git rev-parse HEAD)"
[[ $NUEVO == "$ACTUAL" ]] && exit 0

if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "NO actualizado: hay archivos cambiados a mano en el VPS:"
  git status --short --untracked-files=no
  echo "Súbelos a GitHub o descártalos antes (pregunta antes de descartar)."
  exit 1
fi

git merge --quiet --ff-only "$NUEVO"
echo "$NUEVO $(date '+%d/%m/%Y %H:%M')" > $ESTADO/publicado
echo "Publicado ${ACTUAL:0:7} -> ${NUEVO:0:7}"
