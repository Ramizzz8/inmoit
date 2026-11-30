import { z } from "zod";
import { prisma } from "./db";
import { email, erroresPorCampo, type Estado, nombre, privacidad, telefono, texto } from "./formularios";
import { apuntarEnvio, permitido } from "./limite";
import { COEF_ESTADO, type DatosTasacion, factores, precioM2Barrio, tasar, type Tasacion } from "./tasador";
import { euros } from "./formato";

export const FRANJAS = { manana: "Por la mañana", tarde: "Por la tarde", cualquiera: "Me da igual" } as const;

const casa = z.object({
  barrio: z.string().min(1, "Elige un barrio").max(60),
  metros: z.coerce
    .number({ error: "Escribe los metros" })
    .int("Sin decimales")
    .min(15, "Mínimo 15 m²")
    .max(1000, "Máximo 1.000 m²"),
  estado: z.enum(Object.keys(COEF_ESTADO) as [keyof typeof COEF_ESTADO, ...(keyof typeof COEF_ESTADO)[]], { error: "Elige el estado" }),
  planta: z.coerce.number().int().min(0).max(40),
  ascensor: z.boolean(),
  terraza: z.boolean(),
  garaje: z.boolean(),
});

export type DatosCasa = { barrio: string } & DatosTasacion;

export type ResultadoTasacion =
  | { ok: true; rango: Tasacion; precioM2: number; barrio: string; factores: { etiqueta: string; factor: number }[] }
  | { ok: false; errores: Record<string, string> };

export async function tasarCasa(entrada: unknown): Promise<ResultadoTasacion> {
  const p = casa.safeParse(entrada);
  if (!p.success) return { ok: false, errores: erroresPorCampo(p.error) };
  const b = await prisma.barrio.findUnique({
    where: { slug: p.data.barrio },
    select: { nombre: true, precioM2Ref: true, viviendas: { select: { precio: true, metros: true } } },
  });
  if (!b) return { ok: false, errores: { barrio: "Elige un barrio de la lista" } };
  const precioM2 = precioM2Barrio(b.viviendas, b.precioM2Ref);
  return { ok: true, rango: tasar(p.data, precioM2), precioM2, barrio: b.nombre, factores: factores(p.data) };
}

const contacto = z.object({
  nombre,
  telefono,
  email,
  franja: z.enum(Object.keys(FRANJAS) as ["manana", "tarde", "cualquiera"], { error: "Elige cuándo te llamamos" }),
  privacidad,
});

const si = (v: string) => v === "1" || v === "on" || v === "true";

export async function registrarVendedor(f: FormData, ctx: { ip: string; ahora?: Date }): Promise<Estado> {
  const datos = Object.fromEntries(
    ["barrio", "metros", "estado", "planta", "ascensor", "terraza", "garaje", "nombre", "telefono", "email", "franja", "privacidad"].map((k) => [
      k,
      texto(f, k),
    ]),
  );
  if (texto(f, "empresa").trim() !== "") return { ok: true, mensaje: "Gracias, te llamamos pronto." };
  if (!(await permitido(ctx.ip, "vendedor", ctx.ahora, false))) {
    return { ok: false, mensaje: "Has enviado demasiadas peticiones. Prueba dentro de una hora o llámanos.", datos };
  }

  const c = contacto.safeParse({ ...datos, privacidad: datos.privacidad || undefined, franja: datos.franja || undefined });
  const entradaCasa = {
    barrio: datos.barrio,
    metros: datos.metros,
    estado: datos.estado,
    planta: datos.planta || 0,
    ascensor: si(datos.ascensor),
    terraza: si(datos.terraza),
    garaje: si(datos.garaje),
  };
  const t = await tasarCasa(entradaCasa);
  if (!c.success || !t.ok) {
    return { ok: false, errores: { ...(t.ok ? {} : t.errores), ...(c.success ? {} : erroresPorCampo(c.error)) }, datos };
  }

  const barrio = await prisma.barrio.findUniqueOrThrow({ where: { slug: datos.barrio }, select: { id: true } });
  const casaGuardada = casa.parse(entradaCasa);
  await prisma.vendedor.create({
    data: {
      barrioId: barrio.id,
      tasacion: { ...casaGuardada, precioM2: t.precioM2, central: t.rango.central },
      minimo: t.rango.minimo,
      maximo: t.rango.maximo,
      nombre: c.data.nombre,
      telefono: c.data.telefono,
      email: c.data.email,
      franja: c.data.franja,
    },
  });
  await apuntarEnvio(ctx.ip, "vendedor", ctx.ahora);
  return {
    ok: true,
    mensaje: `Te llamamos ${c.data.franja === "cualquiera" ? "en cuanto podamos" : FRANJAS[c.data.franja].toLowerCase()} para afinar la tasación (${euros(t.rango.minimo)} – ${euros(t.rango.maximo)}) y, si quieres, verla en persona.`,
  };
}
