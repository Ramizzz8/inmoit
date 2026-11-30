import type { Metadata } from "next";
import Link from "next/link";
import { exigirAgente } from "@/auth";
import { salir } from "@/acciones/panel";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel INMOIT" }, robots: { index: false } };

// Todo lo que cuelga de aquí exige sesión de agente (y cada acción lo vuelve a comprobar).
export default async function LayoutPanel({ children }: { children: React.ReactNode }) {
  const quien = await exigirAgente();
  return (
    <div className="min-h-svh bg-cal">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-linea bg-white px-5 py-3">
        <Link href="/panel" className="display text-[1.5rem]">
          INMOIT <span className="font-sans text-pequeno text-tinta-suave">panel</span>
        </Link>
        <div className="flex items-center gap-4 text-[0.9375rem]">
          <span>
            {quien.nombre}
            {quien.esDemo && <span className="ml-2 rounded-full bg-cal-2 px-2 py-0.5 text-pequeno">cuenta de ejemplo</span>}
          </span>
          <form action={salir}>
            <button type="submit" className="underline underline-offset-4 hover:text-azulejo">
              Salir
            </button>
          </form>
        </div>
      </header>
      <main className="px-5 py-8">{children}</main>
    </div>
  );
}
