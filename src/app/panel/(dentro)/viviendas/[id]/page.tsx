import Link from "next/link";
import { notFound } from "next/navigation";
import { borrarCasa } from "@/acciones/panel";
import { BorrarVivienda } from "@/componentes/panel/BorrarVivienda";
import { Cabeza } from "@/componentes/panel/Cabeza";
import { Fotos } from "@/componentes/panel/Fotos";
import { FormVivienda } from "@/componentes/panel/FormVivienda";
import { opcionesVivienda } from "@/componentes/panel/opciones";
import { prisma } from "@/lib/db";

export const metadata = { title: "Editar vivienda" };

const si = (b: boolean) => (b ? "on" : "");

export default async function EditarVivienda({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nueva?: string }>;
}) {
  const [{ id }, { nueva }] = await Promise.all([params, searchParams]);
  const n = Number(id);
  if (!Number.isInteger(n)) notFound();
  const [v, opciones] = await Promise.all([
    prisma.vivienda.findUnique({
      where: { id: n },
      include: { barrio: { select: { slug: true } }, agente: { select: { nombre: true } }, fotos: { orderBy: [{ orden: "asc" }, { id: "asc" }] }, _count: { select: { visitas: true } } },
    }),
    opcionesVivienda(),
  ]);
  if (!v) notFound();

  const inicial: Record<string, string> = {
    titulo: v.titulo,
    barrio: v.barrio.slug,
    tipo: v.tipo,
    precio: String(v.precio),
    metros: String(v.metros),
    habitaciones: String(v.habitaciones),
    banos: String(v.banos),
    planta: String(v.planta),
    estado: v.estado,
    anio: String(v.anio),
    orientacion: v.orientacion,
    certificado: v.certificado,
    descripcion: v.descripcion,
    situacion: v.situacion,
    vendidaEn: v.vendidaEn ? v.vendidaEn.toISOString().slice(0, 10) : "",
    ascensor: si(v.ascensor),
    terraza: si(v.terraza),
    garaje: si(v.garaje),
    destacada: si(v.destacada),
  };

  return (
    <>
      <Link href="/panel/viviendas" className="text-[0.9375rem] text-tinta-suave underline-offset-4 hover:underline">
        ← Viviendas
      </Link>
      <Cabeza titulo={v.titulo} detalle={`Lleva ${v.agente.nombre} · ${v._count.visitas} visitas pedidas`}>
        <Link href={`/viviendas/${v.slug}`} target="_blank" className="text-[0.9375rem] underline underline-offset-4">
          Ver en la web ↗
        </Link>
      </Cabeza>
      {nueva && (
        <p role="status" className="mb-4 rounded-lg bg-[#e3f1e7] px-4 py-2 text-[0.9375rem] text-[#2f6b45]">
          Vivienda creada. Ahora añade las fotos.
        </p>
      )}
      <div className="space-y-6">
        <Fotos viviendaId={v.id} fotos={v.fotos.map((f) => ({ id: f.id, ruta: f.ruta, ilustrativa: f.ilustrativa }))} />
        <FormVivienda id={v.id} inicial={inicial} {...opciones} />
        <BorrarVivienda id={v.id} accion={borrarCasa} visitas={v._count.visitas} />
      </div>
    </>
  );
}
