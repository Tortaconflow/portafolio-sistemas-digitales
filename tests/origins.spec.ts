import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const ORIGINS_URL = "/origins/";
const ALL_CHANNELS = ["albedo", "ao", "normal", "roughness"];

// Evita contención de CPU/SwiftShader entre múltiples tests WebGL/22MB simultáneos en un mismo proyecto.
test.describe.configure({ mode: "default" });

function extractOriginsHtaccessCsp(): string {
  const htaccess = readFileSync("public/.htaccess", "utf8");
  const originsBlock = htaccess.match(
    /<If "%\{REQUEST_URI\} =~ m#\^\/origins\/#">([\s\S]*?)<\/If>/,
  )?.[1];
  expect(originsBlock, "Bloque /origins/ en public/.htaccess").toBeTruthy();
  const csp = originsBlock!.match(/Header always set Content-Security-Policy "([^"]+)"/)?.[1];
  expect(csp, "CSP de /origins/ en public/.htaccess").toBeTruthy();
  // upgrade-insecure-requests no aplica en http://127.0.0.1 de preview local.
  return csp!.replace(/;?\s*upgrade-insecure-requests/, "");
}

test("flujo completo sin pageerror, console.error ni advertencia de Three.js duplicado", async ({ page }) => {
  test.setTimeout(300_000);
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const threeDupWarnings: string[] = [];

  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error") consoleErrors.push(text);
    if (/Multiple instances of Three\.js/i.test(text)) threeDupWarnings.push(text);
  });

  await page.goto(ORIGINS_URL, { waitUntil: "networkidle" });
  expect(await page.evaluate(() => window.ORIGINS_PORTFOLIO)).toBe(true);

  // 1. Entrada y navegación en Aldea 3D + apertura de refugio
  await page.locator("#explore").click();
  await expect(page.locator("#village")).toBeVisible();
  await page.locator("#tour").click();
  await expect(page.locator("#detail")).toBeVisible();
  await page.locator("#enter").click();
  await expect(page.locator("#refuge")).toBeVisible();
  await expect
    .poll(async () => (await page.locator("#refuge-frame").getAttribute("srcdoc"))?.length ?? 0, {
      timeout: 20_000,
    })
    .toBeGreaterThan(500);
  await page.locator("#refuge-close").click();
  await expect(page.locator("#refuge")).toBeHidden();

  // 2. Control de audio (ensureOriginsData + toggle)
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("#sound").click();
  await expect(page.locator("#mix")).toBeVisible();
  await page.locator("#musicOn").click();
  await expect
    .poll(() => page.evaluate(() => Object.keys(window.ORIGINS_AUDIO ?? {}).length), {
      timeout: 15_000,
    })
    .toBeGreaterThanOrEqual(2);
  await page.locator("#mute").click();
  await page.locator("#sound").click();

  // 3. Templo 3D V45 PBR
  await page.locator("#open43").click();
  await expect(page.locator("#temple43")).toBeVisible({ timeout: 15_000 });
  await expect
    .poll(() => page.evaluate(() => window.__TEMPLE_RENDER_COUNT__ ?? 0), { timeout: 60_000 })
    .toBeGreaterThan(0);
  await expect
    .poll(() => page.evaluate(() => window.__TEMPLE45_CTRL__?.getState().loadedMaps.length ?? 0), {
      timeout: 60_000,
    })
    .toBe(4);
  await page.locator("#close43").click();
  await expect(page.locator("#temple43")).toBeHidden();

  // 4. Portafolio archive33.json
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("#portfolio").click();
  await expect(page.locator("#refuge")).toBeVisible();
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const pf = document.getElementById("portfolio-frame") as HTMLIFrameElement | null;
          return (
            (pf?.getAttribute("srcdoc")?.length ?? 0) > 1000 &&
            pf?.contentDocument?.readyState === "complete"
          );
        }),
      { timeout: 30_000 },
    )
    .toBe(true);
  await page.locator("#refuge-close").click();
  await expect(page.locator("#refuge")).toBeHidden();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(threeDupWarnings).toEqual([]);
});

