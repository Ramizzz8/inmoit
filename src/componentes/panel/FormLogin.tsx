"use client";

import { useActionState } from "react";
import { entrar } from "@/acciones/panel";
import { Boton } from "@/componentes/Boton";
import { CampoTexto } from "@/componentes/formulario/Campos";
import { ESTADO_INICIAL } from "@/lib/formularios";

export function FormLogin() {
  const [estado, accion, enviando] = useActionState(entrar, ESTADO_INICIAL);
  return (
    <form action={accion} className="space-y-5">
      <CampoTexto nombre="email" etiqueta="Correo" type="email" autoComplete="username" estado={estado} />
      <CampoTexto nombre="clave" etiqueta="Contraseña" type="password" autoComplete="current-password" estado={estado} />
      {estado.mensaje && !estado.ok && (
        <p role="alert" className="text-[0.9375rem] text-terracota">
          {estado.mensaje}
        </p>
      )}
      <Boton type="submit" variante="oscuro" disabled={enviando} className="w-full">
        {enviando ? "Entrando…" : "Entrar"}
      </Boton>
    </form>
  );
}
