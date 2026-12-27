import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ready = async (page: Page, id: string) => { await page.goto(`/comunidad/#juego-${id}`); await expect(page.locator(`#juego-${id} .juego`)).toBeVisible(); };
/** Contraste, nombres y ancho: se revisa al empezar y al terminar cada juego. */
const sound = async (page: Page, id: string) => {
  await page.waitForTimeout(900);
  const { violations } = await new AxeBuilder({ page }).include(`#juego-${id}`).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
};

test("Barrio Raíz se juega completo, guarda la semana y se puede ganar", async ({ page }) => {
  test.slow();
  await ready(page, "barrio");
  await sound(page, "barrio");
  await page.locator('.barrio-caso button[data-caso="1"]').click();
  const end = page.getByRole("button", { name: /^Terminar el día/ });
  for (let day = 1; day <= 7; day++) {
    for (let skip = 0; skip < await page.locator(".barrio-globo").count();) {
      await page.locator(".barrio-globo").nth(skip).click();
      const careful = page.locator('.barrio-salida[data-opcion="0"]');
      for (const chip of await careful.locator(".barrio-ranura:enabled").all()) await chip.click();
      if (await careful.locator(".barrio-hacer").isEnabled()) {
        await careful.locator(".barrio-hacer").click();
        await page.getByRole("button", { name: "Seguir en el barrio" }).click();
      } else { await page.getByRole("button", { name: "Volver al barrio" }).click(); skip++; }
    }
    if (day === 3) { await page.waitForTimeout(400); await page.reload(); await expect(page.locator(".barrio-dia strong")).toHaveText("3"); await sound(page, "barrio"); }
    await end.click();
  }
  await expect(page.getByRole("heading", { name: "El barrio echó raíces" })).toBeVisible();
  await page.locator('.barrio-caso button[data-caso="0"]').click();
  await expect(page.getByRole("region", { name: "Antes y después" }).or(page.getByRole("status", { name: "Antes y después" }))).toContainText("Ahora: viste la señal.");
  await sound(page, "barrio");
  await page.getByRole("button", { name: "Vivir otra semana" }).click();
  await expect(page.locator(".barrio-dia strong")).toHaveText("1");
});

test("Barrio Raíz: la postal no corta la isla y se comparte con enlace", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => { (window as any).compartido = { text: data?.text, type: data?.files?.[0]?.type }; };
  });
  await ready(page, "barrio");
  await page.getByRole("button", { name: "Hacer postal de mi barrio" }).click();
  const card = page.locator(".barrio-postal img");
  await expect(card).toBeVisible();
  // Las orillas de la isla y la franja sobre la palmera deben ser solo mar.
  const edges = await card.evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const canvas = document.createElement("canvas"); canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!; ctx.drawImage(img, 0, 0);
    return [[0, 600, 12, 300], [canvas.width - 12, 600, 12, 300], [400, 312, 260, 10]].map(([x, y, w, h]) => new Set(new Uint32Array(ctx.getImageData(x, y, w, h).data.buffer)).size);
  });
  expect(edges).toEqual([1, 1, 1]);
  await page.getByRole("button", { name: "Compartir", exact: true }).click();
  expect(await page.evaluate(() => (window as any).compartido)).toEqual({ text: expect.stringContaining("https://reilycastro.com/comunidad/#juego-barrio"), type: "image/png" });
});

test("el enlace directo a un juego no enseña otra página y lo deja arriba", async ({ page }) => {
  // El programa de la página tarda: así se revisa qué ve la persona mientras tanto.
  let wake = () => {};
  const waiting = new Promise<void>((resolve) => { wake = resolve; });
  await page.route(/assets\/comunidad-[^/]+\.js$/, async (route) => { await waiting; await route.continue(); });
  await page.goto("/comunidad/#juego-barrio", { waitUntil: "commit" });
  await expect(page.locator(".aprende-space-nav")).toBeVisible();
  await expect(page.locator(".aprende-hero")).toBeHidden();
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("#juego-barrio")!, "::before").content)).toContain("Preparando el juego");
  wake();
  await expect(page.locator("#juego-barrio .juego")).toBeVisible();
  await expect.poll(() => page.locator("#juego-barrio .juego").evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThan(60);
});

test("Barrio Raíz: al tocar un vecino su pregunta no queda bajo el menú", async ({ page }) => {
  await ready(page, "barrio");
  const floor = () => page.evaluate(() => { const nav = document.querySelector(".aprende-space-nav")!; return getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight; });
  const bottom = (selector: string) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().bottom);
  await page.locator(".barrio-globo").first().click();
  await expect.poll(async () => await floor() - await bottom(".barrio-salida")).toBeGreaterThan(0);
  expect(await page.locator(".barrio-suceso").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
  await page.locator('.barrio-salida[data-opcion="1"] .barrio-ranura').click();
  await page.locator('.barrio-salida[data-opcion="1"] .barrio-hacer').click();
  await expect.poll(async () => await floor() - await bottom(".barrio-resultado .aprende-btn")).toBeGreaterThan(0);
});

test("Barrio Raíz: el caso de antes se ve al llegar y al contestarlo queda el barrio a la vista", async ({ page }) => {
  await ready(page, "barrio");
  const floor = await page.evaluate(() => { const nav = document.querySelector(".aprende-space-nav")!; return getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight; });
  const bottom = (selector: string) => page.locator(selector).last().evaluate((el) => el.getBoundingClientRect().bottom);
  await expect.poll(async () => floor - await bottom(".barrio-caso button")).toBeGreaterThan(0);
  await page.locator(".barrio-caso button").first().click();
  await expect(page.locator(".barrio-caso")).toHaveCount(0);
  await expect(page.locator(".barrio")).toBeFocused();
  await expect.poll(async () => floor - await bottom(".barrio-globo")).toBeGreaterThan(0);
});

