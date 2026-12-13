import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { COMMUNITY_PAGE, COMMUNITY_ROUTES } from "../src/comunidad.ts";
import { COMMUNITY_MISSIONS } from "../src/comunidad-misiones.ts";
import { EDUCATION_ARTICLES } from "../src/education.ts";
import { ACCOUNT_LABELS, COMMUNITY_INSTITUTIONS, COMMUNITY_RESOURCES, formatCheckedOn, pendingResources, publicPendingResources } from "../src/comunidad-recursos.ts";

const PATH = COMMUNITY_PAGE.path;

test("HTML sin JavaScript: metadatos, tres rutas completas y acceso directo a las guías", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  expect((await page.goto(PATH))?.status()).toBe(200);
  await expect(page).toHaveTitle(COMMUNITY_PAGE.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://reilycastro.com${PATH}`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", COMMUNITY_PAGE.description);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Las grandes ideas empiezan jugando");
  const heroImage = page.locator('.aprende-aero-hero img[src="/aprende/cidi-aero-hero-v2.webp"]');
  await expect(heroImage).toBeVisible();
  await expect.poll(() => heroImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  for (const route of COMMUNITY_ROUTES) {
    const section = page.locator(`[data-community-route="${route.id}"]`);
    await expect(section.getByRole("heading", { level: 2, name: route.title })).toBeVisible();
    const facts = section.locator(".community-facts");
    await expect(facts.getByText("Para quién es", { exact: true })).toBeVisible();
    await expect(facts.getByText("Qué aprenderás", { exact: true })).toBeVisible();
    await expect(section.getByRole("heading", { level: 3, name: "1. Lee estas guías" })).toBeVisible();
    await expect(section.getByRole("heading", { level: 3, name: `2. Haz esta actividad: ${route.activity.title}` })).toBeVisible();
    await expect(section.getByRole("heading", { level: 3, name: "3. Comprueba que aprendiste" })).toBeVisible();
    await expect(section.getByText(route.learningCriterion, { exact: true })).toBeVisible();
    await expect(section.locator(".community-activity li")).toHaveCount(route.activity.steps.length);
  }
  // Acceso sin registro: la primera guía se abre directamente desde la ruta.
  const first = COMMUNITY_ROUTES[0].guideSlugs[0];
  await page.locator(`a[href="/conocimiento/${first}/"]`).click();
  await expect(page).toHaveURL(new RegExp(`/conocimiento/${first}/$`));
  await expect(page.locator("h1")).toHaveCount(1);
  await context.close();
});

test("las rutas muestran exactamente las diez guías existentes, sin copiarlas", async ({ page }) => {
  await page.goto(`${PATH}#rutas-aprendizaje`);
  const links = page.locator('main a[href^="/conocimiento/"]').filter({ has: page.locator("h4") });
  await expect(links).toHaveCount(EDUCATION_ARTICLES.length);
  for (const route of COMMUNITY_ROUTES)
    for (const slug of route.guideSlugs) {
      const article = EDUCATION_ARTICLES.find((a) => a.slug === slug)!;
      const card = page.locator(`[data-community-route="${route.id}"] a[href="/conocimiento/${slug}/"]`);
      await expect(card).toHaveCount(1);
      await expect(card.locator("h4")).toHaveText(article.title);
      await expect(card.locator("p")).toHaveText(article.tagline);
    }
});

test("los enlaces internos y las anclas funcionan", async ({ page, request }) => {
  await page.goto(`${PATH}#rutas-aprendizaje`);
  const hrefs = await page.locator("a[href]").evaluateAll((anchors) =>
    [...new Set(anchors.map((a) => a.getAttribute("href")!))],
  );
  const paths = hrefs.filter((h) => h.startsWith("/") && !h.startsWith("//")).map((h) => h.split("#")[0] || "/");
  expect(paths.length).toBeGreaterThan(10);
  for (const path of new Set(paths)) expect((await request.get(path)).status(), path).toBe(200);
  for (const route of COMMUNITY_ROUTES) {
    // Cada laboratorio conserva un enlace real hacia su ruta en Academia.
    const mission = COMMUNITY_MISSIONS.find((item) => item.routeId === route.id)!;
    await page.goto(`${PATH}#calle-viva`);
    await page.getByRole("tab", { name: mission.shopName }).click();
    await page.getByRole("tabpanel").locator(`a[href="#${route.id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${route.id}$`));
    await expect(page.locator(`#${route.id}`)).toBeInViewport();
  }
});

