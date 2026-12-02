import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { COMMUNITY_PAGE, COMMUNITY_ROUTES } from "../src/comunidad.ts";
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
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Aprende a mejorar tu negocio");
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
  await page.goto(PATH);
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
  await page.goto(PATH);
  const hrefs = await page.locator("a[href]").evaluateAll((anchors) =>
    [...new Set(anchors.map((a) => a.getAttribute("href")!))],
  );
  const paths = hrefs.filter((h) => h.startsWith("/") && !h.startsWith("//")).map((h) => h.split("#")[0] || "/");
  expect(paths.length).toBeGreaterThan(10);
  for (const path of new Set(paths)) expect((await request.get(path)).status(), path).toBe(200);
  for (const route of COMMUNITY_ROUTES) {
    await page.getByRole("navigation", { name: "Rutas de aprendizaje" }).getByRole("link", { name: new RegExp(route.title) }).click();
    await expect(page).toHaveURL(new RegExp(`#${route.id}$`));
    await expect(page.locator(`#${route.id}`)).toBeInViewport();
  }
});

test("sin solicitudes de terceros, sin errores y sin recoger datos", async ({ page, baseURL }) => {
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
  await expect(page.locator("form, input, textarea, select")).toHaveCount(0);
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
      .map((a) => ({ text: a.textContent!.trim().slice(0, 40), height: a.getBoundingClientRect().height }))
      .filter((a) => a.height < 43.5),
  );
  expect(small, "enlaces de menos de 44 px de alto").toEqual([]);
});

test("el foco por teclado es visible en las guías y los enlaces", async ({ page }) => {
  await page.goto(PATH);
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
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Aprende a mejorar tu negocio");
  // Índice de Conocimiento, al que lleva el enlace "Conocimiento" de cualquier encabezado.
  await page.goto("/conocimiento/");
  await page.getByRole("main").getByRole("link", { name: COMMUNITY_LINK }).click();
  await expect(page).toHaveURL(new RegExp(`${PATH}$`));
});

