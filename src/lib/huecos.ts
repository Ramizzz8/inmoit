import { desdeMadrid, enMadrid } from "./zona";

const FRANJAS: [number, number][] = [];
for (let m = 10 * 60; m < 14 * 60; m += 30) FRANJAS.push([Math.floor(m / 60), m % 60]);
for (let m = 16 * 60 + 30; m < 19 * 60 + 30; m += 30) FRANJAS.push([Math.floor(m / 60), m % 60]);

export const MARGEN_MS = 2 * 60 * 60 * 1000;

/** Huecos de 30 min en los próximos `dias` laborables (hora de Madrid), sin los ocupados. */
export function huecosLibres(ocupados: Date[], ahora: Date, dias = 14): Date[] {
  const tomados = new Set(ocupados.map((d) => d.getTime()));
  const desde = ahora.getTime() + MARGEN_MS;
  const hoy = enMadrid(ahora);
  const res: Date[] = [];
  let laborables = 0;
  // Fecha civil de Madrid; el mediodía UTC evita saltos por el cambio de hora.
  const cursor = new Date(Date.UTC(hoy.anio, hoy.mes - 1, hoy.dia, 12));
  while (laborables < dias) {
    const ds = cursor.getUTCDay();
    if (ds !== 0 && ds !== 6) {
      laborables++;
      for (const [h, m] of FRANJAS) {
        const t = desdeMadrid(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, cursor.getUTCDate(), h, m);
        if (t.getTime() >= desde && !tomados.has(t.getTime())) res.push(t);
      }
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return res;
}

/** ¿Es `d` el inicio de una franja válida? Para validar en el servidor. */
export function esFranjaValida(d: Date): boolean {
  if (Number.isNaN(d.getTime())) return false;
  const m = enMadrid(d);
  if (m.diaSemana === 0 || m.diaSemana === 6) return false;
  if (d.getUTCSeconds() !== 0 || d.getUTCMilliseconds() !== 0) return false;
  return FRANJAS.some(([h, mi]) => h === m.hora && mi === m.minuto);
}
