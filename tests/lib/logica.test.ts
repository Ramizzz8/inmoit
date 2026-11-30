import { describe, expect, it } from "vitest";
import { tasar, precioM2Barrio } from "@/lib/tasador";
import { huecosLibres } from "@/lib/huecos";
import { cuotaMensual } from "@/lib/hipoteca";
import { parseFiltros } from "@/lib/filtros";
import { euros, fecha } from "@/lib/formato";

const base = { metros: 80, estado: "BUEN_ESTADO" as const, planta: 2, ascensor: true, terraza: false, garaje: false };

describe("tasar", () => {
  it("aplica el precio del barrio y el rango ±6 %", () => {
    expect(tasar(base, 3000)).toEqual({ minimo: 226000, central: 240000, maximo: 254000 });
  });
  it("reformado con terraza", () => {
    expect(tasar({ ...base, estado: "REFORMADO", terraza: true }, 3000).central).toBe(277000);
  });
  it("planta alta sin ascensor baja el precio", () => {
    expect(tasar({ ...base, planta: 4, ascensor: false }, 3000).central).toBe(221000);
  });
  it("rechaza metros absurdos", () => {
    expect(() => tasar({ ...base, metros: 0 }, 3000)).toThrow();
    expect(() => tasar({ ...base, metros: 5000 }, 3000)).toThrow();
  });
});

describe("precioM2Barrio", () => {
  it("usa la referencia con menos de 3 viviendas", () => {
    expect(precioM2Barrio([{ precio: 300000, metros: 100 }], 2800)).toBe(2800);
  });
  it("media con 3 o más", () => {
    const v = { precio: 300000, metros: 100 };
    expect(precioM2Barrio([v, v, v], 2800)).toBe(3000);
  });
});

// Lunes 1/12/2026 08:00 en Madrid = 07:00 UTC (invierno, UTC+1)
const lunes8 = new Date("2026-12-01T07:00:00Z");

describe("huecosLibres", () => {
  it("empieza el lunes a las 10:00 y solo laborables", () => {
    const h = huecosLibres([], lunes8);
    expect(h[0].toISOString()).toBe("2026-12-01T09:00:00.000Z");
    expect(h.length).toBe(14 * 14);
    const finde = h.filter((d) => {
      const dia = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", weekday: "short" }).format(d);
      return dia === "Sat" || dia === "Sun";
    });
    expect(finde).toHaveLength(0);
  });
  it("quita los ocupados", () => {
    const ocupado = new Date("2026-12-01T09:00:00Z");
    const h = huecosLibres([ocupado], lunes8);
    expect(h.some((d) => d.getTime() === ocupado.getTime())).toBe(false);
    expect(h[0].toISOString()).toBe("2026-12-01T09:30:00.000Z");
  });
  it("deja 2 horas de margen", () => {
    const h = huecosLibres([], new Date("2026-12-01T12:30:00Z")); // 13:30 Madrid
    expect(h[0].toISOString()).toBe("2026-12-01T15:30:00.000Z"); // 16:30 Madrid
  });
  it("respeta el horario de verano", () => {
    const h = huecosLibres([], new Date("2026-06-01T06:00:00Z")); // lunes 08:00 Madrid (UTC+2)
    expect(h[0].toISOString()).toBe("2026-06-01T08:00:00.000Z");
  });
});

describe("cuotaMensual", () => {
  it("sistema francés", () => expect(cuotaMensual(200000, 30, 3)).toBe(843.21));
  it("tipo cero", () => expect(cuotaMensual(120000, 10, 0)).toBe(1000));
});

describe("parseFiltros", () => {
  it("ignora lo inválido e intercambia min/max", () => {
    expect(
      parseFiltros({ precio_min: "400000", precio_max: "200000", barrio: "marte", habitaciones: "abc" }, ["ruzafa"]),
    ).toEqual({ precioMin: 200000, precioMax: 400000 });
  });
  it("acepta valores válidos", () => {
    expect(
      parseFiltros({ barrio: "ruzafa", tipo: "ATICO", terraza: "1", orden: "precio_asc", precio_max: "abc" }, ["ruzafa"]),
    ).toEqual({ barrio: "ruzafa", tipo: "ATICO", terraza: true, orden: "precio_asc" });
  });
  it("arrays y orden desconocido", () => {
    expect(parseFiltros({ barrio: ["ruzafa", "x"], orden: "raro", metros_min: "-5" }, ["ruzafa"])).toEqual({ barrio: "ruzafa" });
  });
});

describe("formato", () => {
  it("euros", () => {
    expect(euros(285000)).toBe("285.000 €");
    expect(euros(1500)).toBe("1.500 €");
  });
  it("fecha en Madrid", () => expect(fecha(new Date("2026-03-04T23:30:00Z"))).toBe("05/03/2026"));
});