test("abortar fetch de archive33.json en vuelo con releasePortfolio() no produce errores y permite reabrir", async ({ page }) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  let releasePendingRoute: (() => void) | null = null;
  let holdFirstFetch = true;
  await page.route("**/origins/archive33.json", async (route) => {
    if (holdFirstFetch) {
      holdFirstFetch = false;
      await new Promise<void>((resolve) => {
        releasePendingRoute = resolve;
        setTimeout(resolve, 2500);
      });
    }
    await route.continue().catch(() => {});
  });

  await page.goto(ORIGINS_URL, { waitUntil: "networkidle" });
  await page.locator("#portfolio").click();
  await expect(page.locator("#refuge")).toBeVisible();

  await expect
    .poll(() => page.evaluate(() => Boolean(window.__ARCHIVE33_ABORT__)), { timeout: 10_000 })
    .toBe(true);

  // Aborta la descarga en curso y cierra el diálogo
  await page.evaluate(() => {
    window.releasePortfolio?.();
    const dlg = document.getElementById("refuge") as HTMLDialogElement | null;
    if (dlg?.open) dlg.close();
  });
  releasePendingRoute?.();
  await page.waitForTimeout(250);

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(await page.locator("#portfolio-frame").getAttribute("srcdoc")).toBeNull();

  // Reapertura limpia tras el abort
  await page.unroute("**/origins/archive33.json");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("#portfolio").click();
  await expect(page.locator("#refuge")).toBeVisible();
  await expect
    .poll(async () => (await page.locator("#portfolio-frame").getAttribute("srcdoc"))?.length ?? 0, {
      timeout: 20_000,
    })
    .toBeGreaterThan(1000);
  await page.locator("#refuge-close").click();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("compatible con la CSP de /origins/ en public/.htaccess sin violaciones al abrir #portfolio y #refuge", async ({ page }) => {
  test.setTimeout(120_000);
  const policy = extractOriginsHtaccessCsp();
  const cspConsoleErrors: string[] = [];
  const pageErrors: string[] = [];

  await page.route("**/origins/", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), "content-security-policy": policy },
    });
  });

  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (/Content Security Policy|Refused to/i.test(msg.text())) {
      cspConsoleErrors.push(msg.text());
    }
  });

  await page.addInitScript(() => {
    (window as unknown as { __originsCspViolations: string[] }).__originsCspViolations = [];
    document.addEventListener("securitypolicyviolation", (e) => {
      (window as unknown as { __originsCspViolations: string[] }).__originsCspViolations.push(
        `${e.violatedDirective} ${e.blockedURI}`,
      );
    });
  });

  await page.goto(ORIGINS_URL, { waitUntil: "networkidle" });

  await page.locator("#portfolio").click();
  await expect(page.locator("#refuge")).toBeVisible();
  await expect
    .poll(async () => (await page.locator("#portfolio-frame").getAttribute("srcdoc"))?.length ?? 0, {
      timeout: 20_000,
    })
    .toBeGreaterThan(1000);
  await page.locator("#refuge-close").click();

  await page.locator("#explore").click();
  await page.locator("#tour").click();
  await page.locator("#enter").click();
  await expect(page.locator("#refuge")).toBeVisible();
  await expect
    .poll(async () => (await page.locator("#refuge-frame").getAttribute("srcdoc"))?.length ?? 0, {
      timeout: 20_000,
    })
    .toBeGreaterThan(500);
  await page.locator("#refuge-close").click();

  expect(cspConsoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(
    await page.evaluate(
      () => (window as unknown as { __originsCspViolations: string[] }).__originsCspViolations,
    ),
  ).toEqual([]);
});

