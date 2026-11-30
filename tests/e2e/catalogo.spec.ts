import { expect, test } from "@playwright/test";

test("filtros inválidos en la URL no rompen el catálogo", async ({ page }) => {
  const r = await page.goto("/viviendas?precio_max=abc&barrio=marte&orden=raro");
  expect(r?.status()).toBe(200);
  await expect(page.getByTestId("contador")).toContainText("18 viviendas");
});

test("filtrar por barrio cambia la URL y la lista", async ({ page }) => {
  await page.goto("/viviendas");
  await page.getByLabel("Barrio").selectOption("cabanyal");
  await expect(page).toHaveURL(/barrio=cabanyal/);
  await expect(page.getByTestId("contador")).toContainText("3 viviendas");
});

test("estado vacío", async ({ page }) => {
  await page.goto("/viviendas?precio_max=1000");
  await expect(page.getByText("Ninguna vivienda con estos filtros")).toBeVisible();
});
