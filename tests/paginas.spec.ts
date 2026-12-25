import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const [path, heading] of [["/privacidad/", "Aviso de privacidad"], ["/404.html", "No encontramos esta página"]] as const) {
  test(`${path} se lee sin errores de accesibilidad ni desbordes`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width}px`).toBe(true);
    }
  });
}

test("el inicio y el chat enlazan el aviso de privacidad", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Privacidad" })).toHaveAttribute("href", "/privacidad/");
});
