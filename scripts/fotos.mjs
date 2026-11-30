// Descarga las fotos elegidas, las pasa a WebP y guarda su crédito.
// Uso: node scripts/fotos.mjs <candidatas.json> <carpeta-destino> <ancho> nombre=indice ...
// Añade o actualiza las entradas en prisma/datos/fotos.json.
import sharp from "sharp";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [fichero, destino, ancho, ...pares] = process.argv.slice(2);
const candidatas = JSON.parse(readFileSync(fichero, "utf8"));
const UA = { "User-Agent": "taste-skill-assets/2.0 (+https://github.com/Leonxlnx/taste-skill)", Accept: "image/*" };
const RUTA_CREDITOS = "prisma/datos/fotos.json";
const creditos = existsSync(RUTA_CREDITOS) ? JSON.parse(readFileSync(RUTA_CREDITOS, "utf8")) : {};
mkdirSync(`public/${destino}`, { recursive: true });

const LICENCIAS = { by: "CC BY", "by-sa": "CC BY-SA", cc0: "CC0", pdm: "Dominio público" };

function grandeWiki(url, w) {
  const m = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w)\/([^/]+)$/);
  return m ? `${m[1]}/thumb/${m[2]}/${m[3]}/${w}px-${m[3]}` : url;
}

const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

for (const par of pares) {
  const [nombre, indice] = par.split("=");
  const x = candidatas[Number(indice)];
  const ruta = `/${destino}/${nombre}.webp`;
  const url = x.url.includes("upload.wikimedia.org") ? grandeWiki(x.url, Number(ancho) >= 1900 ? 1920 : 1280) : x.url;
  let r;
  for (let i = 0; i < 5; i++) {
    r = await fetch(url, { headers: UA });
    if (r.status !== 429) break;
    await espera(3000 * (i + 1));
  }
  if (!r.ok) {
    console.error("FALLO", nombre, r.status, url);
    continue;
  }
  const buf = Buffer.from(await r.arrayBuffer());
  await sharp(buf)
    .rotate()
    .resize({ width: Number(ancho), withoutEnlargement: true })
    .webp({ quality: 72 })
    .toFile(`public${ruta}`);
  const lic = `${LICENCIAS[x.license] ?? x.license.toUpperCase()}${x.license_version && x.license !== "pdm" ? " " + x.license_version : ""}`;
  creditos[ruta] = {
    titulo: x.title ?? "",
    autor: x.creator ?? "Autor desconocido",
    licencia: lic,
    licenciaUrl: x.license_url ?? "",
    fuente: x.foreign_landing_url ?? x.url,
    proveedor: x.source ?? x.provider ?? "",
    credito: `«${x.title ?? "Sin título"}», ${x.creator ?? "autor desconocido"}, ${lic}`,
  };
  console.log("ok", ruta);
  await espera(x.url.includes("wikimedia") ? 1500 : 150);
}

const ordenado = Object.fromEntries(Object.entries(creditos).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(RUTA_CREDITOS, JSON.stringify(ordenado, null, 2) + "\n");
