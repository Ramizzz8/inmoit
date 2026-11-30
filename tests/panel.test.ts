import bcrypt from "bcryptjs";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { procesarFoto, MAX_FOTO } from "@/lib/fotos";
import {
  anadirFoto,
  cambiarClave,
  cambiarEstadoVendedor,
  cambiarEstadoVisita,
  cifrasMes,
  guardarVivienda,
  usuarioDemo,
  verificarCredenciales,
  type Quien,
} from "@/lib/panel";
import { sembrar, vaciar } from "../prisma/sembrar";

const ahora = new Date("2026-12-01T09:00:00Z");
let demo: Quien;
let real: Quien;

function formVivienda(extra: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    titulo: "Piso reformado junto al mercado",
    barrio: "ruzafa",
    tipo: "PISO",
    precio: "289000",
    metros: "84",
    habitaciones: "3",
    banos: "1",
    planta: "2",
    estado: "REFORMADO",
    anio: "1962",
    orientacion: "Sur",
    certificado: "E",
    descripcion: "Tres habitaciones exteriores, cocina nueva y balcón a la calle. A dos minutos del mercado de Ruzafa.",
    situacion: "DISPONIBLE",
    vendidaEn: "",
    ascensor: "on",
    ...extra,
  };
  for (const [k, v] of Object.entries(base)) f.set(k, v);
  return f;
}

describe("panel de agentes", () => {
  beforeAll(async () => {
    await sembrar(prisma, { ahora });
    demo = (await usuarioDemo())!;
    const u = await prisma.usuario.create({
      data: { email: "marc@inmoit.test", nombre: "Marc Soler", hash: await bcrypt.hash("clave-de-prueba-1", 10) },
    });
    real = { id: u.id, email: u.email, nombre: u.nombre, esDemo: false };
  }, 60_000);
  afterAll(() => vaciar(prisma));

  it("la semilla deja visitas y vendedores de ejemplo para el panel", async () => {
    expect(await prisma.visita.count()).toBeGreaterThanOrEqual(6);
    expect(await prisma.vendedor.count()).toBeGreaterThanOrEqual(4);
  });

  it("verificarCredenciales: acepta la clave correcta y rechaza la mala", async () => {
    expect((await verificarCredenciales("marc@inmoit.test", "clave-de-prueba-1"))?.id).toBe(real.id);
    expect(await verificarCredenciales("marc@inmoit.test", "otra")).toBeNull();
    expect(await verificarCredenciales("nadie@inmoit.test", "clave-de-prueba-1")).toBeNull();
  });

  it("usuarioDemo devuelve la cuenta de ejemplo", () => {
    expect(demo.esDemo).toBe(true);
    expect(demo.email).toBe("agente@inmoit.test");
  });

  it("cambiar el estado de una visita guarda quién lo hizo; cancelar libera el hueco", async () => {
    const v = await prisma.visita.findFirstOrThrow({ where: { estado: "NUEVA" } });
    expect((await cambiarEstadoVisita(v.id, "CONFIRMADA", demo)).ok).toBe(true);
    let g = await prisma.visita.findUniqueOrThrow({ where: { id: v.id } });
    expect(g.estado).toBe("CONFIRMADA");
    expect(g.actualizadaPor).toBe(demo.nombre);
    expect((await cambiarEstadoVisita(v.id, "CANCELADA", demo)).ok).toBe(true);
    g = await prisma.visita.findUniqueOrThrow({ where: { id: v.id } });
    expect(g.activa).toBeNull();
    expect((await cambiarEstadoVisita(v.id, "INVENTADO", demo)).ok).toBe(false);
  });

  it("cambiar el estado de un vendedor guarda quién lo hizo", async () => {
    const v = await prisma.vendedor.findFirstOrThrow();
    expect((await cambiarEstadoVendedor(v.id, "CONTACTADO", real)).ok).toBe(true);
    const g = await prisma.vendedor.findUniqueOrThrow({ where: { id: v.id } });
    expect(g.estado).toBe("CONTACTADO");
    expect(g.actualizadoPor).toBe("Marc Soler");
    expect((await cambiarEstadoVendedor(v.id, "VENDIDO", real)).ok).toBe(false);
  });

  it("crear una vivienda valida los campos y genera el slug", async () => {
    const mal = await guardarVivienda(formVivienda({ precio: "-5", titulo: "" }), demo);
    expect(mal.ok).toBe(false);
    expect(mal.errores?.precio).toBeDefined();
    expect(mal.errores?.titulo).toBeDefined();

    const r = await guardarVivienda(formVivienda(), demo);
    expect(r.ok).toBe(true);
    const v = await prisma.vivienda.findUniqueOrThrow({ where: { id: r.id! }, include: { barrio: true } });
    expect(v.slug).toBe("piso-reformado-junto-al-mercado");
    expect(v.barrio.slug).toBe("ruzafa");
    expect(v.agenteId).toBe(v.barrio.agenteId);
    expect(v.ascensor).toBe(true);
    expect(v.terraza).toBe(false);

    const otra = await guardarVivienda(formVivienda(), demo);
    const v2 = await prisma.vivienda.findUniqueOrThrow({ where: { id: otra.id! } });
    expect(v2.slug).toBe("piso-reformado-junto-al-mercado-2");
  });

  it("editar: vendida guarda la fecha; volver a disponible la quita", async () => {
    const v = await prisma.vivienda.findFirstOrThrow({ where: { situacion: "DISPONIBLE" } });
    const slug = v.slug;
    const r = await guardarVivienda(formVivienda({ situacion: "VENDIDA", vendidaEn: "2026-11-20" }), demo, v.id);
    expect(r.ok).toBe(true);
    let g = await prisma.vivienda.findUniqueOrThrow({ where: { id: v.id } });
    expect(g.situacion).toBe("VENDIDA");
    expect(g.vendidaEn?.toISOString().slice(0, 10)).toBe("2026-11-20");
    expect(g.slug).toBe(slug); // el enlace público no cambia al editar
    await guardarVivienda(formVivienda({ situacion: "DISPONIBLE" }), demo, v.id);
    g = await prisma.vivienda.findUniqueOrThrow({ where: { id: v.id } });
    expect(g.vendidaEn).toBeNull();
  });

  it("vendida sin fecha usa la de hoy; fecha futura se rechaza", async () => {
    const v = await prisma.vivienda.findFirstOrThrow({ where: { situacion: "DISPONIBLE" } });
    expect((await guardarVivienda(formVivienda({ situacion: "VENDIDA", vendidaEn: "2999-01-01" }), demo, v.id)).ok).toBe(false);
    expect((await guardarVivienda(formVivienda({ situacion: "VENDIDA" }), demo, v.id)).ok).toBe(true);
    const g = await prisma.vivienda.findUniqueOrThrow({ where: { id: v.id } });
    expect(g.vendidaEn).not.toBeNull();
  });

  it("la cuenta de ejemplo no puede cambiar su contraseña", async () => {
    const r = await cambiarClave(demo, "loquesea", "nueva-clave-larga");
    expect(r.ok).toBe(false);
    expect(r.mensaje).toMatch(/cuenta de ejemplo/);
  });

  it("la cuenta de ejemplo no sube fotos (se verían en la web pública)", async () => {
    const v = await prisma.vivienda.findFirstOrThrow();
    const png = await sharp({ create: { width: 40, height: 30, channels: 3, background: "#c33" } }).png().toBuffer();
    const antes = await prisma.foto.count({ where: { viviendaId: v.id } });
    const r = await anadirFoto(demo, v.id, png);
    expect(r.ok).toBe(false);
    expect(r.mensaje).toMatch(/cuenta de ejemplo/);
    expect(await prisma.foto.count({ where: { viviendaId: v.id } })).toBe(antes);
    expect((await anadirFoto(real, v.id, png)).ok).toBe(true);
  });

  it("una cuenta normal cambia la contraseña si sabe la actual", async () => {
    expect((await cambiarClave(real, "mala", "nueva-clave-larga")).ok).toBe(false);
    expect((await cambiarClave(real, "clave-de-prueba-1", "corta")).ok).toBe(false);
    expect((await cambiarClave(real, "clave-de-prueba-1", "nueva-clave-larga")).ok).toBe(true);
    expect(await verificarCredenciales("marc@inmoit.test", "nueva-clave-larga")).not.toBeNull();
  });

  it("cifrasMes cuenta las vendidas y la media de días", async () => {
    const c = await cifrasMes(ahora);
    expect(c.visitas).toBeGreaterThanOrEqual(0);
    expect(c.vendidas).toBeGreaterThanOrEqual(1);
    expect(c.diasMedios).toBeGreaterThan(0);
  });
});

