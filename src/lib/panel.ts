import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "./db";
import { erroresPorCampo, esDuplicado, texto, type Estado } from "./formularios";
import { TIPOS } from "./filtros";
import { guardarSubida, procesarFoto } from "./fotos";

export type Quien = { id: number; email: string; nombre: string; esDemo: boolean };

export const ESTADOS_VISITA = { NUEVA: "Nueva", CONFIRMADA: "Confirmada", HECHA: "Hecha", CANCELADA: "Cancelada" } as const;
export const ESTADOS_VENDEDOR = {
  NUEVO: "Nuevo",
  CONTACTADO: "Contactado",
  TASACION_AGENDADA: "Tasación agendada",
  CAPTADO: "Captado",
  DESCARTADO: "Descartado",
} as const;
export const SITUACIONES = { DISPONIBLE: "Disponible", RESERVADA: "Reservada", VENDIDA: "Vendida" } as const;
export const ESTADOS_CASA = { A_REFORMAR: "Para reformar", BUEN_ESTADO: "Buen estado", REFORMADO: "Reformado", A_ESTRENAR: "A estrenar" } as const;

const aQuien = (u: { id: number; email: string; nombre: string; esDemo: boolean }): Quien => ({
  id: u.id,
  email: u.email,
  nombre: u.nombre,
  esDemo: u.esDemo,
});

export async function verificarCredenciales(email: string, clave: string): Promise<Quien | null> {
  if (!email || !clave || clave.length > 200) return null;
  const u = await prisma.usuario.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!u || !(await bcrypt.compare(clave, u.hash))) return null;
  return aQuien(u);
}

export async function usuarioDemo(): Promise<Quien | null> {
  const u = await prisma.usuario.findFirst({ where: { esDemo: true } });
  return u ? aQuien(u) : null;
}

// Quién hizo el cambio, tal cual se llama la cuenta (la de ejemplo lleva «(demo)»).
const firma = (q: Quien) => q.nombre;

export async function cambiarEstadoVisita(id: number, estado: string, quien: Quien): Promise<Estado> {
  if (!(estado in ESTADOS_VISITA)) return { ok: false, mensaje: "Estado no válido." };
  const e = estado as keyof typeof ESTADOS_VISITA;
  try {
    await prisma.visita.update({
      where: { id },
      // Cancelada → activa null: el índice único deja libre el hueco para otra persona.
      data: { estado: e, activa: e === "CANCELADA" ? null : true, actualizadaPor: firma(quien) },
    });
  } catch (err) {
    if (esDuplicado(err)) return { ok: false, mensaje: "Ese hueco ya lo ha cogido otra visita: no se puede reactivar." };
    throw err;
  }
  return { ok: true, mensaje: `Visita marcada como ${ESTADOS_VISITA[e].toLowerCase()}.` };
}

export async function cambiarEstadoVendedor(id: number, estado: string, quien: Quien): Promise<Estado> {
  if (!(estado in ESTADOS_VENDEDOR)) return { ok: false, mensaje: "Estado no válido." };
  const e = estado as keyof typeof ESTADOS_VENDEDOR;
  await prisma.vendedor.update({ where: { id }, data: { estado: e, actualizadoPor: firma(quien) } });
  return { ok: true, mensaje: `Vendedor marcado como ${ESTADOS_VENDEDOR[e].toLowerCase()}.` };
}

const entero = (min: number, max: number, msg: string) =>
  z.coerce.number({ error: msg }).int(msg).min(min, msg).max(max, msg);

