import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { buscarViviendas } from "@/lib/consultas";
import { parseFiltros } from "@/lib/filtros";
import { sembrar, vaciar } from "../prisma/sembrar";

describe("buscarViviendas", () => {
  beforeAll(() => sembrar(prisma), 60_000);
  afterAll(() => vaciar(prisma));

  it("sin filtros excluye las vendidas", async () => {
    const r = await buscarViviendas({});
    expect(r).toHaveLength(18);
    expect(r.every((v) => v.situacion !== "VENDIDA")).toBe(true);
  });

  it("con vendidas=1 las incluye", async () => {
    expect(await buscarViviendas({ vendidas: true })).toHaveLength(22);
  });

  it("filtra por barrio, precio y extras", async () => {
    const r = await buscarViviendas({ barrio: "ruzafa" });
    expect(r.map((v) => v.barrioSlug)).toEqual(["ruzafa", "ruzafa", "ruzafa"]);
    const baratas = await buscarViviendas({ precioMax: 250000 });
    expect(baratas.every((v) => v.precio <= 250000)).toBe(true);
    expect(baratas.length).toBeGreaterThan(0);
    const conTerraza = await buscarViviendas({ terraza: true, garaje: true });
    expect(conTerraza.map((v) => v.slug).sort()).toEqual(["atico-frente-al-parque-de-cabecera", "casa-con-vistas-a-la-huerta"]);
  });

  it("ordena por precio", async () => {
    const r = await buscarViviendas({ orden: "precio_asc" });
    const precios = r.map((v) => v.precio);
    expect(precios).toEqual([...precios].sort((a, b) => a - b));
  });

  it("parseFiltros acepta vendidas=1", () => {
    expect(parseFiltros({ vendidas: "1" }, [])).toEqual({ vendidas: true });
  });
});