test("sin solicitudes de terceros, sin errores y sin formularios de contacto", async ({ page, baseURL }) => {
  const external: string[] = [];
  const problems: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!)) external.push(r.url());
  });
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await page.goto(PATH, { waitUntil: "networkidle" });
  expect(external).toEqual([]);
  expect(problems).toEqual([]);
  // Las respuestas educativas se escriben en el navegador; no se piden datos de contacto.
  await expect(page.locator('form[action^="http"], input[type="email"], input[type="tel"]')).toHaveCount(0);
  const nonJsonLdScripts = page.locator("script:not([type='application/ld+json'])");
  await expect(nonJsonLdScripts).toHaveCount(1);
  await expect(nonJsonLdScripts).toHaveAttribute("src", /^\/assets\/comunidad-[A-Za-z0-9_-]+\.js$/);
});

test("compatible con la CSP real de producción (public/.htaccess)", async ({ page }) => {
  const htaccess = readFileSync("public/.htaccess", "utf8");
  const csp = htaccess.match(/Content-Security-Policy "([^"]+)"/)?.[1];
  expect(csp, "CSP encontrada en .htaccess").toBeTruthy();
  // upgrade-insecure-requests no aplica a http://127.0.0.1 y no cambia lo que se prueba.
  const policy = csp!.replace(/;?\s*upgrade-insecure-requests/, "");
  await page.route(`**${PATH}`, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": policy } });
  });
  const violations: string[] = [];
  page.on("console", (m) => /Content Security Policy|Refused to/i.test(m.text()) && violations.push(m.text()));
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
  await page.goto(PATH, { waitUntil: "networkidle" });
  expect(violations).toEqual([]);
  expect(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp)).toEqual([]);
  // La hoja de estilos propia se aplicó con style-src 'self'.
  const background = await page.locator(".community-activity").first().evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).toBe("rgb(220, 229, 218)");
});

test("accesible (WCAG 2.1 A/AA), sin desbordes y con objetivos táctiles de 44 px", async ({ page }) => {
  await page.goto(PATH);
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `desborde a ${width}px`).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const small = await page.locator("main a, footer a").evaluateAll((anchors) =>
    anchors
      .filter((a) => a.getClientRects().length > 0)
      .map((a) => ({ text: a.textContent!.trim().slice(0, 40), height: a.getBoundingClientRect().height }))
      .filter((a) => a.height < 43.5),
  );
  expect(small, "enlaces de menos de 44 px de alto").toEqual([]);
});

test("el foco por teclado es visible en las guías y los enlaces", async ({ page }) => {
  await page.goto(`${PATH}#rutas-aprendizaje`);
  await page.keyboard.press("Tab");
  const link = page.locator(`a[href="/conocimiento/${COMMUNITY_ROUTES[0].guideSlugs[0]}/"]`);
  await link.focus();
  const outline = await link.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
  });
  expect(outline.style).not.toBe("none");
  expect(outline.width).toBeGreaterThanOrEqual(2);
});

// --- Descubrimiento (tarea 3): enlaces desde la home y Conocimiento, sin sexto elemento en el encabezado ---
const COMMUNITY_LINK = /rutas gratuitas de CÍDIKS Comunidad/;

test("la home (sin y con JavaScript) y el índice de Conocimiento enlazan a Comunidad", async ({ page, browser, baseURL }) => {
  // HTML estático, el que leen los buscadores antes de ejecutar JavaScript.
  const noJs = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const staticHome = await noJs.newPage();
  await staticHome.goto("/");
  await staticHome.locator("#aprende").getByRole("link", { name: COMMUNITY_LINK }).click();
  await expect(staticHome).toHaveURL(new RegExp(`${PATH}$`));
  await noJs.close();
  // Home ya montada con React.
  await page.goto("/");
  const homeLink = page.locator("#aprende").getByRole("link", { name: COMMUNITY_LINK });
  await homeLink.scrollIntoViewIfNeeded();
  await expect(homeLink).toBeVisible();
  await homeLink.click();
  await expect(page).toHaveURL(new RegExp(`${PATH}$`));
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Las grandes ideas empiezan jugando");
  // Índice de Conocimiento, al que lleva el enlace "Conocimiento" de cualquier encabezado.
  await page.goto("/conocimiento/");
  await page.getByRole("main").getByRole("link", { name: COMMUNITY_LINK }).click();
  await expect(page).toHaveURL(new RegExp(`${PATH}$`));
});

test("el encabezado de las páginas estáticas conserva sus cinco enlaces", async ({ page }) => {
  for (const path of ["/conocimiento/", "/asesor-ia/", PATH]) {
    await page.goto(path);
    if (path === PATH) await expect(page.locator(".aprende-app")).toHaveAttribute("data-ready", "true");
    const toggle = page.getByRole("button", { name: /^(Abrir|Cerrar) navegación$/ });
    const compactMenu = await toggle.isVisible();
    if (compactMenu) {
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
    }
    const links = page.getByRole("navigation", { name: "Principal" }).getByRole("link");
    await expect(links, path).toHaveCount(5);
    await expect(links.filter({ hasText: "Comunidad" }), path).toHaveCount(1);
    expect(await links.evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href"))), path).toEqual([
      "/comunidad/", "/conocimiento/", "/asesor-ia/", "/#casos", "/#contacto",
    ]);
    if (compactMenu) {
      await page.keyboard.press("Escape");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("#aprende-institutional-nav")).toBeHidden();
      await expect(toggle).toBeFocused();
    }
  }
});

