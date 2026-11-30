import { expect, test } from "@playwright/test";

test("sin sesión, /panel lleva al login", async ({ page }) => {
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/panel\/login/);
  await expect(page.getByRole("heading", { name: "Entrar al panel" })).toBeVisible();
});

test("una contraseña mala no entra", async ({ page }) => {
  await page.goto("/panel/login");
  await page.getByLabel("Correo").fill("agente@inmoit.test");
  await page.getByLabel("Contraseña").fill("no-es-esta");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText(/Correo o contraseña incorrectos|Demasiados intentos/)).toBeVisible();
  await expect(page).toHaveURL(/\/panel\/login/);
});

test("«Entrar como agente de ejemplo» abre el panel y «Salir» cierra la sesión", async ({ page }) => {
  await page.goto("/panel/login");
  await page.getByRole("button", { name: "Entrar como agente de ejemplo" }).click();
  await expect(page).toHaveURL(/\/panel$/);
  await expect(page.getByText("cuenta de ejemplo")).toBeVisible();
  await page.getByRole("button", { name: "Salir" }).click();
  await expect(page).toHaveURL(/\/panel\/login/);
  await page.goto("/panel");
  await expect(page).toHaveURL(/\/panel\/login/);
});
