"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { claseBoton } from "./Boton";

const ENLACES = [
  { href: "/viviendas", texto: "Comprar" },
  { href: "/vender", texto: "Vender" },
  { href: "/#barrios", texto: "Barrios" },
  { href: "/contacto", texto: "Contacto" },
];

export function Cabecera() {
  const ruta = usePathname();
  const portada = ruta === "/";
  const [bajado, setBajado] = useState(false);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const mirar = () => setBajado(window.scrollY > 40);
    mirar();
    window.addEventListener("scroll", mirar, { passive: true });
    return () => window.removeEventListener("scroll", mirar);
  }, []);

  // Al cambiar de página se cierra el menú.
  const [rutaMenu, setRutaMenu] = useState(ruta);
  if (rutaMenu !== ruta) {
    setRutaMenu(ruta);
    setAbierto(false);
  }

  const sobreFoto = portada && !bajado && !abierto;

  return (
    <header
      className={`marco fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        sobreFoto ? "top-2.5 left-2.5 text-white md:right-[calc(16.6667%+2px)]" : "border-b border-linea/70 bg-cal/92 text-tinta backdrop-blur-md"
      }`}
    >
      <div className="flex h-16 items-center justify-between gap-6 md:h-[72px]">
        <Link href="/" className="display text-[1.75rem] leading-none tracking-tight" aria-label="INMOIT, inicio">
          INMOIT
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {ENLACES.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              aria-current={ruta.startsWith(e.href) && e.href !== "/#barrios" ? "page" : undefined}
              className="text-[1rem] underline-offset-[6px] hover:underline aria-[current=page]:underline"
            >
              {e.texto}
            </Link>
          ))}
          <Link href="/vender#tasador" className={claseBoton(sobreFoto ? "claro" : "primario", "min-h-11 whitespace-nowrap px-5")}>
            ¿Cuánto vale mi casa?
          </Link>
        </nav>
        <button
          type="button"
          className="-mr-2 flex size-11 items-center justify-center md:hidden"
          aria-expanded={abierto}
          aria-controls="menu-movil"
          onClick={() => setAbierto((a) => !a)}
        >
          <span className="sr-only">{abierto ? "Cerrar menú" : "Abrir menú"}</span>
          <span aria-hidden className="relative block h-3 w-6">
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-transform ${abierto ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-transform ${abierto ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>
      {abierto && (
        <nav id="menu-movil" aria-label="Menú" className="flex flex-col gap-1 pb-6 md:hidden">
          {ENLACES.map((e) => (
            <Link key={e.href} href={e.href} className="display py-2 text-[2.25rem]">
              {e.texto}
            </Link>
          ))}
          <Link href="/vender#tasador" className={claseBoton("primario", "mt-4")}>
            ¿Cuánto vale mi casa?
          </Link>
        </nav>
      )}
    </header>
  );
}
