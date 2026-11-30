"use client";

import { useActionState } from "react";
import { cambiarMiClave } from "@/acciones/panel";
import { Boton } from "@/componentes/Boton";
import { CampoTexto } from "@/componentes/formulario/Campos";
import { ESTADO_INICIAL } from "@/lib/formularios";

export function FormClave({ demo }: { demo: boolean }) {
  const [estado, accion, enviando] = useActionState(cambiarMiClave, ESTADO_INICIAL);
  return (
    <form action={accion} className="max-w-md space-y-4">
      {demo && (
        <p className="rounded-lg bg-cal-2 px-4 py-3 text-[0.9375rem]">
          Esta es la cuenta de ejemplo: la usa todo el que prueba la demo, así que no se le puede cambiar la contraseña.
        </p>
      )}
      <CampoTexto nombre="actual" etiqueta="Contraseña actual" type="password" autoComplete="current-password" estado={estado} />
      <CampoTexto nombre="nueva" etiqueta="Contraseña nueva (10 caracteres o más)" type="password" autoComplete="new-password" estado={estado} />
      <div className="flex flex-wrap items-center gap-4">
        <Boton type="submit" variante="oscuro" disabled={enviando}>
          {enviando ? "Guardando…" : "Cambiar contraseña"}
        </Boton>
        {estado.mensaje && (
          <p role="status" className={`text-[0.9375rem] ${estado.ok ? "text-[#2f7a4a]" : "text-terracota"}`}>
            {estado.mensaje}
          </p>
        )}
      </div>
    </form>
  );
}
