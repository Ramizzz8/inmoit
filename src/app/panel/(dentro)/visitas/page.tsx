import Link from "next/link";
import { estadoVisita } from "@/acciones/panel";
import { Cabeza, Pestanas, Vacio } from "@/componentes/panel/Cabeza";
import { SelectorEstado } from "@/componentes/panel/SelectorEstado";
import { exigirAgente } from "@/auth";
import { prisma } from "@/lib/db";
import { diaLargo, hora } from "@/lib/formato";
import { ESTADOS_VISITA, privadoParaDemo } from "@/lib/panel";
import { desdeMadrid, enMadrid } from "@/lib/zona";

export const metadata = { title: "Visitas" };

const COLOR: Record<string, string> = {
  NUEVA: "bg-terracota",
  CONFIRMADA: "bg-azulejo",
  HECHA: "bg-[#5fb37a]",
  CANCELADA: "bg-piedra",
};

export default async function Visitas({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const { ver } = await searchParams;
  const pasadas = ver === "pasadas";
  const h = enMadrid(new Date());
  const hoy = desdeMadrid(h.anio, h.mes, h.dia, 0, 0);
  const quien = await exigirAgente();
  const visitas = (await prisma.visita.findMany({
    where: { inicio: pasadas ? { lt: hoy } : { gte: hoy } },
    orderBy: { inicio: pasadas ? "desc" : "asc" },
    take: 200,
    include: {
      vivienda: { select: { slug: true, titulo: true, barrio: { select: { nombre: true } } } },
      agente: { select: { nombre: true } },
    },
  })).map((x) => privadoParaDemo(x, quien.esDemo));

  // Agrupadas por día (hora de Madrid).
  const dias = new Map<string, typeof visitas>();
  for (const v of visitas) {
    const k = diaLargo(v.inicio);
    dias.set(k, [...(dias.get(k) ?? []), v]);
  }

  return (
    <>
      <Cabeza titulo="Visitas" detalle="Solicitudes que llegan desde la ficha de cada vivienda, en la agenda de su agente." />
      <Pestanas
        actual={pasadas ? "pasadas" : "proximas"}
        opciones={[
          { clave: "proximas", texto: "Desde hoy", href: "/panel/visitas" },
          { clave: "pasadas", texto: "Pasadas", href: "/panel/visitas?ver=pasadas" },
        ]}
      />
      {dias.size === 0 && <Vacio>No hay visitas {pasadas ? "pasadas" : "a partir de hoy"}.</Vacio>}
      <div className="space-y-8">
        {[...dias].map(([dia, lista]) => (
          <section key={dia} aria-label={dia}>
            <h2 className="mb-2 text-[1rem] font-medium first-letter:uppercase">{dia}</h2>
            <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
              {lista.map((v) => (
                <li key={v.id} className="grid gap-3 p-4 lg:grid-cols-[5rem_1.4fr_1.1fr_auto] lg:items-start">
                  <p className="flex items-center gap-2 text-[1.0625rem] font-medium tabular-nums">
                    <span aria-hidden className={`size-2 rounded-full ${COLOR[v.estado]}`} />
                    {hora(v.inicio)}
                  </p>
                  <div className="min-w-0">
                    <Link href={`/viviendas/${v.vivienda.slug}`} target="_blank" className="font-medium underline-offset-4 hover:underline">
                      {v.vivienda.titulo}
                    </Link>
                    <p className="text-[0.9375rem] text-tinta-suave">
                      {v.vivienda.barrio.nombre} · con {v.agente.nombre}
                    </p>
                    {v.mensaje && <p className="mt-2 rounded-lg bg-cal px-3 py-2 text-[0.9375rem]">«{v.mensaje}»</p>}
                  </div>
                  <div className="min-w-0 text-[0.9375rem]">
                    <p className="font-medium">{v.nombre}</p>
                    <p>
                      <a href={`tel:${v.telefono.replace(/\s/g, "")}`} className="tabular-nums underline-offset-4 hover:underline">
                        {v.telefono}
                      </a>
                    </p>
                    <p className="truncate">
                      <a href={`mailto:${v.email}`} className="underline-offset-4 hover:underline">
                        {v.email}
                      </a>
                    </p>
                  </div>
                  <div className="lg:text-right">
                    <SelectorEstado
                      id={v.id}
                      actual={v.estado}
                      opciones={ESTADOS_VISITA}
                      accion={estadoVisita}
                      etiqueta={`Estado de la visita de ${v.nombre}`}
                    />
                    {v.actualizadaPor && <p className="mt-1 text-pequeno text-tinta-suave">Último cambio: {v.actualizadaPor}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
