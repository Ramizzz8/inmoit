import Link from "next/link";
import { Cabeza } from "@/componentes/panel/Cabeza";
import { FormVivienda } from "@/componentes/panel/FormVivienda";
import { opcionesVivienda } from "@/componentes/panel/opciones";

export const metadata = { title: "Nueva vivienda" };

export default async function NuevaVivienda() {
  const opciones = await opcionesVivienda();
  return (
    <>
      <Link href="/panel/viviendas" className="text-[0.9375rem] text-tinta-suave underline-offset-4 hover:underline">
        ← Viviendas
      </Link>
      <Cabeza titulo="Nueva vivienda" detalle="Se asigna al agente del barrio. Las fotos se añaden después de crearla." />
      <FormVivienda inicial={{ situacion: "DISPONIBLE", estado: "BUEN_ESTADO", tipo: "PISO", banos: "1" }} {...opciones} />
    </>
  );
}
