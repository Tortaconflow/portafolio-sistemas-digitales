import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { content as c } from "../src/content.ts";

const raiz = c.raiz;

test("hero comercial: encabezado único, WhatsApp primero y Comunidad en las acciones", async ({ page, browser, baseURL }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(raiz.hero.headline);

  const actions = page.locator(".hero-actions").getByRole("link");
  await expect(actions).toHaveCount(3);
  await expect(actions.nth(0)).toHaveAccessibleName(raiz.actions.quote);
  await expect(actions.nth(0)).toHaveAttribute("href", c.links.whatsapp);
  await expect(actions.nth(0)).toHaveAttribute("rel", /\bnoopener\b/);
  await expect(actions.nth(1)).toHaveAccessibleName(raiz.actions.homePrices);
  await expect(actions.nth(1)).toHaveAttribute("href", "#precios-inicio");
  await expect(actions.nth(2)).toHaveAttribute("href", "/comunidad/");

  const noJs = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const staticHome = await noJs.newPage();
    await staticHome.goto("/");
    await expect(staticHome.getByRole("heading", { level: 1 })).toHaveText(raiz.hero.headline);
    await expect(staticHome.getByRole("img", { name: raiz.hero.imageAlt })).toBeVisible();
    await expect(staticHome.locator(".hero-actions a").first()).toHaveAttribute("href", c.links.whatsapp);
    await expect(staticHome.locator("#precios-inicio .raiz-plan")).toHaveCount(3);
  } finally {
    await noJs.close();
  }

  await actions.nth(1).click();
  await expect(page).toHaveURL(/#precios-inicio$/);
  await expect(page.locator("#precios-inicio")).toBeInViewport();
});

test("precios: tres planes del catálogo con montos y mensajes de WhatsApp", async ({ page }) => {
  await page.goto("/");
  const prices = page.locator("#precios-inicio");
  const cards = prices.locator(".raiz-plan");
  await expect(cards).toHaveCount(3);
  const details = prices.locator(".raiz-plan-details");
  await expect(details).not.toHaveAttribute("open");
  await details.locator("summary").click();
  const planDetails = details.getByRole("article");
  await expect(planDetails).toHaveCount(3);

  for (const [index, plan] of c.pricing.plans.entries()) {
    const card = cards.nth(index);
    await expect(card.getByRole("heading")).toHaveText(plan.name);
    await expect(card.locator(".raiz-price")).toHaveText(
      plan.price === 0 ? raiz.prices.free : `${c.pricing.from} $${plan.price.toLocaleString("es-MX")} ${c.pricing.currency}`,
    );
    const planDetail = planDetails.nth(index);
    await expect(planDetail.getByRole("listitem")).toHaveText(plan.items);
    const href = await planDetail.getByRole("link", { name: new RegExp(plan.cta) }).getAttribute("href");
    const quote = new URL(href!);
    const destination = new URL(c.links.whatsapp);
    expect(`${quote.origin}${quote.pathname}`).toEqual(`${destination.origin}${destination.pathname}`);
    expect(quote.searchParams.get("text")).toContain(plan.name);
  }

  await expect(prices).toContainText(c.pricing.advance);
  await expect(prices).toContainText(c.pricing.extra);
  await expect(prices.getByRole("link", { name: /Ver todos los servicios/ })).toHaveAttribute("href", "#servicios");
});

test("necesidades y Comunidad: seis servicios y un acceso breve a las rutas gratuitas", async ({ page }) => {
  await page.goto("/");
  const needs = page.locator("#necesidades");
  await expect(needs.getByRole("listitem")).toHaveCount(6);
  for (const service of c.services.items) {
    const item = needs.getByRole("listitem").filter({ hasText: service.title });
    await expect(item).toContainText(service.subtitle);
    await expect(item.getByRole("link")).toHaveAttribute("href", `#servicio-${service.slug}`);
  }

  const learn = page.locator("#aprende");
  await expect(learn.getByRole("link")).toHaveCount(5);
  await expect(learn).toContainText(raiz.learn.text);
  await expect(learn.getByRole("heading", { name: "Las grandes ideas empiezan jugando." })).toBeVisible();
  await expect(learn.getByRole("img", { name: /Cidi en el mundo azul/ })).toBeVisible();
  for (const hash of ["#explorar", "#laboratorios", "#academia"]) {
    await expect(learn.locator(`a[href="/comunidad/${hash}"]`)).toHaveCount(1);
  }
  await learn.getByRole("link", { name: new RegExp(raiz.learn.action) }).click();
  await expect(page).toHaveURL(/\/comunidad\/$/);
});

