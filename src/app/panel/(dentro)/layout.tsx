import type { Metadata } from "next";
import Link from "next/link";
import { exigirAgente } from "@/auth";
import { salir } from "@/acciones/panel";
import { NavPanel } from "@/componentes/panel/NavPanel";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel INMOIT" }, robots: { index: false } };

// Todo lo que cuelga de aquí exige sesión de agente (y cada acción lo vuelve a comprobar).
export default async function LayoutPanel({ children }: { children: React.ReactNode }) {
  const quien = await exigirAgente();
  const [visitas, vendedores] = await Promise.all([
    prisma.visita.count({ where: { estado: "NUEVA" } }),
    prisma.vendedor.count({ where: { estado: "NUEVO" } }),
  ]);
  return (
    <div className="min-h-svh bg-cal">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-linea bg-white px-5 py-3">
        <Link href="/panel" className="display text-[1.5rem]">
          INMOIT <span className="font-sans text-pequeno text-tinta-suave">panel</span>
        </Link>
        <div className="flex items-center gap-4 text-[0.9375rem]">
          <Link href="/" className="hidden text-tinta-suave underline-offset-4 hover:underline sm:inline">
            Ver la web
          </Link>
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
      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-6 md:grid-cols-[200px_1fr] md:px-6 md:py-8">
        <aside className="min-w-0 md:sticky md:top-6 md:self-start">
          <NavPanel pendientes={{ visitas, vendedores }} />
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
