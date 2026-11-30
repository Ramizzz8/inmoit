import type { ReactNode } from "react";

/** Título de cada pantalla del panel, con una línea de contexto y acciones a la derecha. */
export function Cabeza({ titulo, detalle, children }: { titulo: string; detalle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.75rem] leading-tight font-medium">{titulo}</h1>
        {detalle && <p className="mt-1 text-[0.9375rem] text-tinta-suave">{detalle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Pestanas({ opciones, actual }: { opciones: { href: string; texto: string; clave: string }[]; actual: string }) {
  return (
    <nav className="mb-5 inline-flex max-w-full flex-wrap gap-1 rounded-lg bg-cal-2 p-1 text-[0.9375rem]" aria-label="Filtro">
      {opciones.map((o) => (
        <a
          key={o.clave}
          href={o.href}
          aria-current={o.clave === actual ? "page" : undefined}
          className={`rounded-md px-3 py-1.5 ${o.clave === actual ? "bg-white shadow-sm" : "text-tinta-suave hover:text-tinta"}`}
        >
          {o.texto}
        </a>
      ))}
    </nav>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-linea bg-white p-6 text-tinta-suave">{children}</p>;
}