test("el encabezado de las páginas estáticas conserva sus cinco enlaces", async ({ page }) => {
  for (const path of ["/conocimiento/", "/asesor-ia/", PATH]) {
    await page.goto(path);
    const links = page.getByRole("navigation", { name: "Principal" }).getByRole("link");
    await expect(links, path).toHaveCount(5);
    await expect(links.filter({ hasText: "Comunidad" }), path).toHaveCount(1);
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
  await page.goto(PATH);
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

test("simulador La Calle Viva, laboratorios táctiles y persistencia local en Mi Cuaderno", async ({ page }) => {
  await page.goto(PATH);

  const shops = page.getByRole("tablist", { name: "Locales de La Calle Viva" });
  const textile = shops.getByRole("tab", { name: /Bruma Textil/ });
  const cafe = shops.getByRole("tab", { name: /La Raíz/ });
  await expect(page.locator(".calle-map-scene img")).toBeVisible();
  await textile.focus();
  await page.keyboard.press("ArrowRight");
  await expect(cafe).toBeFocused();
  await expect(cafe).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(textile).toBeFocused();
  await page.getByRole("link", { name: "Entrar al reto" }).click();
  await expect(page.getByRole("tabpanel", { name: /Bruma Textil/ })).toBeFocused();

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
  await expect(page.locator(".taller-pulse")).toContainText("1/3 retos");
  await expect(page.locator(".calle-map-progress")).toContainText("1 de 3 retos resueltos");
  await expect(textile).toHaveAccessibleName(/reto resuelto/);
  await page.getByRole("button", { name: /Visitar Cocina y Café/ }).click();
  await expect(cafe).toBeFocused();

  // 4. Cambiar al Local 02 (Laboratorio de tiempo) y Local 03 (Inspector de canales)
  await page.getByRole("tab", { name: /La Raíz/ }).click();
  await expect(page.getByText(/horas al mes dedicadas solo a repetir/)).toBeVisible();
  await page.getByRole("tab", { name: /Esquina Viva/ }).click();
  await page.getByRole("group", { name: "Puntos de presencia local" }).getByRole("checkbox").first().click();
  await expect(page.getByText(/33% \(1 de 3 puntos alineados\)/)).toBeVisible();

  // 5. Marcar un paso en Mi Cuaderno, recargar y comprobar persistencia local y reinicio
  const cuaderno = page.locator("#mi-cuaderno");
  await cuaderno.getByRole("button", { name: "Comida o café" }).click();
  const firstStep = cuaderno.getByRole("checkbox").first();
  await firstStep.click();
  await expect(page.locator(".taller-pulse")).toContainText("1/15 pasos");

  await page.reload();
  await expect(page.locator(".taller-pulse")).toContainText("1/3 retos");
  await expect(page.locator(".taller-pulse")).toContainText("1/15 pasos");

  await page.locator("#mi-cuaderno").getByRole("button", { name: "Reiniciar cuaderno" }).click();
  await expect(page.locator(".taller-pulse")).toContainText("0/3 retos");
  await expect(page.locator(".taller-pulse")).toContainText("0/15 pasos");
});


test("turnos del barrio: decisiones, fichas, dos dificultades y mejor marca local", async ({ page }) => {
  await page.goto(PATH);
  await page.getByRole("link", { name: "Jugar un turno" }).click();
  const game = page.getByRole("region", { name: "Turno del barrio" });
  await expect(game).toBeFocused();
  await game.getByRole("button", { name: "Jugar turno rápido" }).click();
  await expect(game.getByRole("heading", { name: "Mariana necesita ayuda" })).toBeFocused();
  await game.getByRole("button", { name: "Pedir una pista" }).click();
  await expect(game.getByText(/La incertidumbre está en el precio y la entrega/)).toBeVisible();
  await game.getByRole("button", { name: /Confirmar precio, horario y punto/ }).click();
  await expect(game.getByRole("heading", { name: "Lo que pasó con Mariana" })).toBeFocused();
  await expect(game.getByText("+3 confianza")).toBeVisible();
  await game.getByRole("button", { name: "Atender al siguiente cliente" }).click();
  await expect(game.getByRole("heading", { name: "Iván necesita ayuda" })).toBeFocused();
  await expect(game.getByText(/La incertidumbre está en el precio y la entrega/)).toHaveCount(0);
  await game.getByRole("button", { name: /Tomar el pedido y dejarlo en una lista compartida/ }).click();
  await game.getByRole("button", { name: "Atender al siguiente cliente" }).click();
  await expect(game.getByRole("button", { name: /Confirmar el horario y corregir ambos perfiles/ })).toBeDisabled();
  await game.getByRole("button", { name: /Confirmar por mensaje/ }).click();
  await game.getByRole("button", { name: "Cerrar el turno" }).click();
  await expect(game.getByRole("heading", { name: "¡El barrio confía en ti!" })).toBeFocused();
  await expect(game.getByText("7 de 6 puntos")).toBeVisible();
  await game.getByText("Revisar las decisiones del turno").click();
  await expect(game.locator(".calle-turno-log li")).toHaveCount(3);

  await game.getByRole("button", { name: "Probar hora pico" }).click();
  await expect(game.getByText("1 / 6")).toBeVisible();
  for (let customer = 1; customer <= 6; customer++) {
    await game.getByRole("button", { name: "Dejar pasar al cliente" }).click();
    await game.getByRole("button", { name: customer < 6 ? "Atender al siguiente cliente" : "Cerrar el turno" }).click();
  }
  await expect(game.getByRole("heading", { name: "Cerraste el turno" })).toBeVisible();
  await game.getByRole("button", { name: "Repetir turno" }).click();
  await expect(game.getByText("8 / 8")).toBeVisible();
  await page.reload();
  await expect(game.getByText("Mejor marca: 7 puntos")).toBeVisible();
  await expect(game.getByText("Mejor marca: 0 puntos")).toBeVisible();
});

test("Esquina Viva: el mapa y el horario cambian la feria y dejan una prueba en Mi Cuaderno", async ({ page }) => {
  await page.goto(PATH);
  await page.getByRole("link", { name: "Jugar tres días", exact: true }).click();
  const game = page.getByRole("region", { name: "Tres días en Esquina Viva" });
  await expect(game).toBeFocused();
  await game.getByRole("button", { name: "Empezar los tres días" }).click();
  await expect(game.getByRole("heading", { name: "Día 1 de 3" })).toBeFocused();
  const visitors = game.getByRole("group", { name: "Clientes en el mapa" });
  await visitors.getByRole("button", { name: /Sofía en espera/ }).click();
  await expect(game.locator("#esquina-cliente-sofia")).toBeFocused();
  await game.getByRole("button", { name: /Responder a Sofía/ }).click();
  await expect(visitors.getByRole("button", { name: /Sofía atendido/ })).toHaveAttribute("aria-pressed", "true");
  await expect(game.getByRole("button", { name: /Confirmar a Sofía y corregir/ })).toBeDisabled();
  await game.getByRole("button", { name: /Responder a Luis/ }).click();
  await game.getByRole("button", { name: /Cerrar día 1/ }).click();
  await expect(game.getByRole("heading", { name: "Día 2 de 3" })).toBeFocused();
  await game.getByRole("button", { name: /Responder a Elena/ }).click();
  await game.getByRole("button", { name: /Responder a Alicia/ }).click();
  await expect(game.getByRole("button", { name: /Responder a Mateo/ })).toBeDisabled();
  await game.getByRole("button", { name: /Cerrar día 2/ }).click();
  await expect(game.getByRole("heading", { name: "Día 3 de 3" })).toBeFocused();
  const notice = game.getByRole("button", { name: /Publicar que hoy cerramos/ });
  await expect(notice).toContainText("2 fichas");
  await notice.click();
  await expect(visitors.getByRole("button", { name: /Clara encontró respuesta/ })).toBeVisible();
  await expect(game.getByRole("button", { name: /Responder a Diego/ })).toBeDisabled();
  await game.getByRole("button", { name: /Cerrar día 3/ }).click();
  await expect(game.getByText(/La Raíz no recibió confirmación/)).toBeVisible();

  const cells = (title: string, row: string) =>
    game.getByRole("table", { name: new RegExp(title, "i") }).getByRole("row", { name: new RegExp(row) }).getByRole("cell");
  await expect(cells("Esta partida", "Sin atender")).toHaveText(["0", "2", "2"]);
  await game.getByRole("button", { name: "Repetir con los mismos clientes" }).click();
  await game.getByRole("button", { name: /Confirmar a Sofía y corregir/ }).click();
  await expect(game.getByRole("button", { name: /Responder a Luis/ })).toBeDisabled();
  await game.getByRole("button", { name: /Cerrar día 1/ }).click();
  await expect(game.getByText("Encontró el horario publicado · 0 fichas")).toHaveCount(2);
  await game.getByRole("button", { name: /Responder a Mateo/ }).click();
  await game.getByRole("button", { name: /Responder a Renata/ }).click();
  await game.getByRole("button", { name: /Cerrar día 2/ }).click();
  await expect(notice).toContainText("1 ficha");
  await notice.click();
  await visitors.getByRole("button", { name: /Diego en espera/ }).click();
  await expect(game.locator("#esquina-cliente-diego")).toBeFocused();
  await game.getByRole("button", { name: /Responder a Diego/ }).click();
  await expect(visitors.getByRole("button", { name: /Diego atendido/ })).toBeVisible();
  await game.getByRole("button", { name: /Cerrar día 3/ }).click();
  await expect(game.getByText(/La Raíz recibió la confirmación a tiempo/)).toBeVisible();
  await expect(cells("Partida anterior", "Sin atender")).toHaveText(["0", "2", "2"]);
  await expect(cells("Esta partida", "Sin atender")).toHaveText(["1", "0", "1"]);
  await expect(cells("Esta partida", "Resueltas por el horario")).toHaveText(["0", "2", "2"]);

  await game.getByRole("link", { name: "Guardar la prueba en Mi Cuaderno" }).click();
  const notebook = page.locator("#mi-cuaderno");
  const task = notebook.getByRole("checkbox", { name: /Compara el horario de tu negocio en dos canales/ });
  await expect(page).toHaveURL(/#mi-cuaderno$/);
  await expect(notebook.getByRole("heading", { name: /Búscate como cliente nuevo/ })).toBeVisible();
  await expect(task).not.toBeChecked();
  await task.click();
  await page.reload();
  await expect(task).toBeChecked();
  await notebook.getByText("Ver texto listo para copiar").click();
  await expect(notebook.locator("pre")).toContainText("Prueba de Esquina Viva: [✓]");
  await expect(page.locator(".taller-pulse")).toContainText("0/15 pasos");
});
