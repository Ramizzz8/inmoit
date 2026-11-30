# INMOIT

Web de una agencia inmobiliaria de Valencia: catálogo con filtros, fichas con «pedir visita» sobre la agenda real del agente, tasador al momento que capta vendedores y panel para los agentes.

> INMOIT es una agencia ficticia creada como demostración. Las viviendas, los precios y los agentes no son reales; las fotos son ilustrativas y tienen licencia libre (ver `/creditos`).

## Qué hace

- **Comprar:** catálogo filtrable por barrio, tipo, precio, habitaciones y extras, con los filtros en la URL. Ficha con galería a pantalla completa (teclado y gestos), datos, barrio y viviendas parecidas.
- **Pedir visita:** calendario con los huecos libres del agente (laborables, de 10:00 a 14:00 y de 16:30 a 19:30, hora de Madrid). Si dos personas eligen el mismo hueco a la vez, solo una lo consigue (índice único en la base de datos).
- **Vender:** tasador en tres pasos que calcula el rango con el precio por m² de las viviendas del barrio y guarda al vendedor para que le llame su agente.
- **Formularios seguros:** validación con Zod en el servidor, campo trampa para bots y límite de 5 envíos por hora y por IP (se guarda una huella cifrada, no la IP).

## Tecnología

Next.js 16 (App Router, Server Components y Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Prisma 7 con MySQL/MariaDB · Zod · Vitest · Playwright · Docker.

## Arrancar en local

```bash
cp .env.example .env        # y rellena las URL de MySQL
npm install
npx prisma migrate dev
npm run seed                # 6 barrios, 5 agentes y 22 viviendas de ejemplo
npm run dev
```

## Pruebas

```bash
npm test                    # lógica y base de datos (usa TEST_DATABASE_URL)
npm run e2e                 # recorridos en el navegador
```

## Despliegue

`Dockerfile` genera una imagen `standalone`. Al arrancar, `docker/arranque.sh` aplica las migraciones y siembra los datos si la base está vacía. `scripts/restaurar-demo.sh` deja la demo como nueva cada noche.
