import { prisma } from "@/lib/db";

/** Euríbor a 12 meses, media mensual (serie oficial del BCE). */
export const URL_BCE =
  "https://data-api.ecb.europa.eu/service/data/FM/M.U2.EUR.RT.MM.EURIBOR1YD_.HSTA?lastNObservations=1&format=csvdata";

/** Tipo de respaldo si no hay datos del BCE ni guardados. */
export const EURIBOR_RESPALDO = 3.0;

export type Euribor = {
  valor: number;
  periodo: Date | null;
  fuente: "bce" | "guardado" | "respaldo";
};

/** Lee el CSV del BCE y devuelve la última observación. */
export function leerCsvBce(
  csv: string,
): { periodo: Date; valor: number } | null {
  const filas = csv
    .trim()
    .split(/\r?\n/)
    .map((f) => f.split(","));
  if (filas.length < 2) return null;
  const iPeriodo = filas[0].indexOf("TIME_PERIOD");
  const iValor = filas[0].indexOf("OBS_VALUE");
  if (iPeriodo < 0 || iValor < 0) return null;
  const ultima = filas.at(-1)!;
  const m = /^(\d{4})-(\d{2})$/.exec(ultima[iPeriodo] ?? "");
  const valor = Number(ultima[iValor]);
  if (!m || !Number.isFinite(valor)) return null;
  return {
    periodo: new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1)),
    valor: Math.round(valor * 1000) / 1000,
  };
}

async function traerBce(url: string): Promise<string> {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(4000),
    headers: { Accept: "text/csv" },
  });
  if (!r.ok) throw new Error(`BCE ${r.status}`);
  return r.text();
}

// Una consulta al BCE por día y proceso; si falla, no se vuelve a esperar al BCE en una hora.
// Las peticiones simultáneas comparten la misma consulta.
const UNA_HORA = 60 * 60 * 1000;
let enMemoria: { dia: string; hasta: number; dato: Euribor } | null = null;
let enCurso: Promise<Euribor> | null = null;
export function olvidarEuribor() {
  enMemoria = null;
  enCurso = null;
}

export async function ultimoEuribor(
  opciones: { traer?: (url: string) => Promise<string>; ahora?: Date } = {},
): Promise<Euribor> {
  const { traer = traerBce, ahora = new Date() } = opciones;
  const dia = ahora.toISOString().slice(0, 10);
  if (enMemoria && enMemoria.dia === dia && ahora.getTime() < enMemoria.hasta)
    return enMemoria.dato;
  enCurso ??= consultar(traer).finally(() => {
    enCurso = null;
  });
  const dato = await enCurso;
  enMemoria = {
    dia,
    hasta: dato.fuente === "bce" ? Infinity : ahora.getTime() + UNA_HORA,
    dato,
  };
  return dato;
}

async function consultar(
  traer: (url: string) => Promise<string>,
): Promise<Euribor> {
  try {
    const leido = leerCsvBce(await traer(URL_BCE));
    if (leido) {
      await prisma.euribor.upsert({
        where: { periodo: leido.periodo },
        update: { valor: leido.valor },
        create: { periodo: leido.periodo, valor: leido.valor },
      });
      return { ...leido, fuente: "bce" };
    }
  } catch {
    // Sin red o el BCE no responde: seguimos con lo guardado.
  }

  try {
    const guardado = await prisma.euribor.findFirst({
      orderBy: { periodo: "desc" },
    });
    if (guardado)
      return {
        valor: Number(guardado.valor),
        periodo: guardado.periodo,
        fuente: "guardado",
      };
  } catch {
    // Sin base de datos: respaldo.
  }
  return { valor: EURIBOR_RESPALDO, periodo: null, fuente: "respaldo" };
}
