import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { COMMUNITY_MISSIONS, missionPath, routePath } from "../src/comunidad-misiones.ts";
import { LAB_INDEX_PATH, labPath } from "../src/laboratorio/bloques.ts";
import { MISION_LIKES } from "../src/laboratorio/mision-likes.ts";

const PATH = labPath(MISION_LIKES);
const CONTROL = COMMUNITY_MISSIONS.find((m) => m.id === MISION_LIKES.controlMissionId)!;
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const next = (page: Page) => page.locator("[data-lab-next]");

async function fresh(page: Page) {
  await page.goto(PATH);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
}

/** Recorre la misión hasta la pantalla indicada (0 = escena), con decisiones válidas. */
async function goTo(page: Page, screen: number) {
  if (screen >= 1) await next(page).click();
  if (screen >= 2) {
    await page.getByRole("button", { name: /Completar la información/ }).click();
    await next(page).click();
  }
  if (screen >= 3) {
    await page.getByRole("button", { name: /^Información/ }).click();
    await next(page).click();
  }
  if (screen >= 4) await next(page).click();
}

test("versión B: aislada del sitio público (noindex, fuera del sitemap) y declarada como simulación", async ({ page, request }) => {
  for (const path of [PATH, LAB_INDEX_PATH]) {
    expect((await request.get(path)).status()).toBe(200);
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.locator("h1")).toHaveCount(1);
  }
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  expect(sitemap).not.toContain("/laboratorio/");
  // Ninguna página pública enlaza a la versión B en su HTML (el «Continúa» personal sí puede).
  const noJs = await page.context().browser()!.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  const staticPage = await noJs.newPage();
  for (const path of ["/comunidad/", routePath(CONTROL.routeId), missionPath(CONTROL), `/conocimiento/${CONTROL.guideSlug}/`]) {
    await staticPage.goto(path);
    await expect(staticPage.locator(`a[href^="${LAB_INDEX_PATH}"]`), path).toHaveCount(0);
  }
  await noJs.close();
  await page.goto(PATH);
  await expect(page.locator("h1")).toHaveText(MISION_LIKES.title);
  await expect(page.getByText(/Simulación educativa: Itzel/)).toBeVisible();
  await expect(page.locator("[data-lab-moments] li")).toHaveText(["Engancha", "Decide", "Comprende", "Aplica", "Crece"]);
  // El índice da acceso a las dos versiones.
  await page.goto(LAB_INDEX_PATH);
  await expect(page.locator('[data-lab-version="A"]')).toHaveAttribute("href", missionPath(CONTROL));
  await expect(page.locator('[data-lab-version="B"]')).toHaveAttribute("href", PATH);
});

