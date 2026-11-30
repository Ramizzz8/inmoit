import { expect, test } from "@playwright/test";

test.describe("portada sin movimiento", () => {
  test.use({ reducedMotion: "reduce" });

  test("se ve completa: titular, puertas, barrios, vendidas, equipo y preguntas", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Tu casa\s*en Valencia/);
    await expect(page.getByRole("link", { name: "Busco casa" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Vendo mi casa" })).toBeVisible();

    const barrios = page.locator("#barrios");
    await expect(barrios.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(barrios.getByText(/€\/m²/).first()).toBeVisible();

    await expect(page.getByText(/Vendido en \d+ días/).first()).toBeVisible();
    await expect(page.locator("#equipo li")).toHaveCount(5);
    await expect(page.getByRole("heading", { name: "Lo que nos preguntan" })).toBeVisible();
  });

  test("las dos puertas llevan al catálogo y al tasador", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Busco casa" }).click();
    await expect(page).toHaveURL(/\/viviendas$/);
    await page.goto("/");
    await page.getByRole("link", { name: "Vendo mi casa" }).click();
    await expect(page).toHaveURL(/\/vender#tasador$/);
  });
});
