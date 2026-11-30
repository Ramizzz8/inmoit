import type { Metadata } from "next";
import { PaginaTexto } from "@/componentes/PaginaTexto";
import { AGENCIA } from "@/datos/agencia";

export const metadata: Metadata = { title: "Privacidad" };

export default function Privacidad() {
  return (
    <PaginaTexto titulo="Privacidad" entrada="Qué datos pedimos, para qué y cuánto tiempo los guardamos.">
      <p>
        <strong>{AGENCIA.aviso}</strong> Aun así, los formularios funcionan de verdad, así que te contamos qué pasa con lo que
        escribes en ellos.
      </p>
      <h2>Qué datos pedimos</h2>
      <p>
        Al pedir una visita: tu nombre, teléfono, correo y, si quieres, un mensaje. Al tasar tu casa: los datos de la vivienda
        (barrio, metros, estado, planta y extras) y, si pides que te llamemos, tu nombre, teléfono, correo y la franja que
        prefieres.
      </p>
      <h2>Para qué</h2>
      <p>
        Solo para contestarte: confirmar la visita con el agente del barrio o llamarte por la tasación. No enviamos publicidad
        ni cedemos tus datos a nadie.
      </p>
      <h2>Cuánto tiempo</h2>
      <p>
        Como es una demostración, la base de datos se restaura cada noche y todo lo que hayas enviado se borra. Si escribes
        datos reales, se eliminan en menos de 24 horas.
      </p>
      <h2>Seguridad</h2>
      <p>
        No guardamos tu dirección IP: solo una huella cifrada durante una hora para frenar envíos masivos (máximo cinco por
        hora). La web no usa cookies de seguimiento; las estadísticas de visitas son anónimas.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedir que borremos o corrijamos tus datos escribiendo a <a href={`mailto:${AGENCIA.email}`}>{AGENCIA.email}</a>.
      </p>
    </PaginaTexto>
  );
}
