import { exigirAgente } from "@/auth";

export const metadata = { title: "Inicio" };

export default async function InicioPanel() {
  const quien = await exigirAgente();
  return (
    <section>
      <h1 className="text-entrada font-medium">Hola, {quien.nombre.replace(/\s*\(demo\)$/, "")}</h1>
      <p className="mt-2 text-[1rem] text-tinta-suave">Has entrado al panel de agentes.</p>
    </section>
  );
}