test("WebGL Aldea y Templo V45 PBR cargan tier por viewport, query overrides, fallback 404 y showcase v2", async ({ page, isMobile }) => {
  test.setTimeout(240_000);
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  // 1. Tier automático por viewport + #world + #world43 + Showcase v2
  await page.goto(ORIGINS_URL, { waitUntil: "networkidle" });
  await page.locator("#explore").click();
  await expect(page.locator("#world")).toBeVisible();
  await expect
    .poll(
      () => page.locator("#world").evaluate((c: HTMLCanvasElement) => c.width > 0 && c.height > 0),
      { timeout: 20_000 },
    )
    .toBe(true);
  await expect(page.locator("#quality-status")).toContainText("3D en tiempo real");

  await page.locator("#open43").click();
  await expect(page.locator("#temple43")).toBeVisible({ timeout: 15_000 });
  await expect
    .poll(
      () =>
        page.locator("#world43 canvas").evaluate((c: HTMLCanvasElement) => c.width > 0 && c.height > 0),
      { timeout: 45_000 },
    )
    .toBe(true);
  await expect
    .poll(() => page.evaluate(() => window.__TEMPLE45_CTRL__?.getState().loadedMaps.length ?? 0), {
      timeout: 45_000,
    })
    .toBe(4);

  const defaultState = await page.evaluate(() => window.__TEMPLE45_CTRL__!.getState());
  expect(defaultState.renders).toBeGreaterThan(0);
  expect(defaultState.tier).toBe(isMobile ? 512 : 1024);
  expect([...defaultState.loadedMaps].sort()).toEqual(ALL_CHANNELS);
  expect(defaultState.fallbackMaps).toEqual([]);

  const details = page.locator("details.v45-showcase-details");
  await details.locator("summary").click();
  await expect(details).toHaveAttribute("open", "");
  const showcaseImg = details.locator('img[src*="cidiks_v45_pbr_showcase_v2.png"]');
  await expect(showcaseImg).toBeVisible();
  await expect
    .poll(
      () =>
        showcaseImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
      { timeout: 15_000 },
    )
    .toBe(true);
  await expect(page.locator("#v45-metrics-summary")).toContainText(/Pack activo:/);
  await page.locator("#close43").click();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);

  // 2. Precedencia de query overrides (?tex=512 y ?tex=1024)
  for (const tier of [512, 1024] as const) {
    await page.goto(`${ORIGINS_URL}?tex=${tier}`, { waitUntil: "networkidle" });
    await page.locator("#open43").click();
    await expect
      .poll(() => page.evaluate(() => window.__TEMPLE45_CTRL__?.getState().loadedMaps.length ?? 0), {
        timeout: 20_000,
      })
      .toBe(4);
    const state = await page.evaluate(() => window.__TEMPLE45_CTRL__!.getState());
    expect(state.tier).toBe(tier);
    expect([...state.loadedMaps].sort()).toEqual(ALL_CHANNELS);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  }

  // 3. Fallback automático 1024 -> 512 cuando los *_1024.webp responden 404
  const fallback512Urls: string[] = [];
  page.on("request", (req) => {
    if (/\/origins\/textures\/v45_[a-z]+_512\.webp$/.test(req.url())) {
      fallback512Urls.push(req.url());
    }
  });
  await page.route("**/origins/textures/*_1024.webp", (route) =>
    route.fulfill({ status: 404, body: "Not Found" }),
  );

  // Nota: Chromium emite "Failed to load resource: the server responded with a status of 404"
  // por cada respuesta HTTP 404 simulada; filtramos ese log sintético de red para verificar 0 errores JS.
  const jsConsoleErrorsAfter404: string[] = [];
  const on404Console = (msg: { type: () => string; text: () => string }) => {
    if (
      msg.type() === "error" &&
      !/Failed to load resource: the server responded with a status of 404/i.test(msg.text())
    ) {
      jsConsoleErrorsAfter404.push(msg.text());
    }
  };
  page.on("console", on404Console);

  await page.goto(`${ORIGINS_URL}?tex=1024`, { waitUntil: "networkidle" });
  await page.locator("#open43").click();
  await expect
    .poll(() => page.evaluate(() => window.__TEMPLE45_CTRL__?.getState().loadedMaps.length ?? 0), {
      timeout: 20_000,
    })
    .toBe(4);
  await expect
    .poll(
      () => page.evaluate(() => window.__TEMPLE45_CTRL__?.getState().fallbackMaps.length ?? 0),
      { timeout: 20_000 },
    )
    .toBe(4);

  const fallbackState = await page.evaluate(() => window.__TEMPLE45_CTRL__!.getState());
  expect(fallbackState.tier).toBe(1024);
  expect([...fallbackState.loadedMaps].sort()).toEqual(ALL_CHANNELS);
  expect([...fallbackState.fallbackMaps].sort()).toEqual(ALL_CHANNELS);
  expect(fallback512Urls.length).toBeGreaterThanOrEqual(4);
  expect(pageErrors).toEqual([]);
  expect(jsConsoleErrorsAfter404).toEqual([]);
});

