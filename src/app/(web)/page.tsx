import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { claseBoton } from "@/componentes/Boton";
import { TarjetaVivienda } from "@/componentes/TarjetaVivienda";
import { destacadas } from "@/lib/consultas";
import { prisma } from "@/lib/db";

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

const abierta = "md:group-hover:opacity-100 md:group-focus-visible:opacity-100";

export default async function Portada() {
  await connection();
  const [casas, barrios] = await Promise.all([
    destacadas(),
    prisma.barrio.findMany({
      orderBy: { nombre: "asc" },
      select: {
        slug: true,
        nombre: true,
        texto: true,
        foto: true,
        _count: { select: { viviendas: { where: { situacion: { not: "VENDIDA" } } } } },
      },
    }),
  ]);

  return (
    <>
      <section className="grid min-h-svh gap-2 bg-cal p-2 md:grid-cols-12 md:gap-0 md:p-2.5" aria-label="Portada">
        <div className="relative h-[64svh] overflow-hidden rounded-inmoit md:col-span-10 md:h-[calc(100svh-20px)]">
          <Image
            src="/fotos/ciudad/portada.webp"
            alt="Vista de Valencia desde lo alto, con los tejados y el puerto al fondo"
            fill
            priority
            sizes="(min-width: 768px) 84vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 top-0 h-[60%] bg-gradient-to-b from-noche/55 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-noche/60 to-transparent" />
          <h1 className="display absolute inset-x-0 top-[22%] px-6 text-center text-[12vw] text-white md:top-[18%] md:text-gigante">
            Tu casa
            <br />
            en Valencia
          </h1>
          <p className="absolute bottom-9 left-7 hidden max-w-[34ch] text-[1.125rem] leading-snug text-white md:block">
            Pisos, áticos y casas en seis barrios de la ciudad. Visitas en el día y tasación gratis al momento.
          </p>
          <div className="absolute inset-x-0 bottom-6 flex justify-center gap-3 md:bottom-9">
            <Link href="/viviendas" className={claseBoton("claro")}>
              Ver viviendas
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

      <section id="barrios" className="marco scroll-mt-20 bg-piedra py-24" aria-labelledby="titulo-barrios">
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="titulo-barrios" className="display text-titulo md:col-span-6">
            Seis barrios,
            <br />
            seis maneras de vivir
          </h2>
          <p className="max-w-[44ch] text-entrada leading-snug md:col-span-5 md:col-start-8 md:self-end">
            Del casco antiguo a la playa. Elige por dónde quieres pasear el domingo y te enseñamos lo que hay a la venta.
          </p>
        </div>
        <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {barrios.map((b) => (
            <li key={b.slug}>
              <Link href={`/viviendas?barrio=${b.slug}`} className="group block">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-inmoit">
                  <Image
                    src={b.foto}
                    alt={`Una calle de ${b.nombre}`}
                    fill
                    sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-5 flex items-baseline justify-between gap-4">
                  <span className="display text-[2rem]">{b.nombre}</span>
                  <span className="shrink-0 text-[1rem] tabular-nums">
                    {b._count.viviendas} {b._count.viviendas === 1 ? "casa" : "casas"} →
                  </span>
                </span>
                <span className="mt-2 line-clamp-3 block max-w-[46ch] text-[1rem] text-tinta/85">{b.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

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
        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/viviendas" className={claseBoton("claro")}>
            Buscar casa
          </Link>
          <Link href="/vender#tasador" className={claseBoton("linea", "border-white/70 text-white hover:bg-white hover:text-azulejo")}>
            Calcular cuánto vale la mía
          </Link>
        </div>
      </section>
    </>
  );
}
