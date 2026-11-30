import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const MAX_FOTO = 8 * 1024 * 1024;
const FORMATOS = new Set(["jpeg", "png", "webp"]);

/** Carpeta de las fotos subidas desde el panel (en producción es un volumen; se vacía cada noche en la demo). */
export const CARPETA_SUBIDAS = path.join(process.cwd(), "public", "subidas");
/** Las subidas se sirven con una ruta propia: Next solo sirve de /public lo que existía al compilar. */
export const URL_SUBIDAS = "/media/";
export const NOMBRE_VALIDO = /^[a-f0-9]{32}\.webp$/;

/**
 * Comprueba el tipo por el contenido (no por la extensión), limita el tamaño,
 * reduce a 1600 px como mucho y convierte a WebP con un nombre aleatorio.
 */
export async function procesarFoto(datos: Buffer): Promise<{ nombre: string; webp: Buffer }> {
  if (datos.length > MAX_FOTO) throw new Error("La foto pesa más de 8 MB.");
  let formato: string | undefined;
  try {
    formato = (await sharp(datos).metadata()).format;
  } catch {
    formato = undefined;
  }
  if (!formato || !FORMATOS.has(formato)) throw new Error("Solo se admiten fotos JPEG, PNG o WebP.");
  const webp = await sharp(datos)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();
  return { nombre: `${randomBytes(16).toString("hex")}.webp`, webp };
}

export async function guardarSubida(nombre: string, webp: Buffer): Promise<string> {
  await mkdir(CARPETA_SUBIDAS, { recursive: true });
  await writeFile(path.join(CARPETA_SUBIDAS, nombre), webp);
  return URL_SUBIDAS + nombre;
}

export async function borrarSubida(ruta: string) {
  const nombre = ruta.startsWith(URL_SUBIDAS) ? ruta.slice(URL_SUBIDAS.length) : "";
  if (!NOMBRE_VALIDO.test(nombre)) return;
  await unlink(path.join(CARPETA_SUBIDAS, nombre)).catch(() => {});
}
