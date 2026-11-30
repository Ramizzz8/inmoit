"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import { euros } from "@/lib/formato";

export type BarrioPortada = {
  slug: string;
  nombre: string;
  texto: string;
  foto: string;
  precioM2: number;
  casas: number;
  agente: string;
};

// Solo en pantallas anchas y si la persona no pide menos movimiento; si no, carrusel normal.
const CONSULTA = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
const suscribir = (aviso: () => void) => {
  const m = window.matchMedia(CONSULTA);
  m.addEventListener("change", aviso);
  return () => m.removeEventListener("change", aviso);
};
const useFijo = () => useSyncExternalStore(suscribir, () => window.matchMedia(CONSULTA).matches, () => false);

function Panel({ b, i, total, fijo }: { b: BarrioPortada; i: number; total: number; fijo: boolean }) {
  return (
    <article
      className={`grid shrink-0 gap-6 ${
        fijo ? "h-svh w-screen grid-cols-12 items-center px-[var(--margen)] pt-24 pb-10" : "w-[85vw] snap-start sm:w-[60vw]"
      }`}
      aria-roledescription="barrio"
      aria-label={`${b.nombre}, ${i + 1} de ${total}`}
    >
      <div className={`relative overflow-hidden rounded-inmoit ${fijo ? "col-span-6 h-full" : "aspect-[4/3]"}`}>
        <Image src={b.foto} alt={`Una calle de ${b.nombre}`} fill sizes={fijo ? "50vw" : "85vw"} className="object-cover" />
      </div>
      <div className={fijo ? "col-span-5 col-start-8" : ""}>
        <h3 className={`display ${fijo ? "text-[clamp(3rem,5vw,5.5rem)]" : "text-[2.25rem]"}`}>{b.nombre}</h3>
        <p className={`mt-4 max-w-[42ch] ${fijo ? "text-entrada leading-snug" : "text-[1rem]"}`}>{b.texto}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-tinta/20 pt-4">
          <div>
            <dt className="text-pequeno text-tinta/70">Precio medio</dt>
            <dd className="mt-1 text-[1.25rem] tabular-nums">{euros(b.precioM2)}/m²</dd>
          </div>
          <div>
            <dt className="text-pequeno text-tinta/70">A la venta</dt>
            <dd className="mt-1 text-[1.25rem] tabular-nums">
              {b.casas} {b.casas === 1 ? "casa" : "casas"}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-[1rem] text-tinta/80">Lo lleva {b.agente}.</p>
        <Link href={`/viviendas?barrio=${b.slug}`} className="mt-6 inline-block text-[1.0625rem] underline underline-offset-4 hover:text-azulejo">
          Ver las casas de {b.nombre} →
        </Link>
      </div>
    </article>
  );
}

export function BarriosHorizontal({ barrios }: { barrios: BarrioPortada[] }) {
  const fijo = useFijo();
  const seccion = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: seccion, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${(barrios.length - 1) * 100}vw`]);
  const avance = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const cabecera = (
    <div className={fijo ? "absolute inset-x-0 top-0 z-10 flex items-end justify-between gap-6 px-[var(--margen)] pt-24" : "mb-8"}>
      <h2 id="titulo-barrios" className={`display ${fijo ? "sr-only" : "text-titulo"}`}>
        Nuestros barrios
      </h2>
      {!fijo && (
        <p className="mt-4 max-w-[44ch] text-entrada leading-snug">
          Del casco antiguo a la playa. Elige por dónde quieres pasear el domingo y te enseñamos lo que hay a la venta.
        </p>
      )}
    </div>
  );

  if (!fijo) {
    return (
      <section ref={seccion} id="barrios" className="scroll-mt-20 bg-piedra py-20" aria-labelledby="titulo-barrios">
        <div className="marco">{cabecera}</div>
        <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--margen)] pb-4 [scrollbar-width:thin]">
          {barrios.map((b, i) => (
            <Panel key={b.slug} b={b} i={i} total={barrios.length} fijo={false} />
          ))}
        </div>
      </section>
    );
  }

  // Sección fija: se avanza en horizontal al hacer scroll, un barrio por pantalla.
  return (
    <section ref={seccion} id="barrios" className="relative bg-piedra" style={{ height: `${barrios.length * 100}svh` }} aria-labelledby="titulo-barrios">
      <div className="sticky top-0 h-svh overflow-hidden">
        {cabecera}
        <motion.div className="flex h-full" style={{ x }}>
          {barrios.map((b, i) => (
            <Panel key={b.slug} b={b} i={i} total={barrios.length} fijo />
          ))}
        </motion.div>
        <div className="absolute inset-x-[var(--margen)] bottom-5 h-px bg-tinta/15" aria-hidden>
          <motion.div className="h-px bg-tinta" style={{ width: avance }} />
        </div>
      </div>
    </section>
  );
}
