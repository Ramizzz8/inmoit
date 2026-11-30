import { describe, expect, it } from "vitest";
import { estadoOficina } from "@/lib/oficina";
import { desdeMadrid } from "@/lib/zona";

// 1/12/2026 es martes; 5/12/2026, sábado.
describe("estadoOficina", () => {
  it("abierta por la mañana: dice hasta cuándo", () => {
    expect(estadoOficina(desdeMadrid(2026, 12, 1, 11, 0))).toEqual({ abierta: true, texto: "Abierto ahora, hasta las 14:00" });
  });
  it("a mediodía: vuelve por la tarde", () => {
    expect(estadoOficina(desdeMadrid(2026, 12, 1, 15, 0))).toEqual({ abierta: false, texto: "Cerrado ahora · abre hoy a las 16:30" });
  });
  it("por la tarde: hasta las 19:30", () => {
    expect(estadoOficina(desdeMadrid(2026, 12, 1, 19, 29)).texto).toBe("Abierto ahora, hasta las 19:30");
  });
  it("de noche: abre mañana", () => {
    expect(estadoOficina(desdeMadrid(2026, 12, 1, 19, 30)).texto).toBe("Cerrado ahora · abre mañana a las 10:00");
  });
  it("de madrugada: abre hoy", () => {
    expect(estadoOficina(desdeMadrid(2026, 12, 1, 8, 0)).texto).toBe("Cerrado ahora · abre hoy a las 10:00");
  });
  it("viernes por la noche y fin de semana: abre el lunes", () => {
    expect(estadoOficina(desdeMadrid(2026, 12, 4, 20, 0)).texto).toBe("Cerrado ahora · abre el lunes a las 10:00");
    expect(estadoOficina(desdeMadrid(2026, 12, 5, 12, 0)).texto).toBe("Cerrado ahora · abre el lunes a las 10:00");
  });
});
