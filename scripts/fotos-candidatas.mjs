// Busca fotos con licencia libre en Openverse y crea hojas de contacto para elegir.
// Uso: node scripts/fotos-candidatas.mjs <carpeta-salida> "consulta|grupo" ...
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

import { readFileSync } from "node:fs";
let [salida, ...consultas] = process.argv.slice(2);
const soloHojas = salida === "--hojas";
if (soloHojas) salida = consultas.shift();
mkdirSync(salida, { recursive: true });
const UA = { "User-Agent": "taste-skill-assets/2.0 (+https://github.com/Leonxlnx/taste-skill)", Accept: "image/*" };
export function miniWiki(url, ancho) {
  const m = url.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w)\/([^/]+)$/);
  return m ? `${m[1]}/thumb/${m[2]}/${m[3]}/${ancho}px-${m[3]}` : url;
}
const LIC = "cc0,pdm,by,by-sa";
const vistos = new Set();
const todas = [];

for (const c of soloHojas ? [] : consultas) {
  const [q, grupo, extra = ""] = c.split("|");
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=${LIC}&page_size=20&mature=false${extra}`;
  const r = await fetch(url, { headers: { "User-Agent": "inmoit-fotos/1.0" } });
  if (!r.ok) {
    console.error("fallo", q, r.status);
    continue;
  }
  const j = await r.json();
  const buenas = j.results.filter(
    (x) => (x.width ?? 0) >= 1200 && (x.width ?? 0) > (x.height ?? 0) && !vistos.has(x.id),
  );
  for (const x of buenas) vistos.add(x.id);
  console.log(q, j.result_count, "→", buenas.length);
  for (const x of buenas.slice(0, 24)) todas.push({ grupo, q, ...x });
}

if (soloHojas) todas.push(...JSON.parse(readFileSync(`${salida}/candidatas.json`, "utf8")));
else writeFileSync(`${salida}/candidatas.json`, JSON.stringify(todas, null, 1));

// Hojas de contacto: 6 columnas, miniaturas de 300x200 con número.
const porHoja = 36;
for (let h = 0; h * porHoja < todas.length; h++) {
  const trozo = todas.slice(h * porHoja, (h + 1) * porHoja);
  const piezas = [];
  for (let i = 0; i < trozo.length; i++) {
    const x = trozo[i];
    let buf;
    try {
      let r;
      if (x.url.includes("upload.wikimedia.org")) {
        for (let intento = 0; intento < 4; intento++) {
          await new Promise((ok) => setTimeout(ok, intento ? 4000 * intento : 700));
          r = await fetch(miniWiki(x.url, 330), { headers: UA });
          if (r.status !== 429) break;
        }
      } else {
        r = await fetch(x.thumbnail, { headers: UA });
        if (!r.ok) r = await fetch(x.url, { headers: UA });
      }
      if (!r.ok) throw new Error(String(r.status));
      buf = await sharp(Buffer.from(await r.arrayBuffer())).resize(300, 200, { fit: "cover" }).toBuffer();
    } catch (e) {
      console.error("sin miniatura", h * porHoja + i, e.message);
      buf = await sharp({ create: { width: 300, height: 200, channels: 3, background: "#888" } }).png().toBuffer();
    }
    const n = h * porHoja + i;
    const etiqueta = Buffer.from(
      `<svg width="300" height="200"><rect width="70" height="26" fill="black"/><text x="6" y="19" font-size="18" fill="white" font-family="Arial">${n}</text></svg>`,
    );
    const pieza = await sharp(buf).composite([{ input: etiqueta, top: 0, left: 0 }]).toBuffer();
    piezas.push({ input: pieza, left: (i % 6) * 305, top: Math.floor(i / 6) * 205 });
  }
  await sharp({ create: { width: 6 * 305, height: Math.ceil(trozo.length / 6) * 205, channels: 3, background: "#fff" } })
    .composite(piezas)
    .jpeg({ quality: 70 })
    .toFile(`${salida}/hoja-${h}.jpg`);
}
console.log("total", todas.length);
