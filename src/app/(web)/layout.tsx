import { Cabecera } from "@/componentes/Cabecera";
import { Pie } from "@/componentes/Pie";
import { CursorVer } from "@/componentes/animacion/CursorVer";

export default function LayoutWeb({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#contenido" className="sr-only z-[60] bg-white p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido">{children}</main>
      <Pie />
      <CursorVer />
    </>
  );
}
