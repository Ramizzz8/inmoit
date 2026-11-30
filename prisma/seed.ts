import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { prisma } from "../src/lib/db";
import { sembrar } from "./sembrar";

async function main() {
  await sembrar(prisma, {
  escribirRetratos: (ruta, svg) => {
    mkdirSync(dirname(`public${ruta}`), { recursive: true });
    writeFileSync(`public${ruta}`, svg);
  },
  });
  console.log("Datos de ejemplo listos");
  await prisma.$disconnect();
}

main();
