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
  test.slow(); // Recorre ocho páginas completas.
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

test("desde el inicio se eligen necesidades y un plan; la propuesta lleva ambos", async ({ page }) => {
  await page.goto("/");
  const need = c.services.items[1];
  const needs = page.locator("#necesidades");
  await needs.getByRole("button", { name: `Esto me pasa: ${need.title}` }).click();
  await expect(needs.getByRole("button", { name: `En mi consulta: ${need.title}` })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("complementary", { name: "Mi consulta" })).toBeVisible();
  const plan = c.pricing.plans[1];
  await page.getByRole("link", { name: `Ver plan: ${plan.name}` }).click();
  await expect(page).toHaveURL(new RegExp(`#plan-${plan.id}$`));
  await expect(page.getByRole("tab", { name: new RegExp(plan.name) })).toHaveAttribute("aria-selected", "true");
  const panel = page.getByRole("tabpanel");
  await expect(panel.locator(".pay-split dd")).toHaveText(["$1,450", "$1,450"]);
  const text = new URL((await panel.getByRole("link", { name: /Pedir mi propuesta/ }).getAttribute("href"))!).searchParams.get("text");
  expect(text).toContain(plan.name);
  expect(text).toContain(need.title);
});

test("la ayuda para elegir plan sugiere uno y el gratuito no muestra anticipo", async ({ page }) => {
  await page.goto("/#precios");
  const finder = page.getByRole("group", { name: "¿No sabes cuál te conviene?" });
  await finder.getByRole("button", { name: "Sí", exact: true }).click();
  await finder.getByRole("button", { name: "Página y seguimiento" }).click();
  await expect(finder.getByRole("status")).toContainText("Sistema completo");
  await expect(page.getByRole("tab", { name: /Sistema completo/ })).toHaveAttribute("aria-selected", "true");
  const { violations } = await new AxeBuilder({ page }).include("main").analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await finder.getByRole("button", { name: "Todavía no" }).click();
  await expect(page.locator(".pay-split")).toHaveCount(0);
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test("Comunidad propone el siguiente paso según lo guardado y el inicio permite retomarlo", async ({ page }) => {
  await page.goto("/comunidad/");
  const path = page.getByRole("region", { name: "Juega un reto" });
  await expect(path.getByRole("link", { name: "Empezar aquí" })).toBeVisible();
  await path.getByRole("link", { name: "Empezar aquí" }).click();
  await page.locator('[aria-labelledby="cero-juego-title"] .aprende-option').first().click();
  await page.getByRole("navigation", { name: "Espacios de aprendizaje" }).getByRole("link", { name: /^Laboratorios/ }).click();
  await expect(page.locator(".aprende-lab-card").first()).toContainText("En curso");
  await page.goto("/");
  await page.locator(".raiz-resume").click();
  await expect(page).toHaveURL(/\/comunidad\/#lab-empezar-cero$/);
  await expect(page.locator('[aria-labelledby="cero-juego-title"]')).toBeVisible();
});

test("compartir un trabajo no lo envía: abre el menú del equipo o copia el texto", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: (data: ShareData) => { (window as never as { shared: ShareData }).shared = data; return Promise.resolve(); } });
  });
  await page.goto("/comunidad/#mi-espacio");
  await page.getByLabel("Título del trabajo").fill("Mi oferta");
  await page.getByLabel("Mi trabajo", { exact: true }).fill("Reviso avisos en una hora.");
  await page.getByRole("button", { name: "Guardar trabajo en Mi espacio" }).click();
  await page.getByRole("button", { name: "Pedir una opinión" }).click();
  expect(await page.evaluate(() => (window as never as { shared: ShareData }).shared.text)).toContain("Reviso avisos en una hora.");
});
