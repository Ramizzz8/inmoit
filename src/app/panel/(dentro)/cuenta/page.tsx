import { exigirAgente } from "@/auth";
import { Cabeza } from "@/componentes/panel/Cabeza";
import { FormClave } from "@/componentes/panel/FormClave";

export const metadata = { title: "Cuenta" };

export default async function Cuenta() {
  const quien = await exigirAgente();
  return (
    <>
      <Cabeza titulo="Tu cuenta" detalle={`${quien.nombre} · ${quien.email}`} />
      <section className="rounded-xl border border-linea bg-white p-5" aria-labelledby="titulo-clave">
        <h2 id="titulo-clave" className="mb-4 text-[1rem] font-medium">
          Cambiar la contraseña
        </h2>
        <FormClave demo={quien.esDemo} />
      </section>
    </>
  );
}
