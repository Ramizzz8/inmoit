import type { Prisma } from "@/generated/prisma/client";
import type { ViviendaTarjeta } from "@/componentes/TarjetaVivienda";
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
