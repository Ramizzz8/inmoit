export const ZONA = "Europe/Madrid";

const partes = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  weekday: "short",
});

export type HoraMadrid = { anio: number; mes: number; dia: number; hora: number; minuto: number; diaSemana: number };

const SEMANA: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function enMadrid(d: Date): HoraMadrid {
  const p = Object.fromEntries(partes.formatToParts(d).map((x) => [x.type, x.value]));
  return {
    anio: Number(p.year),
    mes: Number(p.month),
    dia: Number(p.day),
    hora: Number(p.hour),
    minuto: Number(p.minute),
    diaSemana: SEMANA[p.weekday],
  };
}

/** Instante UTC que corresponde a una hora de pared en Madrid. */
export function desdeMadrid(anio: number, mes: number, dia: number, hora: number, minuto: number): Date {
  const supuesto = Date.UTC(anio, mes - 1, dia, hora, minuto);
  const m = enMadrid(new Date(supuesto));
  const comoUtc = Date.UTC(m.anio, m.mes - 1, m.dia, m.hora, m.minuto);
  return new Date(supuesto - (comoUtc - supuesto));
}
