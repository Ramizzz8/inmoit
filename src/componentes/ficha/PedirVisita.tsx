"use client";

import { useActionState, useMemo, useState } from "react";
import { pedirVisita } from "@/acciones/visita";
import { ESTADO_INICIAL } from "@/lib/formularios";
import { Boton } from "../Boton";
import { CampoTexto, Casilla, Trampa } from "../formulario/Campos";

const fmtDia = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", weekday: "short", day: "numeric", month: "short" });
const fmtClave = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" });
const fmtHora = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit" });

export function PedirVisita({ slug, huecos, agente }: { slug: string; huecos: string[]; agente: string }) {
  const [estado, enviar, enviando] = useActionState(pedirVisita, ESTADO_INICIAL);

  const dias = useMemo(() => {
    const m = new Map<string, Date[]>();
    for (const h of huecos) {
      const d = new Date(h);
      const k = fmtClave.format(d);
      m.set(k, [...(m.get(k) ?? []), d]);
    }
    return [...m.entries()];
  }, [huecos]);

  const [dia, setDia] = useState(0);
  const [elegido, setElegido] = useState<string>(estado.datos?.inicio ?? "");

  if (estado.ok) {
    return (
      <div role="status" className="rounded-inmoit bg-azulejo p-6 text-white">
        <p className="display text-[2rem]">Visita pedida</p>
        <p className="mt-3">{estado.mensaje}</p>
        <p className="mt-3 text-[1rem] text-white/85">
          {agente} te llamará para confirmarla. Si al final no puedes ir, llámanos y la movemos.
        </p>
      </div>
    );
  }

  return (
    <form action={enviar} className="space-y-5" noValidate>
      <input type="hidden" name="vivienda" value={slug} />
      <fieldset className="min-w-0">
        <legend className="text-[1rem] font-medium">Elige día y hora</legend>
        {dias.length === 0 ? (
          <p className="mt-2 text-tinta-suave">No quedan huecos esta semana. Llámanos y lo cuadramos.</p>
        ) : (
          <>
            <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2" role="tablist" aria-label="Días">
              {dias.map(([k, hs], i) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={dia === i}
                  onClick={() => setDia(i)}
                  className="shrink-0 rounded-inmoit border border-linea px-3 py-2 text-[0.9375rem] capitalize aria-selected:border-tinta aria-selected:bg-tinta aria-selected:text-cal"
                >
                  {fmtDia.format(hs[0])}
                </button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {dias[Math.min(dia, dias.length - 1)][1].map((h) => {
                const iso = h.toISOString();
                return (
                  <label
                    key={iso}
                    className="flex h-11 cursor-pointer items-center justify-center rounded-inmoit border border-linea bg-white text-[1rem] tabular-nums has-checked:border-azulejo has-checked:bg-azulejo has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-azulejo"
                  >
                    <input
                      type="radio"
                      name="inicio"
                      value={iso}
                      checked={elegido === iso}
                      onChange={() => setElegido(iso)}
                      className="sr-only"
                    />
                    {fmtHora.format(h)}
                  </label>
                );
              })}
            </div>
          </>
        )}
        {estado.errores?.inicio && (
          <p className="mt-2 text-[1rem] text-terracota" role="alert">
            {estado.errores.inicio}
          </p>
        )}
      </fieldset>

      <CampoTexto nombre="nombre" etiqueta="Nombre" autoComplete="name" estado={estado} />
      <div className="grid gap-5 sm:grid-cols-2">
        <CampoTexto nombre="telefono" etiqueta="Teléfono" type="tel" autoComplete="tel" estado={estado} />
        <CampoTexto nombre="email" etiqueta="Correo" type="email" autoComplete="email" estado={estado} />
      </div>
      <CampoTexto nombre="mensaje" etiqueta="Mensaje (opcional)" area estado={estado} />
      <Trampa />
      <Casilla estado={estado} />
      {estado.mensaje && (
        <p className="text-[1rem] text-terracota" role="alert">
          {estado.mensaje}
        </p>
      )}
      <Boton type="submit" disabled={enviando} className="w-full">
        {enviando ? "Enviando…" : "Pedir visita"}
      </Boton>
    </form>
  );
}
