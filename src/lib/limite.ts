import { createHash } from "node:crypto";
import { prisma } from "./db";

export const MAX_POR_HORA = 5;

export const huellaIp = (ip: string) =>
  createHash("sha256")
    .update(`${process.env.IP_SALT ?? ""}:${ip}`)
    .digest("hex");

/** Registra el envío y dice si está dentro del límite (5 por hora y por IP). */
export async function permitido(ip: string, tipo: string, ahora = new Date()): Promise<boolean> {
  const ipHash = huellaIp(ip);
  const desde = new Date(ahora.getTime() - 60 * 60 * 1000);
  const hechos = await prisma.envio.count({ where: { ipHash, tipo, creadoEn: { gt: desde } } });
  if (hechos >= MAX_POR_HORA) return false;
  await prisma.envio.create({ data: { ipHash, tipo, creadoEn: ahora } });
  // Limpieza de huellas viejas: no guardamos nada más de una hora.
  await prisma.envio.deleteMany({ where: { creadoEn: { lt: desde } } });
  return true;
}
