import { createHash } from "node:crypto";
import { prisma } from "./db";

export const MAX_POR_HORA = 5;

export const huellaIp = (ip: string) =>
  createHash("sha256")
    .update(`${process.env.IP_SALT ?? ""}:${ip}`)
    .digest("hex");

/** Dice si la IP está dentro del límite (5 por hora). Con `apuntar`, además cuenta este envío. */
export async function permitido(
  ip: string,
  tipo: string,
  ahora = new Date(),
  apuntar = true,
): Promise<boolean> {
  const ipHash = huellaIp(ip);
  const desde = new Date(ahora.getTime() - 60 * 60 * 1000);
  const hechos = await prisma.envio.count({
    where: { ipHash, tipo, creadoEn: { gt: desde } },
  });
  if (hechos >= MAX_POR_HORA) return false;
  if (apuntar) await apuntarEnvio(ip, tipo, ahora);
  return true;
}

/** Cuenta un envío para el límite. Los formularios lo llaman solo cuando algo se ha guardado. */
export async function apuntarEnvio(
  ip: string,
  tipo: string,
  ahora = new Date(),
) {
  const desde = new Date(ahora.getTime() - 60 * 60 * 1000);
  await prisma.envio.create({
    data: { ipHash: huellaIp(ip), tipo, creadoEn: ahora },
  });
  // Limpieza de huellas viejas: no guardamos nada más de una hora.
  await prisma.envio.deleteMany({ where: { creadoEn: { lt: desde } } });
}
