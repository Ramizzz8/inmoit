"use client";

import { useSyncExternalStore } from "react";
import { estadoOficina } from "@/lib/oficina";

// Se calcula en el navegador (y cada minuto) para que nunca quede congelado en una página en caché.
const suscribir = (aviso: () => void) => {
  const t = setInterval(aviso, 60_000);
  return () => clearInterval(t);
};
const leer = () => {
  const e = estadoOficina(new Date());
  return `${e.abierta ? "1" : "0"}${e.texto}`;
};

export function EstadoOficina({ className = "" }: { className?: string }) {
  const valor = useSyncExternalStore(suscribir, leer, () => null);
  if (!valor) return <p className={className}>&nbsp;</p>;
  const abierta = valor[0] === "1";
  return (
    <p className={`flex items-center gap-2 ${className}`}>
      <span aria-hidden className={`size-2 rounded-full ${abierta ? "bg-[#5fb37a]" : "bg-piedra"}`} />
      {valor.slice(1)}
    </p>
  );
}
