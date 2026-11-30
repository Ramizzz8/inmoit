import { expect, test } from "@playwright/test";

test("pedir visita desde una ficha", async ({ page }) => {
  await page.goto("/viviendas/piso-luminoso-en-calle-cadiz");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("calle Cádiz");
  // Un hueco al azar entre los primeros, para no chocar con ejecuciones anteriores.
  const huecos = page.locator('input[name="inicio"]');
  await expect(huecos.first()).toBeAttached();
  const n = await huecos.count();
  await huecos.nth(Math.floor(Math.random() * Math.min(n, 8))).check({ force: true });
  await page.getByLabel("Nombre").fill("Prueba Automática");
  await page.getByLabel("Teléfono").fill("611 22 33 44");
  await page.getByLabel("Correo").fill("prueba@example.com");
  await page.getByRole("checkbox", { name: /política de privacidad/ }).check();
  await page.getByRole("button", { name: "Pedir visita" }).click();
  await expect(page.getByRole("status")).toContainText("Visita pedida");
});

test("errores por campo", async ({ page }) => {
  await page.goto("/viviendas/piso-luminoso-en-calle-cadiz");
  await page.getByRole("button", { name: "Pedir visita" }).click();
  await expect(page.getByText("Escribe tu nombre")).toBeVisible();
  await expect(page.getByText("Elige un día y una hora")).toBeVisible();
});

test("ficha inexistente da 404", async ({ page }) => {
  const r = await page.goto("/viviendas/no-existe");
  expect(r?.status()).toBe(404);
});
