/** Cuota mensual por el sistema francés, redondeada a céntimos. `tipoAnual` en %. */
export function cuotaMensual(capital: number, anos: number, tipoAnual: number): number {
  const n = Math.round(anos * 12);
  if (capital <= 0 || n <= 0) return 0;
  const i = tipoAnual / 100 / 12;
  const cuota = i === 0 ? capital / n : (capital * i) / (1 - Math.pow(1 + i, -n));
  return Math.round(cuota * 100) / 100;
}
