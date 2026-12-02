import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { COMMUNITY_PAGE, COMMUNITY_ROUTES } from "../src/comunidad.ts";
import { EDUCATION_ARTICLES } from "../src/education.ts";
import {
  ACCOUNT_LABELS,
  CERTIFICATE_LABELS,
  COMMUNITY_INSTITUTIONS,
  formatCheckedOn,
  pendingResources,
  verifiedResources,
} from "../src/comunidad-recursos.ts";
import {
  CATALOG_PATH,
  COMMUNITY_MISSIONS,
  missionNumber,
  missionPath,
  missionsForRoute,
  orderedMissions,
  routePath,
} from "../src/comunidad-misiones.ts";

const PATH = COMMUNITY_PAGE.path;
const FIRST = orderedMissions()[0];
const ALL_PAGES = [
  PATH,
  CATALOG_PATH,
  ...COMMUNITY_ROUTES.map((r) => routePath(r.id)),
  ...COMMUNITY_MISSIONS.map((m) => missionPath(m)),
];
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function clearProgress(page: Page) {
  await page.goto(PATH);
  await page.evaluate(() => localStorage.clear());
}

// ---------- Inicio: responde qué, por qué, cómo y si es gratis en la primera pantalla ----------
test("la primera pantalla dice qué aprender, que es gratis y cómo empezar en un toque", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Las grandes ideas también empiezan desde cero.");
  const cta = page.getByRole("link", { name: /Empieza tu primera misión/ });
  await expect(cta).toBeInViewport();
  await expect(page.getByRole("list", { name: "Condiciones" })).toContainText("Gratis");
  await expect(page.getByRole("list", { name: "Condiciones" })).toContainText("Sin registro");
  await cta.click();
  await expect(page).toHaveURL(new RegExp(`${missionPath(FIRST)}$`));
});

test("HTML sin JavaScript: metadatos, las tres metas y todas las guías enlazadas", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  expect((await page.goto(PATH))?.status()).toBe(200);
  await expect(page).toHaveTitle(COMMUNITY_PAGE.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://reilycastro.com${PATH}`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", COMMUNITY_PAGE.description);
  for (const route of COMMUNITY_ROUTES) {
    const goal = page.locator(`a[data-community-route="${route.id}"]`);
    await expect(goal).toHaveAttribute("href", routePath(route.id));
    await expect(goal).toContainText(route.intent);
    await expect(goal).toContainText(route.benefit);
  }
  // Las diez guías siguen enlazadas desde Comunidad, sin duplicados.
  const guideLinks = page.locator('#guias a[href^="/conocimiento/"]');
  await expect(guideLinks).toHaveCount(EDUCATION_ARTICLES.length);
  for (const article of EDUCATION_ARTICLES)
    await expect(page.locator(`#guias a[href="/conocimiento/${article.slug}/"]`)).toHaveCount(1);
  // El panel de avance (requiere JavaScript) permanece oculto y su explicación es visible.
  await expect(page.locator("[data-ap-progress]")).toBeHidden();
  await expect(page.locator("[data-ap-progress-empty]")).toBeVisible();
  await context.close();
});

