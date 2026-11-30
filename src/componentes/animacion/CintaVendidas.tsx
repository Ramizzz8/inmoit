import Link from "next/link";
import { euros } from "@/lib/formato";

export type Vendida = { slug: string; barrio: string; precio: number; dias: number };

/** Cinta en movimiento con las ventas del catálogo. Sin movimiento, se queda quieta y se desliza a mano. */
export function CintaVendidas({ vendidas }: { vendidas: Vendida[] }) {
  if (vendidas.length === 0) return null;
  // Se repite hasta llenar de sobra una pantalla ancha; luego se duplica para que el bucle no tenga salto.
  const tanda = Array.from({ length: Math.max(2, Math.ceil(8 / vendidas.length)) }, () => vendidas).flat();
  const elemento = (v: Vendida, i: number, oculto = false) => (
    <li key={`${oculto ? "b" : "a"}-${i}`} className="flex shrink-0 items-center gap-6 px-6" aria-hidden={oculto || undefined}>
      <Link href={`/viviendas/${v.slug}`} tabIndex={oculto ? -1 : undefined} className="whitespace-nowrap hover:underline">
        Vendido en {v.dias} días · {v.barrio} · {euros(v.precio)}
      </Link>
      <span aria-hidden className="text-white/50">
        ✦
      </span>
    </li>
  );
  return (
    <section className="overflow-x-auto bg-terracota py-6 text-white [scrollbar-width:none]" aria-label="Vendido recientemente">
      <ul className="cinta flex w-max text-[clamp(1.25rem,1rem+1vw,1.875rem)] tabular-nums">
        {tanda.map((v, i) => elemento(v, i))}
        {tanda.map((v, i) => elemento(v, i, true))}
      </ul>
    </section>
  );
}
