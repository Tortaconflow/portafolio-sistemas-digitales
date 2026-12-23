import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { content as c } from "../src/content.ts";

test("una necesidad del inicio abre su servicio con el alcance desplegado", async ({ page }) => {
  await page.goto("/");
  const service = c.services.items[2];
  await page.locator("#necesidades").getByRole("link", { name: service.title }).click();
  await expect(page).toHaveURL(new RegExp(`#servicio-${service.slug}$`));
  const card = page.locator(`#servicio-${service.slug}`);
  await expect(card).toBeInViewport();
  await expect(card.locator("details")).toHaveAttribute("open", "");
  await page.reload();
  await expect(card).toBeInViewport();
});

test("mi consulta reúne varias necesidades en un mensaje de WhatsApp o en el formulario", async ({ page }) => {
  await page.goto("/#servicios");
  const [first, second] = c.services.items;
  for (const service of [first, second])
    await page.getByRole("button", { name: `Añadir a mi consulta: ${service.title}` }).click();
  const tray = page.getByRole("complementary", { name: "Mi consulta" });
  const url = new URL((await tray.getByRole("link", { name: /WhatsApp/ }).getAttribute("href"))!);
  expect(url.origin + url.pathname).toBe(c.links.whatsapp.split("?")[0]);
  expect(url.searchParams.get("text")).toContain(first.title);
  expect(url.searchParams.get("text")).toContain(second.title);
  await tray.getByRole("link", { name: "Formulario" }).click();
  await expect(page.locator(".contact-interest")).toContainText(second.title);
  await page.goBack();
  await tray.getByRole("button", { name: "Vaciar" }).click();
  await expect(tray).toHaveCount(0);
});

test("casos y servicios sin errores de accesibilidad ni desbordes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/#servicios", "/#casos", "/#paraiso-laguna", "/#altitud", "/#proceso", "/#diagnostico", "/conocimiento/", "/asesor-ia/"]) {
    await page.goto(path);
    await page.reload();
    await expect(page.locator("h1:visible").first()).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include("main").analyze();
    expect(violations.map((v) => `${path} ${v.id}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(true);
  }
  await page.goto("/#paraiso-laguna");
  for (const chapter of await page.getByRole("navigation", { name: "Capítulos del caso" }).getByRole("button").all()) {
    await chapter.click();
    const { violations } = await new AxeBuilder({ page }).include(".featured-case, main").withRules(["color-contrast"]).analyze();
    expect(violations.flatMap((v) => v.nodes.map((n) => n.html.slice(0, 90)))).toEqual([]);
  }
});