describe("procesarFoto", () => {
  it("convierte un JPEG real a WebP con nombre aleatorio", async () => {
    const jpg = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: "#b14e2c" } }).jpeg().toBuffer();
    const r = await procesarFoto(jpg);
    expect(r.nombre).toMatch(/^[a-f0-9]{32}\.webp$/);
    const meta = await sharp(r.webp).metadata();
    expect(meta.format).toBe("webp");
    expect(meta.width).toBeLessThanOrEqual(1600);
  });

  it("acepta PNG", async () => {
    const png = await sharp({ create: { width: 200, height: 200, channels: 4, background: "#1e4b8f" } }).png().toBuffer();
    await expect(procesarFoto(png)).resolves.toHaveProperty("nombre");
  });

  it("rechaza un texto aunque se llame .jpg", async () => {
    await expect(procesarFoto(Buffer.from("esto no es una imagen, solo texto con extensión .jpg"))).rejects.toThrow(/JPEG, PNG o WebP/);
  });

  it("rechaza un GIF (formato no admitido)", async () => {
    const gif = await sharp({ create: { width: 10, height: 10, channels: 3, background: "#000" } }).gif().toBuffer();
    await expect(procesarFoto(gif)).rejects.toThrow(/JPEG, PNG o WebP/);
  });

  it("rechaza archivos de más de 8 MB", async () => {
    expect(MAX_FOTO).toBe(8 * 1024 * 1024);
    await expect(procesarFoto(Buffer.alloc(MAX_FOTO + 1))).rejects.toThrow(/8 MB/);
  });
});
