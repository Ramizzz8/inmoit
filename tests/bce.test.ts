import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { EURIBOR_RESPALDO, leerCsvBce, olvidarEuribor, ultimoEuribor } from "@/lib/bce";
import { prisma } from "@/lib/db";

const CSV = [
  "KEY,FREQ,REF_AREA,CURRENCY,PROVIDER_FM,INSTRUMENT_FM,PROVIDER_FM_ID,DATA_TYPE_FM,TIME_PERIOD,OBS_VALUE,OBS_STATUS",
  "FM.M.U2.EUR.RT.MM.EURIBOR1YD_.HSTA,M,U2,EUR,RT,MM,EURIBOR1YD_,HSTA,2026-09,2.312,A",
  "FM.M.U2.EUR.RT.MM.EURIBOR1YD_.HSTA,M,U2,EUR,RT,MM,EURIBOR1YD_,HSTA,2026-10,2.284,A",
].join("\n");

const ok = async () => CSV;
const falla = async (): Promise<string> => {
  throw new Error("sin red");
};

describe("Euríbor del BCE", () => {
  beforeEach(async () => {
    olvidarEuribor();
    await prisma.euribor.deleteMany();
  });
  afterAll(async () => {
    await prisma.euribor.deleteMany();
    await prisma.$disconnect();
  });

  it("lee la última observación del CSV", () => {
    expect(leerCsvBce(CSV)).toEqual({ periodo: new Date("2026-10-01T00:00:00Z"), valor: 2.284 });
    expect(leerCsvBce("basura")).toBeNull();
  });

  it("devuelve el último valor del BCE y lo guarda", async () => {
    const e = await ultimoEuribor({ traer: ok });
    expect(e).toMatchObject({ valor: 2.284, fuente: "bce" });
    const guardado = await prisma.euribor.findFirst({ orderBy: { periodo: "desc" } });
    expect(Number(guardado?.valor)).toBe(2.284);
  });

  it("si el BCE falla, usa el último guardado", async () => {
    await prisma.euribor.create({ data: { periodo: new Date("2026-08-01T00:00:00Z"), valor: 2.4 } });
    const e = await ultimoEuribor({ traer: falla });
    expect(e).toMatchObject({ valor: 2.4, fuente: "guardado" });
  });

  it("sin BCE ni guardado, usa el 3,0 % de respaldo", async () => {
    const e = await ultimoEuribor({ traer: falla });
    expect(e).toEqual({ valor: EURIBOR_RESPALDO, periodo: null, fuente: "respaldo" });
    expect(EURIBOR_RESPALDO).toBe(3);
  });

  it("no vuelve a preguntar al BCE en el mismo día", async () => {
    let llamadas = 0;
    const contar = async () => {
      llamadas++;
      return CSV;
    };
    const ahora = new Date("2026-12-01T09:00:00Z");
    await ultimoEuribor({ traer: contar, ahora });
    await ultimoEuribor({ traer: contar, ahora: new Date("2026-12-01T20:00:00Z") });
    expect(llamadas).toBe(1);
    await ultimoEuribor({ traer: contar, ahora: new Date("2026-12-02T10:00:00Z") });
    expect(llamadas).toBe(2);
  });

  it("si el BCE no responde, no vuelve a esperarle durante una hora", async () => {
    let llamadas = 0;
    const caida = async (): Promise<string> => {
      llamadas++;
      throw new Error("sin red");
    };
    const ahora = new Date("2026-12-01T09:00:00Z");
    await Promise.all([ultimoEuribor({ traer: caida, ahora }), ultimoEuribor({ traer: caida, ahora })]);
    await ultimoEuribor({ traer: caida, ahora: new Date("2026-12-01T09:40:00Z") });
    expect(llamadas).toBe(1);
    await ultimoEuribor({ traer: caida, ahora: new Date("2026-12-01T10:05:00Z") });
    expect(llamadas).toBe(2);
  });
});
