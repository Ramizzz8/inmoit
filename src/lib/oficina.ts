import { enMadrid } from "./zona";

// Horario de la oficina, en minutos desde medianoche (hora de Madrid), de lunes a viernes.
const TRAMOS = [
  [10 * 60, 14 * 60],
  [16 * 60 + 30, 19 * 60 + 30],
] as const;

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export type EstadoOficina = { abierta: boolean; texto: string };

export function estadoOficina(ahora: Date): EstadoOficina {
  const t = enMadrid(ahora);
  const min = t.hora * 60 + t.minuto;
  const laborable = t.diaSemana >= 1 && t.diaSemana <= 5;

  if (laborable) {
    const abierto = TRAMOS.find(([a, c]) => min >= a && min < c);
    if (abierto) return { abierta: true, texto: `Abierto ahora, hasta las ${hhmm(abierto[1])}` };
    const siguiente = TRAMOS.find(([a]) => min < a);
    if (siguiente) return { abierta: false, texto: `Cerrado ahora · abre hoy a las ${hhmm(siguiente[0])}` };
  }
  // Pasado el último tramo, o fin de semana: el próximo día laborable.
  const manana = laborable && t.diaSemana < 5;
  return { abierta: false, texto: `Cerrado ahora · abre ${manana ? "mañana" : "el lunes"} a las ${hhmm(TRAMOS[0][0])}` };
}
