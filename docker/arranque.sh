#!/bin/sh
set -e
# 1. Migraciones  2. Datos de ejemplo si la base está vacía  3. Servidor
cd /migrar && npx prisma migrate deploy
cd /app && node dist/seed-si-vacia.mjs
exec node server.js
