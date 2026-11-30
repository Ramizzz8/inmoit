import Link from "next/link";
import { exigirAgente } from "@/auth";
import { Cabeza } from "@/componentes/panel/Cabeza";
import { prisma } from "@/lib/db";
import { diaLargo, euros, hora } from "@/lib/formato";
import { cifrasMes, ESTADOS_VISITA } from "@/lib/panel";
import { desdeMadrid, enMadrid } from "@/lib/zona";

export const metadata = { title: "Inicio" };

const DIA = 24 * 60 * 60 * 1000;

export default async function InicioPanel() {
  const quien = await exigirAgente();
  const ahora = new Date();
  const h = enMadrid(ahora);
  const hoy = desdeMadrid(h.anio, h.mes, h.dia, 0, 0);
  const manana = new Date(hoy.getTime() + DIA + 2 * 60 * 60 * 1000); // margen por el cambio de hora
  const finHoy = desdeMadrid(enMadrid(manana).anio, enMadrid(manana).mes, enMadrid(manana).dia, 0, 0);

  const [cifras, deHoy, proximas, nuevos] = await Promise.all([
    cifrasMes(ahora),
    prisma.visita.findMany({
      where: { inicio: { gte: hoy, lt: finHoy }, activa: true },
      orderBy: { inicio: "asc" },
      include: { vivienda: { select: { titulo: true } }, agente: { select: { nombre: true } } },
    }),
    prisma.visita.findFirst({ where: { inicio: { gte: finHoy }, activa: true }, orderBy: { inicio: "asc" }, select: { inicio: true } }),
    prisma.vendedor.findMany({
      where: { estado: "NUEVO" },
      orderBy: { creadoEn: "asc" },
      take: 5,
      include: { barrio: { select: { nombre: true } } },
    }),
  ]);

  const CIFRAS = [
    { valor: cifras.visitas, texto: "Visitas pedidas", nota: "últimos 30 días" },
    { valor: cifras.vendedores, texto: "Vendedores nuevos", nota: "últimos 30 días" },
    { valor: cifras.vendidasTotal, texto: "Viviendas vendidas", nota: "en el catálogo" },
    { valor: cifras.diasMedios, texto: "Días de media", nota: "de publicar a vender" },
  ];

  return (
    <>
      <Cabeza titulo={`Hola, ${quien.nombre.replace(/\s*\(demo\)$/, "")}`} detalle={`Hoy es ${diaLargo(ahora)}.`} />

      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CIFRAS.map((c) => (
          <div key={c.texto} className="rounded-xl border border-linea bg-white p-5">
            <dt className="text-[0.9375rem]">{c.texto}</dt>
            <dd className="mt-1 text-[2rem] leading-none font-medium tabular-nums">{c.valor}</dd>
            <dd className="mt-2 text-pequeno text-tinta-suave">{c.nota}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-linea bg-white p-5" aria-labelledby="titulo-hoy">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="titulo-hoy" className="text-[1rem] font-medium">
              Visitas de hoy
            </h2>
            <Link href="/panel/visitas" className="text-[0.9375rem] underline underline-offset-4">
              Ver la agenda
            </Link>
          </div>
          {deHoy.length === 0 ? (
            <p className="mt-3 text-[0.9375rem] text-tinta-suave">
              Hoy no hay visitas.{proximas && ` La próxima es el ${diaLargo(proximas.inicio)} a las ${hora(proximas.inicio)}.`}
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-linea">
              {deHoy.map((v) => (
                <li key={v.id} className="flex items-baseline gap-4 py-3 text-[0.9375rem]">
                  <span className="w-12 shrink-0 font-medium tabular-nums">{hora(v.inicio)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{v.vivienda.titulo}</span>
                    <span className="text-pequeno text-tinta-suave">
                      {v.nombre} · con {v.agente.nombre}
                    </span>
                  </span>
                  <span className="shrink-0 text-pequeno text-tinta-suave">{ESTADOS_VISITA[v.estado]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-linea bg-white p-5" aria-labelledby="titulo-llamar">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="titulo-llamar" className="text-[1rem] font-medium">
              Vendedores por llamar
            </h2>
            <Link href="/panel/vendedores" className="text-[0.9375rem] underline underline-offset-4">
              Ver todos
            </Link>
          </div>
          {nuevos.length === 0 ? (
            <p className="mt-3 text-[0.9375rem] text-tinta-suave">No queda nadie por llamar.</p>
          ) : (
            <ul className="mt-3 divide-y divide-linea">
              {nuevos.map((v) => (
                <li key={v.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-[0.9375rem]">
                  <span>
                    <span className="font-medium">{v.nombre}</span>
                    <span className="text-tinta-suave"> · {v.barrio.nombre}</span>
                  </span>
                  <span className="tabular-nums">
                    {euros(v.minimo)} – {euros(v.maximo)}
                  </span>
                  <a href={`tel:${v.telefono.replace(/\s/g, "")}`} className="w-full text-pequeno underline underline-offset-4">
                    Llamar al {v.telefono}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