// ---------- Rutas individuales ----------
test("cada ruta es su propia página: beneficio primero, misiones, reto y cursos", async ({ page }) => {
  for (const [index, route] of COMMUNITY_ROUTES.entries()) {
    expect((await page.goto(routePath(route.id)))?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveText(route.intent);
    await expect(page.getByText(route.benefit, { exact: true })).toBeVisible();
    await expect(page.getByText(`Ruta ${index + 1} de ${COMMUNITY_ROUTES.length} · Nivel inicial`)).toBeVisible();
    const missions = missionsForRoute(route.id);
    await expect(page.locator("[data-ap-mission-link]")).toHaveCount(missions.length);
    for (const mission of missions)
      await expect(page.locator(`a[data-ap-mission-link="${mission.id}"]`)).toHaveAttribute("href", missionPath(mission));
    // Divulgación progresiva: los pasos del reto están plegados hasta que la persona los abre.
    const challenge = page.locator(".ap-challenge details");
    await expect(challenge.locator("li").first()).toBeHidden();
    await challenge.locator("summary").click();
    await expect(challenge.locator("li")).toHaveCount(route.activity.steps.length);
    await expect(page.getByText(route.learningCriterion, { exact: true })).toBeVisible();
    // Ninguna ruta carga el contenido de las otras.
    for (const other of COMMUNITY_ROUTES.filter((r) => r.id !== route.id))
      await expect(page.getByText(other.activity.title, { exact: true })).toHaveCount(0);
  }
});

// ---------- Misión completa ----------
test("misión: sin instrucciones largas, decisión con retroalimentación inmediata y avance guardado", async ({ page }) => {
  await clearProgress(page);
  await page.goto(missionPath(FIRST));
  const article = page.locator(`[data-ap-mission="${FIRST.id}"]`);
  await expect(page.locator("h1")).toHaveText(FIRST.title);
  await expect(page.getByText("Paso 1 de 5")).toBeVisible();
  await expect(article.getByText(FIRST.hook)).toBeVisible();
  await expect(article.getByText(FIRST.idea)).toBeHidden();
  await page.getByRole("button", { name: "Ver la idea" }).click();
  await expect(article.getByText(FIRST.idea)).toBeVisible();
  await expect(article.getByText(FIRST.example.text)).toBeVisible();
  // El foco se mueve al nuevo paso para lectores de pantalla y teclado.
  await expect(page.locator(":focus")).toHaveText(/La idea/);
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByText("Paso 3 de 5")).toBeVisible();
  // No avanza sin elegir, pero lo explica sin culpar.
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText(/Elige una opción antes de seguir/)).toBeVisible();
  const options = FIRST.decision.options;
  const weak = options.findIndex((o) => o.quality !== "mejor");
  const best = options.findIndex((o) => o.quality === "mejor");
  await page.getByRole("button", { name: options[weak].text }).click();
  await expect(page.locator("[data-ap-feedback]")).toContainText(options[weak].feedback);
  await expect(page.getByRole("button", { name: options[weak].text })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: options[best].text }).click();
  await expect(page.locator("[data-ap-feedback]")).toContainText("La mejor opción");
  await expect(page.locator("[data-ap-feedback]")).toContainText(options[best].feedback);
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(article.getByText(FIRST.apply.prompt)).toBeVisible();
  await page.getByLabel(/Tu nota/).fill("Me falta poner el precio del envío.");
  await expect(page.getByText("Nota guardada en este dispositivo.")).toBeVisible();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(article.getByRole("link", { name: /Guía completa/ })).toHaveAttribute("href", `/conocimiento/${FIRST.guideSlug}/`);
  await page.getByRole("button", { name: "Terminar misión" }).click();
  await expect(page.getByText(`Misión completada. Practicaste: ${FIRST.skill}.`)).toBeVisible();
  await expect(page.getByRole("link", { name: /Siguiente: misión 02/ })).toBeFocused();

  // Persistencia: la nota y la elección siguen ahí al volver; la ruta y el inicio muestran el avance.
  await page.reload();
  await page.goto(`${missionPath(FIRST)}#decide`);
  await expect(page.getByRole("button", { name: options[best].text })).toHaveAttribute("aria-pressed", "true");
  await page.goto(routePath(FIRST.routeId));
  await expect(page.locator(`[data-ap-mission-state="${FIRST.id}"]`)).toHaveText("Completada");
  await expect(page.getByText("1 de 3 misiones completadas")).toBeVisible();
  await expect(page.getByRole("link", { name: /Continuar con la misión 02/ })).toBeVisible();
  await page.goto(PATH);
  await expect(page.locator("[data-ap-continue]")).toBeVisible();
  await expect(page.locator("#mi-avance")).toContainText(`1 de ${COMMUNITY_MISSIONS.length} misiones completadas`);
  await expect(page.locator("[data-ap-skills]")).toContainText(FIRST.skill);
  // Borrar el avance lo elimina de verdad.
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Borrar mi avance de este dispositivo" }).click();
  await expect(page.getByText("Listo: tu avance se borró de este dispositivo.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cidiks-aprende-v1"))).toBeNull();
});

test("misión sin JavaScript: todo el contenido y la retroalimentación siguen disponibles", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  for (const mission of COMMUNITY_MISSIONS) {
    await page.goto(missionPath(mission));
    await expect(page.locator("h1")).toHaveText(mission.title);
    await expect(page.getByText(mission.idea)).toBeVisible();
    await expect(page.locator("[data-ap-option]")).toHaveCount(mission.decision.options.length);
    await page.locator("[data-ap-option] summary").first().click();
    await expect(page.getByText(mission.decision.options[0].feedback)).toBeVisible();
    await expect(page.locator(`a[href="/conocimiento/${mission.guideSlug}/"]`)).toHaveCount(1);
    await expect(page.locator("textarea")).toBeHidden();
  }
  await context.close();
});

