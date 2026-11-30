"use server";

import type { Estado } from "@/lib/formularios";
import { ipDe } from "@/lib/ip";
import { registrarVendedor, tasarCasa, type ResultadoTasacion } from "@/lib/vendedores";

export async function calcularTasacion(datos: unknown): Promise<ResultadoTasacion> {
  return tasarCasa(datos);
}

export async function pedirTasacion(_estado: Estado, f: FormData): Promise<Estado> {
  return registrarVendedor(f, { ip: await ipDe() });
}
