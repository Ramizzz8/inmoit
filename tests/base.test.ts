import { describe, expect, it } from "vitest";

describe("base", () => {
  it("conecta y el esquema existe", async () => {
    const { prisma } = await import("@/lib/db");
    await expect(prisma.barrio.count()).resolves.toBe(0);
  });
});