const esquemaVivienda = z
  .object({
    titulo: z.string().trim().min(8, "Escribe un título de al menos 8 letras").max(120, "Máximo 120 caracteres"),
    barrio: z.string().min(1, "Elige el barrio"),
    tipo: z.enum(TIPOS as unknown as [string, ...string[]], { error: "Elige el tipo" }),
    precio: entero(10_000, 20_000_000, "Precio entre 10.000 y 20.000.000 €"),
    metros: entero(15, 1000, "Metros entre 15 y 1.000"),
    habitaciones: entero(0, 20, "Entre 0 y 20"),
    banos: entero(1, 10, "Entre 1 y 10"),
    planta: entero(-1, 40, "Entre -1 (sótano) y 40"),
    estado: z.enum(Object.keys(ESTADOS_CASA) as [string, ...string[]], { error: "Elige el estado" }),
    anio: entero(1700, 2030, "Año entre 1700 y 2030"),
    orientacion: z.string().trim().min(1, "Escribe la orientación").max(30, "Máximo 30 caracteres"),
    certificado: z.enum(["A", "B", "C", "D", "E", "F", "G"], { error: "Letra de la A a la G" }),
    descripcion: z.string().trim().min(40, "Escribe al menos 40 caracteres").max(4000, "Máximo 4.000 caracteres"),
    situacion: z.enum(Object.keys(SITUACIONES) as [string, ...string[]], { error: "Elige la situación" }),
    vendidaEn: z
      .string()
      .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Fecha no válida")
      .optional(),
  })
  .superRefine((d, ctx) => {
    if (d.situacion === "VENDIDA" && d.vendidaEn && new Date(`${d.vendidaEn}T12:00:00Z`).getTime() > Date.now() + 24 * 3600 * 1000) {
      ctx.addIssue({ code: "custom", path: ["vendidaEn"], message: "La fecha de venta no puede ser futura" });
    }
  });

const CAMPOS_VIVIENDA = [
  "titulo",
  "barrio",
  "tipo",
  "precio",
  "metros",
  "habitaciones",
  "banos",
  "planta",
  "estado",
  "anio",
  "orientacion",
  "certificado",
  "descripcion",
  "situacion",
  "vendidaEn",
] as const;

const EXTRAS = ["ascensor", "terraza", "garaje", "destacada"] as const;

