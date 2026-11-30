import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { claseBoton } from "@/componentes/Boton";
import { Tasador } from "@/componentes/tasador/Tasador";
import { slugsBarrios } from "@/lib/consultas";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Vender tu casa en Valencia",
  description: "Calcula al momento cuánto vale tu casa en Valencia y deja que el agente de tu barrio la venda.",
};

const DIA = 24 * 60 * 60 * 1000;

const PREGUNTAS = [
  [
    "¿Cuánto cobráis?",
    "Un 3 % más IVA del precio de venta, y solo si la vendemos. Las fotos, el plano y la publicidad van incluidos.",
  ],
  ["¿Tengo que firmar exclusiva?", "No. Te proponemos tres meses en exclusiva porque así podemos invertir más en la venta, pero puedes elegir."],
  [
    "¿Qué papeles necesito?",
    "Nota simple, certificado energético, último recibo del IBI y de la comunidad. Si te falta alguno, lo pedimos nosotros.",
  ],
  ["¿Puedo vender si aún tengo hipoteca?", "Sí. Se cancela el día de la firma con el dinero de la venta; lo coordinamos con tu banco."],
  ["¿Quién enseña la casa?", "El agente de tu barrio. Tú no tienes que estar si no quieres, y te contamos cómo ha ido cada visita."],
];

export default async function Vender() {
  await connection();
  const [barrios, vendidas] = await Promise.all([
    slugsBarrios(),
    prisma.vivienda.findMany({ where: { situacion: "VENDIDA", vendidaEn: { not: null } }, select: { publicadaEn: true, vendidaEn: true } }),
  ]);
  const dias = vendidas.length
    ? Math.round(vendidas.reduce((s, v) => s + (v.vendidaEn!.getTime() - v.publicadaEn.getTime()) / DIA, 0) / vendidas.length)
    : null;

  return (
    <>
      <section className="marco grid gap-10 bg-terracota pt-28 pb-16 text-white md:grid-cols-12 md:pt-36 md:pb-24">
        <div className="md:col-span-7">
          <h1 className="display text-gigante">
            Vende tu casa
            <br />
            sin sorpresas
          </h1>
          <p className="mt-8 max-w-[40ch] text-entrada leading-snug">
            Responde tres preguntas y te decimos al momento cuánto vale, con los precios reales de tu barrio.
          </p>
          <a href="#tasador" className={claseBoton("claro", "mt-8")}>
            Calcular cuánto vale
          </a>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-inmoit md:col-span-4 md:col-start-9">
          <Image
            src="/fotos/ciudad/balcon-ruzafa.webp"
            alt="Balcón de hierro forjado en una fachada de Ruzafa"
            fill
            priority
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section id="tasador" className="marco scroll-mt-20 bg-terracota pb-24" aria-label="Tasador">
        <Tasador barrios={barrios} />
      </section>

      <section className="marco py-24" aria-labelledby="titulo-como">
        <div className="grid gap-12 md:grid-cols-12">
          <h2 id="titulo-como" className="display text-titulo md:col-span-6 md:col-start-7">
            Cómo vendemos
          </h2>
          <figure className="relative aspect-[3/4] overflow-hidden rounded-inmoit md:col-span-4 md:row-start-1">
            <Image src="/fotos/interiores/salon-07.webp" alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
          </figure>
          <p className="max-w-[36ch] md:col-span-4 md:col-start-6 md:row-start-2 md:-mt-40">
            <strong className="font-medium">La primera semana</strong>, el agente de tu barrio ve la casa, ajusta el precio con lo que se ha
            vendido cerca y hace las fotos y el plano.
          </p>
          <figure className="relative aspect-square overflow-hidden rounded-inmoit md:col-span-3 md:col-start-6 md:row-start-3 md:-mt-16">
            <Image src="/fotos/interiores/detalle-03.webp" alt="" fill sizes="(min-width: 768px) 25vw, 100vw" className="object-cover" />
          </figure>
          <p className="max-w-[36ch] md:col-span-3 md:col-start-10 md:row-start-3 md:-mt-16">
            <strong className="font-medium">Desde el primer día</strong>, cada interesado elige hueco en la agenda del agente y tú ves en tu
            correo quién ha ido y qué ha dicho.
          </p>
          <figure className="relative aspect-[16/10] overflow-hidden rounded-inmoit md:col-span-5 md:col-start-8 md:row-start-4">
            <Image src="/fotos/interiores/salon-14.webp" alt="" fill sizes="(min-width: 768px) 42vw, 100vw" className="object-cover" />
          </figure>
          <p className="max-w-[36ch] md:col-span-4 md:col-start-3 md:row-start-4 md:self-center">
            <strong className="font-medium">Al final</strong>, revisamos la oferta, las arras y la hipoteca del comprador, y te acompañamos a la
            notaría.
          </p>
        </div>

        <dl className="mt-24 grid gap-8 border-t border-linea pt-10 sm:grid-cols-3">
          <div>
            <dt className="text-pequeno text-tinta-suave">Días de media hasta vender</dt>
            <dd className="display mt-2 text-titulo tabular-nums">{dias ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-pequeno text-tinta-suave">Comisión, solo si vendemos</dt>
            <dd className="display mt-2 text-titulo">3 %</dd>
          </div>
          <div>
            <dt className="text-pequeno text-tinta-suave">Barrios en los que trabajamos</dt>
            <dd className="display mt-2 text-titulo tabular-nums">{barrios.length}</dd>
          </div>
        </dl>
      </section>

      <section className="marco grid gap-12 bg-noche py-24 text-cal md:grid-cols-12" aria-labelledby="titulo-preguntas">
        <div className="md:col-span-6">
          <h2 id="titulo-preguntas" className="display text-titulo">
            Lo que nos preguntan
          </h2>
          <div className="mt-10 space-y-7">
            {PREGUNTAS.map(([p, r]) => (
              <details key={p} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[1.25rem] [&::-webkit-details-marker]:hidden">
                  {p}
                  <span aria-hidden className="text-piedra transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-[52ch] text-cal/80">{r}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="relative md:col-span-5 md:col-start-8">
          <div className="relative aspect-[3/4] overflow-hidden rounded-inmoit">
            <Image src="/fotos/ciudad/torres-de-serranos.webp" alt="Torres de Serranos, Valencia" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>
    </>
  );
}
