import type { Prisma } from "@/generated/prisma/client";
import type { ViviendaTarjeta } from "@/componentes/TarjetaVivienda";
import type { Filtros } from "./filtros";
import { prisma } from "./db";

export const INCLUIR_TARJETA = {
  barrio: { select: { nombre: true, slug: true } },
  fotos: { orderBy: { orden: "asc" }, take: 1, select: { ruta: true } },
} satisfies Prisma.ViviendaInclude;

type ConTarjeta = Prisma.ViviendaGetPayload<{ include: typeof INCLUIR_TARJETA }>;

export function aTarjeta(v: ConTarjeta): ViviendaTarjeta & { lat: number; lng: number; barrioSlug: string } {
  return {
    id: v.id,
    slug: v.slug,
    titulo: v.titulo,
    tipo: v.tipo,
    precio: v.precio,
    metros: v.metros,
    habitaciones: v.habitaciones,
    banos: v.banos,
    situacion: v.situacion,
    barrio: { nombre: v.barrio.nombre },
    barrioSlug: v.barrio.slug,
    portada: v.fotos[0]?.ruta ?? "/fotos/ciudad/portada.webp",
    lat: v.lat,
    lng: v.lng,
  };
}

export async function destacadas() {
  const vs = await prisma.vivienda.findMany({
    where: { destacada: true, situacion: { not: "VENDIDA" } },
    orderBy: { publicadaEn: "desc" },
    include: INCLUIR_TARJETA,
    take: 6,
  });
  return vs.map(aTarjeta);
}

export async function buscarViviendas(f: Filtros) {
  const where: Prisma.ViviendaWhereInput = {
    situacion: f.vendidas ? undefined : { not: "VENDIDA" },
    barrio: f.barrio ? { slug: f.barrio } : undefined,
    tipo: f.tipo,
    precio: f.precioMin || f.precioMax ? { gte: f.precioMin, lte: f.precioMax } : undefined,
    habitaciones: f.habitaciones ? { gte: f.habitaciones } : undefined,
    metros: f.metrosMin ? { gte: f.metrosMin } : undefined,
    terraza: f.terraza || undefined,
    ascensor: f.ascensor || undefined,
    garaje: f.garaje || undefined,
  };
  const orderBy: Prisma.ViviendaOrderByWithRelationInput[] =
    f.orden === "precio_asc"
      ? [{ precio: "asc" }]
      : f.orden === "precio_desc"
        ? [{ precio: "desc" }]
        : f.orden === "m2"
          ? [{ metros: "desc" }]
          : [{ publicadaEn: "desc" }];
  // Las vendidas siempre al final.
  const vs = await prisma.vivienda.findMany({ where, orderBy, include: INCLUIR_TARJETA });
  return vs.map(aTarjeta).sort((a, b) => Number(a.situacion === "VENDIDA") - Number(b.situacion === "VENDIDA"));
}

export async function slugsBarrios() {
  return prisma.barrio.findMany({ select: { slug: true, nombre: true }, orderBy: { nombre: "asc" } });
}
