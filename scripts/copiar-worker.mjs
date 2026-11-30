// MapLibre carga su worker desde un archivo aparte que Turbopack no publica:
// lo copiamos a public/ antes de arrancar o compilar.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/vendor/maplibre-gl-worker.mjs");
