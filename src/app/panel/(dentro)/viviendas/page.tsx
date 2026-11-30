import Image from "next/image";
import Link from "next/link";
import { Cabeza, Pestanas, Vacio } from "@/componentes/panel/Cabeza";
import { claseBoton } from "@/componentes/Boton";
import { prisma } from "@/lib/db";
import { euros, fecha } from "@/lib/formato";
import { SITUACIONES } from "@/lib/panel";

export const metadata = { title: "Viviendas" };

const COLOR: Record<string, string> = { DISPONIBLE: "bg-[#e3f1e7] text-[#2f6b45]", RESERVADA: "bg-[#fbeedd] text-[#8a5a12]", VENDIDA: "bg-cal-2 text-tinta-suave" };

export default async function Viviendas({ searchParams }: { searchParams: Promise<{ situacion?: string; borrada?: string }> }) {
  const { situacion, borrada } = await searchParams;
  const filtro = situacion && situacion in SITUACIONES ? (situacion as keyof typeof SITUACIONES) : undefined;
  const lista = await prisma.vivienda.findMany({
    where: filtro ? { situacion: filtro } : undefined,
    orderBy: [{ situacion: "asc" }, { publicadaEn: "desc" }],
    include: {
      barrio: { select: { nombre: true } },
      agente: { select: { nombre: true } },
      fotos: { orderBy: { orden: "asc" }, take: 1, select: { ruta: true } },
      _count: { select: { visitas: true, fotos: true } },
    },
  });

  return (
    <>
      <Cabeza titulo="Viviendas" detalle={`${lista.length} ${filtro ? SITUACIONES[filtro].toLowerCase() + "s" : "en total"}.`}>
        <Link href="/panel/viviendas/nueva" className={claseBoton("primario", "min-h-10")}>
          Nueva vivienda
        </Link>
      </Cabeza>
      {borrada && (
        <p role="status" className="mb-4 rounded-lg bg-[#e3f1e7] px-4 py-2 text-[0.9375rem] text-[#2f6b45]">
          Vivienda borrada.
        </p>
      )}
      <Pestanas
        actual={filtro ?? "todas"}
        opciones={[
          { clave: "todas", texto: "Todas", href: "/panel/viviendas" },
          ...Object.entries(SITUACIONES).map(([k, v]) => ({ clave: k, texto: `${v}s`, href: `/panel/viviendas?situacion=${k}` })),
        ]}
      />
      {lista.length === 0 && <Vacio>No hay viviendas con ese filtro.</Vacio>}
      <ul className="divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-white">
        {lista.map((v) => (
          <li key={v.id}>
            <Link href={`/panel/viviendas/${v.id}`} className="grid grid-cols-[4.5rem_1fr] items-center gap-4 p-3 hover:bg-cal md:grid-cols-[4.5rem_1fr_9rem_7rem_6rem]">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-cal-2">
                {v.fotos[0] && <Image src={v.fotos[0].ruta} alt="" fill sizes="72px" className="object-cover" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{v.titulo}</span>
                <span className="block text-pequeno text-tinta-suave">
                  {v.barrio.nombre} · {v.agente.nombre} · {v._count.fotos} fotos · publicada el {fecha(v.publicadaEn)}
                </span>
              </span>
              <span className="col-start-2 font-medium tabular-nums md:col-start-auto md:text-right">{euros(v.precio)}</span>
              <span className="col-start-2 md:col-start-auto">
                <span className={`rounded-full px-2.5 py-0.5 text-pequeno ${COLOR[v.situacion]}`}>{SITUACIONES[v.situacion]}</span>
              </span>
              <span className="hidden text-right text-pequeno text-tinta-suave tabular-nums md:block">{v._count.visitas} visitas</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