test("el repaso espaciado aparece al día siguiente con la pregunta de la misión", async ({ page }) => {
  await clearProgress(page);
  const yesterday = new Date(Date.now() - 26 * 3600 * 1000).toISOString();
  await page.evaluate(
    ([id, done, question]) =>
      localStorage.setItem(
        "cidiks-aprende-v1",
        JSON.stringify({ v: 1, missions: { [id]: { done, title: "Misión 01", skill: "Habilidad", question, route: "empezar-a-vender" } }, notes: {}, saved: [] }),
      ),
    [FIRST.id, yesterday, FIRST.decision.question] as const,
  );
  await page.goto(PATH);
  const review = page.locator("[data-ap-review]");
  await expect(review).toBeVisible();
  await expect(review).toContainText(FIRST.decision.question);
  await expect(review.getByRole("link")).toHaveAttribute("href", `${missionPath(FIRST)}#decide`);
});

test("almacenamiento corrupto o bloqueado no rompe la experiencia", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await clearProgress(page);
  await page.evaluate(() => localStorage.setItem("cidiks-aprende-v1", "{no es json"));
  await page.goto(PATH);
  await page.goto(missionPath(FIRST));
  await page.getByRole("button", { name: "Ver la idea" }).click();
  expect(errors).toEqual([]);
});

// ---------- Catálogo ----------
test("catálogo: lo necesario para decidir, certificado explícito y CÍDIKS como facilitador", async ({ page }) => {
  await page.goto(CATALOG_PATH);
  await expect(page.locator("h1")).toHaveText("Cursos gratuitos para seguir creciendo");
  await expect(page.getByText(/cada institución los imparte y emite sus certificados/)).toBeVisible();
  const legend = page.getByRole("region", { name: "Cómo leer el certificado" });
  for (const label of Object.values(CERTIFICATE_LABELS)) await expect(legend.getByText(label.short)).toBeVisible();
  const courses = verifiedResources();
  const cards = page.locator(".ap-course-list [data-community-resource]");
  await expect(cards).toHaveCount(courses.length);
  // Orden: primero los certificados realmente gratuitos.
  const ranks = await cards.evaluateAll((els) => els.map((el) => el.querySelector("[data-certificate]")!.getAttribute("data-certificate")));
  const order = Object.keys(CERTIFICATE_LABELS);
  expect([...ranks].sort((a, b) => order.indexOf(a!) - order.indexOf(b!))).toEqual(ranks);
  for (const r of courses) {
    const card = page.locator(`.ap-course-list [data-community-resource="${r.id}"]`);
    await expect(card.getByRole("heading", { level: 3, name: r.title })).toBeVisible();
    await expect(card.getByText(COMMUNITY_INSTITUTIONS[r.institutionId].name, { exact: true })).toBeVisible();
    await expect(card.getByText(r.skill)).toBeVisible();
    await expect(card.getByText("Curso gratuito", { exact: true })).toBeVisible();
    await expect(card.getByText(CERTIFICATE_LABELS[r.certificate.status].short)).toBeVisible();
    if (r.duration) await expect(card.getByText(r.duration, { exact: true })).toBeVisible();
    // El requisito de inscripción está siempre a la vista; lo demás, bajo demanda.
    await expect(card.getByText(ACCOUNT_LABELS[r.free.account])).toBeVisible();
    await expect(card.getByText(r.learn)).toBeHidden();
    await card.getByText("Más detalles").click();
    await expect(card.getByText(r.learn)).toBeVisible();
    await expect(card.getByText(/clasificación editorial de CÍDIKS/)).toHaveCount(r.levelSource === "editorial" ? 1 : 0);
    await expect(card.locator("time")).toHaveAttribute("datetime", r.verification.checkedOn);
    await expect(card.getByText(formatCheckedOn(r.verification.checkedOn))).toBeVisible();
    const link = card.getByRole("link", { name: /Abrir en .+ \(pestaña nueva\)/ });
    await expect(link).toHaveAttribute("href", r.url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    // Las notas internas sobre evidencia pendiente nunca se publican.
    if (r.certificate.pendingNote) await expect(page.getByText(r.certificate.pendingNote)).toHaveCount(0);
  }
  await expect(page.locator('main a[href^="http"]')).toHaveCount(courses.length);
  for (const r of pendingResources().filter((p) => !p.publicEntry))
    await expect(page.getByText(COMMUNITY_INSTITUTIONS[r.institutionId].name)).toHaveCount(0);
});

test("catálogo: filtros por meta y cursos guardados que aparecen en Mi avance", async ({ page }) => {
  await clearProgress(page);
  await page.goto(CATALOG_PATH);
  const filters = page.getByRole("group", { name: "Filtrar cursos" });
  for (const route of COMMUNITY_ROUTES) {
    await filters.getByRole("button", { name: route.title }).click();
    const expected = verifiedResources().filter((r) => r.routeId === route.id).length;
    await expect(page.locator("[data-ap-course-item]:visible")).toHaveCount(expected);
    await expect(page.getByText(`Mostrando ${expected} ${expected === 1 ? "curso" : "cursos"}.`)).toBeVisible();
  }
  await filters.getByRole("button", { name: "Todos" }).click();
  const course = verifiedResources()[0];
  const save = page.locator(`.ap-course-list [data-ap-save="${course.id}"]`);
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await filters.getByRole("button", { name: "Guardados" }).click();
  await expect(page.locator("[data-ap-course-item]:visible")).toHaveCount(1);
  await page.goto(`${PATH}#mi-avance`);
  await expect(page.locator("[data-ap-saved]")).toContainText(course.title);
  await expect(page.locator(`[data-ap-saved] a[href="${CATALOG_PATH}#${course.id}"]`)).toHaveCount(1);
});

// ---------- Calidad transversal ----------
test("todas las páginas: un h1, canonical, enlaces internos vivos y sin errores ni terceros", async ({ page, request, baseURL }) => {
  const external: string[] = [];
  const problems: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!)) external.push(r.url());
  });
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  const checked = new Set<string>();
  for (const path of ALL_PAGES) {
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("h1"), path).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute("href", `https://reilycastro.com${path}`);
    await expect(page.locator("form, input"), path).toHaveCount(0);
    const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!.split("#")[0]));
    for (const href of new Set(hrefs)) {
      if (checked.has(href)) continue;
      checked.add(href);
      expect((await request.get(href)).status(), `${path} → ${href}`).toBe(200);
    }
  }
  expect(external).toEqual([]);
  expect(problems).toEqual([]);
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  for (const path of ALL_PAGES) expect(sitemap, path).toContain(`https://reilycastro.com${path}`);
});

