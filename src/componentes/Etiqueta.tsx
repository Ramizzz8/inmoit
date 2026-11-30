import type { ReactNode } from "react";

type Tono = "cal" | "terracota" | "azulejo" | "noche";

const TONOS: Record<Tono, string> = {
  cal: "bg-cal/90 text-tinta",
  terracota: "bg-terracota text-white",
  azulejo: "bg-azulejo text-white",
  noche: "bg-noche/80 text-cal",
};

export function Etiqueta({ children, tono = "cal", className = "" }: { children: ReactNode; tono?: Tono; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-[6px] px-2.5 py-1 text-pequeno leading-none font-medium ${TONOS[tono]} ${className}`}>
      {children}
    </span>
  );
}

/** Aviso obligatorio sobre las fotos del catálogo. */
export function ImagenIlustrativa({ className = "" }: { className?: string }) {
  return (
    <Etiqueta tono="noche" className={className}>
      Imagen ilustrativa
    </Etiqueta>
  );
}
