import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { claseBoton } from "@/componentes/Boton";
import { TarjetaVivienda } from "@/componentes/TarjetaVivienda";
import { type BarrioPortada, BarriosHorizontal } from "@/componentes/animacion/BarriosHorizontal";
import { CintaVendidas, type Vendida } from "@/componentes/animacion/CintaVendidas";
import { destacadas } from "@/lib/consultas";
import { prisma } from "@/lib/db";
import { precioM2Barrio } from "@/lib/tasador";

// Cinco colores sacados de la ciudad, de claro a oscuro: cada uno es el fondo de la sección a la que lleva.
// En escritorio, la muestra se abre al pasar por encima y enseña su foto.
const MUESTRAS = [
  { href: "#viviendas", texto: "Viviendas", detalle: "Recién llegadas", foto: "/fotos/interiores/salon-03.webp", fondo: "bg-cal-2", tinta: "text-tinta" },
  { href: "#barrios", texto: "Barrios", detalle: "Seis barrios de Valencia", foto: "/fotos/barrios/el-carmen.webp", fondo: "bg-piedra", tinta: "text-tinta" },
  { href: "/vender", texto: "Vender", detalle: "Tasación al momento", foto: "/fotos/ciudad/balcon-ruzafa.webp", fondo: "bg-terracota", tinta: "text-white" },
  { href: "#como-trabajamos", texto: "Cómo trabajamos", detalle: "Un agente por barrio", foto: "/fotos/interiores/detalle-04.webp", fondo: "bg-azulejo", tinta: "text-white" },
  { href: "/contacto", texto: "Contacto", detalle: "Calle de Cádiz 12", foto: "/fotos/ciudad/mercado-central.webp", fondo: "bg-noche", tinta: "text-cal" },
];

const PASOS = [
  {
    titulo: "Un agente por barrio",
    texto:
      "Quien te enseña la casa trabaja en esas calles: sabe qué fincas tienen ascensor nuevo, dónde da el sol por la tarde y cuánto se pagó por el piso de al lado.",
    foto: "/fotos/ciudad/calle-cabanyal.webp",
  },
  {
    titulo: "Visitas en su agenda real",
    texto:
      "Eliges el hueco en la ficha y queda reservado al momento. Si dos personas quieren la misma hora, solo una la consigue: nada de llamadas para cuadrar.",
    foto: "/fotos/interiores/detalle-02.webp",
  },
  {
    titulo: "Precios con datos, no a ojo",
    texto:
      "El tasador usa el precio por metro de lo que tenemos a la venta en tu barrio. Te damos un rango y te explicamos de dónde sale cada número.",
    foto: "/fotos/ciudad/panorama.webp",
  },
];

const PREGUNTAS: [string, string][] = [
  [
    "¿Cobráis algo a quien compra?",
    "No. Nuestros honorarios los paga quien vende y vienen escritos en el encargo desde el primer día. Tú pagas la casa, los impuestos y la notaría, y te los calculamos antes de la reserva.",
  ],
  [
    "¿Cuánto tarda en confirmarse una visita?",
    "Nada: el hueco que eliges en la ficha sale de la agenda del agente y queda reservado al momento. Te llega la confirmación y, la víspera, un recordatorio.",
  ],
  [
    "¿Puedo ver una casa fuera de horario?",
    "Sí, a primera hora o al salir del trabajo. Escríbenos y el agente del barrio busca un hueco contigo; los sábados por la mañana también enseñamos casas.",
  ],
  [
    "¿Me ayudáis con la hipoteca?",
    "Te dejamos en cada ficha la cuota orientativa con el Euríbor del día y te ponemos en contacto con dos brókers independientes. No cobramos por ello ni nos llevamos comisión.",
  ],
  [
    "¿Qué pasa si hay varias ofertas por la misma casa?",
    "Se las presentamos todas a quien vende, por escrito y con fecha. Te avisamos si hay otra oferta, sin decirte su importe, para que decidas si mejoras la tuya.",
  ],
];

const DIA = 86_400_000;
const abierta = "md:group-hover:opacity-100 md:group-focus-visible:opacity-100";

