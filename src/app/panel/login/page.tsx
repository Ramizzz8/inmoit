import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { entrarDemo } from "@/acciones/panel";
import { Boton } from "@/componentes/Boton";
import { FormLogin } from "@/componentes/panel/FormLogin";

export const metadata: Metadata = { title: "Acceso agentes", robots: { index: false } };

export default async function Login() {
  if ((await auth())?.user?.uid) redirect("/panel");
  return (
    <main className="grid min-h-svh gap-2 p-2 md:grid-cols-2 md:p-2.5">
      <div className="relative hidden overflow-hidden rounded-inmoit md:block">
        <Image src="/fotos/ciudad/balcon-ruzafa.webp" alt="" fill priority sizes="50vw" className="object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-noche/60 to-transparent" />
        <p className="display absolute bottom-8 left-8 max-w-[14ch] text-titulo text-white">Panel de agentes</p>
      </div>
      <div className="flex flex-col justify-center px-4 py-12 md:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="display text-[1.75rem]">
            INMOIT
          </Link>
          <h1 className="mt-10 text-entrada font-medium">Entrar al panel</h1>
          <p className="mt-2 text-[1rem] text-tinta-suave">Viviendas, visitas y vendedores de la agencia.</p>

          <form action={entrarDemo} className="mt-8">
            <Boton type="submit" className="w-full">
              Entrar como agente de ejemplo
            </Boton>
            <p className="mt-2 text-pequeno text-tinta-suave">
              Cuenta de demostración: puedes tocarlo todo, los datos vuelven a su estado inicial cada noche.
            </p>
          </form>

          <div className="my-8 flex items-center gap-4 text-pequeno text-tinta-suave">
            <span className="h-px flex-1 bg-linea" />o con tu cuenta<span className="h-px flex-1 bg-linea" />
          </div>
          <FormLogin />
          <Link href="/" className="mt-10 inline-block text-[1rem] underline underline-offset-4">
            ← Volver a la web
          </Link>
        </div>
      </div>
    </main>
  );
}
