import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("el archivo de ingeniería abre desde Inicio y Proyectos y permite recorrer las seis fichas", async ({
  page,
  isMobile,
}) => {
  const failed: string[] = [];
  page.on("response", (response) => {
    if (
      response.url().startsWith("http://127.0.0.1:4174/") &&
      response.status() >= 400
    )
      failed.push(response.url());
  });
  await page.goto("/");
  expect(
    await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((r) => r.name.includes("EngineeringLab")),
    ),
  ).toBe(false);
  await page.getByRole("link", { name: /Explorar seis casos/ }).click();
  const picker = page.getByRole("combobox", { name: "Explorar caso" });
  const index = page.getByRole("group", { name: "Seleccionar caso" });
  const choices = index.getByRole("button");
  const options = isMobile ? picker.locator("option") : choices;
  await expect(options).toHaveCount(6);
  for (const option of await options.all()) {
    const title = await option.textContent();
    if (isMobile) await picker.selectOption({ label: title! });
    else await option.click();
    await expect(
      page.getByRole("heading", { name: title!, exact: true }),
    ).toBeVisible();
    const stages = page
      .getByRole("group", { name: "Etapa del esquema" })
      .getByRole("button");
    for (const stage of await stages.all()) {
      await stage.focus();
      await page.keyboard.press("Enter");
      await expect(stage).toHaveAttribute("aria-pressed", "true");
    }
  }
  const violations = await new AxeBuilder({ page }).include(".lab").analyze();
  expect(violations.violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 700 });
  expect(
    await page
      .locator(".lab")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.getByRole("link", { name: "← Proyectos", exact: true }).click();
  await page.getByRole("link", { name: /Explorar seis casos/ }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Escudo Táctil" }),
  ).toBeVisible();
  expect(failed).toEqual([]);
});
