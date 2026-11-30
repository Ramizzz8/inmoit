import type { ReactNode } from "react";

/** Página sencilla de lectura (legal, créditos). */
export function PaginaTexto({ titulo, entrada, children }: { titulo: string; entrada?: string; children: ReactNode }) {
  return (
    <article className="marco pt-32 pb-24 md:pt-40">
      <h1 className="display text-titulo max-w-[18ch]">{titulo}</h1>
      {entrada && <p className="mt-6 max-w-[52ch] text-entrada text-tinta-suave">{entrada}</p>}
      <div className="mt-14 max-w-[68ch] space-y-5 [&_h2]:display [&_h2]:mt-12 [&_h2]:text-[2rem] [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </div>
    </article>
  );
}
