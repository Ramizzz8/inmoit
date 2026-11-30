import Image from "next/image";
import Link from "next/link";
import { EstadoOficina } from "./EstadoOficina";
import { AGENCIA } from "@/datos/agencia";
import { BARRIOS } from "../../prisma/datos/barrios";

export function Pie() {
  return (
    <footer className="marco bg-noche pt-20 pb-10 text-cal">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <h2 className="display text-titulo">¿Hablamos de tu casa?</h2>
          <p className="mt-5 max-w-[44ch] text-entrada leading-snug text-cal/85">
            Llámanos, escríbenos por WhatsApp o pásate por la oficina. Te atiende el agente de tu barrio.
          </p>
          <ul className="mt-10 grid border-t border-white/15 sm:grid-cols-3 sm:border-t-0">
            {[
              { etiqueta: "Teléfono", valor: AGENCIA.telefono, href: `tel:${AGENCIA.telefonoEnlace}` },
              { etiqueta: "WhatsApp", valor: "Mandar un mensaje", href: `https://wa.me/${AGENCIA.whatsapp}` },
              { etiqueta: "Correo", valor: AGENCIA.email, href: `mailto:${AGENCIA.email}` },
            ].map((c) => (
              <li key={c.etiqueta} className="border-b border-white/15 sm:border-t sm:border-b-0 sm:pr-6">
                <a
                  href={c.href}
                  className="group block py-5"
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span className="block text-pequeno text-piedra">{c.etiqueta}</span>
                  <span className="mt-1 block text-[1.125rem] tabular-nums group-hover:text-piedra">{c.valor} →</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <Link href="/contacto" className="group block">
            <span className="relative block aspect-[16/10] overflow-hidden rounded-inmoit">
              <Image
                src="/fotos/barrios/ruzafa.webp"
                alt=""
                fill
                sizes="(min-width: 768px) 30vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </span>
            <span className="mt-4 block text-pequeno text-piedra">La oficina</span>
            <span className="mt-1 block text-[1.125rem] group-hover:text-piedra">{AGENCIA.direccion}</span>
          </Link>
          <p className="mt-1 text-[1rem] text-cal/75">{AGENCIA.horario}</p>
          <EstadoOficina className="mt-3 text-[1rem]" />
        </div>
      </div>

      <div className="mt-16 grid gap-10 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-pequeno text-piedra">El equipo</h3>
          <p className="mt-3 max-w-[30ch] text-[1rem] text-cal/85">Cinco agentes, uno por zona, que enseñan las casas y tasan la tuya.</p>
          <Link href="/contacto#equipo" className="mt-2 inline-block text-[1rem] underline underline-offset-4 hover:text-piedra">
            Conocer al equipo
          </Link>
        </div>
        <div>
          <h3 className="text-pequeno text-piedra">Barrios</h3>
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
          <h3 className="text-pequeno text-piedra">La agencia</h3>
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
          <h3 className="text-pequeno text-piedra">Legal</h3>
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
