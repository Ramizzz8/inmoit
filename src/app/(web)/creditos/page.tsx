import type { Metadata } from "next";
import Image from "next/image";
import { PaginaTexto } from "@/componentes/PaginaTexto";
import { CREDITOS } from "@/datos/creditos";

export const metadata: Metadata = { title: "Créditos de las fotos" };

const GRUPOS = [
  { prefijo: "/fotos/ciudad/", titulo: "Valencia" },
  { prefijo: "/fotos/barrios/", titulo: "Barrios" },
  { prefijo: "/fotos/interiores/", titulo: "Interiores y fachadas (imágenes ilustrativas)" },
];

export default function Creditos() {
  const entradas = Object.entries(CREDITOS);
  return (
    <PaginaTexto
      titulo="Créditos de las fotos"
      entrada="Las fotos de Valencia y de los interiores son de otras personas y se usan con licencias libres. Las de las viviendas son ilustrativas: no muestran las casas en venta."
    >
      {GRUPOS.map((g) => (
        <section key={g.prefijo}>
          <h2>{g.titulo}</h2>
          <ul className="mt-6 grid gap-5">
            {entradas
              .filter(([ruta]) => ruta.startsWith(g.prefijo))
              .map(([ruta, c]) => (
                <li key={ruta} className="flex gap-4">
                  <Image src={ruta} alt="" width={96} height={64} className="h-16 w-24 shrink-0 rounded-[6px] object-cover" />
                  <p className="text-[1rem] leading-snug">
                    «{c.titulo || "Sin título"}», de {c.autor}.{" "}
                    {c.licenciaUrl ? <a href={c.licenciaUrl}>{c.licencia}</a> : c.licencia}.{" "}
                    <a href={c.fuente}>Ver original</a>
                  </p>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <h2>Tipografías</h2>
      <p>Gambarino y General Sans, de Indian Type Foundry, con la licencia gratuita de Fontshare.</p>
      <h2>Mapa</h2>
      <p>
        Teselas de OpenFreeMap con datos © colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>.
      </p>
    </PaginaTexto>
  );
}
