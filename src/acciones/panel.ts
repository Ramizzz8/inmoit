"use server";

import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAgente, signIn, signOut } from "@/auth";
import { prisma } from "@/lib/db";
import { borrarSubida, guardarSubida, procesarFoto } from "@/lib/fotos";
import { texto, type Estado } from "@/lib/formularios";
import { cambiarClave, cambiarEstadoVendedor, cambiarEstadoVisita, guardarVivienda } from "@/lib/panel";

// Acceso

export async function entrar(_e: Estado, f: FormData): Promise<Estado> {
  try {
    await signIn("clave", { email: texto(f, "email"), clave: texto(f, "clave"), redirectTo: "/panel" });
  } catch (err) {
    if (err instanceof AuthError) {
      const bloqueado = (err as { code?: string }).code === "bloqueado";
      return {
        ok: false,
        mensaje: bloqueado ? "Demasiados intentos. Prueba dentro de una hora." : "Correo o contraseña incorrectos.",
        datos: { email: texto(f, "email") },
      };
    }
    throw err; // la redirección de Next también llega como excepción
  }
  return { ok: true };
}

export async function entrarDemo() {
  await signIn("demo", { redirectTo: "/panel" });
}

export async function salir() {
  await signOut({ redirectTo: "/panel/login" });
}

// Visitas y vendedores

export async function estadoVisita(_e: Estado, f: FormData): Promise<Estado> {
  const quien = await exigirAgente();
  const r = await cambiarEstadoVisita(Number(texto(f, "id")), texto(f, "estado"), quien);
  revalidatePath("/panel", "layout");
  return r;
}

export async function estadoVendedor(_e: Estado, f: FormData): Promise<Estado> {
  const quien = await exigirAgente();
  const r = await cambiarEstadoVendedor(Number(texto(f, "id")), texto(f, "estado"), quien);
  revalidatePath("/panel", "layout");
  return r;
}

// Viviendas

export async function guardarCasa(_e: Estado, f: FormData): Promise<Estado> {
  const quien = await exigirAgente();
  const idTexto = texto(f, "id");
  const r = await guardarVivienda(f, quien, idTexto ? Number(idTexto) : undefined);
  if (r.ok && !idTexto) redirect(`/panel/viviendas/${r.id}?nueva=1`);
  revalidatePath("/", "layout");
  return r;
}

export async function borrarCasa(f: FormData) {
  await exigirAgente();
  const id = Number(texto(f, "id"));
  const fotos = await prisma.foto.findMany({ where: { viviendaId: id }, select: { ruta: true } });
  await prisma.vivienda.delete({ where: { id } });
  await Promise.all(fotos.map((x) => borrarSubida(x.ruta)));
  revalidatePath("/", "layout");
  redirect("/panel/viviendas?borrada=1");
}

export async function subirFoto(_e: Estado, f: FormData): Promise<Estado> {
  const quien = await exigirAgente();
  const id = Number(texto(f, "id"));
  const archivo = f.get("foto");
  if (!(archivo instanceof File) || archivo.size === 0) return { ok: false, mensaje: "Elige una foto." };
  const v = await prisma.vivienda.findUnique({ where: { id }, select: { _count: { select: { fotos: true } } } });
  if (!v) return { ok: false, mensaje: "Esa vivienda ya no existe." };
  if (v._count.fotos >= 20) return { ok: false, mensaje: "Máximo 20 fotos por vivienda." };
  let foto;
  try {
    foto = await procesarFoto(Buffer.from(await archivo.arrayBuffer()));
  } catch (err) {
    return { ok: false, mensaje: (err as Error).message };
  }
  const ruta = await guardarSubida(foto.nombre, foto.webp);
  await prisma.foto.create({
    data: { viviendaId: id, ruta, orden: v._count.fotos, credito: `Foto de la agencia (subida por ${quien.nombre})`, ilustrativa: false },
  });
  revalidatePath("/", "layout");
  return { ok: true, mensaje: "Foto añadida." };
}

export async function moverFoto(f: FormData) {
  await exigirAgente();
  const foto = await prisma.foto.findUniqueOrThrow({ where: { id: Number(texto(f, "foto")) } });
  const fotos = await prisma.foto.findMany({ where: { viviendaId: foto.viviendaId }, orderBy: [{ orden: "asc" }, { id: "asc" }] });
  const i = fotos.findIndex((x) => x.id === foto.id);
  const j = texto(f, "hacia") === "antes" ? i - 1 : i + 1;
  if (j >= 0 && j < fotos.length) [fotos[i], fotos[j]] = [fotos[j], fotos[i]];
  await prisma.$transaction(fotos.map((x, orden) => prisma.foto.update({ where: { id: x.id }, data: { orden } })));
  revalidatePath("/", "layout");
}

export async function borrarFoto(f: FormData) {
  await exigirAgente();
  const foto = await prisma.foto.delete({ where: { id: Number(texto(f, "foto")) } });
  await borrarSubida(foto.ruta);
  revalidatePath("/", "layout");
}

// Cuenta

export async function cambiarMiClave(_e: Estado, f: FormData): Promise<Estado> {
  const quien = await exigirAgente();
  return cambiarClave(quien, texto(f, "actual"), texto(f, "nueva"));
}
