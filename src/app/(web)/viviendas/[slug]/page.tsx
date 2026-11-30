import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Etiqueta } from "@/componentes/Etiqueta";
import { Cuota } from "@/componentes/ficha/Cuota";
import { Galeria } from "@/componentes/ficha/Galeria";
import { Mapa } from "@/componentes/mapa/Mapa";
import { PedirVisita } from "@/componentes/ficha/PedirVisita";
import { TarjetaVivienda } from "@/componentes/TarjetaVivienda";
import { ESTADO_TEXTO, SITUACION_TEXTO, TIPO_TEXTO } from "@/datos/agencia";
import { ultimoEuribor } from "@/lib/bce";
import { aTarjeta, INCLUIR_TARJETA } from "@/lib/consultas";
import { prisma } from "@/lib/db";
import { euros, fecha, numero } from "@/lib/formato";
import { CREDITOS } from "@/datos/creditos";
import { huecosDeAgente } from "@/lib/visitas";

const SIN_FOTO = "/fotos/ciudad/portada.webp";

const cargar = cache(async (slug: string) =>
  prisma.vivienda.findUnique({
    where: { slug },
    include: { barrio: true, agente: true, fotos: { orderBy: { orden: "asc" } } },
  }),
);

export async function generateMetadata({ params }: PageProps<"/viviendas/[slug]">): Promise<Metadata> {
  const v = await cargar((await params).slug);
  if (!v) return { title: "Vivienda no encontrada" };
  return {
    title: `${v.titulo} · ${euros(v.precio)}`,
    description: `${TIPO_TEXTO[v.tipo]} de ${v.metros} m² en ${v.barrio.nombre}. ${v.descripcion.slice(0, 120)}`,
    openGraph: { images: [v.fotos[0]?.ruta ?? "/fotos/ciudad/portada.webp"] },
  };
}

