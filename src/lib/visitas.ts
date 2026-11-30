import { z } from "zod";
import { prisma } from "./db";
import { email, erroresPorCampo, esDuplicado, type Estado, nombre, privacidad, telefono, texto } from "./formularios";
import { huecosLibres } from "./huecos";
import { apuntarEnvio, permitido } from "./limite";
import { diaLargo, hora } from "./formato";

const esquema = z.object({
  vivienda: z.string().min(1).max(200),
  inicio: z.iso.datetime({ error: "Elige un día y una hora" }),
  nombre,
  telefono,
  email,
  mensaje: z.string().trim().max(1000, "Máximo 1.000 caracteres").optional(),
  privacidad,
});

const CAMPOS = ["vivienda", "inicio", "nombre", "telefono", "email", "mensaje", "privacidad"] as const;

export async function registrarVisita(f: FormData, ctx: { ip: string; ahora?: Date }): Promise<Estado> {
  const ahora = ctx.ahora ?? new Date();
  const datos = Object.fromEntries(CAMPOS.map((k) => [k, texto(f, k)]));

  // Campo trampa: los bots lo rellenan; respondemos como si nada.
  if (texto(f, "empresa").trim() !== "") return { ok: true, mensaje: "Hemos recibido tu petición." };

  // Los intentos con errores no cuentan: solo se apunta lo que se guarda.
  if (!(await permitido(ctx.ip, "visita", ahora, false))) {
    return { ok: false, mensaje: "Has enviado demasiadas peticiones. Prueba dentro de una hora o llámanos.", datos };
  }

  const p = esquema.safeParse({ ...datos, privacidad: datos.privacidad || undefined, mensaje: datos.mensaje || undefined });
  if (!p.success) return { ok: false, errores: erroresPorCampo(p.error), datos };

  const v = await prisma.vivienda.findUnique({ where: { slug: p.data.vivienda }, select: { id: true, agenteId: true, situacion: true } });
  if (!v) return { ok: false, mensaje: "Esa vivienda ya no está publicada.", datos };
  if (v.situacion === "VENDIDA") return { ok: false, mensaje: "Esta vivienda ya está vendida.", datos };

  const inicio = new Date(p.data.inicio);
  const valido = huecosLibres([], ahora).some((h) => h.getTime() === inicio.getTime());
  if (!valido) return { ok: false, errores: { inicio: "Ese hueco no está disponible. Elige otro." }, datos };

  try {
    await prisma.visita.create({
      data: {
        viviendaId: v.id,
        agenteId: v.agenteId,
        inicio,
        nombre: p.data.nombre,
        telefono: p.data.telefono,
        email: p.data.email,
        mensaje: p.data.mensaje,
      },
    });
  } catch (e) {
    if (esDuplicado(e)) return { ok: false, errores: { inicio: "Ese hueco ya no está libre: alguien lo acaba de reservar. Elige otro." }, datos };
    throw e;
  }
  await apuntarEnvio(ctx.ip, "visita", ahora);

  return { ok: true, mensaje: `Te esperamos el ${diaLargo(inicio)} a las ${hora(inicio)}.` };
}

/** Huecos libres del agente para los próximos días laborables. */
export async function huecosDeAgente(agenteId: number, ahora = new Date()) {
  const ocupadas = await prisma.visita.findMany({
    where: { agenteId, activa: true, inicio: { gte: ahora } },
    select: { inicio: true },
  });
  return huecosLibres(
    ocupadas.map((o) => o.inicio),
    ahora,
    10,
  );
}
