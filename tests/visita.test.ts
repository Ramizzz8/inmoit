import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { huecosLibres } from "@/lib/huecos";
import { registrarVisita } from "@/lib/visitas";
import { sembrar, vaciar } from "../prisma/sembrar";

// Lunes 1/12/2026 08:00 en Madrid
const ahora = new Date("2026-12-01T07:00:00Z");
const hueco = huecosLibres([], ahora)[0];
let n = 0;
const ip = () => `10.0.0.${++n}`;

function datos(extra: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    vivienda: "atico-con-terraza-en-calle-sueca",
    inicio: hueco.toISOString(),
    nombre: "Ana Martí",
    telefono: "+34 611 22 33 44",
    email: "ana@example.com",
    mensaje: "Me interesa la terraza",
    privacidad: "on",
    empresa: "",
    ...extra,
  };
  for (const [k, v] of Object.entries(base)) f.set(k, v);
  return f;
}

describe("registrarVisita", () => {
  beforeAll(() => sembrar(prisma), 60_000);
  beforeEach(async () => {
    await prisma.visita.deleteMany();
    await prisma.envio.deleteMany();
  });
  afterAll(() => vaciar(prisma));

  it("crea una visita NUEVA para el agente de la vivienda", async () => {
    const r = await registrarVisita(datos(), { ip: ip(), ahora });
    expect(r.ok).toBe(true);
    const v = await prisma.visita.findFirstOrThrow({ include: { vivienda: true } });
    expect(v.estado).toBe("NUEVA");
    expect(v.agenteId).toBe(v.vivienda.agenteId);
    expect(v.inicio.getTime()).toBe(hueco.getTime());
  });

  it("rechaza un hueco que no está en el calendario", async () => {
    const r = await registrarVisita(datos({ inicio: "2026-12-05T10:00:00.000Z" }), { ip: ip(), ahora });
    expect(r.ok).toBe(false);
    expect(r.errores?.inicio).toBeDefined();
  });

  it("dos peticiones a la vez al mismo hueco: solo se guarda una", async () => {
    const [a, b] = await Promise.all([
      registrarVisita(datos(), { ip: ip(), ahora }),
      registrarVisita(datos({ nombre: "Otro" }), { ip: ip(), ahora }),
    ]);
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    const fallida = a.ok ? b : a;
    expect(fallida.errores?.inicio).toMatch(/ya no está libre/);
    expect(await prisma.visita.count()).toBe(1);
  });

  it("errores por campo", async () => {
    const r = await registrarVisita(
      datos({ email: "ana@", telefono: "", mensaje: "x".repeat(1001), privacidad: "" }),
      { ip: ip(), ahora },
    );
    expect(r.ok).toBe(false);
    expect(Object.keys(r.errores ?? {}).sort()).toEqual(["email", "mensaje", "privacidad", "telefono"]);
    expect(await prisma.visita.count()).toBe(0);
  });

  it("campo trampa relleno: responde ok y no guarda", async () => {
    const r = await registrarVisita(datos({ empresa: "Bots S.L." }), { ip: ip(), ahora });
    expect(r.ok).toBe(true);
    expect(await prisma.visita.count()).toBe(0);
  });

  it("el sexto envío en una hora desde la misma IP se bloquea", async () => {
    const misma = "10.9.9.9";
    const huecos = huecosLibres([], ahora);
    for (let i = 0; i < 5; i++) {
      const r = await registrarVisita(datos({ inicio: huecos[i].toISOString() }), { ip: misma, ahora });
      expect(r.ok).toBe(true);
    }
    const r = await registrarVisita(datos({ inicio: huecos[6].toISOString() }), { ip: misma, ahora });
    expect(r.ok).toBe(false);
    expect(r.mensaje).toMatch(/demasiad/i);
  });

  it("no se puede pedir visita a una vivienda vendida", async () => {
    const r = await registrarVisita(datos({ vivienda: "estudio-junto-al-mercado-de-ruzafa" }), { ip: ip(), ahora });
    expect(r.ok).toBe(false);
    expect(r.mensaje).toMatch(/vendida/);
  });

  it("los intentos con errores no gastan el límite de la hora", async () => {
    const misma = "10.9.9.9";
    for (let k = 0; k < 6; k++) {
      const r = await registrarVisita(datos({ email: "mal" }), { ip: misma, ahora });
      expect(r.errores?.email).toBeTruthy();
    }
    const bien = await registrarVisita(datos(), { ip: misma, ahora });
    expect(bien.ok).toBe(true);
  });
});
