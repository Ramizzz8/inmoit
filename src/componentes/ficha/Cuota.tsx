"use client";

import { useId, useState } from "react";
import { euros, eurosCentimos } from "@/lib/formato";
import { cuotaMensual } from "@/lib/hipoteca";

type Props = { precio: number; euribor: number; periodo: string | null; fuente: "bce" | "guardado" | "respaldo" };

const pct = (n: number) => `${n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;
const mesAnio = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: "UTC" });

function Deslizador(props: {
  etiqueta: string;
  valor: number;
  texto: string;
  min: number;
  max: number;
  paso: number;
  cambiar: (n: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[1rem]">
          {props.etiqueta}
        </label>
        <span className="text-[1rem] tabular-nums">
          {props.texto}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.paso}
        value={props.valor}
        onChange={(e) => props.cambiar(Number(e.target.value))}
        className="mt-2 h-11 w-full cursor-pointer accent-azulejo"
      />
    </div>
  );
}

/** Cuota orientativa: entrada, años y tipo (Euríbor + diferencial, o fijo). */
export function Cuota({ precio, euribor, periodo, fuente }: Props) {
  const [entrada, setEntrada] = useState(20);
  const [anos, setAnos] = useState(30);
  const [modo, setModo] = useState<"variable" | "fijo">("variable");
  const [diferencial, setDiferencial] = useState(0.8);
  const [fijo, setFijo] = useState(2.9);

  const capital = Math.round(precio * (1 - entrada / 100));
  const tipo = modo === "variable" ? Math.max(0, euribor + diferencial) : fijo;
  const cuota = cuotaMensual(capital, anos, tipo);

  const origen =
    fuente === "respaldo"
      ? `No hemos podido consultar el Euríbor; usamos un ${pct(euribor)} de referencia.`
      : `Euríbor a 12 meses del BCE: ${pct(euribor)}${periodo ? ` (media de ${mesAnio.format(new Date(periodo))})` : ""}.`;

  return (
    <section aria-labelledby="titulo-cuota" className="rounded-inmoit bg-cal-2 p-6 md:p-8">
      <h2 id="titulo-cuota" className="display text-[2rem]">
        Cuánto pagarías al mes
      </h2>
      <p className="mt-4 display text-[clamp(2.5rem,1.8rem+2vw,3.5rem)] tabular-nums" aria-live="polite" data-testid="cuota">
        {eurosCentimos(cuota)}
        <span className="ml-2 font-sans text-[1rem] text-tinta-suave">al mes</span>
      </p>
      <p className="text-[1rem] text-tinta-suave">
        Préstamo de {euros(capital)} a {anos} años al {pct(tipo)}.
      </p>

      <div className="mt-6 space-y-5">
        <Deslizador etiqueta="Entrada" valor={entrada} texto={`${entrada} % · ${euros(precio - capital)}`} min={10} max={60} paso={5} cambiar={setEntrada} />
        <Deslizador etiqueta="Plazo" valor={anos} texto={`${anos} años`} min={10} max={35} paso={1} cambiar={setAnos} />

        <fieldset>
          <legend className="text-[1rem]">Tipo de interés</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["variable", "fijo"] as const).map((m) => (
              <label
                key={m}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-tinta/30 text-[1rem] has-[:checked]:border-tinta has-[:checked]:bg-tinta has-[:checked]:text-cal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-azulejo"
              >
                <input type="radio" name="modo-cuota" value={m} checked={modo === m} onChange={() => setModo(m)} className="sr-only" />
                {m === "variable" ? "Variable" : "Fijo"}
              </label>
            ))}
          </div>
        </fieldset>

        {modo === "variable" ? (
          <Deslizador
            etiqueta="Diferencial sobre el Euríbor"
            valor={diferencial}
            texto={`+ ${pct(diferencial)}`}
            min={0}
            max={2.5}
            paso={0.05}
            cambiar={setDiferencial}
          />
        ) : (
          <Deslizador etiqueta="Tipo fijo" valor={fijo} texto={pct(fijo)} min={1} max={6} paso={0.05} cambiar={setFijo} />
        )}
      </div>

      <p className="mt-6 text-pequeno text-tinta-suave">
        {origen} Cálculo orientativo por el sistema francés, sin gastos ni impuestos: el banco te dará la cifra real.
      </p>
    </section>
  );
}
