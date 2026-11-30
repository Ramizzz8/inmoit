import { z } from "zod";

export type Estado = {
  ok: boolean;
  mensaje?: string;
  errores?: Record<string, string>;
  datos?: Record<string, string>;
};

export const ESTADO_INICIAL: Estado = { ok: false };

export const nombre = z.string().trim().min(2, "Escribe tu nombre").max(80, "Máximo 80 caracteres");
export const telefono = z
  .string()
  .trim()
  .min(1, "Necesitamos un teléfono para llamarte")
  .regex(/^\+?[\d\s.-]{9,18}$/, "Escribe un teléfono válido, por ejemplo 611 22 33 44");
export const email = z.string().trim().max(120, "Máximo 120 caracteres").pipe(z.email("Revisa el correo: falta algo"));
export const privacidad = z.literal("on", { error: "Tienes que aceptar la política de privacidad" });

/** Convierte los errores de Zod en un mensaje por campo. */
export function erroresPorCampo(e: z.ZodError): Record<string, string> {
  const r: Record<string, string> = {};
  for (const i of e.issues) {
    const k = String(i.path[0] ?? "formulario");
    r[k] ??= i.message;
  }
  return r;
}

export function texto(f: FormData, k: string): string {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
}

/** Error de clave única de Prisma (dos inserciones chocan). */
export function esDuplicado(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002";
}
