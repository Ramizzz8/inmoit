import { headers } from "next/headers";

/**
 * IP del visitante detrás de Caddy. Caddy reescribe X-Forwarded-For con la IP real y no toca
 * X-Real-IP, así que esa la podría inventar el cliente: se usa la última de X-Forwarded-For.
 */
export function ipDeCabeceras(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "desconocida";
}

export async function ipDe(): Promise<string> {
  return ipDeCabeceras(await headers());
}