export default async function Ficha({ params }: PageProps<"/viviendas/[slug]">) {
  const { slug } = await params;
  const v = await cargar(slug);
  if (!v) notFound();

  const [huecos, parecidasRaw, euribor] = await Promise.all([
    v.situacion === "VENDIDA" ? Promise.resolve([]) : huecosDeAgente(v.agenteId),
    prisma.vivienda.findMany({
      where: {
        id: { not: v.id },
        situacion: { not: "VENDIDA" },
        OR: [{ barrioId: v.barrioId }, { precio: { gte: Math.round(v.precio * 0.75), lte: Math.round(v.precio * 1.25) } }],
      },
      include: INCLUIR_TARJETA,
      take: 12,
    }),
    ultimoEuribor(),
  ]);
  // Primero las del mismo barrio, luego las de precio parecido.
  const parecidas = parecidasRaw
    .sort((a, b) => Number(b.barrioId === v.barrioId) - Number(a.barrioId === v.barrioId) || Math.abs(a.precio - v.precio) - Math.abs(b.precio - v.precio))
    .slice(0, 3)
    .map(aTarjeta);

  const datos: [string, string][] = [
    ["Tipo", TIPO_TEXTO[v.tipo]],
    ["Superficie", `${v.metros} m²`],
    ["Habitaciones", String(v.habitaciones)],
    ["Baños", String(v.banos)],
    ["Planta", v.planta === 0 ? "Baja" : `${v.planta}.ª`],
    ["Ascensor", v.ascensor ? "Sí" : "No"],
    ["Terraza", v.terraza ? "Sí" : "No"],
    ["Garaje", v.garaje ? "Sí" : "No"],
    ["Estado", ESTADO_TEXTO[v.estado]],
    ["Año", String(v.anio)],
    ["Orientación", v.orientacion],
    ["Certificado energético", v.certificado],
  ];

  return (
    <div className="pt-24 md:pt-28">
      <div className="marco">
        <nav aria-label="Migas" className="text-pequeno text-tinta-suave">
          <Link href="/viviendas" className="hover:underline">
            Viviendas
          </Link>{" "}
          /{" "}
          <Link href={`/viviendas?barrio=${v.barrio.slug}`} className="hover:underline">
            {v.barrio.nombre}
          </Link>
        </nav>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pb-8">
          <div>
            {v.situacion !== "DISPONIBLE" && (
              <Etiqueta tono={v.situacion === "VENDIDA" ? "noche" : "terracota"} className="mb-4">
                {SITUACION_TEXTO[v.situacion]}
              </Etiqueta>
            )}
            <h1 className="display max-w-[20ch] text-titulo">{v.titulo}</h1>
          </div>
          <div className="text-right">
            <p className="display text-[clamp(2.5rem,1.6rem+3vw,4.5rem)] tabular-nums">{euros(v.precio)}</p>
            <p className="text-pequeno text-tinta-suave">{numero(v.precio / v.metros)} €/m²</p>
          </div>
        </div>
        <Galeria
          fotos={
            v.fotos.length
              ? v.fotos.map((f) => ({ ruta: f.ruta, credito: f.credito, ilustrativa: f.ilustrativa }))
              : [{ ruta: SIN_FOTO, credito: CREDITOS[SIN_FOTO]?.credito ?? "", ilustrativa: true }]
          }
          titulo={v.titulo}
          slug={v.slug}
        />
      </div>

      <div className="marco mt-14 grid gap-14 pb-24 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <p className="text-entrada leading-snug">
            {TIPO_TEXTO[v.tipo]} de {v.metros} m² en {v.barrio.nombre}, con {v.habitaciones}{" "}
            {v.habitaciones === 1 ? "habitación" : "habitaciones"} y {v.banos} {v.banos === 1 ? "baño" : "baños"}.
          </p>
          <p className="mt-6 max-w-[60ch]">{v.descripcion}</p>

          <h2 className="display mt-14 text-[2rem]">Los datos</h2>
          <dl className="mt-6 grid grid-cols-2 border-t border-linea sm:grid-cols-3">
            {datos.map(([k, val]) => (
              <div key={k} className="border-b border-linea py-4 pr-4">
                <dt className="text-pequeno text-tinta-suave">{k}</dt>
                <dd className="mt-1">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-pequeno text-tinta-suave">Publicada el {fecha(v.publicadaEn)}.{v.fotos.some((f) => !f.ilustrativa) ? "" : " Las fotos son ilustrativas."}</p>

          {v.situacion !== "VENDIDA" && (
            <div className="mt-14">
              <Cuota precio={v.precio} euribor={euribor.valor} periodo={euribor.periodo?.toISOString() ?? null} fuente={euribor.fuente} />
            </div>
          )}

          <h2 className="display mt-14 text-[2rem]">La zona</h2>
          <Mapa
            etiqueta={`Zona aproximada de la vivienda en ${v.barrio.nombre}`}
            circulo={{ lat: v.lat, lng: v.lng, metros: 250 }}
            className="mt-6 aspect-[4/3] sm:aspect-[16/9]"
          />
          <p className="mt-2 text-pequeno text-tinta-suave">Te enseñamos la zona, no el portal: la dirección exacta te la damos en la visita.</p>

          <h2 className="display mt-14 text-[2rem]">El barrio</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-inmoit">
              <Image src={v.barrio.foto} alt={`${v.barrio.nombre}, Valencia`} fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover" />
            </div>
            <div>
              <p className="display text-[1.75rem]">{v.barrio.nombre}</p>
              <p className="mt-3">{v.barrio.texto}</p>
              <Link href={`/viviendas?barrio=${v.barrio.slug}`} className="mt-4 inline-block underline underline-offset-4">
                Más viviendas en {v.barrio.nombre}
              </Link>
            </div>
          </div>
        </div>

        <aside className="min-w-0 lg:col-span-5 lg:col-start-8" aria-labelledby="titulo-visita">
          <div className="rounded-inmoit bg-white p-6 shadow-[0_1px_0_var(--linea)] lg:sticky lg:top-24 md:p-8">
            <div className="flex items-center gap-4">
              <Image src={v.agente.foto} alt="" width={56} height={70} className="h-[70px] w-14 rounded-[6px] object-cover" unoptimized />
              <div>
                <p className="font-medium">{v.agente.nombre}</p>
                <p className="text-pequeno text-tinta-suave">{v.agente.cargo}</p>
              </div>
            </div>
            {v.situacion === "VENDIDA" ? (
              <div className="mt-6">
                <h2 id="titulo-visita" className="display text-[2rem]">
                  Vendida
                </h2>
                <p className="mt-3">
                  Esta casa ya tiene dueño{v.vendidaEn ? ` desde el ${fecha(v.vendidaEn)}` : ""}. Mira las parecidas o cuéntanos qué buscas.
                </p>
              </div>
            ) : (
              <>
                <h2 id="titulo-visita" className="display mt-6 text-[2rem]">
                  Pide una visita
                </h2>
                <p className="mt-2 mb-6 text-[1rem] text-tinta-suave">
                  {v.situacion === "RESERVADA"
                    ? "Está reservada, pero puedes verla por si la reserva no sigue adelante."
                    : `Elige un hueco libre en la agenda de ${v.agente.nombre.split(" ")[0]}.`}
                </p>
                <PedirVisita slug={v.slug} huecos={huecos.map((h) => h.toISOString())} agente={v.agente.nombre.split(" ")[0]} />
              </>
            )}
            <p className="mt-6 border-t border-linea pt-4 text-[1rem]">
              ¿Prefieres llamar?{" "}
              <a href={`tel:${v.agente.telefono.replace(/\s/g, "")}`} className="underline underline-offset-2">
                {v.agente.telefono}
              </a>
            </p>
          </div>
        </aside>
      </div>

      {parecidas.length > 0 && (
        <section className="marco bg-cal-2 py-20" aria-labelledby="titulo-parecidas">
          <h2 id="titulo-parecidas" className="display text-titulo">
            También te pueden gustar
          </h2>
          <ul className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {parecidas.map((p) => (
              <li key={p.id}>
                <TarjetaVivienda v={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
