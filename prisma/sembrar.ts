import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import type { PrismaClient } from "../src/generated/prisma/client";
import { AGENTES } from "./datos/agentes";
import { BARRIOS } from "./datos/barrios";
import { VIVIENDAS } from "./datos/viviendas";
import CREDITOS from "./datos/fotos.json";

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
}