test("compatible con la CSP real de producción (public/.htaccess)", async ({ page }) => {
  const htaccess = readFileSync("public/.htaccess", "utf8");
  const csp = htaccess.match(/Content-Security-Policy "([^"]+)"/)?.[1];
  expect(csp, "CSP encontrada en .htaccess").toBeTruthy();
  const policy = csp!.replace(/;?\s*upgrade-insecure-requests/, "");
  await page.route("**/comunidad/**", async (route) => {
    const response = await route.fetch();
    const headers = { ...response.headers() };
    if ((headers["content-type"] || "").includes("text/html")) headers["content-security-policy"] = policy;
    await route.fulfill({ response, headers });
  });
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      (window as unknown as { __csp: string[] }).__csp.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
  for (const path of [PATH, missionPath(FIRST), CATALOG_PATH]) {
    await page.goto(path, { waitUntil: "networkidle" });
    expect(await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp), path).toEqual([]);
  }
  // El script propio corrió bajo la CSP: la misión quedó en modo paso a paso.
  await page.goto(missionPath(FIRST));
  await expect(page.getByText("Paso 1 de 5")).toBeVisible();
});

test("accesible (WCAG 2.2 A/AA con axe), sin desbordes y con objetivos táctiles amplios", async ({ page }) => {
  await clearProgress(page);
  for (const path of [PATH, routePath(COMMUNITY_ROUTES[0].id), missionPath(FIRST), CATALOG_PATH]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    const result = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(result.violations, `${path}: ${JSON.stringify(result.violations, null, 2)}`).toEqual([]);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${path} desborde a ${width}px`).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    // Enlaces y botones independientes ≥ 44 px (los enlaces dentro de un párrafo son la excepción de WCAG 2.5.8).
    const small = await page.locator("main a:visible, main button:visible, main summary:visible").evaluateAll((els) =>
      els
        .filter((el) => !(el.tagName === "A" && el.parentElement?.tagName === "P" && !el.className))
        .map((el) => ({ text: el.textContent!.trim().slice(0, 40), height: el.getBoundingClientRect().height }))
        .filter((el) => el.height < 43.5),
    );
    expect(small, `${path}: objetivos de menos de 44 px`).toEqual([]);
  }
  // Paso de decisión, con las opciones convertidas en botones.
  await page.goto(`${missionPath(FIRST)}#decide`);
  await page.getByRole("button", { name: FIRST.decision.options[0].text }).click();
  const result = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
});

test("se puede completar una misión solo con teclado", async ({ page }) => {
  await clearProgress(page);
  await page.goto(missionPath(FIRST));
  const forward = page.locator("[data-ap-forward]");
  await forward.focus();
  await page.keyboard.press("Enter");
  await forward.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Paso 3 de 5")).toBeVisible();
  const best = FIRST.decision.options.find((o) => o.quality === "mejor")!;
  const option = page.getByRole("button", { name: best.text });
  await option.focus();
  const outline = await option.evaluate((el) => parseFloat(getComputedStyle(el).outlineWidth));
  expect(outline).toBeGreaterThanOrEqual(2);
  await page.keyboard.press("Enter");
  await expect(option).toHaveAttribute("aria-pressed", "true");
  for (let i = 0; i < 2; i++) {
    await forward.focus();
    await page.keyboard.press("Enter");
  }
  await page.locator("[data-ap-complete]").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Misión completada/)).toBeVisible();
});

