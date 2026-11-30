import { expect, test } from "@playwright/test";

test("tasar una casa en Ruzafa y dejar los datos", async ({ page }) => {
  await page.goto("/vender");
  await page.getByRole("radio", { name: "Ruzafa" }).check({ force: true });
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByLabel("Metros construidos").fill("80");
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByRole("radio", { name: /Buen estado/ }).check({ force: true });
  await page.getByRole("button", { name: "Ver cuánto vale" }).click();
  await expect(page.getByTestId("rango")).toContainText("€");
  await page.getByLabel("Nombre").fill("Prueba Vendedor");
  await page.getByLabel("Teléfono").fill("622 33 44 55");
  await page.getByLabel("Correo").fill("vende@example.com");
  await page.getByRole("checkbox", { name: /política de privacidad/ }).check();
  await page.getByRole("button", { name: "Que me llamen" }).click();
  await expect(page.getByRole("status")).toContainText("Te llamamos");
});

test("no deja avanzar sin metros válidos", async ({ page }) => {
  await page.goto("/vender");
  await page.getByRole("radio", { name: "Cabanyal" }).check({ force: true });
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByLabel("Metros construidos").fill("5");
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByText("Escribe los metros: entre 15 y 1.000.")).toBeVisible();
});
