import { expect, test } from "@playwright/test";

test("el catálogo enseña una marca por vivienda y la enciende al pasar por su tarjeta", async ({ page }) => {
  await page.goto("/viviendas");
  const mapa = page.getByRole("region", { name: "Mapa de las viviendas" });
  await mapa.scrollIntoViewIfNeeded();
  const total = Number((await page.getByTestId("contador").innerText()).match(/\d+/)![0]);
  await expect(mapa.locator(".marca-mapa")).toHaveCount(total, { timeout: 15_000 });

  await page.locator("main ul li").first().hover();
  await expect(mapa.locator(".marca-mapa[data-activa]")).toHaveCount(1);
});

test.describe("en el móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("se cambia entre lista y mapa", async ({ page }) => {
    await page.goto("/viviendas");
    const mapa = page.getByRole("region", { name: "Mapa de las viviendas" });
    await expect(mapa).toBeHidden();
    await page.getByRole("button", { name: "Mapa", exact: true }).click();
    await expect(mapa).toBeVisible();
    await expect(page.locator("main ul li").first()).toBeHidden();
    await page.getByRole("button", { name: "Lista", exact: true }).click();
    await expect(page.locator("main ul li").first()).toBeVisible();
  });
});

test("la ficha calcula la cuota y enseña la zona aproximada", async ({ page }) => {
  await page.goto("/viviendas");
  await page.locator("main ul li a").first().click();
  const cuota = page.getByTestId("cuota");
  await expect(cuota).toContainText(/€/);
  const antes = await cuota.innerText();

  const plazo = page.getByRole("slider", { name: "Plazo" });
  await plazo.focus();
  await plazo.press("Home");
  await expect(page.getByText(/a 10 años/)).toBeVisible();
  await expect(cuota).not.toHaveText(antes);
  await expect(page.getByText(/Euríbor|referencia/).first()).toBeVisible();

  await expect(page.getByRole("region", { name: /Zona aproximada/ })).toBeAttached();
});

test("contacto tiene el mapa de la oficina", async ({ page }) => {
  await page.goto("/contacto");
  const mapa = page.getByRole("region", { name: /oficina/ });
  await mapa.scrollIntoViewIfNeeded();
  await expect(mapa.locator(".marca-mapa")).toHaveCount(1, { timeout: 15_000 });
});