test("misión completa: escena, decisión con consecuencias, predicción, comparación, reto y habilidad", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await fresh(page);
  // Engancha: una pantalla a la vez; la escena muestra 86 / 12 / 0.
  await expect(page.locator("[data-lab-screen]:visible")).toHaveCount(1);
  const scoreboard = page.getByLabel("Resultado de la semana (simulación)");
  await expect(scoreboard).toContainText("86");
  await expect(scoreboard).toContainText("0 pedidos");
  await expect(page.getByText("Pregunta sin respuesta").first()).toBeHidden();
  await page.getByText("Lee los comentarios como lo haría Itzel").click();
  await expect(page.getByText("Pregunta sin respuesta")).toHaveCount(4);
  await expect(page.getByText("Pregunta sin respuesta").first()).toBeVisible();

  // Decide: no avanza sin elegir; cada estrategia explica beneficio, límite y contexto.
  await next(page).click();
  await expect(page.locator("[data-lab-moments] li[aria-current='step']")).toHaveText("Decide");
  await expect(page.locator(":focus")).toHaveText("Una hora para cambiar las cosas");
  await expect(page.getByRole("region", { name: "¿Por qué una tiene prioridad aquí?" })).toBeHidden();
  await next(page).click();
  await expect(page.locator("[data-lab-hint]")).toContainText("Elige una estrategia");
  await page.getByRole("button", { name: /Publicar con más frecuencia/ }).click();
  const live = page.locator("[data-lab-consequence-live]");
  for (const label of ["Puede ayudar", "Su límite", "En este escenario"]) await expect(live.getByText(label)).toBeVisible();
  await expect(live).toContainText("Itzel ya tiene atención");
  await expect(live.getByText("Simulación cualitativa del efecto en cada etapa")).toBeVisible();
  await expect(page.getByRole("region", { name: "¿Por qué una tiene prioridad aquí?" })).toBeVisible();
  await expect(page.getByText("Ninguna estrategia es buena o mala en general.")).toBeVisible();
  await page.getByRole("button", { name: /Crear una página web/ }).click();
  await expect(live).toContainText("En una hora no se construye una web útil");

  // Comprende: predecir antes de ver; la fuga se revela después.
  await next(page).click();
  await expect(page.getByText("Aquí se pierde").first()).toBeHidden();
  await next(page).click();
  await expect(page.locator("[data-lab-hint]")).toContainText("Toca la etapa");
  await page.getByRole("button", { name: /^Atención/ }).click();
  await expect(page.locator("[data-lab-prediction-live]")).toContainText("la fuga principal está en Información y Contacto");
  await expect(page.getByText("Aquí se pierde")).toHaveCount(2);
  await expect(page.getByText("En la simulación: 86 me gusta.")).toBeVisible();

  // Comparador: cada pregunta revela qué publicación responde.
  await next(page).click();
  const questions = page.getByRole("group", { name: "Preguntas de quien quiere comprar" });
  await expect(page.locator("[data-lab-takeaway]")).toBeHidden();
  await questions.getByRole("button", { name: "¿Cuánto cuesta?" }).click();
  await expect(page.locator('[data-variant="0"] [data-answer="precio"]')).toContainText("No lo dice");
  await expect(page.locator('[data-variant="1"] [data-answer="precio"]')).toContainText("$1,200 MXN");
  await questions.getByRole("button", { name: "¿Me queda?" }).click();
  await questions.getByRole("button", { name: "¿Cómo lo pido y lo pago?" }).click();
  await expect(page.locator("[data-lab-takeaway]")).toBeVisible();
  await expect(page.locator('[data-variant="0"] .lab-score-line')).toHaveText("Responde 1 de 5");

  // Aplica: modo idea; escribir un dato marca el punto; el resultado explica qué falta.
  await next(page).click();
  await page.getByLabel("Estoy explorando una idea").check();
  await expect(page.locator('[data-lab-mode-prompt="idea"]')).toBeVisible();
  await expect(page.locator('[data-lab-mode-prompt="negocio"]')).toBeHidden();
  await page.getByRole("textbox", { name: "Qué es" }).fill("Café de Pluma Hidalgo, tostado artesanal");
  await page.getByRole("textbox", { name: "Precio" }).fill("$180 la bolsa de 250 g");
  await expect(page.getByRole("checkbox", { name: "Muestra el precio (o desde cuánto)" })).toBeChecked();
  await expect(page.locator("[data-lab-check-result]")).toContainText("Incluye 2 de 6.");
  await expect(page.locator("[data-lab-check-result]")).toContainText("Zona, tiempo y costo de envío");
  await expect(page.locator("[data-lab-preview]")).toHaveText("Café de Pluma Hidalgo, tostado artesanal. $180 la bolsa de 250 g");
  await page.getByRole("button", { name: "Copiar texto" }).click();
  await expect(page.getByText(/Texto copiado|quedó seleccionado/)).toBeVisible();

  // Crece: habilidad practicada (no dominio), siguiente misión y curso.
  await next(page).click();
  await expect(page.getByRole("heading", { name: "Lo que practicaste" })).toBeVisible();
  await expect(page.locator('[data-lab-levels] li[data-reached="true"]')).toHaveCount(2);
  await expect(page.getByText("Ningún nivel certifica dominio.", { exact: false })).toBeVisible();
  // En modo idea no se ofrece declarar que se aplicó en un negocio real.
  await expect(page.locator("[data-lab-applied]")).toBeHidden();
  await expect(page.getByRole("link", { name: /Siguiente misión/ })).toHaveAttribute("href", missionPath(COMMUNITY_MISSIONS[1]));
  await expect(page.locator("[data-lab-next]")).toBeHidden();

  // El avance aparece en Aprende, compartido con la versión A.
  await page.goto("/comunidad/#mi-avance");
  await expect(page.locator("[data-ap-skills]")).toContainText(CONTROL.skill);
  await expect(page.locator("[data-ap-skills] .ap-level")).toHaveText("Practicada");
  await page.goto(routePath(CONTROL.routeId));
  await expect(page.locator(`[data-ap-mission-state="${CONTROL.id}"]`)).toHaveText("Completada");
});

