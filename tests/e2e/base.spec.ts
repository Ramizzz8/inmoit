import { expect, test } from "@playwright/test";

for (const ruta of ["/", "/creditos", "/privacidad"]) {
  test(`${ruta} responde y avisa de que la agencia es ficticia`, async ({ page }) => {
    const r = await page.goto(ruta);
    expect(r?.status()).toBe(200);
    await expect(page.locator("[data-aviso-ficticia]")).toContainText("agencia ficticia");
  });
}
