# INMOIT: Next.js standalone + Prisma (MySQL)
FROM node:24-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Solo para compilar: ninguna página consulta la base durante el build
ENV DATABASE_URL=mysql://build:build@localhost:3306/build
RUN npx prisma generate \
 && npm run build \
 && for s in seed seed-si-vacia; do \
      npx esbuild prisma/$s.ts --bundle --platform=node --format=esm --target=node22 --outfile=dist/$s.mjs \
        "--banner:js=import{createRequire}from'module';const require=createRequire(import.meta.url);"; \
    done

# Solo la CLI de Prisma para aplicar migraciones al arrancar
FROM base AS migrar
WORKDIR /migrar
RUN npm init -y >/dev/null && npm i --omit=dev prisma@7.10.1 dotenv@18 >/dev/null

FROM base AS runner
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
COPY --from=build --chown=app:app /app/dist ./dist
COPY --from=migrar /migrar /migrar
COPY prisma/schema.prisma /migrar/prisma/schema.prisma
COPY prisma/migrations /migrar/prisma/migrations
COPY prisma.config.ts /migrar/prisma.config.ts
COPY --chmod=755 docker/arranque.sh /arranque.sh
# Carpeta de fotos subidas desde el panel (volumen en producción)
RUN mkdir -p public/subidas && chown app:app public/subidas
USER app
EXPOSE 3000
CMD ["/arranque.sh"]