test("con negocio real: «aplicada» es autodeclarada y se puede retirar", async ({ page }) => {
  await fresh(page);
  await goTo(page, 4);
  await page.getByRole("checkbox", { name: "Dice qué es el producto" }).check();
  await next(page).click();
  const applied = page.getByRole("checkbox", { name: "Ya lo apliqué en una publicación real de mi negocio" });
  await applied.check();
  await expect(page.locator('[data-lab-levels] li[data-reached="true"]')).toHaveCount(3);
  await expect(page.locator("[data-lab-level-status]")).toContainText("autodeclarado");
  await applied.uncheck();
  await expect(page.locator('[data-lab-levels] li[data-reached="true"]')).toHaveCount(2);
});

test("se puede abandonar y continuar en la misma pantalla, con decisiones guardadas", async ({ page }) => {
  await fresh(page);
  await goTo(page, 3);
  await page.reload();
  await expect(page.locator("#dos-publicaciones")).toBeVisible();
  await expect(page.locator("[data-lab-hint]")).toContainText("Retomaste donde te quedaste");
  await page.locator("[data-lab-prev]").click();
  await expect(page.locator('li[data-stage="informacion"][data-predicted="true"]')).toHaveCount(1);
  await page.locator("[data-lab-prev]").click();
  await expect(page.getByRole("button", { name: /Completar la información/ })).toHaveAttribute("aria-pressed", "true");
  // «Continúa donde te quedaste» en el inicio apunta a la misión del laboratorio.
  await page.goto("/comunidad/");
  await expect(page.locator("[data-ap-continue-link]")).toHaveAttribute("href", PATH);
});

test("quien ya domina el tema puede ir directo al reto", async ({ page }) => {
  await fresh(page);
  await page.getByRole("link", { name: "¿Ya dominas el tema? Ve directo al reto" }).click();
  await expect(page.locator("#reto-publicacion")).toBeVisible();
  await expect(page.locator("[data-lab-moments] li[aria-current='step']")).toHaveText("Aplica");
});

test("sin JavaScript: toda la misión es legible, con consecuencias, señales y respuestas", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto(PATH);
  await expect(page.locator("[data-lab-screen]")).toHaveCount(6);
  for (const id of ["escena", "estrategia", "recorrido", "dos-publicaciones", "reto-publicacion", "crece"])
    await expect(page.locator(`#${id}`)).toBeVisible();
  await page.locator('[data-lab-option="publicar-mas"] summary').click();
  await expect(page.getByText("Itzel ya tiene atención: 86 reacciones.", { exact: false })).toBeVisible();
  await expect(page.getByText("En la simulación: Precio, talla y envío siguen sin respuesta.", { exact: false })).toBeVisible();
  await expect(page.locator('[data-variant="1"] [data-answer="envio"]')).toBeVisible();
  await expect(page.locator("[data-lab-builder]")).toBeHidden();
  await expect(page.locator("[data-lab-stepper]")).toBeHidden();
  await context.close();
});