test("las zonas modificadas siguen accesibles (WCAG 2.1 A/AA) y sin desbordes", async ({ page }) => {
  for (const [path, scope] of [["/", "#aprende"], ["/conocimiento/", "main"]] as const) {
    await page.goto(path);
    const result = await new AxeBuilder({ page }).include(scope).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(result.violations, `${path}: ${JSON.stringify(result.violations, null, 2)}`).toEqual([]);
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${path} desborde a ${width}px`).toBe(true);
    }
  }
});

// --- Biblioteca de recursos externos (tarea 4) ---
test("recursos: los verificados muestran todos sus datos y abren de forma segura; los pendientes van aparte, sin enlace", async ({ page }) => {
  await page.goto(`${PATH}#rutas-aprendizaje`);
  const verified = COMMUNITY_RESOURCES.filter((r) => r.status === "verified");
  const publicPending = publicPendingResources();
  const hidden = pendingResources().filter((r) => !r.publicEntry);
  for (const r of verified) {
    const card = page.locator(`[data-community-route="${r.routeId}"] [data-community-resource="${r.id}"]`);
    await expect(card, r.id).toHaveCount(1);
    await expect(card.getByRole("heading", { level: 4, name: r.title })).toBeVisible();
    const labels = ["Qué aprenderás en este recurso", "Nivel recomendado", "Idioma disponible", "Gratuidad", "Cuenta", "Actividad después del curso", "Verificación"];
    for (const label of r.duration ? [...labels, "Duración"] : labels)
      await expect(card.getByText(label, { exact: true }), `${r.id}: ${label}`).toBeVisible();
    if (r.duration) await expect(card.getByText(r.duration, { exact: true })).toBeVisible();
    await expect(card.getByText(ACCOUNT_LABELS[r.free.account], { exact: true }), `${r.id}: cuenta`).toBeVisible();
    // Un nivel clasificado por CÍDIKS se declara como tal; los demás no llevan esa nota.
    await expect(card.getByText(/clasificación editorial de CÍDIKS/), `${r.id}: nivel`).toHaveCount(r.levelSource === "editorial" ? 1 : 0);
    await expect(card.getByText(formatCheckedOn(r.verification.checkedOn))).toBeVisible();
    await expect(card.locator("time")).toHaveAttribute("datetime", r.verification.checkedOn);
    const link = card.getByRole("link", { name: /Abrir en .+ \(pestaña nueva\)/ });
    await expect(link).toHaveAttribute("href", r.url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
    await expect(link).toHaveAttribute("rel", /noreferrer/);
  }
  // Ningún otro enlace sale del sitio.
  await expect(page.locator('main a[href^="http"]')).toHaveCount(verified.length);
  const section = page.getByRole("region", { name: "Recursos en verificación" });
  // Las entradas ocultas no aparecen en ningún lugar de la página.
  for (const r of hidden) await expect(page.getByText(COMMUNITY_INSTITUTIONS[r.institutionId].name), r.id).toHaveCount(0);
  if (!publicPending.length) return expect(section).toHaveCount(0);
  await expect(section).toBeVisible();
  await expect(section.getByRole("link")).toHaveCount(0);
  for (const r of publicPending) await expect(section.getByText(COMMUNITY_INSTITUTIONS[r.institutionId].name, { exact: true })).toBeVisible();
});

test("la práctica de los tres locales sobrevive a cambiar de misión y recargar, incluso vacía", async ({ page }) => {
  await page.goto(`${PATH}#calle-viva`);
  const offerTab = page.getByRole("tab", { name: /Taller «Bruma Textil»/ });
  const timeTab = page.getByRole("tab", { name: /Cocina y Café «La Raíz»/ });
  const channelsTab = page.getByRole("tab", { name: /Tienda «Esquina Viva»/ });
  const offer = page.getByRole("group", { name: "Elementos de una oferta clara" });
  const times = page.getByRole("group", { name: "Veces al día" });
  const minutes = page.getByRole("group", { name: "Minutos por vez" });
  const channels = page.getByRole("group", { name: "Puntos de presencia local" });

  // Cambiar la selección inicial evita que una vuelta a defaults pueda pasar por restauración.
  await offer.getByRole("checkbox").first().click();
  await offer.getByRole("checkbox", { name: /2\. Precio claro/ }).click();
  await timeTab.click();
  await times.getByRole("button", { name: "12 veces", exact: true }).click();
  await minutes.getByRole("button", { name: "10 min", exact: true }).click();
  await channelsTab.click();
  await channels.getByRole("checkbox").nth(0).click();
  await channels.getByRole("checkbox").nth(1).click();

  const expectSavedPractice = async () => {
    await offerTab.click();
    await expect(offer.getByRole("checkbox").first()).toHaveAttribute("aria-checked", "false");
    await expect(offer.getByRole("checkbox", { name: /2\. Precio claro/ })).toHaveAttribute("aria-checked", "true");
    await timeTab.click();
    await expect(times.getByRole("button", { name: "12 veces", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(minutes.getByRole("button", { name: "10 min", exact: true })).toHaveAttribute("aria-pressed", "true");
    await channelsTab.click();
    await expect(channels.getByRole("checkbox").nth(0)).toHaveAttribute("aria-checked", "true");
    await expect(channels.getByRole("checkbox").nth(1)).toHaveAttribute("aria-checked", "true");
    await expect(channels.getByRole("checkbox").nth(2)).toHaveAttribute("aria-checked", "false");
  };

  await expectSavedPractice();
  await page.reload();
  await expectSavedPractice();
  await expect(page.locator(".taller-pulse")).toContainText("0/3 en La Calle Viva");

  // Una selección vacía es intencional: la fotografía por defecto no debe reaparecer.
  await channels.getByRole("checkbox").nth(0).click();
  await channels.getByRole("checkbox").nth(1).click();
  await offerTab.click();
  await offer.getByRole("checkbox", { name: /2\. Precio claro/ }).click();
  await timeTab.click();
  await offerTab.click();
  await expect(offer.locator('[aria-checked="true"]')).toHaveCount(0);
  await page.reload();
  await expect(offer.locator('[aria-checked="true"]')).toHaveCount(0);
  await channelsTab.click();
  await expect(channels.locator('[aria-checked="true"]')).toHaveCount(0);
});

test("simulador La Calle Viva, laboratorios táctiles y persistencia local en Mi Cuaderno", async ({ page }) => {
  await page.goto(`${PATH}#calle-viva`);

  // 1. Jugar una carta en el Local 01 y comprobar consecuencia + cambio en el globo de diálogo
  const deck = page.getByRole("group", { name: "Cartas de decisión" });
  await deck.getByRole("button", { name: /Carta III/ }).click();
  await expect(page.getByText(/menos preguntas sueltas, conversaciones listas para cerrar/)).toBeVisible();

  // 2. Manipular la mesa de prueba (Constructor de oferta sin fricción)
  const offerGroup = page.getByRole("group", { name: "Elementos de una oferta clara" });
  await offerGroup.getByRole("checkbox", { name: /2\. Precio claro/ }).click();
  await offerGroup.getByRole("checkbox", { name: /3\. Medidas, material y entrega/ }).click();
  await offerGroup.getByRole("checkbox", { name: /4\. Un solo paso claro/ }).click();
  await expect(page.getByText("0 dudas · Listo para pedir")).toBeVisible();

  // 3. Resolver comprobación de criterio para desbloquear el reto en el pulso local
  await page.getByRole("group", { name: "Comprobación de criterio" }).getByRole("button", { name: /Revisar que precio, qué incluye/ }).click();
  await expect(page.locator(".taller-pulse")).toContainText("1/3 en La Calle Viva");

  // 4. Cambiar al Local 02 (Laboratorio de tiempo) y Local 03 (Inspector de canales)
  await page.getByRole("tab", { name: /Cocina y Café «La Raíz»/ }).click();
  await expect(page.getByText(/horas al mes dedicadas solo a repetir/)).toBeVisible();
  await page.getByRole("tab", { name: /Tienda «Esquina Viva»/ }).click();
  await page.getByRole("group", { name: "Puntos de presencia local" }).getByRole("checkbox").first().click();
  await expect(page.getByText(/33% \(1 de 3 puntos alineados\)/)).toBeVisible();

  // 5. Marcar un paso en Mi Cuaderno, recargar y comprobar persistencia local y reinicio
  await page.goto(`${PATH}#mi-cuaderno`);
  const cuaderno = page.locator("#mi-cuaderno");
  await cuaderno.getByRole("button", { name: "Comida o café" }).click();
  const firstStep = cuaderno.getByRole("checkbox").first();
  await firstStep.click();
  await expect(page.locator(".taller-pulse")).toContainText("1/15 pasos");

  await page.reload();
  await expect(page.locator(".taller-pulse")).toContainText("1/3 en La Calle Viva");
  await expect(page.locator(".taller-pulse")).toContainText("1/15 pasos");

  await page.locator("#mi-cuaderno").getByRole("button", { name: "Reiniciar cuaderno" }).click();
  await expect(page.locator(".taller-pulse")).toContainText("0/3 en La Calle Viva");
  await expect(page.locator(".taller-pulse")).toContainText("0/15 pasos");
});