export function slugDe(t: string) {
  return t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

async function slugLibre(base: string) {
  let slug = base || "vivienda";
  for (let n = 2; await prisma.vivienda.findUnique({ where: { slug }, select: { id: true } }); n++) slug = `${base}-${n}`;
  return slug;
}

export async function guardarVivienda(f: FormData, quien: Quien, id?: number): Promise<Estado & { id?: number }> {
  void quien;
  const datos: Record<string, string> = Object.fromEntries([...CAMPOS_VIVIENDA, ...EXTRAS].map((k) => [k, texto(f, k)]));
  const extras = Object.fromEntries(EXTRAS.map((k) => [k, datos[k] === "on"])) as Record<(typeof EXTRAS)[number], boolean>;
  const r = esquemaVivienda.safeParse(datos);
  const barrio = datos.barrio ? await prisma.barrio.findUnique({ where: { slug: datos.barrio } }) : null;
  const errores = r.success ? {} : erroresPorCampo(r.error);
  if (!barrio) errores.barrio ??= "Elige el barrio";
  if (!r.success || !barrio) return { ok: false, mensaje: "Revisa los campos marcados.", errores, datos };

  const d = r.data;
  const vendidaEn = d.situacion === "VENDIDA" ? (d.vendidaEn ? new Date(`${d.vendidaEn}T12:00:00Z`) : new Date()) : null;
  const comun = {
    titulo: d.titulo,
    tipo: d.tipo as (typeof TIPOS)[number],
    precio: d.precio,
    metros: d.metros,
    habitaciones: d.habitaciones,
    banos: d.banos,
    planta: d.planta,
    estado: d.estado as keyof typeof ESTADOS_CASA,
    anio: d.anio,
    orientacion: d.orientacion,
    certificado: d.certificado,
    descripcion: d.descripcion,
    situacion: d.situacion as keyof typeof SITUACIONES,
    vendidaEn,
    ...extras,
    barrioId: barrio.id,
  };

  if (id) {
    const antes = await prisma.vivienda.findUnique({ where: { id }, select: { barrioId: true } });
    if (!antes) return { ok: false, mensaje: "Esa vivienda ya no existe." };
    // Si cambia de barrio, pasa al agente del barrio nuevo y a su centro aproximado.
    const mover = antes.barrioId !== barrio.id ? { agenteId: barrio.agenteId, lat: barrio.lat, lng: barrio.lng } : {};
    await prisma.vivienda.update({ where: { id }, data: { ...comun, ...mover } });
    return { ok: true, mensaje: "Cambios guardados.", id, datos };
  }

  // Ubicación aproximada: el centro del barrio con un pequeño desvío (el mapa enseña la zona, no el portal).
  const desvio = () => (Math.random() - 0.5) * 0.004;
  const v = await prisma.vivienda.create({
    data: {
      ...comun,
      slug: await slugLibre(slugDe(d.titulo)),
      agenteId: barrio.agenteId,
      lat: barrio.lat + desvio(),
      lng: barrio.lng + desvio(),
    },
  });
  return { ok: true, mensaje: "Vivienda creada. Ahora añade las fotos.", id: v.id, datos };
}

export async function cambiarClave(quien: Quien, actual: string, nueva: string): Promise<Estado> {
  if (quien.esDemo) return { ok: false, mensaje: "La cuenta de ejemplo no puede cambiar la contraseña: la usa todo el mundo." };
  if (nueva.length < 10 || nueva.length > 200) return { ok: false, errores: { nueva: "Usa al menos 10 caracteres" } };
  const u = await prisma.usuario.findUnique({ where: { id: quien.id } });
  if (!u || !(await bcrypt.compare(actual, u.hash))) return { ok: false, errores: { actual: "La contraseña actual no es correcta" } };
  await prisma.usuario.update({ where: { id: u.id }, data: { hash: await bcrypt.hash(nueva, 10) } });
  return { ok: true, mensaje: "Contraseña cambiada." };
}

type Contacto = {
  nombre: string;
  telefono: string;
  email: string;
  mensaje?: string | null;
};

/**
 * La cuenta de ejemplo la abre cualquiera: de las personas reales que piden visita o tasación
 * solo enseña el nombre de pila y la inicial. Los datos sembrados (correos @example.com) se ven enteros.
 */
export function privadoParaDemo<T extends Contacto>(c: T, esDemo: boolean): T {
  if (!esDemo || c.email.toLowerCase().endsWith("@example.com")) return c;
  const [nombre, apellido] = c.nombre.trim().split(/\s+/);
  return {
    ...c,
    nombre: apellido ? `${nombre} ${apellido[0]}.` : nombre,
    telefono: "Oculto en la cuenta de ejemplo",
    email: "Oculto en la cuenta de ejemplo",
    mensaje: "mensaje" in c ? null : undefined,
  };
}

/** Añade una foto a una vivienda. La cuenta de ejemplo no sube fotos: saldrían en la web pública. */
export async function anadirFoto(
  quien: Quien,
  id: number,
  datos: Buffer,
): Promise<Estado> {
  if (quien.esDemo)
    return {
      ok: false,
      mensaje:
        "La cuenta de ejemplo no sube fotos: se verían en la web pública. Prueba a ordenarlas o borrarlas.",
    };
  const v = await prisma.vivienda.findUnique({
    where: { id },
    select: { _count: { select: { fotos: true } } },
  });
  if (!v) return { ok: false, mensaje: "Esa vivienda ya no existe." };
  if (v._count.fotos >= 20)
    return { ok: false, mensaje: "Máximo 20 fotos por vivienda." };
  let foto;
  try {
    foto = await procesarFoto(datos);
  } catch (err) {
    return { ok: false, mensaje: (err as Error).message };
  }
  const ruta = await guardarSubida(foto.nombre, foto.webp);
  await prisma.foto.create({
    data: {
      viviendaId: id,
      ruta,
      orden: v._count.fotos,
      credito: `Foto de la agencia (subida por ${quien.nombre})`,
      ilustrativa: false,
    },
  });
  return { ok: true, mensaje: "Foto añadida." };
}

const DIA = 24 * 60 * 60 * 1000;

/** Cifras del inicio del panel: últimos 30 días. */
export async function cifrasMes(ahora: Date) {
  const desde = new Date(ahora.getTime() - 30 * DIA);
  const [visitas, vendedores, vendidas] = await Promise.all([
    prisma.visita.count({ where: { creadaEn: { gte: desde } } }),
    prisma.vendedor.count({ where: { creadoEn: { gte: desde } } }),
    prisma.vivienda.findMany({ where: { situacion: "VENDIDA", vendidaEn: { not: null } }, select: { publicadaEn: true, vendidaEn: true } }),
  ]);
  const recientes = vendidas.filter((v) => v.vendidaEn! >= desde);
  const diasMedios = vendidas.length
    ? Math.round(vendidas.reduce((s, v) => s + (v.vendidaEn!.getTime() - v.publicadaEn.getTime()) / DIA, 0) / vendidas.length)
    : 0;
  return { visitas, vendedores, vendidas: recientes.length || vendidas.length, vendidasTotal: vendidas.length, diasMedios };
}
