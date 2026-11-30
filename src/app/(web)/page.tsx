import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { claseBoton } from "@/componentes/Boton";
import { TarjetaVivienda } from "@/componentes/TarjetaVivienda";
import { destacadas } from "@/lib/consultas";

// Cinco colores sacados de la ciudad, de claro a oscuro: cada uno es el fondo de la sección a la que lleva.
const MUESTRAS = [
  { href: "#viviendas", texto: "Viviendas", fondo: "bg-cal-2", tinta: "text-tinta" },
  { href: "#barrios", texto: "Barrios", fondo: "bg-piedra", tinta: "text-tinta" },
  { href: "/vender", texto: "Vender", fondo: "bg-terracota", tinta: "text-white" },
  { href: "#como-trabajamos", texto: "Cómo trabajamos", fondo: "bg-azulejo", tinta: "text-white" },
  { href: "/contacto", texto: "Contacto", fondo: "bg-noche", tinta: "text-cal" },
];

export default async function Portada() {
  await connection();
  const casas = await destacadas();

  return (
    <>
      <section className="grid min-h-svh gap-2 bg-cal p-2 md:grid-cols-12 md:gap-0 md:p-2.5" aria-label="Portada">
        <div className="relative h-[64svh] overflow-hidden rounded-inmoit md:col-span-10 md:h-[calc(100svh-20px)]">
          <Image
            src="/fotos/ciudad/portada.webp"
            alt="Vista de Valencia desde lo alto, con los tejados y el puerto al fondo"
            fill
            priority
            sizes="(min-width: 768px) 84vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-x-0 top-0 h-[60%] bg-gradient-to-b from-noche/55 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-noche/60 to-transparent" />
          <h1 className="display absolute inset-x-0 top-[22%] px-6 text-center text-[12vw] text-white md:top-[18%] md:text-gigante">
            Tu casa
            <br />
            en Valencia
          </h1>
          <p className="absolute bottom-9 left-7 hidden max-w-[34ch] text-[1.125rem] leading-snug text-white md:block">
            Pisos, áticos y casas en seis barrios de la ciudad. Visitas en el día y tasación gratis al momento.
          </p>
          <div className="absolute inset-x-0 bottom-6 flex justify-center gap-3 md:bottom-9">
            <Link href="/viviendas" className={claseBoton("claro")}>
              Ver viviendas
            </Link>
          </div>
        </div>
        <nav aria-label="Secciones" className="flex flex-col overflow-hidden rounded-inmoit md:col-span-2 md:ml-2.5">
          {MUESTRAS.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={`${m.fondo} ${m.tinta} flex h-[52px] items-start p-4 text-[1rem] transition-[filter] hover:brightness-110 md:h-auto md:flex-1 md:p-5`}
            >
              {m.texto}
            </Link>
          ))}
        </nav>
      </section>

      <section id="viviendas" className="marco bg-cal-2 py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-titulo">Recién llegadas</h2>
          <Link href="/viviendas" className="text-[1rem] underline underline-offset-4">
            Ver todas las viviendas
          </Link>
        </div>
        <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {casas.map((v) => (
            <li key={v.id}>
              <TarjetaVivienda v={v} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
