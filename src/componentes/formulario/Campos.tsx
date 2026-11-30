import Link from "next/link";
import type { Estado } from "@/lib/formularios";

const base =
  "mt-1.5 w-full rounded-inmoit border bg-white px-4 text-[1rem] text-tinta placeholder:text-tinta-suave/70 aria-invalid:border-terracota";

export function CampoTexto({
  nombre,
  etiqueta,
  estado,
  type = "text",
  area = false,
  autoComplete,
}: {
  nombre: string;
  etiqueta: string;
  estado: Estado;
  type?: string;
  area?: boolean;
  autoComplete?: string;
}) {
  const error = estado.errores?.[nombre];
  const id = `campo-${nombre}`;
  const comun = {
    id,
    name: nombre,
    defaultValue: estado.datos?.[nombre] ?? "",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    autoComplete,
  };
  return (
    <div>
      <label htmlFor={id} className="text-[1rem]">
        {etiqueta}
      </label>
      {area ? (
        <textarea {...comun} rows={3} maxLength={1200} className={`${base} border-linea py-3`} />
      ) : (
        <input {...comun} type={type} className={`${base} h-12 border-linea`} />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[0.9375rem] text-terracota">
          {error}
        </p>
      )}
    </div>
  );
}

/** Campo trampa para bots: oculto a personas y lectores de pantalla. */
export function Trampa() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Empresa
        <input type="text" name="empresa" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function Casilla({ estado }: { estado: Estado }) {
  const error = estado.errores?.privacidad;
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem] leading-snug">
        <input
          type="checkbox"
          name="privacidad"
          defaultChecked={estado.datos?.privacidad === "on"}
          aria-invalid={error ? true : undefined}
          className="mt-0.5 size-[18px] shrink-0 accent-azulejo"
        />
        <span>
          He leído la{" "}
          <Link href="/privacidad" className="underline underline-offset-2" target="_blank">
            política de privacidad
          </Link>{" "}
          y acepto que me llaméis por esto.
        </span>
      </label>
      {error && <p className="mt-1.5 text-[0.9375rem] text-terracota">{error}</p>}
    </div>
  );
}
