"use client";

import { useMemo, useState } from "react";
import { Mapa, type Vista } from "@/componentes/mapa/Mapa";
import { TarjetaVivienda, type ViviendaTarjeta } from "@/componentes/TarjetaVivienda";
import { euros } from "@/lib/formato";

type Vivienda = ViviendaTarjeta & { lat: number; lng: number };

const corto = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString("es-ES", { maximumFractionDigits: 2 })} M€` : `${Math.round(n / 1000)} mil €`);

/** Lista y mapa a la vez: pasar por una tarjeta enciende su marca y al revés. En móvil, se elige lista o mapa. */
export function CatalogoMapa({ viviendas, vista }: { viviendas: Vivienda[]; vista: Vista | null }) {
  const [activa, setActiva] = useState<number | null>(null);
  const [modo, setModo] = useState<"lista" | "mapa">("lista");
  const marcas = useMemo(
    () =>
      viviendas.map((v) => ({
        id: v.id,
        lat: v.lat,
        lng: v.lng,
        texto: corto(v.precio),
        href: `/viviendas/${v.slug}`,
        titulo: `${v.titulo}, ${euros(v.precio)}`,
      })),
    [viviendas],
  );

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-2 md:hidden" role="group" aria-label="Ver como">
        {(["lista", "mapa"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={modo === m}
            onClick={() => setModo(m)}
            className="min-h-11 rounded-full border border-tinta/30 text-[1rem] aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-cal"
          >
            {m === "lista" ? "Lista" : "Mapa"}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <ul className={`grid content-start gap-x-6 gap-y-14 lg:grid-cols-2 ${modo === "mapa" ? "hidden md:grid" : ""}`}>
          {viviendas.map((v, i) => (
            <li
              key={v.id}
              onMouseEnter={() => setActiva(v.id)}
              onMouseLeave={() => setActiva(null)}
              onFocus={() => setActiva(v.id)}
              onBlur={() => setActiva(null)}
              data-activa={activa === v.id || undefined}
              className="rounded-inmoit transition-shadow data-[activa]:shadow-[0_0_0_6px_var(--cal-2)]"
            >
              <TarjetaVivienda v={v} prioridad={i < 2} tamanos="(min-width: 1024px) 28vw, (min-width: 768px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
        <div className={modo === "lista" ? "hidden md:block" : ""}>
          <Mapa
            etiqueta="Mapa de las viviendas"
            marcas={marcas}
            activa={activa}
            alPasar={setActiva}
            vista={vista}
            className="h-[70svh] md:sticky md:top-24 md:h-[calc(100svh-8rem)]"
          />
          <p className="mt-2 text-pequeno text-tinta-suave">Las marcas señalan la zona, no el portal exacto.</p>
        </div>
      </div>
    </>
  );
}
