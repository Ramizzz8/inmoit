import Link from "next/link";
import { AGENCIA } from "@/datos/agencia";
import { BARRIOS } from "../../prisma/datos/barrios";

export function Pie() {
  return (
    <footer className="marco bg-noche pt-20 pb-10 text-cal">
      <p className="text-pequeno text-piedra">¿Hablamos de tu casa?</p>
      <a
        href={`tel:${AGENCIA.telefonoEnlace}`}
        className="display mt-3 block text-[clamp(2.6rem,1rem+6vw,6.5rem)] tabular-nums hover:text-piedra"
      >
        {AGENCIA.telefono}
      </a>
      <a href={`mailto:${AGENCIA.email}`} className="mt-4 inline-block text-entrada underline underline-offset-4 hover:text-piedra">
        {AGENCIA.email}
      </a>

      <div className="mt-16 grid gap-10 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="text-pequeno text-piedra">La oficina</h2>
          <p className="mt-3 text-[1rem]">{AGENCIA.direccion}</p>
          <p className="mt-1 text-[1rem] text-cal/80">{AGENCIA.horario}</p>
        </div>
        <div>
          <h2 className="text-pequeno text-piedra">Barrios</h2>
          <ul className="mt-3 space-y-1 text-[1rem]">
            {BARRIOS.map((b) => (
              <li key={b.slug}>
                <Link href={`/viviendas?barrio=${b.slug}`} className="hover:underline">
                  {b.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-pequeno text-piedra">La agencia</h2>
          <ul className="mt-3 space-y-1 text-[1rem]">
            <li>
              <Link href="/viviendas" className="hover:underline">
                Viviendas en venta
              </Link>
            </li>
            <li>
              <Link href="/vender" className="hover:underline">
                Vender con nosotros
              </Link>
            </li>
            <li>
              <Link href="/contacto" className="hover:underline">
                Contacto
              </Link>
            </li>
            <li>
              <Link href="/panel" className="hover:underline">
                Acceso agentes
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-pequeno text-piedra">Legal</h2>
          <ul className="mt-3 space-y-1 text-[1rem]">
            <li>
              <Link href="/privacidad" className="hover:underline">
                Privacidad
              </Link>
            </li>
            <li>
              <Link href="/creditos" className="hover:underline">
                Créditos de las fotos
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-pequeno text-cal/75 md:flex-row md:justify-between">
        <p data-aviso-ficticia>{AGENCIA.aviso}</p>
        <p>
          Fotos de Wikimedia Commons y StockSnap con licencias libres ·{" "}
          <Link href="/creditos" className="underline underline-offset-2">
            ver créditos
          </Link>{" "}
          · Mapa © colaboradores de OpenStreetMap
        </p>
      </div>
    </footer>
  );
}
