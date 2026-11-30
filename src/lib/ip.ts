import { headers } from "next/headers";

/** IP del visitante (detrás de Caddy llega en x-real-ip / x-forwarded-for). */
export async function ipDe(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
}
