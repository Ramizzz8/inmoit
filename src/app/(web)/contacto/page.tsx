import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { claseBoton } from "@/componentes/Boton";
import { EstadoOficina } from "@/componentes/EstadoOficina";
import { Mapa } from "@/componentes/mapa/Mapa";
import { AGENCIA } from "@/datos/agencia";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Llama, escribe por WhatsApp o pásate por la oficina de Ruzafa. Un agente en cada barrio de Valencia.",
};

const CANALES = [
  { etiqueta: "Llámanos", valor: AGENCIA.telefono, href: `tel:${AGENCIA.telefonoEnlace}`, nota: "Te coge el teléfono una persona, no una centralita." },
  { etiqueta: "WhatsApp", valor: "Escríbenos un mensaje", href: `https://wa.me/${AGENCIA.whatsapp}`, nota: "Fotos de tu casa, dudas rápidas o cambiar una visita." },
  { etiqueta: "Correo", valor: AGENCIA.email, href: `mailto:${AGENCIA.email}`, nota: "Contestamos el mismo día laborable." },
];

export default async function Contacto() {
  await connection();
  const agentes = await prisma.agente.findMany({
    orderBy: { id: "asc" },
    include: { barrios: { select: { nombre: true, slug: true }, orderBy: { nombre: "asc" } } },
  });

  return (
    <>
      <section className="marco grid gap-10 pt-28 pb-20 md:grid-cols-12 md:pt-36" aria-labelledby="titulo-contacto">
        <div className="md:col-span-6">
          <h1 id="titulo-contacto" className="display text-gigante">
            Hablemos
            <br />
            de tu casa
          </h1>
          <p className="mt-8 max-w-[40ch] text-entrada leading-snug">
            Una oficina en Ruzafa y un agente en cada barrio. Llama, escribe por WhatsApp o pásate por la calle de Cádiz.
          </p>
          <EstadoOficina className="mt-6 text-[1rem] text-tinta-suave" />

          <ul className="mt-12 border-t border-linea">
            {CANALES.map((c) => (
              <li key={c.etiqueta} className="border-b border-linea">
                <a
                  href={c.href}
                  className="group grid gap-1 py-6 sm:grid-cols-[9rem_1fr] sm:items-baseline"
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span className="text-pequeno text-tinta-suave">{c.etiqueta}</span>
                  <span>
                    <span className="display block text-[clamp(1.6rem,1.2rem+1.4vw,2.4rem)] tabular-nums transition-colors group-hover:text-azulejo">
                      {c.valor}
                    </span>
                    <span className="mt-1 block text-[1rem] text-tinta-suave">{c.nota}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5 md:col-start-8">
          <div className="relative aspect-[4/5] overflow-hidden rounded-inmoit">
            <Image
              src="/fotos/ciudad/balcon-ruzafa.webp"
              alt="Balcones de hierro en una fachada de Ruzafa, el barrio de la oficina"
              fill
              priority
              sizes="(min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="text-pequeno text-tinta-suave">La oficina</h2>
              <p className="mt-2">{AGENCIA.direccion}</p>
              <p className="mt-1 text-[1rem] text-tinta-suave">Junto al mercado de Ruzafa, a diez minutos andando de la estación del Norte.</p>
            </div>
            <div>
              <h2 className="text-pequeno text-tinta-suave">Horario</h2>
              <p className="mt-2">Lunes a viernes</p>
              <p className="mt-1 text-[1rem] text-tinta-suave">De 10:00 a 14:00 y de 16:30 a 19:30.</p>
            </div>
          </div>
          <Mapa
            etiqueta="Mapa con la oficina de la calle de Cádiz"
            marcas={[{ id: 0, lat: AGENCIA.lat, lng: AGENCIA.lng, texto: "INMOIT", titulo: AGENCIA.direccion }]}
            vista={{ lat: AGENCIA.lat, lng: AGENCIA.lng, zoom: 15.5 }}
            className="mt-6 aspect-[16/9]"
          />
        </div>
      </section>

      <section className="marco grid gap-2 pb-24 md:grid-cols-2" aria-label="¿Qué necesitas?">
        <Link href="/viviendas" className="group relative flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-inmoit p-7 text-white">
          <Image src="/fotos/interiores/salon-03.webp" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          <span className="absolute inset-0 bg-gradient-to-t from-noche/75 via-noche/20 to-transparent" />
          <span className="relative text-pequeno text-cal/85">Busco casa</span>
          <span className="display relative mt-2 text-titulo">Ver las viviendas →</span>
          <span className="relative mt-2 max-w-[42ch] text-[1rem] text-cal/90">Elige una y pide visita en la agenda del agente: sin llamadas de ida y vuelta.</span>
        </Link>
        <Link href="/vender#tasador" className="group relative flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-inmoit p-7 text-white">
          <Image src="/fotos/interiores/fachada-04.webp" alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          <span className="absolute inset-0 bg-gradient-to-t from-terracota/90 via-terracota/30 to-transparent" />
          <span className="relative text-pequeno text-cal/85">Vendo mi casa</span>
          <span className="display relative mt-2 text-titulo">Calcular cuánto vale →</span>
          <span className="relative mt-2 max-w-[42ch] text-[1rem] text-cal/90">Tres preguntas y un rango con los precios reales de tu barrio. Luego te llama tu agente.</span>
        </Link>
      </section>

      <section id="equipo" className="marco scroll-mt-24 bg-cal-2 py-24" aria-labelledby="titulo-equipo">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="titulo-equipo" className="display text-titulo md:col-span-5">
            Un agente
            <br />
            en cada barrio
          </h2>
          <p className="max-w-[46ch] text-entrada leading-snug md:col-span-6 md:col-start-7 md:self-end">
            Llama directamente a quien conoce tu calle. Es la misma persona que enseña las casas, tasa la tuya y te acompaña a la notaría.
          </p>
        </div>
        <ul className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {agentes.map((a) => (
            <li key={a.id} className="flex flex-col">
              <Image src={a.foto} alt="" width={96} height={96} className="size-24 rounded-full" unoptimized />
              <h3 className="mt-5 text-entrada font-medium">{a.nombre}</h3>
              <p className="text-[1rem] text-tinta-suave">
                {a.barrios.map((b, i) => (
                  <span key={b.slug}>
                    {i > 0 && (i === a.barrios.length - 1 ? " y " : ", ")}
                    <Link href={`/viviendas?barrio=${b.slug}`} className="underline-offset-2 hover:underline">
                      {b.nombre}
                    </Link>
                  </span>
                ))}
              </p>
              <p className="mt-4 max-w-[40ch] text-[1rem]">{a.bio}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
                <a href={`tel:${a.telefono.replace(/\s/g, "")}`} className={claseBoton("oscuro", "min-h-10 px-4 text-[0.9375rem]")}>
                  {a.telefono}
                </a>
                <a href={`https://wa.me/${a.whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-[1rem] underline underline-offset-4 hover:text-azulejo">
                  WhatsApp
                </a>
                <a href={`mailto:${a.email}`} className="text-[1rem] underline underline-offset-4 hover:text-azulejo">
                  Correo
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
