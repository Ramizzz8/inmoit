"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useActionState, useState, useTransition } from "react";
import { calcularTasacion, pedirTasacion } from "@/acciones/vendedor";
import { ESTADO_TEXTO } from "@/datos/agencia";
import { euros } from "@/lib/formato";
import { ESTADO_INICIAL } from "@/lib/formularios";
import type { ResultadoTasacion } from "@/lib/vendedores";
import { CifraQueCuenta } from "../animacion/CifraQueCuenta";
import { Boton } from "../Boton";
import { CampoTexto, Casilla, Trampa } from "../formulario/Campos";

type Estado = keyof typeof ESTADO_TEXTO;
type Casa = { barrio: string; metros: string; planta: string; ascensor: boolean; terraza: boolean; garaje: boolean; estado: Estado | "" };

const PASOS = ["Barrio", "La casa", "Estado", "Tu tasación"];

const DESCRIPCION_ESTADO: Record<Estado, string> = {
  A_REFORMAR: "Hay que cambiar cocina, baños o instalaciones.",
  BUEN_ESTADO: "Se puede entrar a vivir, aunque no es nueva.",
  REFORMADO: "Reformada en los últimos diez años.",
  A_ESTRENAR: "Obra nueva o reforma integral sin estrenar.",
};

export function Tasador({ barrios }: { barrios: { slug: string; nombre: string }[] }) {
  const [paso, setPaso] = useState(0);
  const [casa, setCasa] = useState<Casa>({ barrio: "", metros: "", planta: "1", ascensor: true, terraza: false, garaje: false, estado: "" });
  const [resultado, setResultado] = useState<ResultadoTasacion | null>(null);
  const [errorPaso, setErrorPaso] = useState("");
  const [calculando, empezar] = useTransition();
  const [envio, enviar, enviando] = useActionState(pedirTasacion, ESTADO_INICIAL);
  const quieto = useReducedMotion();

  const cambia = (c: Partial<Casa>) => {
    setCasa((a) => ({ ...a, ...c }));
    setErrorPaso("");
  };

  function siguiente() {
    if (paso === 0 && !casa.barrio) return setErrorPaso("Elige el barrio de tu casa.");
    if (paso === 1) {
      const m = Number(casa.metros);
      if (!Number.isInteger(m) || m < 15 || m > 1000) return setErrorPaso("Escribe los metros: entre 15 y 1.000.");
    }
    if (paso === 2) {
      if (!casa.estado) return setErrorPaso("Elige cómo está la casa.");
      empezar(async () => {
        const r = await calcularTasacion({ ...casa, metros: Number(casa.metros), planta: Number(casa.planta) });
        setResultado(r);
        if (r.ok) setPaso(3);
        else setErrorPaso(Object.values(r.errores)[0] ?? "Revisa los datos.");
      });
      return;
    }
    setPaso((p) => p + 1);
  }

  const transicion = quieto ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div className="rounded-inmoit bg-cal p-5 text-tinta md:p-10">
      <ol className="flex gap-2" aria-label="Pasos">
        {PASOS.map((p, i) => (
          <li key={p} className="flex-1">
            <span className={`block h-1 rounded-full transition-colors duration-500 ${i <= paso ? "bg-terracota" : "bg-linea"}`} />
            <span className={`mt-2 hidden text-pequeno sm:block ${i === paso ? "text-tinta" : "text-tinta-suave"}`} aria-current={i === paso ? "step" : undefined}>
              {i + 1}. {p}
            </span>
          </li>
        ))}
      </ol>

      <div className="relative mt-8 min-h-[22rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={paso}
            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
            transition={transicion}
          >
            {paso === 0 && (
              <fieldset>
                <legend className="display text-[clamp(2rem,1.4rem+2vw,3rem)]">¿En qué barrio está?</legend>
                <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-3">
                  {barrios.map((b) => (
                    <label
                      key={b.slug}
                      className="flex min-h-14 cursor-pointer items-center rounded-inmoit border border-linea bg-white px-4 text-[1.0625rem] has-checked:border-terracota has-checked:bg-terracota has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-azulejo"
                    >
                      <input type="radio" name="t-barrio" value={b.slug} checked={casa.barrio === b.slug} onChange={() => cambia({ barrio: b.slug })} className="sr-only" />
                      {b.nombre}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {paso === 1 && (
              <div>
                <p className="display text-[clamp(2rem,1.4rem+2vw,3rem)]">¿Cómo es?</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="t-metros" className="text-[1rem]">
                      Metros construidos
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="t-metros"
                        inputMode="numeric"
                        value={casa.metros}
                        onChange={(e) => cambia({ metros: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                        placeholder="85"
                        className="h-14 w-full rounded-inmoit border border-linea bg-white px-4 pr-12 text-[1.25rem] tabular-nums"
                      />
                      <span className="absolute top-1/2 right-4 -translate-y-1/2 text-tinta-suave">m²</span>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="t-planta" className="text-[1rem]">
                      Planta
                    </label>
                    <select
                      id="t-planta"
                      value={casa.planta}
                      onChange={(e) => cambia({ planta: e.target.value })}
                      className="mt-1.5 h-14 w-full rounded-inmoit border border-linea bg-white px-4 text-[1.0625rem]"
                    >
                      <option value="0">Baja o casa</option>
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1}.ª
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <fieldset className="mt-6">
                  <legend className="text-[1rem]">Tiene…</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(["ascensor", "terraza", "garaje"] as const).map((k) => (
                      <label
                        key={k}
                        className="flex min-h-12 cursor-pointer items-center gap-2 rounded-inmoit border border-linea bg-white px-4 capitalize has-checked:border-tinta has-checked:bg-tinta has-checked:text-cal has-focus-visible:outline-2 has-focus-visible:outline-azulejo"
                      >
                        <input type="checkbox" checked={casa[k]} onChange={(e) => cambia({ [k]: e.target.checked })} className="sr-only" />
                        {k}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {paso === 2 && (
              <fieldset>
                <legend className="display text-[clamp(2rem,1.4rem+2vw,3rem)]">¿En qué estado está?</legend>
                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {(Object.keys(ESTADO_TEXTO) as Estado[]).map((k) => (
                    <label
                      key={k}
                      className="flex cursor-pointer flex-col rounded-inmoit border border-linea bg-white p-4 has-checked:border-terracota has-checked:bg-terracota has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-azulejo"
                    >
                      <input type="radio" name="t-estado" checked={casa.estado === k} onChange={() => cambia({ estado: k })} className="sr-only" />
                      <span className="text-[1.125rem] font-medium">{ESTADO_TEXTO[k]}</span>
                      <span className="mt-1 text-[0.9375rem] opacity-85">{DESCRIPCION_ESTADO[k]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {paso === 3 && resultado?.ok && (
              <div className="grid gap-10 lg:grid-cols-2">
                <div>
                  <p className="text-[1rem] text-tinta-suave">
                    Tu casa en {resultado.barrio} vale entre
                  </p>
                  <p className="display mt-3 text-[clamp(2.4rem,1.2rem+4vw,4.75rem)] leading-[1.02]" data-testid="rango">
                    <CifraQueCuenta valor={resultado.rango.minimo} />
                    <span className="block text-tinta-suave">y</span>
                    <CifraQueCuenta valor={resultado.rango.maximo} duracion={1.7} />
                  </p>
                  <details className="mt-6 text-[1rem]">
                    <summary className="cursor-pointer underline underline-offset-4">Cómo lo hemos calculado</summary>
                    <ul className="mt-3 space-y-1 text-tinta-suave">
                      <li>
                        {casa.metros} m² × {euros(resultado.precioM2)}/m² (media de lo que hemos vendido y tenemos en venta en {resultado.barrio})
                      </li>
                      {resultado.factores.map((f) => (
                        <li key={f.etiqueta}>
                          {f.etiqueta === "Estado" ? `Estado: ${ESTADO_TEXTO[casa.estado as Estado].toLowerCase()}` : f.etiqueta}: ×
                          {f.factor.toLocaleString("es-ES")}
                        </li>
                      ))}
                      <li>Rango de ±6 % redondeado a miles.</li>
                    </ul>
                  </details>
                  <p className="mt-6 text-pequeno text-tinta-suave">
                    Es una estimación orientativa con datos de nuestro catálogo, no una tasación oficial. Para afinarla tenemos que ver la casa.
                  </p>
                  <button type="button" onClick={() => setPaso(0)} className="mt-4 text-[1rem] underline underline-offset-4">
                    Tasar otra casa
                  </button>
                </div>

                {envio.ok ? (
                  <div role="status" className="self-start rounded-inmoit bg-terracota p-6 text-white">
                    <p className="display text-[2rem]">Hecho</p>
                    <p className="mt-3">{envio.mensaje}</p>
                  </div>
                ) : (
                  <form action={enviar} className="space-y-5" noValidate>
                    <p className="display text-[2rem]">¿Te llamamos?</p>
                    <p className="-mt-2 text-[1rem] text-tinta-suave">El agente del barrio te llama, sin compromiso, para afinar el precio.</p>
                    {Object.entries({ ...casa, metros: casa.metros }).map(([k, v]) => (
                      <input key={k} type="hidden" name={k} value={typeof v === "boolean" ? (v ? "1" : "") : v} />
                    ))}
                    <CampoTexto nombre="nombre" etiqueta="Nombre" autoComplete="name" estado={envio} />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <CampoTexto nombre="telefono" etiqueta="Teléfono" type="tel" autoComplete="tel" estado={envio} />
                      <CampoTexto nombre="email" etiqueta="Correo" type="email" autoComplete="email" estado={envio} />
                    </div>
                    <fieldset>
                      <legend className="text-[1rem]">¿Cuándo te va mejor?</legend>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(
                          [
                            ["manana", "Por la mañana"],
                            ["tarde", "Por la tarde"],
                            ["cualquiera", "Me da igual"],
                          ] as const
                        ).map(([k, t]) => (
                          <label
                            key={k}
                            className="flex min-h-11 cursor-pointer items-center rounded-inmoit border border-linea bg-white px-4 text-[1rem] has-checked:border-tinta has-checked:bg-tinta has-checked:text-cal"
                          >
                            <input type="radio" name="franja" value={k} defaultChecked={(envio.datos?.franja ?? "cualquiera") === k} className="sr-only" />
                            {t}
                          </label>
                        ))}
                      </div>
                      {envio.errores?.franja && <p className="mt-1.5 text-[0.9375rem] text-terracota">{envio.errores.franja}</p>}
                    </fieldset>
                    <Trampa />
                    <Casilla estado={envio} />
                    {envio.mensaje && (
                      <p role="alert" className="text-[1rem] text-terracota">
                        {envio.mensaje}
                      </p>
                    )}
                    <Boton type="submit" disabled={enviando} className="w-full">
                      {enviando ? "Enviando…" : "Que me llamen"}
                    </Boton>
                  </form>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {paso < 3 && (
        <div className="mt-8 flex items-center justify-between gap-4">
          {paso > 0 ? (
            <button type="button" onClick={() => setPaso((p) => p - 1)} className="min-h-11 text-[1rem] underline underline-offset-4">
              Atrás
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-4">
            {errorPaso && (
              <p role="alert" className="text-[1rem] text-terracota">
                {errorPaso}
              </p>
            )}
            <Boton type="button" onClick={siguiente} disabled={calculando}>
              {paso === 2 ? (calculando ? "Calculando…" : "Ver cuánto vale") : "Siguiente"}
            </Boton>
          </div>
        </div>
      )}
    </div>
  );
}
