import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

function crear(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("Falta DATABASE_URL");
  const u = new URL(url);
  const adapter = new PrismaMariaDb({
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.slice(1),
    connectionLimit: 5,
    timezone: "Z",
  });
  return new PrismaClient({ adapter });
}

const global = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = global.prisma ?? crear();
if (process.env.NODE_ENV !== "production") global.prisma = prisma;
