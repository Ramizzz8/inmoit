"use client";

import { useActionState } from "react";
import type { Estado } from "@/lib/formularios";
import { ESTADO_INICIAL } from "@/lib/formularios";

/** Desplegable que guarda el estado nada más cambiarlo (con botón por si no hay JavaScript). */
export function SelectorEstado({
  id,
  actual,
  opciones,
  accion,
  etiqueta,
}: {
  id: number;
  actual: string;
  opciones: Record<string, string>;
  accion: (e: Estado, f: FormData) => Promise<Estado>;
  etiqueta: string;
}) {
  const [estado, enviar, enviando] = useActionState(accion, ESTADO_INICIAL);
  return (
    <form action={enviar} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`estado-${id}`}>
        {etiqueta}
      </label>
      {/* La clave lo vuelve a montar con el valor guardado: React resetea el formulario tras la acción. */}
      <select
        key={actual}
        id={`estado-${id}`}
        name="estado"
        defaultValue={actual}
        disabled={enviando}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="h-9 rounded-lg border border-linea bg-white px-2 text-[0.9375rem]"
      >
        {Object.entries(opciones).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="h-9 rounded-lg border border-linea px-3">
          Guardar
        </button>
      </noscript>
      <span role="status" className={`text-pequeno ${estado.ok ? "text-[#2f7a4a]" : "text-terracota"}`}>
        {enviando ? "Guardando…" : estado.mensaje && (estado.ok ? "Guardado" : estado.mensaje)}
      </span>
    </form>
  );
}
