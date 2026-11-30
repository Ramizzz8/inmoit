import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import type { PrismaClient } from "../src/generated/prisma/client";
import { AGENTES } from "./datos/agentes";
import { BARRIOS } from "./datos/barrios";
import { VIVIENDAS } from "./datos/viviendas";
import CREDITOS from "./datos/fotos.json";
import { huecosLibres } from "../src/lib/huecos";
import { tasar } from "../src/lib/tasador";
import { desdeMadrid, enMadrid } from "../src/lib/zona";

type Credito = { credito: string };
const creditos = CREDITOS as Record<string, Credito>;

const n = (pre: string, k: number) => `/fotos/interiores/${pre}-${String(k).padStart(2, "0")}.webp`;
const rango = (pre: string, hasta: number) => Array.from({ length: hasta }, (_, i) => n(pre, i + 1));

// Portadas: una distinta para cada vivienda.
export const PORTADAS = [
  ...rango("salon", 15),
  ...rango("dormitorio", 6),
  ...rango("despacho", 4),
  ...rango("cocina", 3),
];

// Fondo común del que salen las demás fotos de cada ficha.
const FONDO = [
  ...rango("cocina", 4),
  ...rango("dormitorio", 7),
  ...rango("detalle", 8),
  ...rango("fachada", 4),
  ...rango("despacho", 4),
];

export function fotosDe(i: number): string[] {
  const portada = PORTADAS[i];
  const extra = 3 + (i % 5);
  const res = [portada];
  let k = i * 3;
  while (res.length < extra + 1) {
    const f = FONDO[k % FONDO.length];
    if (!res.includes(f)) res.push(f);
    k++;
  }
  return res;
}

