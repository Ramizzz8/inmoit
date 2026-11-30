import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variante = "primario" | "claro" | "oscuro" | "linea";

const ESTILOS: Record<Variante, string> = {
  primario: "bg-azulejo text-white hover:bg-azulejo-oscuro",
  claro: "bg-white text-tinta hover:bg-cal-2",
  oscuro: "bg-tinta text-cal hover:bg-noche",
  linea: "border border-tinta/70 text-tinta hover:bg-tinta hover:text-cal",
};

export const claseBoton = (v: Variante = "primario", extra = "") =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-inmoit px-6 text-[1rem] font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${ESTILOS[v]} ${extra}`;

export function Boton({
  variante = "primario",
  className = "",
  ...p
}: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={claseBoton(variante, className)} {...p} />;
}

export function BotonEnlace({
  href,
  variante = "primario",
  className = "",
  children,
}: {
  href: string;
  variante?: Variante;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={claseBoton(variante, className)}>
      {children}
    </Link>
  );
}
