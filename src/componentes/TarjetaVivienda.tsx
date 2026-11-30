import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { SITUACION_TEXTO, TIPO_TEXTO } from "@/datos/agencia";
import { euros } from "@/lib/formato";
import { Etiqueta, ImagenIlustrativa } from "./Etiqueta";

export type ViviendaTarjeta = {
  id: number;
  slug: string;
  titulo: string;
  tipo: keyof typeof TIPO_TEXTO;
  precio: number;
  metros: number;
  habitaciones: number;
  banos: number;
  situacion: keyof typeof SITUACION_TEXTO;
  barrio: { nombre: string };
  portada: string;
  ilustrativa?: boolean;
};

export function TarjetaVivienda({
  v,
  prioridad = false,
  tamanos,
}: {
  v: ViviendaTarjeta;
  prioridad?: boolean;
  tamanos?: string;
}) {
  const vendida = v.situacion === "VENDIDA";
  return (
    <Link
      href={`/viviendas/${v.slug}`}
      data-cursor="Ver"
      className="group block focus-visible:outline-offset-4"
      aria-label={`${v.titulo}, ${euros(v.precio)}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-inmoit bg-cal-2">
        <ViewTransition name={`foto-${v.slug}`} share="foto-crece" default="none">
          <Image
            src={v.portada}
            alt=""
            fill
            priority={prioridad}
            sizes={
              tamanos ??
              "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${vendida ? "grayscale-[60%]" : ""}`}
          />
        </ViewTransition>
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {v.situacion !== "DISPONIBLE" ? (
            <Etiqueta tono={vendida ? "noche" : "terracota"}>
              {SITUACION_TEXTO[v.situacion]}
            </Etiqueta>
          ) : (
            <span />
          )}
        </div>
        {v.ilustrativa !== false && (
          <ImagenIlustrativa className="absolute bottom-3 left-3 opacity-90" />
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <p className="display text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] tabular-nums">
          {euros(v.precio)}
        </p>
        <p className="shrink-0 text-pequeno text-tinta-suave">
          {v.barrio.nombre}
        </p>
      </div>
      <h3 className="mt-1 text-cuerpo leading-snug group-hover:underline group-hover:underline-offset-4">
        {v.titulo}
      </h3>
      <p className="mt-1 text-pequeno text-tinta-suave">
        {TIPO_TEXTO[v.tipo]} · {v.metros} m² · {v.habitaciones}{" "}
        {v.habitaciones === 1 ? "habitación" : "habitaciones"} · {v.banos}{" "}
        {v.banos === 1 ? "baño" : "baños"}
      </p>
    </Link>
  );
}