function monograma(nombre: string, color: string): string {
  const ini = nombre
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="${color}"/><circle cx="200" cy="190" r="86" fill="#fff" fill-opacity=".16"/><path d="M60 500c10-110 70-170 140-170s130 60 140 170z" fill="#fff" fill-opacity=".16"/><text x="200" y="215" text-anchor="middle" font-family="Georgia,serif" font-size="92" fill="#fff">${ini}</text></svg>`;
}

const DIA = 24 * 60 * 60 * 1000;

export async function vaciar(prisma: PrismaClient) {
  await prisma.visita.deleteMany();
  await prisma.vendedor.deleteMany();
  await prisma.foto.deleteMany();
  await prisma.vivienda.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.barrio.deleteMany();
  await prisma.agente.deleteMany();
  await prisma.envio.deleteMany();
}

export async function sembrar(prisma: PrismaClient, opciones: { ahora?: Date; escribirRetratos?: (ruta: string, svg: string) => void } = {}) {
  const ahora = opciones.ahora ?? new Date();
  await vaciar(prisma);

  const agentes = new Map<string, number>();
  for (const a of AGENTES) {
    const foto = `/agentes/${a.slug}.svg`;
    opciones.escribirRetratos?.(foto, monograma(a.nombre, a.color));
    const { color: _color, ...datos } = a;
    void _color;
    const creado = await prisma.agente.create({ data: { ...datos, foto } });
    agentes.set(a.slug, creado.id);
  }

  const barrios = new Map<string, { id: number; agenteId: number; lat: number; lng: number }>();
  for (const b of BARRIOS) {
    const foto = `/fotos/barrios/${b.slug}.webp`;
    const agenteId = agentes.get(b.agente)!;
    const creado = await prisma.barrio.create({
      data: {
        slug: b.slug,
        nombre: b.nombre,
        texto: b.texto,
        lat: b.lat,
        lng: b.lng,
        zoom: b.zoom,
        precioM2Ref: b.precioM2Ref,
        foto,
        fotoCredito: creditos[foto]?.credito ?? "",
        agenteId,
      },
    });
    barrios.set(b.slug, { id: creado.id, agenteId, lat: b.lat, lng: b.lng });
  }

  for (const [i, v] of VIVIENDAS.entries()) {
    const b = barrios.get(v.barrio)!;
    const publicadaEn = new Date(ahora.getTime() - v.publicadaHace * DIA);
    const { dLat, dLng, barrio: _b, publicadaHace: _p, diasEnVenta, ...resto } = v;
    void _b;
    void _p;
    await prisma.vivienda.create({
      data: {
        ...resto,
        barrioId: b.id,
        agenteId: b.agenteId,
        lat: b.lat + dLat / 1000,
        lng: b.lng + dLng / 1000,
        publicadaEn,
        vendidaEn: v.situacion === "VENDIDA" ? new Date(publicadaEn.getTime() + (diasEnVenta ?? 20) * DIA) : null,
        fotos: {
          create: fotosDe(i).map((ruta, orden) => ({ ruta, orden, credito: creditos[ruta]?.credito ?? "" })),
        },
      },
    });
  }

  const hash = await bcrypt.hash(randomBytes(18).toString("base64url"), 10);
  await prisma.usuario.create({
    data: {
      email: "agente@inmoit.test",
      nombre: "Lucía Ferrer (demo)",
      hash,
      esDemo: true,
      agenteId: agentes.get("lucia-ferrer"),
    },
  });
  await sembrarPanel(prisma, ahora);
}

// Personas inventadas que piden visita o tasación, para que el panel de la demo no esté vacío.
const INTERESADOS = [
  ["Ana Martí", "+34 600 100 201", "ana.marti@example.com", "Me interesa la terraza. ¿Se puede ver por la tarde?"],
  ["Jordi Pastor", "+34 600 100 202", "jordi.pastor@example.com", null],
  ["Carmen Navarro", "+34 600 100 203", "carmen.navarro@example.com", "Vendría con mi pareja."],
  ["Tomás Ruiz", "+34 600 100 204", "tomas.ruiz@example.com", "¿Tiene trastero?"],
  ["Laura Gil", "+34 600 100 205", "laura.gil@example.com", null],
  ["Sergio Vidal", "+34 600 100 206", "sergio.vidal@example.com", "Necesitaría hipoteca, ¿me podéis orientar?"],
  ["Marta Bosch", "+34 600 100 207", "marta.bosch@example.com", null],
  ["Pablo Esteve", "+34 600 100 208", "pablo.esteve@example.com", "Busco algo para entrar a vivir ya."],
] as const;

const VENDEDORES_DEMO = [
  { nombre: "Rosa Llorens", telefono: "+34 600 100 301", email: "rosa.llorens@example.com", barrio: "ruzafa", metros: 92, estado: "BUEN_ESTADO", planta: 3, ascensor: true, terraza: false, garaje: false, franja: "tarde", estadoLead: "NUEVO", hace: 0 },
  { nombre: "Vicent Ferrando", telefono: "+34 600 100 302", email: "vicent.ferrando@example.com", barrio: "cabanyal", metros: 68, estado: "A_REFORMAR", planta: 1, ascensor: false, terraza: true, garaje: false, franja: "manana", estadoLead: "NUEVO", hace: 1 },
  { nombre: "Elena Soria", telefono: "+34 600 100 303", email: "elena.soria@example.com", barrio: "campanar", metros: 115, estado: "REFORMADO", planta: 5, ascensor: true, terraza: true, garaje: true, franja: "cualquiera", estadoLead: "CONTACTADO", hace: 3 },
  { nombre: "Andrés Molina", telefono: "+34 600 100 304", email: "andres.molina@example.com", barrio: "el-carmen", metros: 74, estado: "BUEN_ESTADO", planta: 2, ascensor: false, terraza: false, garaje: false, franja: "tarde", estadoLead: "TASACION_AGENDADA", hace: 6 },
  { nombre: "Nuria Sanchis", telefono: "+34 600 100 305", email: "nuria.sanchis@example.com", barrio: "benimaclet", metros: 81, estado: "BUEN_ESTADO", planta: 4, ascensor: true, terraza: false, garaje: false, franja: "manana", estadoLead: "CAPTADO", hace: 12 },
] as const;

async function sembrarPanel(prisma: PrismaClient, ahora: Date) {
  const viviendas = await prisma.vivienda.findMany({
    where: { situacion: { not: "VENDIDA" } },
    orderBy: { id: "asc" },
    select: { id: true, agenteId: true },
  });

  // Próximas: en los huecos libres reales de cada agente (las primeras, para que haya visitas hoy o mañana).
  const usados = new Map<number, Date[]>();
  for (const [i, p] of INTERESADOS.slice(0, 6).entries()) {
    const v = viviendas[(i * 5) % viviendas.length];
    const ocupados = usados.get(v.agenteId) ?? [];
    const libres = huecosLibres(ocupados, ahora, 4);
    const inicio = libres[(i * 3) % libres.length];
    ocupados.push(inicio);
    usados.set(v.agenteId, ocupados);
    await prisma.visita.create({
      data: {
        viviendaId: v.id,
        agenteId: v.agenteId,
        inicio,
        nombre: p[0],
        telefono: p[1],
        email: p[2],
        mensaje: p[3],
        estado: i % 3 === 2 ? "CONFIRMADA" : "NUEVA",
        creadaEn: new Date(ahora.getTime() - (i + 1) * 3 * 60 * 60 * 1000),
      },
    });
  }

  // Pasadas: hechas en los últimos días laborables.
  const hoy = enMadrid(ahora);
  const base = new Date(Date.UTC(hoy.anio, hoy.mes - 1, hoy.dia, 12));
  let atras = 0;
  for (const [i, p] of INTERESADOS.slice(6).entries()) {
    do {
      base.setUTCDate(base.getUTCDate() - 1);
    } while (base.getUTCDay() === 0 || base.getUTCDay() === 6);
    atras++;
    const v = viviendas[(i * 7 + 3) % viviendas.length];
    await prisma.visita.create({
      data: {
        viviendaId: v.id,
        agenteId: v.agenteId,
        inicio: desdeMadrid(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), 17, 0),
        nombre: p[0],
        telefono: p[1],
        email: p[2],
        mensaje: p[3],
        estado: "HECHA",
        actualizadaPor: "Lucía Ferrer",
        creadaEn: new Date(ahora.getTime() - (atras + 2) * DIA),
      },
    });
  }

  const barrios = new Map((await prisma.barrio.findMany({ select: { id: true, slug: true, precioM2Ref: true } })).map((b) => [b.slug, b]));
  for (const v of VENDEDORES_DEMO) {
    const b = barrios.get(v.barrio)!;
    const casa = { metros: v.metros, estado: v.estado, planta: v.planta, ascensor: v.ascensor, terraza: v.terraza, garaje: v.garaje };
    const t = tasar(casa, b.precioM2Ref);
    await prisma.vendedor.create({
      data: {
        barrioId: b.id,
        tasacion: { barrio: v.barrio, ...casa, precioM2: b.precioM2Ref, central: t.central },
        minimo: t.minimo,
        maximo: t.maximo,
        nombre: v.nombre,
        telefono: v.telefono,
        email: v.email,
        franja: v.franja,
        estado: v.estadoLead,
        actualizadoPor: v.estadoLead === "NUEVO" ? null : "Lucía Ferrer",
        creadoEn: new Date(ahora.getTime() - v.hace * DIA - 2 * 60 * 60 * 1000),
      },
    });
  }
}
