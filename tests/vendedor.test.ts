import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { precioM2Barrio, tasar } from "@/lib/tasador";
import { registrarVendedor, tasarCasa } from "@/lib/vendedores";
import { sembrar, vaciar } from "../prisma/sembrar";

const casa = { barrio: "ruzafa", metros: 80, estado: "BUEN_ESTADO", planta: 2, ascensor: true, terraza: false, garaje: false } as const;
let n = 0;
const ip = () => `10.1.0.${++n}`;

function datos(extra: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    barrio: "ruzafa",
    metros: "80",
    estado: "BUEN_ESTADO",
    planta: "2",
    ascensor: "1",
    nombre: "Joan Puig",
    telefono: "622 33 44 55",
    email: "joan@example.com",
    franja: "tarde",
    privacidad: "on",
    empresa: "",
    ...extra,
  };
  for (const [k, v] of Object.entries(base)) f.set(k, v);
  return f;
}

describe("tasarCasa", () => {
  beforeAll(() => sembrar(prisma), 60_000);
  beforeEach(async () => {
    await prisma.vendedor.deleteMany();
    await prisma.envio.deleteMany();
  });
  afterAll(async () => {
    await prisma.barrio.deleteMany({ where: { slug: "vacio" } });
    await vaciar(prisma);
  });

  it("usa el precio por m² de las viviendas del barrio, vendidas incluidas", async () => {
    const vs = await prisma.vivienda.findMany({ where: { barrio: { slug: "ruzafa" } } });
    expect(vs).toHaveLength(4);
    const m2 = precioM2Barrio(vs, 3600);
    const r = await tasarCasa(casa);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.precioM2).toBe(m2);
      expect(r.rango).toEqual(tasar(casa, m2));
    }
  });

  it("con menos de 3 viviendas usa la referencia del barrio", async () => {
    const lucia = await prisma.agente.findFirstOrThrow();
    await prisma.barrio.create({
      data: { slug: "vacio", nombre: "Vacío", texto: "", lat: 0, lng: 0, zoom: 14, precioM2Ref: 2000, foto: "", fotoCredito: "", agenteId: lucia.id },
    });
    const r = await tasarCasa({ ...casa, barrio: "vacio" });
    expect(r.ok && r.precioM2).toBe(2000);
  });

  it("valida metros y barrio", async () => {
    const a = await tasarCasa({ ...casa, metros: 5000 });
    expect(a.ok).toBe(false);
    const b = await tasarCasa({ ...casa, barrio: "marte" });
    expect(b.ok).toBe(false);
  });

  it("registrarVendedor guarda un vendedor NUEVO con la tasación calculada en el servidor", async () => {
    const r = await registrarVendedor(datos(), { ip: ip() });
    expect(r.ok).toBe(true);
    const v = await prisma.vendedor.findFirstOrThrow();
    const t = await tasarCasa(casa);
    expect(v.estado).toBe("NUEVO");
    expect(t.ok && [v.minimo, v.maximo]).toEqual(t.ok && [t.rango.minimo, t.rango.maximo]);
    expect((v.tasacion as { metros: number }).metros).toBe(80);
    expect(v.franja).toBe("tarde");
  });

  it("errores por campo, trampa y límite", async () => {
    const mal = await registrarVendedor(datos({ email: "x", telefono: "", franja: "noche" }), { ip: ip() });
    expect(Object.keys(mal.errores ?? {}).sort()).toEqual(["email", "franja", "telefono"]);
    const bot = await registrarVendedor(datos({ empresa: "spam" }), { ip: ip() });
    expect(bot.ok).toBe(true);
    expect(await prisma.vendedor.count()).toBe(0);
    for (let i = 0; i < 5; i++) expect((await registrarVendedor(datos(), { ip: "10.8.8.8" })).ok).toBe(true);
    expect((await registrarVendedor(datos(), { ip: "10.8.8.8" })).mensaje).toMatch(/demasiad/i);
  });
});