test("accesible (axe WCAG 2.2 AA) en cada pantalla, sin desbordes y con objetivos táctiles amplios", async ({ page }) => {
  await fresh(page);
  for (let screen = 0; screen < 6; screen++) {
    if (screen === 1) await page.getByRole("button", { name: /Publicar con más frecuencia/ }).click();
    if (screen === 2) await page.getByRole("button", { name: /^Contacto/ }).click();
    if (screen === 3) await page.getByRole("button", { name: "¿Cuánto cuesta?" }).click();
    if (screen === 4) await page.getByRole("checkbox", { name: "Dice qué es el producto" }).check();
    if (screen === 0) await page.getByText("Lee los comentarios como lo haría Itzel").click();
    await page.waitForTimeout(300);
    const result = await new AxeBuilder({ page }).withTags(WCAG).analyze();
    expect(result.violations, `pantalla ${screen + 1}: ${JSON.stringify(result.violations, null, 2)}`).toEqual([]);
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `desborde a ${width}px`).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const small = await page
      .locator("main button:visible, main summary:visible, main input:visible, main a:visible")
      .evaluateAll((els) =>
        els
          .filter((el) => !(el.tagName === "A" && el.parentElement?.tagName === "P" && !el.className))
          .map((el) => {
            const box = (el.closest("label") ?? el).getBoundingClientRect();
            return { text: (el.textContent || el.getAttribute("type") || "").trim().slice(0, 40), height: box.height };
          })
          .filter((el) => el.height < 43.5),
      );
    expect(small, `pantalla ${screen + 1}: objetivos de menos de 44 px`).toEqual([]);
    if (screen < 5) await next(page).click();
  }
});

test("se completa solo con teclado", async ({ page }) => {
  await fresh(page);
  const press = async () => {
    await next(page).focus();
    await page.keyboard.press("Enter");
  };
  await press();
  await page.getByRole("button", { name: /Completar la información/ }).focus();
  await page.keyboard.press("Enter");
  await press();
  await page.getByRole("button", { name: /^Información/ }).focus();
  await page.keyboard.press("Space");
  await press();
  await page.getByRole("button", { name: "¿Cuánto cuesta?" }).focus();
  await page.keyboard.press("Enter");
  await press();
  await page.getByRole("checkbox", { name: "Dice qué es el producto" }).focus();
  await page.keyboard.press("Space");
  await press();
  await expect(page.locator('[data-lab-levels] li[data-reached="true"]')).toHaveCount(2);
});

test("compatible con la CSP real, sin terceros ni errores, y con movimiento reducido", async ({ browser, baseURL }) => {
  const htaccess = readFileSync("public/.htaccess", "utf8");
  const policy = htaccess.match(/Content-Security-Policy "([^"]+)"/)![1].replace(/;?\s*upgrade-insecure-requests/, "");
  const context = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.route(`**${PATH}`, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": policy } });
  });
  const external: string[] = [];
  const problems: string[] = [];
  page.on("request", (r) => !r.url().startsWith(baseURL!) && external.push(r.url()));
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => (m.type() === "error" || /Content Security Policy/.test(m.text())) && problems.push(m.text()));
  await page.goto(PATH, { waitUntil: "networkidle" });
  await expect(page.locator("[data-lab-stepper]")).toBeVisible();
  const animation = await page.locator("[data-lab-screen]:visible").evaluate((el) => getComputedStyle(el).animationName);
  expect(animation).toBe("none");
  expect(external).toEqual([]);
  expect(problems).toEqual([]);
  await context.close();
});

test("almacenamiento corrupto no rompe la misión", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(PATH);
  await page.evaluate(() => {
    localStorage.setItem("cidiks-laboratorio-v1", "{roto");
    localStorage.setItem("cidiks-aprende-v1", '{"v":1,"missions":"x"}');
  });
  await page.reload();
  await goTo(page, 4);
  await next(page).click();
  await expect(page.getByRole("heading", { name: "Lo que practicaste" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("las guías tienen resumen visual, índice y enlace a su misión (versión pública A)", async ({ page }) => {
  await page.goto(`/conocimiento/${CONTROL.guideSlug}/`);
  const summary = page.getByRole("complementary", { name: "En 30 segundos" });
  for (const label of ["La idea", "Por qué importa", "Tu primer paso"]) await expect(summary.getByText(label, { exact: true })).toBeVisible();
  await expect(summary.getByRole("link", { name: /Practícalo antes de leer/ })).toHaveAttribute("href", missionPath(CONTROL));
  const toc = page.getByRole("navigation", { name: "En esta guía" });
  for (const href of await toc.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")!)))
    await expect(page.locator(href), href).toHaveCount(1);
  const result = await new AxeBuilder({ page }).include(".guide-summary").include(".guide-toc").withTags(WCAG).analyze();
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
});
