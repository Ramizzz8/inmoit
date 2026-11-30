import { readFile } from "node:fs/promises";
import path from "node:path";
import { CARPETA_SUBIDAS, NOMBRE_VALIDO } from "@/lib/fotos";

// Sirve las fotos subidas desde el panel. El nombre solo puede ser el aleatorio que les damos: nada de rutas.
export async function GET(_req: Request, { params }: { params: Promise<{ nombre: string }> }) {
  const { nombre } = await params;
  if (!NOMBRE_VALIDO.test(nombre)) return new Response("No encontrada", { status: 404 });
  try {
    const datos = await readFile(path.join(CARPETA_SUBIDAS, nombre));
    return new Response(new Uint8Array(datos), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("No encontrada", { status: 404 });
  }
}
