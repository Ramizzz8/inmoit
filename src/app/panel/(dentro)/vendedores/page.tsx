import { estadoVendedor } from "@/acciones/panel";
import { Cabeza, Pestanas, Vacio } from "@/componentes/panel/Cabeza";
import { SelectorEstado } from "@/componentes/panel/SelectorEstado";
import { exigirAgente } from "@/auth";
import { prisma } from "@/lib/db";
import { euros, fecha, hora } from "@/lib/formato";
import { ESTADOS_CASA, ESTADOS_VENDEDOR, privadoParaDemo } from "@/lib/panel";
import { FRANJAS } from "@/lib/vendedores";

export const metadata = { title: "Vendedores" };

type Casa = {
  metros?: number;
  estado?: keyof typeof ESTADOS_CASA;
  planta?: number;
  ascensor?: boolean;
  terraza?: boolean;
  garaje?: boolean;
  precioM2?: number;
};

const ABIERTOS = ["NUEVO", "CONTACTADO", "TASACION_AGENDADA"] as const;

export default async function Vendedores({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const { ver } = await searchParams;
  const cerrados = ver === "cerrados";
  const quien = await exigirAgente();
  const lista = (await prisma.vendedor.findMany({
    where: { estado: cerrados ? { notIn: [...ABIERTOS] } : { in: [...ABIERTOS] } },
    orderBy: { creadoEn: "desc" },
    take: 200,
    include: { barrio: { select: { nombre: true, agente: { select: { nombre: true } } } } },
  })).map((x) => privadoParaDemo(x, quien.esDemo));

  return (
    <>
      <Cabeza titulo="Vendedores" detalle="Propietarios que han usado el tasador y quieren que les llamemos." />
      <Pestanas
        actual={cerrados ? "cerrados" : "abiertos"}
        opciones={[
          { clave: "abiertos", texto: "En curso", href: "/panel/vendedores" },
          { clave: "cerrados", texto: "Captados y descartados", href: "/panel/vendedores?ver=cerrados" },
        ]}
      />
      {lista.length === 0 && <Vacio>No hay vendedores aquí.</Vacio>}
      <ul className="grid gap-3 xl:grid-cols-2">
        {lista.map((v) => {
          const c = v.tasacion as Casa;
          const extras = [c.ascensor && "ascensor", c.terraza && "terraza", c.garaje && "garaje"].filter(Boolean).join(", ");
          const franja = FRANJAS[v.franja as keyof typeof FRANJAS]?.toLowerCase() ?? v.franja;
          return (
            <li key={v.id} className="flex flex-col gap-4 rounded-xl border border-linea bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[1.0625rem] font-medium">{v.nombre}</p>
                  <p className="text-pequeno text-tinta-suave">
                    {fecha(v.creadoEn)} a las {hora(v.creadoEn)} · prefiere que le llamen: {franja}
                  </p>
                </div>
                <SelectorEstado id={v.id} actual={v.estado} opciones={ESTADOS_VENDEDOR} accion={estadoVendedor} etiqueta={`Estado de ${v.nombre}`} />
              </div>
              <div className="grid gap-4 rounded-lg bg-cal p-4 sm:grid-cols-2">
                <div>
                  <p className="text-pequeno text-tinta-suave">Su casa en {v.barrio.nombre}</p>
                  <p className="mt-1 text-[0.9375rem]">
                    {c.metros} m² · {c.estado ? ESTADOS_CASA[c.estado].toLowerCase() : ""} · planta {c.planta}
                    {extras && ` · ${extras}`}
                  </p>
                </div>
                <div>
                  <p className="text-pequeno text-tinta-suave">Tasación orientativa</p>
                  <p className="mt-1 text-[1.0625rem] font-medium tabular-nums">
                    {euros(v.minimo)} – {euros(v.maximo)}
                  </p>
                  {c.precioM2 && <p className="text-pequeno text-tinta-suave tabular-nums">{euros(c.precioM2)}/m² en el barrio</p>}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 text-[0.9375rem]">
                <p>
                  <a href={`tel:${v.telefono.replace(/\s/g, "")}`} className="tabular-nums underline underline-offset-4">
                    {v.telefono}
                  </a>
                  {" · "}
                  <a href={`mailto:${v.email}`} className="underline underline-offset-4">
                    {v.email}
                  </a>
                </p>
                <p className="text-pequeno text-tinta-suave">
                  Agente: {v.barrio.agente.nombre}
                  {v.actualizadoPor && ` · último cambio: ${v.actualizadoPor}`}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
