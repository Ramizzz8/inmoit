import { existsSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { sembrar, vaciar } from "../prisma/sembrar";

describe("datos de ejemplo", () => {
  beforeAll(async () => {
    await sembrar(prisma);
    await sembrar(prisma); // idempotente
  }, 60_000);
  afterAll(async () => vaciar(prisma));

  it("crea barrios, agentes y viviendas", async () => {
    expect(await prisma.barrio.count()).toBe(6);
    expect(await prisma.agente.count()).toBe(5);
    expect(await prisma.vivienda.count()).toBe(22);
    expect(await prisma.vivienda.count({ where: { situacion: "VENDIDA", vendidaEn: { not: null } } })).toBe(4);
    expect(await prisma.vivienda.count({ where: { situacion: "RESERVADA" } })).toBe(2);
    expect(await prisma.vivienda.count({ where: { destacada: true } })).toBe(6);
    expect(await prisma.usuario.count({ where: { email: "agente@inmoit.test", esDemo: true } })).toBe(1);
  });

  it("cada vivienda tiene 4 o más fotos y portadas distintas", async () => {
    const vs = await prisma.vivienda.findMany({ include: { fotos: { orderBy: { orden: "asc" } } } });
    for (const v of vs) expect(v.fotos.length).toBeGreaterThanOrEqual(4);
    const portadas = new Set(vs.map((v) => v.fotos[0].ruta));
    expect(portadas.size).toBe(22);
  });

  it("todas las fotos existen y tienen crédito", async () => {
    const fotos = await prisma.foto.findMany();
    const barrios = await prisma.barrio.findMany();
    for (const r of [...fotos.map((f) => f.ruta), ...barrios.map((b) => b.foto)]) {
      expect(existsSync(`public${r}`), r).toBe(true);
    }
    for (const f of fotos) expect(f.credito, f.ruta).not.toBe("");
  });
});
