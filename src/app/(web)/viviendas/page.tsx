import type { Metadata } from "next";
import Link from "next/link";
import { Filtros } from "@/componentes/catalogo/Filtros";
import { TarjetaVivienda } from "@/componentes/TarjetaVivienda";
import { buscarViviendas, slugsBarrios } from "@/lib/consultas";
import { parseFiltros } from "@/lib/filtros";

export const metadata: Metadata = {
  title: "Viviendas en venta en Valencia",
  description: "Pisos, áticos, dúplex y casas en venta en Ruzafa, El Carmen, Cabanyal, Benimaclet, Ciutat Vella y Campanar.",
};

export default async function Catalogo({ searchParams }: PageProps<"/viviendas">) {
  const sp = await searchParams;
  const barrios = await slugsBarrios();
  const f = parseFiltros(sp, barrios.map((b) => b.slug));
  const viviendas = await buscarViviendas(f);
  const nombreBarrio = barrios.find((b) => b.slug === f.barrio)?.nombre;

  return (
    <div className="marco pt-28 pb-24 md:pt-36">
      <h1 className="display text-titulo max-w-[16ch]">
        {nombreBarrio ? `Viviendas en ${nombreBarrio}` : "Viviendas en venta en Valencia"}
      </h1>
      <div className="mt-10 border-y border-linea py-6">
        <Filtros key={JSON.stringify(f)} f={f} barrios={barrios} />
      </div>
      <p data-testid="contador" aria-live="polite" className="mt-6 text-[1rem] text-tinta-suave">
        {viviendas.length === 1 ? "1 vivienda" : `${viviendas.length} viviendas`}
      </p>

      {viviendas.length === 0 ? (
        <div className="mt-16 max-w-[44ch]">
          <p className="display text-[2.25rem]">Ninguna vivienda con estos filtros</p>
          <p className="mt-4 text-tinta-suave">
            Prueba a subir el precio o quitar algún extra. También puedes contarnos qué buscas y te avisamos cuando entre algo.
          </p>
          <div className="mt-6 flex gap-6">
            <Link href="/viviendas" className="underline underline-offset-4">
              Quitar los filtros
            </Link>
            <Link href="/contacto" className="underline underline-offset-4">
              Contarnos qué buscas
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-8 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {viviendas.map((v, i) => (
            <li key={v.id}>
              <TarjetaVivienda v={v} prioridad={i < 3} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
