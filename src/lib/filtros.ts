export const TIPOS = ["PISO", "ATICO", "DUPLEX", "CASA", "ESTUDIO"] as const;
export const ORDENES = ["novedad", "precio_asc", "precio_desc", "m2"] as const;
export type Tipo = (typeof TIPOS)[number];
export type Orden = (typeof ORDENES)[number];

export type Filtros = {
  barrio?: string;
  tipo?: Tipo;
  precioMin?: number;
  precioMax?: number;
  habitaciones?: number;
  metrosMin?: number;
  terraza?: true;
  ascensor?: true;
  garaje?: true;
  vendidas?: true;
  orden?: Orden;
};

type Sp = Record<string, string | string[] | undefined>;

const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function entero(v: string | string[] | undefined, max = 100_000_000): number | undefined {
  const s = uno(v)?.trim();
  if (!s || !/^\d{1,9}$/.test(s)) return undefined;
  const n = Number(s);
  return n > 0 && n <= max ? n : undefined;
}

const si = (v: string | string[] | undefined) => ["1", "true", "si", "on"].includes(uno(v) ?? "");

export function parseFiltros(sp: Sp, barrios: string[]): Filtros {
  const f: Filtros = {};
  const barrio = uno(sp.barrio);
  if (barrio && barrios.includes(barrio)) f.barrio = barrio;
  const tipo = uno(sp.tipo)?.toUpperCase();
  if (tipo && (TIPOS as readonly string[]).includes(tipo)) f.tipo = tipo as Tipo;
  let min = entero(sp.precio_min);
  let max = entero(sp.precio_max);
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
  if (min !== undefined) f.precioMin = min;
  if (max !== undefined) f.precioMax = max;
  const hab = entero(sp.habitaciones, 20);
  if (hab !== undefined) f.habitaciones = hab;
  const m2 = entero(sp.metros_min, 2000);
  if (m2 !== undefined) f.metrosMin = m2;
  for (const k of ["terraza", "ascensor", "garaje", "vendidas"] as const) {
    if (si(sp[k])) f[k] = true;
  }
  const orden = uno(sp.orden);
  if (orden && (ORDENES as readonly string[]).includes(orden)) f.orden = orden as Orden;
  return f;
}

/** Vuelve a construir la query string (enlaces y «quitar filtro»). */
export function aQuery(f: Filtros): string {
  const p = new URLSearchParams();
  if (f.barrio) p.set("barrio", f.barrio);
  if (f.tipo) p.set("tipo", f.tipo);
  if (f.precioMin) p.set("precio_min", String(f.precioMin));
  if (f.precioMax) p.set("precio_max", String(f.precioMax));
  if (f.habitaciones) p.set("habitaciones", String(f.habitaciones));
  if (f.metrosMin) p.set("metros_min", String(f.metrosMin));
  if (f.terraza) p.set("terraza", "1");
  if (f.ascensor) p.set("ascensor", "1");
  if (f.garaje) p.set("garaje", "1");
  if (f.vendidas) p.set("vendidas", "1");
  if (f.orden && f.orden !== "novedad") p.set("orden", f.orden);
  const s = p.toString();
  return s ? `?${s}` : "";
}
