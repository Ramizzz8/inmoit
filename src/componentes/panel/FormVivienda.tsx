"use client";

import { useActionState } from "react";
import { guardarCasa } from "@/acciones/panel";
import { Boton } from "@/componentes/Boton";
import type { Estado } from "@/lib/formularios";

type Opcion = [string, string];

const campo = "mt-1 h-11 w-full rounded-lg border border-linea bg-white px-3 text-[1rem] aria-invalid:border-terracota";

type Ctx = { d: Record<string, string>; err: Record<string, string> };

function Texto({ c, n, et, tipo = "text", ancho = "" }: { c: Ctx; n: string; et: string; tipo?: string; ancho?: string }) {
  return (
    <label className={`block text-[0.9375rem] ${ancho}`}>
      {et}
      <input
        name={n}
        type={tipo}
        defaultValue={c.d[n] ?? ""}
        inputMode={tipo === "number" ? "numeric" : undefined}
        aria-invalid={c.err[n] ? true : undefined}
        className={campo}
      />
      {c.err[n] && <span className="mt-1 block text-pequeno text-terracota">{c.err[n]}</span>}
    </label>
  );
}

function Lista({ c, n, et, ops }: { c: Ctx; n: string; et: string; ops: Opcion[] }) {
  return (
    <label className="block text-[0.9375rem]">
      {et}
      <select name={n} defaultValue={c.d[n] ?? ""} aria-invalid={c.err[n] ? true : undefined} className={campo}>
        <option value="" disabled>
          Elige…
        </option>
        {ops.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
      {c.err[n] && <span className="mt-1 block text-pequeno text-terracota">{c.err[n]}</span>}
    </label>
  );
}

function Marca({ c, n, et }: { c: Ctx; n: string; et: string }) {
  return (
    <label className="flex items-center gap-2 text-[0.9375rem]">
      <input type="checkbox" name={n} defaultChecked={c.d[n] === "on"} className="size-[18px] accent-azulejo" />
      {et}
    </label>
  );
}

export function FormVivienda({
  id,
  inicial,
  barrios,
  tipos,
  estados,
  situaciones,
}: {
  id?: number;
  inicial: Record<string, string>;
  barrios: Opcion[];
  tipos: Opcion[];
  estados: Opcion[];
  situaciones: Opcion[];
}) {
  const [estado, accion, enviando] = useActionState(guardarCasa, { ok: false, datos: inicial } as Estado);
  const d = estado.datos ?? inicial;
  const err = estado.errores ?? {};
  const c = { d, err };

  // La clave fuerza a React a repintar los campos con lo que devolvió el servidor.
  return (
    <form action={accion} key={JSON.stringify(d)} className="space-y-6">
      {id && <input type="hidden" name="id" value={id} />}
      <fieldset className="grid gap-4 rounded-xl border border-linea bg-white p-5 md:grid-cols-6">
        <legend className="px-1 text-[1rem] font-medium">La vivienda</legend>
        <Texto c={c} n="titulo" et="Título del anuncio" ancho="md:col-span-6" />
        <div className="md:col-span-2">
          <Lista c={c} n="barrio" et="Barrio" ops={barrios} />
        </div>
        <div className="md:col-span-2">
          <Lista c={c} n="tipo" et="Tipo" ops={tipos} />
        </div>
        <div className="md:col-span-2">
          <Lista c={c} n="estado" et="Estado" ops={estados} />
        </div>
        <Texto c={c} n="precio" et="Precio (€)" tipo="number" ancho="md:col-span-2" />
        <Texto c={c} n="metros" et="Metros construidos" tipo="number" ancho="md:col-span-2" />
        <Texto c={c} n="planta" et="Planta" tipo="number" ancho="md:col-span-2" />
        <Texto c={c} n="habitaciones" et="Habitaciones" tipo="number" ancho="md:col-span-2" />
        <Texto c={c} n="banos" et="Baños" tipo="number" ancho="md:col-span-2" />
        <Texto c={c} n="anio" et="Año de construcción" tipo="number" ancho="md:col-span-2" />
        <Texto c={c} n="orientacion" et="Orientación" ancho="md:col-span-3" />
        <div className="md:col-span-3">
          <Lista c={c} n="certificado" et="Certificado energético" ops={["A", "B", "C", "D", "E", "F", "G"].map((l) => [l, l])} />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 md:col-span-6">
          <Marca c={c} n="ascensor" et="Ascensor" />
          <Marca c={c} n="terraza" et="Terraza" />
          <Marca c={c} n="garaje" et="Garaje" />
          <Marca c={c} n="destacada" et="Destacada en la portada" />
        </div>
        <label className="block text-[0.9375rem] md:col-span-6">
          Descripción
          <textarea
            name="descripcion"
            rows={6}
            maxLength={4000}
            defaultValue={d.descripcion ?? ""}
            aria-invalid={err.descripcion ? true : undefined}
            className="mt-1 w-full rounded-lg border border-linea bg-white px-3 py-2 text-[1rem] aria-invalid:border-terracota"
          />
          {err.descripcion && <span className="mt-1 block text-pequeno text-terracota">{err.descripcion}</span>}
        </label>
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl border border-linea bg-white p-5 md:grid-cols-6">
        <legend className="px-1 text-[1rem] font-medium">Situación</legend>
        <div className="md:col-span-3">
          <Lista c={c} n="situacion" et="Situación" ops={situaciones} />
        </div>
        <label className="block text-[0.9375rem] md:col-span-3">
          Fecha de venta <span className="text-tinta-suave">(solo si está vendida; vacía = hoy)</span>
          <input type="date" name="vendidaEn" defaultValue={d.vendidaEn ?? ""} aria-invalid={err.vendidaEn ? true : undefined} className={campo} />
          {err.vendidaEn && <span className="mt-1 block text-pequeno text-terracota">{err.vendidaEn}</span>}
        </label>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <Boton type="submit" disabled={enviando}>
          {enviando ? "Guardando…" : id ? "Guardar cambios" : "Crear vivienda"}
        </Boton>
        {estado.mensaje && (
          <p role="status" className={`text-[0.9375rem] ${estado.ok ? "text-[#2f7a4a]" : "text-terracota"}`}>
            {estado.mensaje}
          </p>
        )}
      </div>
    </form>
  );
}
