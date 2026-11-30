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

const PASOS = [
  {
    cuando: "La primera semana",
    titulo: "Vemos tu casa y le ponemos precio",
    texto:
      "El agente de tu barrio la visita contigo, ajusta el precio con lo que se ha vendido cerca y hace las fotos y el plano. Tú no pagas nada por adelantado.",
    foto: "/fotos/interiores/salon-07.webp",
    alt: "Salón luminoso con suelo de madera",
  },
  {
    cuando: "Desde el primer día a la venta",
    titulo: "Visitas en la agenda del agente",
    texto:
      "Cada interesado elige hueco en la ficha de tu casa y tú recibes en tu correo quién ha ido y qué le ha parecido. Si no puedes estar, enseñamos nosotros.",
    foto: "/fotos/interiores/detalle-01.webp",
    alt: "Butaca junto a la ventana de un salón",
  },
  {
    cuando: "Al final",
    titulo: "Oferta, arras y notaría",
    texto:
      "Revisamos la oferta y la hipoteca del comprador, preparamos el contrato de arras y te acompañamos a la firma. Cobramos solo entonces.",
    foto: "/fotos/interiores/detalle-07.webp",
    alt: "Libros y una pluma sobre una mesa junto a la ventana",
  },
];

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
        <div className="grid gap-6 md:grid-cols-12">
          <h2 id="titulo-como" className="display text-titulo md:col-span-6">
            Cómo vendemos
          </h2>
          <p className="max-w-[44ch] text-entrada leading-snug md:col-span-5 md:col-start-8 md:self-end">
            De la primera visita del agente a la firma en la notaría, sin que tengas que perseguir a nadie.
          </p>
        </div>

        <ol className="mt-16 space-y-16 md:space-y-24">
          {PASOS.map((p, i) => (
            <li key={p.cuando} className="grid items-center gap-8 md:grid-cols-12">
              <figure
                className={`relative aspect-[4/3] overflow-hidden rounded-inmoit md:col-span-6 ${i % 2 ? "md:col-start-7" : "md:col-start-1"} md:row-start-1`}
              >
                <Image src={p.foto} alt={p.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </figure>
              <div className={`md:col-span-5 md:row-start-1 ${i % 2 ? "md:col-start-1" : "md:col-start-8"}`}>
                <p className="text-pequeno text-tinta-suave">{p.cuando}</p>
                <h3 className="display mt-3 text-[clamp(1.75rem,1.3rem+1.6vw,2.75rem)]">{p.titulo}</h3>
                <p className="mt-4 max-w-[42ch]">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>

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