test("el rollo muestra casos aprobados y avanza una tarjeta con teclado y botones", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const featured = page.getByRole("region", { name: "Paraíso Laguna", exact: true });
  await expect(featured.getByRole("group", { name: raiz.cases.featured.pathLabel })).toContainText(raiz.cases.featured.steps[1]);
  await expect(featured.getByRole("link")).toHaveAttribute("href", "#paraiso-laguna");
  const roll = page.getByRole("region", { name: raiz.cases.region });
  const approved = c.projects.filter((project) => project.evidenceApproved);
  await expect(roll.getByRole("heading")).toHaveText(approved.map((project) => project.title));

  for (const project of approved) {
    const card = roll.getByRole("listitem").filter({ has: page.getByRole("heading", { name: project.title, exact: true }) });
    const href = ["paraiso-laguna", "altitud"].includes(project.id) ? `#${project.id}` : project.url || c.links.whatsapp;
    await expect(card.getByRole("link")).toHaveAttribute("href", href);
    await expect(card.getByRole("img")).toHaveAttribute("alt", project.imageAlt);
  }
  const step = await roll.getByRole("listitem").evaluateAll(([first, second]) =>
    Math.round(second.getBoundingClientRect().left - first.getBoundingClientRect().left),
  );
  const current = () => roll.evaluate((node) => Math.round(node.scrollLeft));
  await roll.focus();
  await expect(roll).toBeFocused();
  await roll.press("ArrowRight");
  await expect.poll(current).toBe(step);
  await roll.press("ArrowLeft");
  await expect.poll(current).toBe(0);
  await page.getByRole("button", { name: raiz.cases.next }).click();
  await expect.poll(current).toBe(step);
  await page.getByRole("button", { name: raiz.cases.back }).click();
  await expect.poll(current).toBe(0);
});

test("cierre comercial: WhatsApp y precios", async ({ page }) => {
  await page.goto("/");
  const close = page.getByRole("region", { name: raiz.close.title });
  await expect(close.getByRole("link").first()).toHaveAttribute("href", c.links.whatsapp);
  await expect(close.getByRole("link").last()).toHaveAttribute("href", "#precios");
});

test("home accesible WCAG 2.1 A/AA y sin desbordes en móvil y escritorio", async ({ page, isMobile }) => {
  await page.goto("/");
  const result = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);

  const targets = page.locator(".raiz").locator("a:visible, button:visible, summary:visible");
  expect(await targets.evaluateAll((nodes) => nodes.every((node) => node.getBoundingClientRect().height >= 44))).toBe(true);

  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `desborde a ${width}px`).toBe(true);
  }
  if (isMobile) {
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".hero-actions").getByRole("link", { name: raiz.actions.quote })).toBeInViewport();
    await expect(page.locator(".raiz-price").first()).toBeInViewport();
    await page.getByRole("button", { name: /Menú/ }).click();
    const nav = page.getByRole("navigation", { name: "Principal" });
    await expect(nav.getByRole("link").first()).toHaveText("Comunidad");
    await expect(nav.getByRole("link", { name: "Contacto" })).toBeVisible();
  }
});


test("el ecosistema conserva navegación entre comercio, diagnóstico, guías y Comunidad", async ({ page }) => {
  await page.goto("/#servicios");
  const bridge = page.getByRole("complementary", { name: "Continúa tu recorrido en CÍDIKS" });
  await expect(bridge).toBeVisible();
  await expect(bridge.getByRole("link")).toHaveCount(3);
  await expect(bridge.getByRole("link", { name: /Aprender jugando/ })).toHaveAttribute("href", "/comunidad/");
  await bridge.getByRole("link", { name: /Consultar las guías/ }).click();
  await expect(page).toHaveURL(/\/conocimiento\/$/);
  const ecosystem = page.getByRole("navigation", { name: "Explorar el ecosistema CÍDIKS" });
  await expect(ecosystem.getByRole("link")).toHaveCount(4);
  await ecosystem.getByRole("link", { name: "Preparar un diagnóstico" }).click();
  await expect(page).toHaveURL(/\/asesor-ia\/$/);
  await expect(page.getByRole("navigation", { name: "Otras formas de explorar CÍDIKS" }).getByRole("link")).toHaveCount(2);
});