test("releasePortfolio() limpia srcdoc y evita crecimiento monotónico de memoria/DOM tras GC en 10 ciclos", async ({ page }) => {
  test.setTimeout(240_000);

  const cdp = await page.context().newCDPSession(page);
  await cdp.send("HeapProfiler.enable");
  await cdp.send("Performance.enable");

  const collectMetrics = async () => {
    await page.evaluate(
      () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 40))),
    );
    await cdp.send("HeapProfiler.collectGarbage");
    const { metrics } = await cdp.send("Performance.getMetrics");
    const map = Object.fromEntries(metrics.map((m) => [m.name, m.value]));
    return {
      jsHeapUsedSize: map.JSHeapUsedSize ?? 0,
      nodes: map.Nodes ?? 0,
      documents: map.Documents ?? 0,
      jsEventListeners: map.JSEventListeners ?? 0,
    };
  };

  await page.goto(ORIGINS_URL, { waitUntil: "networkidle" });

  let cycle2Metrics: Awaited<ReturnType<typeof collectMetrics>> | null = null;
  let cycle10Metrics: Awaited<ReturnType<typeof collectMetrics>> | null = null;
  const snapshots: Array<Record<string, number>> = [];

  for (let cycle = 1; cycle <= 10; cycle++) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator("#portfolio").click();
    await expect(page.locator("#refuge")).toBeVisible();
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const pf = document.getElementById("portfolio-frame") as HTMLIFrameElement | null;
            return (
              (pf?.getAttribute("srcdoc")?.length ?? 0) > 1000 &&
              pf?.contentDocument?.readyState === "complete"
            );
          }),
        { timeout: 30_000 },
      )
      .toBe(true);

    await page.locator("#refuge-close").click();
    await expect(page.locator("#refuge")).toBeHidden();
    await expect
      .poll(async () => await page.locator("#portfolio-frame").getAttribute("srcdoc"))
      .toBeNull();
    await expect
      .poll(async () => await page.locator("#refuge-frame").getAttribute("srcdoc"))
      .toBeNull();

    const m = await collectMetrics();
    if (cycle === 2 || cycle === 10) {
      snapshots.push({ cycle, ...m });
      if (cycle === 2) cycle2Metrics = m;
      else cycle10Metrics = m;
    }
  }

  expect(cycle2Metrics).not.toBeNull();
  expect(cycle10Metrics).not.toBeNull();

  // Tras GC, los documentos, nodos, listeners y heap deben permanecer acotados sin fuga por ciclo de 22 MB
  const diag = JSON.stringify(snapshots);
  expect(cycle10Metrics!.documents, diag).toBeLessThanOrEqual(cycle2Metrics!.documents + 1);
  expect(cycle10Metrics!.nodes, diag).toBeLessThanOrEqual(cycle2Metrics!.nodes + 120);
  expect(cycle10Metrics!.jsEventListeners, diag).toBeLessThanOrEqual(cycle2Metrics!.jsEventListeners + 60);
  expect(cycle10Metrics!.jsHeapUsedSize, diag).toBeLessThanOrEqual(
    cycle2Metrics!.jsHeapUsedSize * 1.35 + 2_500_000,
  );

  // Ciclo 11: reapertura limpia después de los 10 ciclos de liberación
  await page.locator("#portfolio").click();
  await expect(page.locator("#refuge")).toBeVisible();
  await expect
    .poll(async () => (await page.locator("#portfolio-frame").getAttribute("srcdoc"))?.length ?? 0, {
      timeout: 20_000,
    })
    .toBeGreaterThan(1000);
  await page.locator("#refuge-close").click();
  await expect(page.locator("#refuge")).toBeHidden();
  await expect
    .poll(async () => await page.locator("#portfolio-frame").getAttribute("srcdoc"))
    .toBeNull();
});
