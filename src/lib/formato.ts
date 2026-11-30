import { enMadrid, ZONA } from "./zona";

const miles = (s: string) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** 285000 → «285.000 €», con espacio duro antes del símbolo. */
export function euros(n: number): string {
  return `${n < 0 ? "-" : ""}${miles(String(Math.round(Math.abs(n))))} €`;
}

export function eurosCentimos(n: number): string {
  const [e, c] = Math.abs(n).toFixed(2).split(".");
  return `${n < 0 ? "-" : ""}${miles(e)},${c} €`;
}

export const numero = (n: number) => miles(String(Math.round(n)));

const dos = (n: number) => String(n).padStart(2, "0");

export function fecha(d: Date): string {
  const m = enMadrid(d);
  return `${dos(m.dia)}/${dos(m.mes)}/${m.anio}`;
}

export function hora(d: Date): string {
  const m = enMadrid(d);
  return `${dos(m.hora)}:${dos(m.minuto)}`;
}

export function diaLargo(d: Date): string {
  return new Intl.DateTimeFormat("es-ES", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long" }).format(d);
}
