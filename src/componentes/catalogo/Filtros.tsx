"use client";

import { useRouter } from "next/navigation";
import { useRef, useTransition, type ReactNode } from "react";
import { TIPO_TEXTO } from "@/datos/agencia";
import type { Filtros as F } from "@/lib/filtros";

const PRECIOS = [150000, 200000, 250000, 300000, 400000, 500000, 700000];

const campo =
  "h-12 w-full appearance-none rounded-inmoit border border-linea bg-white px-4 pr-9 text-[1rem] text-tinta";

function Campo({ etiqueta, id, children }: { etiqueta: string; id: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-pequeno text-tinta-suave">
        {etiqueta}
      </label>
      <div className="relative">
        {children}
        <svg aria-hidden width="12" height="8" viewBox="0 0 12 8" className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2">
          <path d="M1 1l5 5 5-5" stroke="currentColor" fill="none" strokeWidth="1.6" />
        </svg>
      </div>
    </div>
  );
}

export function Filtros({ f, barrios }: { f: F; barrios: { slug: string; nombre: string }[] }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [cargando, empezar] = useTransition();

  function aplicar() {
    if (!form.current) return;
    const datos = new FormData(form.current);
    const p = new URLSearchParams();
    for (const [k, v] of datos) if (typeof v === "string" && v !== "") p.set(k, v);
    const q = p.toString();
    empezar(() => router.replace(q ? `/viviendas?${q}` : "/viviendas", { scroll: false }));
  }

  return (
    <form
      ref={form}
      method="get"
      action="/viviendas"
      onChange={aplicar}
      onSubmit={(e) => {
        e.preventDefault();
        aplicar();
      }}
      aria-busy={cargando}
      className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]"
    >
      <Campo etiqueta="Barrio" id="f-barrio">
        <select id="f-barrio" name="barrio" defaultValue={f.barrio ?? ""} className={campo}>
          <option value="">Todos</option>
          {barrios.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.nombre}
            </option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Tipo" id="f-tipo">
        <select id="f-tipo" name="tipo" defaultValue={f.tipo ?? ""} className={campo}>
          <option value="">Todos</option>
          {Object.entries(TIPO_TEXTO).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Precio máximo" id="f-precio">
        <select id="f-precio" name="precio_max" defaultValue={f.precioMax ?? ""} className={campo}>
          <option value="">Sin límite</option>
          {PRECIOS.map((p) => (
            <option key={p} value={p}>
              {p.toLocaleString("es-ES")} €
            </option>
          ))}
          {f.precioMax && !PRECIOS.includes(f.precioMax) && (
            <option value={f.precioMax}>{f.precioMax.toLocaleString("es-ES")} €</option>
          )}
        </select>
      </Campo>
      <Campo etiqueta="Habitaciones" id="f-hab">
        <select id="f-hab" name="habitaciones" defaultValue={f.habitaciones ?? ""} className={campo}>
          <option value="">Cualquiera</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n} o más
            </option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Ordenar" id="f-orden">
        <select id="f-orden" name="orden" defaultValue={f.orden ?? "novedad"} className={campo}>
          <option value="novedad">Más recientes</option>
          <option value="precio_asc">Más baratas</option>
          <option value="precio_desc">Más caras</option>
          <option value="m2">Más metros</option>
        </select>
      </Campo>
      <fieldset className="col-span-2 flex flex-wrap items-end gap-x-5 gap-y-2 md:col-span-4 lg:col-span-1">
        <legend className="sr-only">Extras</legend>
        {(
          [
            ["terraza", "Terraza"],
            ["ascensor", "Ascensor"],
            ["garaje", "Garaje"],
            ["vendidas", "Ver vendidas"],
          ] as const
        ).map(([k, t]) => (
          <label key={k} className="flex h-12 cursor-pointer items-center gap-2 text-[1rem] whitespace-nowrap">
            <input type="checkbox" name={k} value="1" defaultChecked={!!f[k]} className="size-[18px] accent-azulejo" />
            {t}
          </label>
        ))}
      </fieldset>
      <noscript>
        <button type="submit" className="h-12 rounded-inmoit bg-azulejo px-5 text-white">
          Aplicar
        </button>
      </noscript>
    </form>
  );
}
