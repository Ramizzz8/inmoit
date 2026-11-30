import { TIPO_TEXTO } from "@/datos/agencia";
import { prisma } from "@/lib/db";
import { ESTADOS_CASA, SITUACIONES } from "@/lib/panel";

/** Listas para el formulario de vivienda. */
export async function opcionesVivienda() {
  const barrios = await prisma.barrio.findMany({ orderBy: { nombre: "asc" }, select: { slug: true, nombre: true } });
  return {
    barrios: barrios.map((b) => [b.slug, b.nombre] as [string, string]),
    tipos: Object.entries(TIPO_TEXTO) as [string, string][],
    estados: Object.entries(ESTADOS_CASA) as [string, string][],
    situaciones: Object.entries(SITUACIONES) as [string, string][],
  };
}
