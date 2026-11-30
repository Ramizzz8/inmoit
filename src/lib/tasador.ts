export type Estado = "A_REFORMAR" | "BUEN_ESTADO" | "REFORMADO" | "A_ESTRENAR";

export const COEF_ESTADO: Record<Estado, number> = {
  A_REFORMAR: 0.82,
  BUEN_ESTADO: 1,
  REFORMADO: 1.1,
  A_ESTRENAR: 1.18,
};

export type DatosTasacion = {
  metros: number;
  estado: Estado;
  planta: number;
  ascensor: boolean;
  terraza: boolean;
  garaje: boolean;
};

export type Tasacion = { minimo: number; central: number; maximo: number };

const mil = (n: number) => Math.round(n / 1000) * 1000;

export function precioM2Barrio(viviendas: { precio: number; metros: number }[], ref: number): number {
  const validas = viviendas.filter((v) => v.metros > 0);
  if (validas.length < 3) return ref;
  const media = validas.reduce((s, v) => s + v.precio / v.metros, 0) / validas.length;
  return Math.round(media);
}

/** Pasos del cálculo, para enseñarlos en el tasador. */
export function factores(e: DatosTasacion): { etiqueta: string; factor: number }[] {
  const f: { etiqueta: string; factor: number }[] = [{ etiqueta: "Estado", factor: COEF_ESTADO[e.estado] }];
  if (e.planta >= 3) {
    f.push({
      etiqueta: e.ascensor ? "Planta alta con ascensor" : "Planta alta sin ascensor",
      factor: e.ascensor ? 1.04 : 0.92,
    });
  }
  if (e.terraza) f.push({ etiqueta: "Terraza", factor: 1.05 });
  if (e.garaje) f.push({ etiqueta: "Garaje", factor: 1.04 });
  return f;
}

export function tasar(e: DatosTasacion, precioM2: number): Tasacion {
  if (!Number.isFinite(e.metros) || e.metros < 15 || e.metros > 1000) {
    throw new RangeError("Los metros deben estar entre 15 y 1.000");
  }
  if (!(e.estado in COEF_ESTADO)) throw new RangeError("Estado desconocido");
  const valor = factores(e).reduce((v, f) => v * f.factor, e.metros * precioM2);
  return { minimo: mil(valor * 0.94), central: mil(valor), maximo: mil(valor * 1.06) };
}
