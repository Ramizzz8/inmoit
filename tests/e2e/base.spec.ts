import { expect, test } from "@playwright/test";

for (const ruta of ["/", "/creditos", "/privacidad"]) {
  test(`${ruta} responde y avisa de que la agencia es ficticia`, async ({ page }) => {
    const r = await page.goto(ruta);
    expect(r?.status()).toBe(200);
    await expect(page.locator("[data-aviso-ficticia]")).toContainText("agencia ficticia");
  });
}

test("/contacto existe y presenta al equipo", async ({ page }) => {
  const r = await page.goto("/contacto");
  expect(r?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: /Un agente en cada barrio/ })).toBeVisible();
  await expect(page.locator("#equipo li")).toHaveCount(5);
});

test("los enlaces internos de la portada llevan a secciones o páginas que existen", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page.locator("a[href^='/'], a[href^='#']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
  for (const href of hrefs) {
    const [ruta, ancla] = href.split("#");
    if (ruta) expect((await request.get(ruta)).status(), href).toBeLessThan(400);
    if (ancla && (ruta === "" || ruta === "/")) await expect(page.locator(`#${ancla}`), href).toHaveCount(1);
  }
});
