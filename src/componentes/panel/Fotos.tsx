"use client";

import Image from "next/image";
import { useActionState, useRef } from "react";
import { borrarFoto, moverFoto, subirFoto } from "@/acciones/panel";
import { Boton } from "@/componentes/Boton";
import { ESTADO_INICIAL } from "@/lib/formularios";

type Foto = { id: number; ruta: string; ilustrativa: boolean };

const boton = "grid size-8 place-items-center rounded-md bg-white/90 text-[0.9375rem] shadow-sm hover:bg-white disabled:opacity-40";

export function Fotos({ viviendaId, fotos }: { viviendaId: number; fotos: Foto[] }) {
  const [estado, subir, subiendo] = useActionState(subirFoto, ESTADO_INICIAL);
  const archivo = useRef<HTMLInputElement>(null);

  return (
    <section className="rounded-xl border border-linea bg-white p-5" aria-labelledby="titulo-fotos">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="titulo-fotos" className="text-[1rem] font-medium">
            Fotos ({fotos.length})
          </h2>
          <p className="text-pequeno text-tinta-suave">La primera es la portada. JPEG, PNG o WebP de hasta 8 MB; se convierten a WebP.</p>
        </div>
        <form action={subir} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={viviendaId} />
          <label className="sr-only" htmlFor="campo-foto">
            Foto nueva
          </label>
          <input
            ref={archivo}
            id="campo-foto"
            type="file"
            name="foto"
            accept="image/jpeg,image/png,image/webp"
            className="max-w-[16rem] text-[0.9375rem] file:mr-3 file:rounded-md file:border-0 file:bg-cal-2 file:px-3 file:py-2"
          />
          <Boton type="submit" variante="oscuro" disabled={subiendo} className="min-h-10">
            {subiendo ? "Subiendo…" : "Subir foto"}
          </Boton>
        </form>
      </div>
      {estado.mensaje && (
        <p role="status" className={`mt-3 text-[0.9375rem] ${estado.ok ? "text-[#2f7a4a]" : "text-terracota"}`}>
          {estado.mensaje}
        </p>
      )}

      {fotos.length === 0 ? (
        <p className="mt-4 text-[0.9375rem] text-tinta-suave">Todavía no tiene fotos: en la web saldrá una foto de Valencia en su lugar.</p>
      ) : (
        <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {fotos.map((f, i) => (
            <li key={f.id} className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-cal-2">
              <Image src={f.ruta} alt={`Foto ${i + 1}`} fill sizes="(min-width: 1024px) 20vw, 45vw" className="object-cover" />
              <span className="absolute top-2 left-2 rounded-md bg-noche/70 px-2 py-0.5 text-pequeno text-white">
                {i === 0 ? "Portada" : i + 1}
                {f.ilustrativa ? " · ilustrativa" : ""}
              </span>
              <div className="absolute right-2 bottom-2 flex gap-1">
                <form action={moverFoto}>
                  <input type="hidden" name="foto" value={f.id} />
                  <input type="hidden" name="hacia" value="antes" />
                  <button type="submit" className={boton} disabled={i === 0} aria-label={`Mover la foto ${i + 1} antes`}>
                    ←
                  </button>
                </form>
                <form action={moverFoto}>
                  <input type="hidden" name="foto" value={f.id} />
                  <input type="hidden" name="hacia" value="despues" />
                  <button type="submit" className={boton} disabled={i === fotos.length - 1} aria-label={`Mover la foto ${i + 1} después`}>
                    →
                  </button>
                </form>
                <form
                  action={borrarFoto}
                  onSubmit={(e) => {
                    if (!confirm("¿Borrar esta foto?")) e.preventDefault();
                  }}
                >
                  <input type="hidden" name="foto" value={f.id} />
                  <button type="submit" className={`${boton} text-terracota`} aria-label={`Borrar la foto ${i + 1}`}>
                    ✕
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
