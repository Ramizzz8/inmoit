"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECCIONES = [
  { href: "/panel", texto: "Inicio" },
  { href: "/panel/visitas", texto: "Visitas" },
  { href: "/panel/vendedores", texto: "Vendedores" },
  { href: "/panel/viviendas", texto: "Viviendas" },
  { href: "/panel/cuenta", texto: "Cuenta" },
];

export function NavPanel({ pendientes }: { pendientes: { visitas: number; vendedores: number } }) {
  const ruta = usePathname();
  const cuenta = (href: string) =>
    href === "/panel/visitas" ? pendientes.visitas : href === "/panel/vendedores" ? pendientes.vendedores : 0;
  return (
    <nav aria-label="Panel" className="flex gap-1 overflow-x-auto md:flex-col">
      {SECCIONES.map((s) => {
        const activa = s.href === "/panel" ? ruta === "/panel" : ruta.startsWith(s.href);
        const n = cuenta(s.href);
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={activa ? "page" : undefined}
            className={`flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-[0.9375rem] transition-colors ${
              activa ? "bg-tinta text-cal" : "text-tinta hover:bg-cal-2"
            }`}
          >
            {s.texto}
            {n > 0 && (
              <span className={`rounded-full px-2 text-pequeno tabular-nums ${activa ? "bg-cal/20" : "bg-terracota text-white"}`}>{n}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
