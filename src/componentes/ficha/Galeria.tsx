"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, ViewTransition } from "react";
import { ImagenIlustrativa } from "../Etiqueta";

type Foto = { ruta: string; credito: string; ilustrativa: boolean };

export function Galeria({ fotos, titulo, slug }: { fotos: Foto[]; titulo: string; slug: string }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const toque = useRef<number | null>(null);

  const mover = useCallback(
    (d: number) => setAbierta((i) => (i === null ? i : (i + d + fotos.length) % fotos.length)),
    [fotos.length],
  );

  useEffect(() => {
    const dlg = dialogo.current;
    if (!dlg) return;
    if (abierta !== null && !dlg.open) dlg.showModal();
    if (abierta === null && dlg.open) dlg.close();
  }, [abierta]);

  useEffect(() => {
    if (abierta === null) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") mover(1);
      if (e.key === "ArrowLeft") mover(-1);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [abierta, mover]);

  const [principal, ...resto] = fotos;

  return (
    <>
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-2 md:gap-2.5">
        <button
          type="button"
          onClick={() => setAbierta(0)}
          data-cursor="Ampliar"
          className="relative aspect-[4/3] overflow-hidden rounded-inmoit bg-cal-2 md:col-span-3 md:row-span-2 md:aspect-auto md:h-[min(72svh,720px)]"
        >
          {/* Misma foto que la tarjeta: al entrar en la ficha crece desde ella. */}
          <ViewTransition name={`foto-${slug}`} share="foto-crece" default="none">
            <Image src={principal.ruta} alt={`${titulo}: foto principal`} fill priority sizes="(min-width: 768px) 75vw, 100vw" className="object-cover" />
          </ViewTransition>
          {principal.ilustrativa && <ImagenIlustrativa className="absolute bottom-3 left-3" />}
        </button>
        {resto.slice(0, 2).map((f, i) => (
          <button
            key={f.ruta}
            type="button"
            onClick={() => setAbierta(i + 1)}
            className="relative hidden overflow-hidden rounded-inmoit bg-cal-2 md:block"
          >
            <Image src={f.ruta} alt={`${titulo}: foto ${i + 2}`} fill sizes="25vw" className="object-cover" />
            {i === 1 && fotos.length > 3 && (
              <span className="absolute inset-0 flex items-center justify-center bg-noche/45 text-[1.125rem] text-white">
                Ver las {fotos.length} fotos
              </span>
            )}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setAbierta(0)} className="mt-3 text-[1rem] underline underline-offset-4 md:hidden">
        Ver las {fotos.length} fotos
      </button>

      <dialog
        ref={dialogo}
        onClose={() => setAbierta(null)}
        aria-label={`Fotos de ${titulo}`}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-noche p-0 text-cal backdrop:bg-noche"
      >
        {abierta !== null && (
          <div
            className="relative flex h-full flex-col"
            onPointerDown={(e) => (toque.current = e.clientX)}
            onPointerUp={(e) => {
              if (toque.current === null) return;
              const d = e.clientX - toque.current;
              if (Math.abs(d) > 50) mover(d < 0 ? 1 : -1);
              toque.current = null;
            }}
          >
            <div className="flex items-center justify-between p-4 md:p-6">
              <p className="text-[1rem] tabular-nums">
                {abierta + 1} / {fotos.length}
              </p>
              <button type="button" onClick={() => setAbierta(null)} className="min-h-11 px-3 text-[1rem] underline underline-offset-4">
                Cerrar
              </button>
            </div>
            <div className="relative flex-1">
              <Image
                key={fotos[abierta].ruta}
                src={fotos[abierta].ruta}
                alt={`${titulo}: foto ${abierta + 1}`}
                fill
                sizes="100vw"
                loading="eager"
                className="object-contain select-none"
                draggable={false}
              />
            </div>
            <div className="flex items-center justify-between gap-4 p-4 md:p-6">
              <button type="button" onClick={() => mover(-1)} className="min-h-11 px-3 text-[1rem]" aria-label="Foto anterior">
                ← Anterior
              </button>
              <p className="hidden text-pequeno text-cal/70 md:block">{fotos[abierta].ilustrativa ? "Imagen ilustrativa · " : ""}{fotos[abierta].credito}</p>
              <button type="button" onClick={() => mover(1)} className="min-h-11 px-3 text-[1rem]" aria-label="Foto siguiente">
                Siguiente →
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
