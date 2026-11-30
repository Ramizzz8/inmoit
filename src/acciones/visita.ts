"use server";

import type { Estado } from "@/lib/formularios";
import { ipDe } from "@/lib/ip";
import { registrarVisita } from "@/lib/visitas";

export async function pedirVisita(_estado: Estado, f: FormData): Promise<Estado> {
  return registrarVisita(f, { ip: await ipDe() });
}