test("respeta la preferencia de movimiento reducido", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", baseURL });
  const page = await context.newPage();
  await page.goto(PATH);
  const transition = await page.locator(".ap-goal").first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(transition.split(",").every((d) => parseFloat(d) === 0)).toBe(true);
  await context.close();
});

test("sin conexión: una misión ya visitada vuelve a abrir", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await page.goto(missionPath(FIRST), { waitUntil: "networkidle" });
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Recarga ya controlada por el service worker para que guarde la página y sus recursos.
  await page.reload({ waitUntil: "networkidle" });
  await expect
    .poll(() => page.evaluate(async () => (await caches.keys()).length > 0 && Boolean(await caches.match(location.pathname))))
    .toBe(true);
  await expect
    .poll(() => page.evaluate(async () => Boolean(await caches.match([...document.querySelectorAll("script[src]")].map((s) => new URL((s as HTMLScriptElement).src).pathname)[0]))))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("h1")).toHaveText(FIRST.title);
  await expect(page.getByText("Paso 1 de 5")).toBeVisible();
  await context.close();
});

// ---------- Descubrimiento desde el resto del sitio ----------
const COMMUNITY_LINK = /rutas gratuitas de CÍDIKS Comunidad/;

test("la home (sin y con JavaScript) y el índice de Conocimiento enlazan a Comunidad", async ({ page, browser, baseURL }) => {
  const noJs = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const staticHome = await noJs.newPage();
  await staticHome.goto("/");
  await staticHome.locator("#aprende").getByRole("link", { name: COMMUNITY_LINK }).click();
  await expect(staticHome).toHaveURL(new RegExp(`${PATH}$`));
  await noJs.close();
  await page.goto("/");
  const homeLink = page.locator("#aprende").getByRole("link", { name: COMMUNITY_LINK });
  await homeLink.scrollIntoViewIfNeeded();
  await homeLink.click();
  await expect(page).toHaveURL(new RegExp(`${PATH}$`));
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Las grandes ideas");
  await page.goto("/conocimiento/");
  await page.getByRole("main").getByRole("link", { name: COMMUNITY_LINK }).click();
  await expect(page).toHaveURL(new RegExp(`${PATH}$`));
});

test("el encabezado de las páginas estáticas conserva sus cinco enlaces", async ({ page }) => {
  for (const path of ["/conocimiento/", "/asesor-ia/", PATH, missionPath(FIRST)]) {
    await page.goto(path);
    const links = page.getByRole("navigation", { name: "Principal" }).getByRole("link");
    await expect(links, path).toHaveCount(5);
    await expect(links.filter({ hasText: "Comunidad" }), path).toHaveCount(1);
  }
});

test("las zonas que enlazan a Comunidad siguen accesibles y sin desbordes", async ({ page }) => {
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

test("números de misión consecutivos y coherentes en rutas y misiones", async ({ page }) => {
  for (const [index, mission] of orderedMissions().entries()) {
    expect(missionNumber(mission)).toBe(String(index + 1).padStart(2, "0"));
  }
  await page.goto(routePath(COMMUNITY_ROUTES[1].id));
  const first = missionsForRoute(COMMUNITY_ROUTES[1].id)[0];
  await expect(page.locator(`a[data-ap-mission-link="${first.id}"] .ap-mission-number`)).toHaveText(missionNumber(first));
});
