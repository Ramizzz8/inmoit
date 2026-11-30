import { prisma } from "../src/lib/db";
import { sembrar } from "./sembrar";

// Al arrancar el contenedor: siembra solo si la base está vacía.
async function main() {
  if ((await prisma.barrio.count()) === 0) {
    await sembrar(prisma);
    console.log("Base vacía: datos de ejemplo sembrados");
  }
  await prisma.$disconnect();
}

main();