export default async function Portada() {
  await connection();
  const [casas, filasBarrios, vendidas, agentes] = await Promise.all([
    destacadas(),
    prisma.barrio.findMany({
      orderBy: { nombre: "asc" },
      select: {
        slug: true,
        nombre: true,
        texto: true,
        foto: true,
        precioM2Ref: true,
        agente: { select: { nombre: true } },
        viviendas: { where: { situacion: { not: "VENDIDA" } }, select: { precio: true, metros: true } },
      },
    }),
    prisma.vivienda.findMany({
      where: { situacion: "VENDIDA", vendidaEn: { not: null } },
      orderBy: { vendidaEn: "desc" },
      take: 8,
      select: { slug: true, precio: true, publicadaEn: true, vendidaEn: true, barrio: { select: { nombre: true } } },
    }),
    prisma.agente.findMany({
      orderBy: { id: "asc" },
      select: { slug: true, nombre: true, cargo: true, foto: true },
    }),
  ]);

  const barrios: BarrioPortada[] = filasBarrios.map((b) => ({
    slug: b.slug,
    nombre: b.nombre,
    texto: b.texto,
    foto: b.foto,
    precioM2: precioM2Barrio(b.viviendas, b.precioM2Ref),
    casas: b.viviendas.length,
    agente: b.agente.nombre,
  }));
  const cinta: Vendida[] = vendidas.map((v) => ({
    slug: v.slug,
    barrio: v.barrio.nombre,
    precio: v.precio,
    dias: Math.max(1, Math.round((v.vendidaEn!.getTime() - v.publicadaEn.getTime()) / DIA)),
  }));

  return (
    <>
      <section className="grid min-h-svh gap-2 bg-cal p-2 md:grid-cols-12 md:gap-0 md:p-2.5" aria-label="Portada">
        <div className="persiana relative h-[64svh] overflow-hidden rounded-inmoit md:col-span-10 md:h-[calc(100svh-20px)]">
          <Image
            src="/fotos/ciudad/portada.webp"
            alt="Vista de Valencia desde lo alto, con los tejados y el puerto al fondo"
            fill
            priority
            sizes="(min-width: 768px) 84vw, 100vw"
            className="persiana-foto object-cover"
          />
          <div className="absolute inset-x-0 top-0 h-[60%] bg-gradient-to-b from-noche/55 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-noche/60 to-transparent" />
          <h1 className="display absolute inset-x-0 top-[22%] px-6 text-center text-[12vw] text-white md:top-[18%] md:text-gigante">
            <span className="linea">
              <span style={{ "--i": 0 } as React.CSSProperties}>Tu casa</span>
            </span>{" "}
            <span className="linea">
              <span style={{ "--i": 1 } as React.CSSProperties}>en Valencia</span>
            </span>
          </h1>
          <p
            className="aparecer absolute bottom-9 left-7 hidden max-w-[30ch] text-[1.125rem] leading-snug text-white lg:block"
            style={{ "--retraso": "1.1s" } as React.CSSProperties}
          >
            Pisos, áticos y casas en seis barrios de la ciudad. Visitas en el día y tasación gratis al momento.
          </p>
          <div
            className="aparecer absolute inset-x-4 bottom-6 grid grid-cols-2 gap-3 sm:inset-x-auto sm:left-1/2 sm:w-[26rem] sm:-translate-x-1/2 md:bottom-9 lg:right-7 lg:left-auto lg:translate-x-0"
            style={{ "--retraso": "0.95s" } as React.CSSProperties}
          >
            <Link href="/viviendas" className={claseBoton("claro", "w-full justify-center")}>
              Busco casa
            </Link>
            <Link href="/vender#tasador" className={claseBoton("claro", "w-full justify-center")}>
              Vendo mi casa
            </Link>
          </div>
        </div>
        <nav aria-label="Secciones" className="flex flex-col overflow-hidden rounded-inmoit md:col-span-2 md:ml-2.5">
          {MUESTRAS.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={`${m.fondo} ${m.tinta} group relative flex h-[52px] items-start overflow-hidden p-4 text-[1rem] outline-offset-[-4px] transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] md:h-auto md:flex-[1_1_0] md:p-5 md:hover:flex-[2.6_1_0] md:focus-visible:flex-[2.6_1_0]`}
            >
              <Image
                src={m.foto}
                alt=""
                fill
                sizes="17vw"
                className={`hidden scale-110 object-cover opacity-0 transition-[opacity,transform] duration-700 md:block md:group-hover:scale-100 md:group-focus-visible:scale-100 ${abierta}`}
              />
              <span className={`absolute inset-0 hidden bg-gradient-to-b from-noche/65 via-noche/5 to-noche/55 opacity-0 transition-opacity duration-500 md:block ${abierta}`} />
              <span className="relative transition-colors duration-300 md:group-hover:text-white md:group-focus-visible:text-white">{m.texto}</span>
              <span
                className={`absolute bottom-5 left-5 hidden translate-y-2 text-pequeno text-white opacity-0 transition-[opacity,transform] duration-500 md:block md:group-hover:translate-y-0 md:group-focus-visible:translate-y-0 ${abierta}`}
              >
                {m.detalle} →
              </span>
            </Link>
          ))}
        </nav>
      </section>

      <section id="viviendas" className="marco scroll-mt-20 bg-cal-2 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-titulo">Recién llegadas</h2>
          <Link href="/viviendas" className="text-[1rem] underline underline-offset-4">
            Ver todas las viviendas
          </Link>
        </div>
        <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {casas.map((v) => (
            <li key={v.id}>
              <TarjetaVivienda v={v} />
            </li>
          ))}
        </ul>
      </section>

      <CintaVendidas vendidas={cinta} />

      <BarriosHorizontal barrios={barrios} />

      <section id="como-trabajamos" className="marco scroll-mt-20 bg-azulejo py-24 text-white" aria-labelledby="titulo-como">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="titulo-como" className="display text-titulo md:col-span-6">
            Cómo trabajamos
          </h2>
          <p className="max-w-[44ch] text-entrada leading-snug text-white/90 md:col-span-5 md:col-start-8 md:self-end">
            Una agencia pequeña, con las cosas claras desde el primer día: quién te atiende, cuándo y por cuánto.
          </p>
        </div>
        <ol className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-3">
          {PASOS.map((p) => (
            <li key={p.titulo}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-inmoit">
                <Image src={p.foto} alt="" fill sizes="(min-width: 768px) 31vw, 100vw" className="object-cover" />
              </div>
              <h3 className="mt-6 text-entrada font-medium">{p.titulo}</h3>
              <p className="mt-2 max-w-[40ch] text-[1rem] text-white/85">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="equipo" className="marco scroll-mt-20 bg-cal py-24" aria-labelledby="titulo-equipo">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="titulo-equipo" className="display text-titulo md:col-span-6">
            Cinco agentes,
            <br />
            cinco teléfonos
          </h2>
          <p className="max-w-[44ch] text-entrada leading-snug md:col-span-5 md:col-start-8 md:self-end">
            Sin centralita: cada barrio tiene una persona que lo conoce y que coge el teléfono. Escríbele directamente.
          </p>
        </div>
        <ul className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {agentes.map((a) => (
            <li key={a.slug} className="border-t border-tinta/20 pt-5">
              <Image src={a.foto} alt="" width={64} height={64} unoptimized className="size-16 rounded-full" />
              <p className="mt-4 text-entrada font-medium">{a.nombre}</p>
              <p className="text-[1rem] text-tinta/75">{a.cargo}</p>
            </li>
          ))}
        </ul>
        <Link href="/contacto#equipo" className="mt-12 inline-block text-[1.0625rem] underline underline-offset-4 hover:text-azulejo">
          Teléfonos y correos del equipo →
        </Link>
      </section>

      <section className="marco grid gap-12 bg-cal-2 py-24 md:grid-cols-12" aria-labelledby="titulo-preguntas">
        <div className="md:col-span-6">
          <h2 id="titulo-preguntas" className="display text-titulo">
            Lo que nos preguntan
          </h2>
          <div className="mt-10 space-y-7">
            {PREGUNTAS.map(([p, r]) => (
              <details key={p} className="group border-b border-tinta/15 pb-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[1.25rem] [&::-webkit-details-marker]:hidden">
                  {p}
                  <span aria-hidden className="text-terracota transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-[52ch] text-tinta/85">{r}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/viviendas" className={claseBoton("primario")}>
              Buscar casa
            </Link>
            <Link href="/vender#tasador" className={claseBoton("linea")}>
              Calcular cuánto vale la mía
            </Link>
          </div>
        </div>
        <div className="relative md:col-span-5 md:col-start-8">
          <div className="relative aspect-[3/4] overflow-hidden rounded-inmoit md:sticky md:top-24">
            <Image src="/fotos/interiores/salon-10.webp" alt="Salón luminoso de una de nuestras casas" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>
    </>
  );
}
