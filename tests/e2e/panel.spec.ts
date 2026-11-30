import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

async function entrarDemo(page: Page) {
  await page.goto("/panel/login");
  await page.getByRole("button", { name: "Entrar como agente de ejemplo" }).click();
  await expect(page).toHaveURL(/\/panel$/);
}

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

test("cambiar el estado de una visita y de un vendedor", async ({ page }) => {
  await entrarDemo(page);
  await page.goto("/panel/visitas?ver=pasadas");
  const visita = page.locator("select[name=estado]").first();
  const antes = await visita.inputValue();
  const nuevo = antes === "HECHA" ? "CONFIRMADA" : "HECHA";
  await visita.selectOption(nuevo);
  await expect(page.getByRole("status").filter({ hasText: "Guardado" }).first()).toBeVisible();
  await page.reload();
  await expect(page.locator("select[name=estado]").first()).toHaveValue(nuevo);
  await expect(page.getByText("Último cambio: Lucía Ferrer (demo)").first()).toBeVisible();

  await page.goto("/panel/vendedores");
  await page.locator("select[name=estado]").first().selectOption("CONTACTADO");
  await expect(page.getByRole("status").filter({ hasText: "Guardado" }).first()).toBeVisible();
});

test("crear una vivienda, subir fotos y borrarla", async ({ page }) => {
  await entrarDemo(page);
  await page.goto("/panel/viviendas/nueva");
  await page.getByRole("button", { name: "Crear vivienda" }).click();
  await expect(page.getByText("Revisa los campos marcados.")).toBeVisible();
  await expect(page.getByText("Escribe un título de al menos 8 letras")).toBeVisible();

  const titulo = `Piso de prueba ${Date.now()}`;
  await page.getByLabel("Título del anuncio").fill(titulo);
  await page.getByLabel("Barrio").selectOption("ruzafa");
  await page.getByLabel("Precio (€)").fill("250000");
  await page.getByLabel("Metros construidos").fill("75");
  await page.getByLabel("Planta").fill("2");
  await page.getByLabel("Habitaciones").fill("2");
  await page.getByLabel("Año de construcción").fill("1970");
  await page.getByLabel("Orientación").fill("Este");
  await page.getByLabel("Certificado energético").selectOption("E");
  await page.getByLabel("Descripción").fill("Piso de prueba con dos habitaciones, balcón a la calle y mucha luz por la mañana.");
  await page.getByRole("button", { name: "Crear vivienda" }).click();
  await expect(page).toHaveURL(/\/panel\/viviendas\/\d+\?nueva=1/);
  await expect(page.getByRole("heading", { name: titulo })).toBeVisible();

  // Un JPEG real se acepta y se convierte.
  const jpg = await sharp({ create: { width: 1200, height: 900, channels: 3, background: "#b14e2c" } }).jpeg().toBuffer();
  await page.getByLabel("Foto nueva").setInputFiles({ name: "salon.jpg", mimeType: "image/jpeg", buffer: jpg });
  await page.getByRole("button", { name: "Subir foto" }).click();
  await expect(page.getByText("Foto añadida.")).toBeVisible();
  await expect(page.getByText("Fotos (1)")).toBeVisible();
  const ruta = await page.locator("#titulo-fotos").locator("xpath=ancestor::section").locator("img").first().getAttribute("src");
  expect(decodeURIComponent(ruta ?? "")).toMatch(/\/media\/[a-f0-9]{32}\.webp/);

  // Un texto con extensión .jpg se rechaza.
  await page.getByLabel("Foto nueva").setInputFiles({ name: "falsa.jpg", mimeType: "image/jpeg", buffer: Buffer.from("no soy una foto") });
  await page.getByRole("button", { name: "Subir foto" }).click();
  await expect(page.getByText("Solo se admiten fotos JPEG, PNG o WebP.")).toBeVisible();
  await expect(page.getByText("Fotos (1)")).toBeVisible();

  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Borrar vivienda" }).click();
  await expect(page).toHaveURL(/\/panel\/viviendas\?borrada=1/);
  await expect(page.getByText(titulo)).toHaveCount(0);
});

test("la cuenta de ejemplo no puede cambiar la contraseña", async ({ page }) => {
  await entrarDemo(page);
  await page.goto("/panel/cuenta");
  await page.getByLabel("Contraseña actual").fill("loquesea");
  await page.getByLabel(/Contraseña nueva/).fill("otra-clave-larga");
  await page.getByRole("button", { name: "Cambiar contraseña" }).click();
  await expect(page.getByRole("status").filter({ hasText: "cuenta de ejemplo" })).toBeVisible();
});
