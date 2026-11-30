import type { ReactNode } from "react";

export function Cifra({ valor, etiqueta, className = "" }: { valor: ReactNode; etiqueta: string; className?: string }) {
  return (
    <div className={className}>
      <dd className="display text-titulo tabular-nums">{valor}</dd>
      <dt className="mt-2 text-pequeno text-tinta-suave">{etiqueta}</dt>
    </div>
  );
}
