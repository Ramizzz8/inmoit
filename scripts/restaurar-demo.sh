#!/bin/sh
# Restauración nocturna de la demo: borra lo que hayan escrito los visitantes y vuelve a sembrar.
# En el VPS (cron 04:15):  docker compose -f /opt/portafolio/docker-compose.yml exec -T inmoit node dist/seed.mjs
set -e
cd "$(dirname "$0")/.."
node dist/seed.mjs
rm -rf public/subidas/* 2>/dev/null || true