test("Barrio Raíz: cada ambiente tiñe los edificios con un filtro del dibujo", async ({ page }) => {
  await ready(page, "barrio");
  // Safari ignora los filtros CSS dentro de un SVG; el tinte tiene que ser un <filter> al que apunte cada pieza.
  const tint = () => page.locator(".barrio .barrio-pieza").evaluateAll((pieces) => new Set(pieces.map((piece) => { const id = piece.getAttribute("filter")?.match(/^url\(#(.+)\)$/)?.[1]; return id ? document.getElementById(id)?.querySelector("feColorMatrix")?.getAttribute("values") ?? "roto" : "sin tinte"; })).size === 1 && pieces[0].getAttribute("filter"));
  expect(await tint()).toBe(null);
  for (const name of ["Atardecer", "Selva", "Noche"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await expect.poll(tint).toMatch(/^url\(#/);
  }
});

test("Barrio Raíz: la trampa también pide cartas y baja la confianza", async ({ page }) => {
  await ready(page, "barrio");
  await page.getByRole("button", { name: /Doña Meche/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".barrio-salidas")).not.toContainText("Sin cartas");
  await page.locator('.barrio-salida[data-opcion="1"] .barrio-ranura').click();
  await page.locator('.barrio-salida[data-opcion="1"] .barrio-hacer').click();
  await expect(page.locator('.barrio-cambios [data-up="false"]')).toContainText("Confianza");
  await expect(page.locator(".barrio-hud dd").first()).toHaveText("3/10");
});

test("Dile a Cidi y Tres lupas muestran la consecuencia de lo elegido", async ({ page }) => {
  await ready(page, "peticion");
  const cards = page.locator(".peticion-cartas button");
  for (let i = 0; i < 4; i++) await cards.nth(i).click();
  await page.getByRole("button", { name: "Enviar a Cidi" }).click();
  await sound(page, "peticion");
  await ready(page, "lupas");
  for (let i = 1; i <= 3; i++) await page.getByRole("button", { name: `Usar lupa en la frase ${i}` }).click();
  await expect(page.getByRole("button", { name: /Usar lupa/ }).first()).toBeDisabled();
  await sound(page, "lupas");
  await page.getByRole("button", { name: "Publicar el mensaje" }).click();
  await expect(page.getByRole("button", { name: /Jugar otra vez/ })).toBeVisible();
  await sound(page, "lupas");
});

test("Guardián, Canales y Marea alta llegan a su resultado", async ({ page }) => {
  test.slow();
  await ready(page, "agente");
  await page.getByRole("button", { name: /Ver detalles/ }).click();
  await sound(page, "agente");
  while (await page.getByRole("button", { name: "Detener" }).count()) await page.getByRole("button", { name: "Detener" }).click();
  await sound(page, "agente");
  await ready(page, "canales");
  await page.getByLabel("Destino de todo lo demás").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Soltar los mensajes" }).click();
  const skip = page.getByRole("button", { name: "Ver el resultado" });
  if (await skip.isVisible()) await skip.click();
  await expect(page.getByRole("button", { name: "Probar con un mensaje inesperado" })).toBeVisible();
  await sound(page, "canales");
  await ready(page, "marea");
  await sound(page, "marea");
  const pass = page.getByRole("button", { name: "Dejar pasar la marea" });
  while (await pass.count()) await pass.click();
  await expect(page.getByRole("button", { name: "Probar otra estrategia" })).toBeVisible();
  await sound(page, "marea");
});

test("el catálogo abre Barrio Raíz y las prácticas", async ({ page }) => {
  await page.goto("/comunidad/#laboratorios");
  await page.locator(".juegos-grande:visible").click();
  await expect(page.locator("#juego-barrio .juego")).toBeVisible();
});

test("Cinco destellos explica cada respuesta, guarda la ronda y mueve la ruta", async ({ page }) => {
  await ready(page, "destellos");
  await sound(page, "destellos");
  for (let i = 0; i < 5; i++) {
    await page.locator(".destellos-respuestas button").nth(1).click();
    await expect(page.locator(".destellos-porque")).toBeFocused();
    if (i === 1) await sound(page, "destellos");
    if (i < 4) await page.getByRole("button", { name: "Siguiente" }).click();
  }
  await page.getByRole("button", { name: "Ver mi ronda" }).click();
  await sound(page, "destellos");
  await page.waitForTimeout(300);
  await page.reload();
  await page.getByRole("button", { name: "Otros cinco" }).click();
  await expect(page.locator(".destellos-respuestas button")).toHaveCount(3);
});

test("la ruta y el ambiente del barrio funcionan y son legibles", async ({ page }) => {
  await page.goto("/comunidad/#laboratorios");
  const route = page.getByRole("navigation", { name: "Tu ruta para dominar la IA" }).locator("visible=true");
  await expect(route.locator("li")).toHaveCount(6);
  await page.waitForTimeout(900);
  expect((await new AxeBuilder({ page }).include(".juegos").analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  await route.getByRole("link", { name: /Barrio Raíz/ }).click();
  await page.getByRole("button", { name: "Noche" }).click();
  await expect(page.locator(".barrio")).toHaveAttribute("data-tono", "3");
  await sound(page, "barrio");
});
