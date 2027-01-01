import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ROUTES = [
  "/",
  "/conocimiento/",
  "/comunidad/",
  "/asesor-ia/",
  "/origins/",
  "/privacidad/",
] as const;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

interface RouteMonitors {
  pageErrors: string[];
  consoleErrors: string[];
  failedSameOrigin: string[];
  cspViolations: string[];
  responses: Array<{ url: string; status: number }>;
}

function attachMonitors(page: Page, baseUrl: string): RouteMonitors {
  const origin = new URL(baseUrl).origin;
  const monitors: RouteMonitors = {
    pageErrors: [],
    consoleErrors: [],
    failedSameOrigin: [],
    cspViolations: [],
    responses: [],
  };

  page.on("pageerror", (err) => monitors.pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") monitors.consoleErrors.push(msg.text());
  });
  page.on("requestfailed", (req) => {
    if (req.url().startsWith(origin)) {
      monitors.failedSameOrigin.push(`${req.url()} (${req.failure()?.errorText ?? "failed"})`);
    }
  });
  page.on("response", (res) => {
    if (res.url().startsWith(origin)) {
      monitors.responses.push({ url: res.url(), status: res.status() });
      if (res.status() >= 400) {
        monitors.failedSameOrigin.push(`${res.status()} ${res.url()}`);
      }
    }
  });
  return monitors;
}

test("SEO y metadatos sociales en /origins/, /privacidad/ y todas las rutas", async ({ page }) => {
  const readHeadMeta = async () =>
    page.evaluate(() => {
      const getMeta = (attr: "name" | "property", value: string) =>
        document.head.querySelector(`meta[${attr}="${value}"]`)?.getAttribute("content") ?? null;
      const canonical =
        document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null;
      return {
        canonical,
        robots: getMeta("name", "robots"),
        ogTitle: getMeta("property", "og:title"),
        ogDescription: getMeta("property", "og:description"),
        ogImage: getMeta("property", "og:image"),
        ogUrl: getMeta("property", "og:url"),
        twitterCard: getMeta("name", "twitter:card"),
      };
    });

  await page.goto("/origins/", { waitUntil: "domcontentloaded" });
  const originsMeta = await readHeadMeta();
  expect(originsMeta.canonical).toBe("https://reilycastro.com/origins/");
  expect(originsMeta.robots).toBe("index,follow");
  expect(originsMeta.ogTitle).toBeTruthy();
  expect(originsMeta.ogDescription).toBeTruthy();
  expect(originsMeta.ogImage).toContain("cidiks_v45_pbr_ocaso_v2.jpg");
  expect(originsMeta.ogUrl).toBe("https://reilycastro.com/origins/");
  expect(originsMeta.twitterCard).toBe("summary_large_image");

  await page.goto("/privacidad/", { waitUntil: "domcontentloaded" });
  const privacyMeta = await readHeadMeta();
  expect(privacyMeta.canonical).toBe("https://reilycastro.com/privacidad/");
  expect(privacyMeta.robots).toBe("index, follow");
  expect(privacyMeta.ogTitle).toBeTruthy();
  expect(privacyMeta.ogDescription).toBeTruthy();
  expect(privacyMeta.ogImage).toBeTruthy();
  expect(privacyMeta.ogUrl).toBe("https://reilycastro.com/privacidad/");
  expect(privacyMeta.twitterCard).toBe("summary_large_image");

  for (const route of ["/", "/conocimiento/", "/comunidad/", "/asesor-ia/"] as const) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const meta = await readHeadMeta();
    expect(meta.canonical, route).toBe(`https://reilycastro.com${route}`);
    expect(meta.robots, route).toBe("index, follow");
    expect(meta.ogTitle, route).toBeTruthy();
    expect(meta.ogDescription, route).toBeTruthy();
    expect(meta.ogImage, route).toBeTruthy();
    expect(meta.ogUrl, route).toBe(`https://reilycastro.com${route}`);
    expect(meta.twitterCard, route).toBe("summary_large_image");
  }
});

test("integridad de recursos, consola, CSP y enlaces de navegación en las 6 rutas", async ({ page, baseURL }) => {
  test.slow();
  const base = baseURL ?? "http://127.0.0.1:4174";
  const baseOrigin = new URL(base).origin;
  const checkedPathUrls = new Set<string>();

  for (const route of ROUTES) {
    const monitors = attachMonitors(page, base);
    await page.addInitScript(() => {
      const list: string[] = [];
      (window as unknown as { __cspViolations?: string[] }).__cspViolations = list;
      document.addEventListener("securitypolicyviolation", (event) => {
        list.push(`${event.violatedDirective}:${event.blockedURI}`);
      });
    });

    await page.goto(route, { waitUntil: "networkidle" });
    const cspViolations = await page.evaluate(
      () => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? [],
    );

    expect(monitors.pageErrors, `${route} pageerror`).toEqual([]);
    expect(monitors.consoleErrors, `${route} console.error`).toEqual([]);
    expect(monitors.failedSameOrigin, `${route} failed same-origin`).toEqual([]);
    expect(cspViolations, `${route} CSP`).toEqual([]);

    if (route === "/origins/") {
      const okUrls = monitors.responses.filter((r) => r.status === 200).map((r) => r.url);
      expect(
        okUrls.some((u) => /\/origins\/plates\/plate-selva(-mobile)?\.webp$/.test(u)),
        "plate-selva WebP debe cargar con 200",
      ).toBe(true);
      expect(
        okUrls.some((u) => /\/origins\/plates\/sun42\.webp$/.test(u)),
        "sun42.webp debe cargar con 200",
      ).toBe(true);
    }

    if (route === "/comunidad/") {
      const barrioImg = page.locator("#explorar img.barrio-escena");
      await expect(barrioImg).toBeVisible();
      await expect(barrioImg).toHaveAttribute("src", "/aprende/barrio-escena.webp");
      const loaded = await barrioImg.evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      );
      expect(loaded, "barrio-escena.webp debe cargar con naturalWidth > 0").toBe(true);
    }

    const navHrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll("header a[href], nav a[href], footer a[href]"))
        .map((a) => a.getAttribute("href"))
        .filter((href): href is string => Boolean(href)),
    );
    expect(navHrefs.length, `${route} debe tener enlaces de navegación`).toBeGreaterThan(0);

    for (const href of navHrefs) {
      if (href.startsWith("mailto:") || href.startsWith("tel:")) continue;
      if (href.startsWith("#")) {
        const id = href.slice(1);
        // En "/" varios enlaces de nav cambian de vista SPA bajo demanda (#casos, #servicios, #contacto).
        if (route !== "/" || ["inicio", "main", "precios-inicio"].includes(id)) {
          const exists = await page.evaluate((targetId) => Boolean(document.getElementById(targetId)), id);
          expect(exists, `${route} ancla local ${href} debe existir`).toBe(true);
        }
        continue;
      }

      const resolved = new URL(href, page.url());
      if (resolved.origin !== baseOrigin) continue;
      const targetUrl = `${resolved.origin}${resolved.pathname}${resolved.search}`;
      if (!checkedPathUrls.has(targetUrl)) {
        checkedPathUrls.add(targetUrl);
        const res = await page.request.get(targetUrl);
        expect(res.status(), `${route} -> ${href} (${targetUrl})`).toBe(200);
      }
    }

    page.removeAllListeners("pageerror");
    page.removeAllListeners("console");
    page.removeAllListeners("requestfailed");
    page.removeAllListeners("response");
  }
});

for (const route of ROUTES) {
  test(`responsividad, landmarks, objetivos táctiles y WCAG 2.1 A/AA en ${route}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route, { waitUntil: "networkidle" });

    for (const [width, height] of [
      [320, 720],
      [390, 844],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      const noOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      );
      expect(noOverflow, `${route} sin desborde horizontal en ${width}x${height}`).toBe(true);
    }

    await expect(page.locator("header:visible").first()).toBeVisible();
    await expect(page.locator("nav:visible").first()).toBeVisible();
    await expect(page.locator("main:visible").first()).toBeVisible();
    await expect(page.locator("footer:visible").first()).toBeVisible();

    if (testInfo.project.name === "mobile") {
      await page.setViewportSize({ width: 390, height: 844 });
      if (route === "/origins/") {
        const heights = await page.evaluate(() =>
          Array.from(document.querySelectorAll(".top-right button, #sound, .bottom-links a"))
            .filter((el) => getComputedStyle(el).display !== "none")
            .map((el) => ({
              text: (el.textContent ?? "").trim(),
              height: Math.round(el.getBoundingClientRect().height),
            })),
        );
        expect(heights.length).toBeGreaterThan(0);
        for (const item of heights) {
          expect(item.height, `/origins/ target "${item.text}" >= 44px`).toBeGreaterThanOrEqual(44);
        }
      } else {
        const footerHeights = await page.evaluate(() =>
          Array.from(document.querySelectorAll("footer a"))
            .filter((el) => getComputedStyle(el).display !== "none")
            .map((el) => ({
              text: (el.textContent ?? "").trim(),
              height: Math.round(el.getBoundingClientRect().height),
            })),
        );
        expect(footerHeights.length).toBeGreaterThan(0);
        for (const item of footerHeights) {
          expect(item.height, `${route} footer link "${item.text}" >= 44px`).toBeGreaterThanOrEqual(44);
        }
      }
    }

    const { violations } = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(
      violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`),
      `${route} WCAG 2.1 A/AA`,
    ).toEqual([]);
  });
}

test("carga diferida funcional: /comunidad/#mi-cuaderno y #explore en /origins/", async ({ page, baseURL }) => {
  test.slow();
  const base = baseURL ?? "http://127.0.0.1:4174";

  const comunidadMonitors = attachMonitors(page, base);
  await page.goto("/comunidad/#mi-cuaderno", { waitUntil: "networkidle" });
  await expect(page.locator("#mi-espacio")).toBeVisible();
  const cuaderno = page.locator("#mi-cuaderno");
  await expect(cuaderno).toBeVisible();
  await expect(cuaderno.getByRole("heading", { name: "Mi Cuaderno de Taller" })).toBeVisible();
  await expect(cuaderno.getByRole("button", { name: "Reiniciar cuaderno" })).toBeVisible({ timeout: 15_000 });
  expect(comunidadMonitors.pageErrors).toEqual([]);
  expect(comunidadMonitors.consoleErrors).toEqual([]);

  page.removeAllListeners("pageerror");
  page.removeAllListeners("console");
  page.removeAllListeners("requestfailed");
  page.removeAllListeners("response");

  const originsMonitors = attachMonitors(page, base);
  await page.goto("/origins/", { waitUntil: "networkidle" });
  await page.locator("#explore").click();
  await expect(page.locator("#village")).toBeVisible();
  await expect(page.locator("#world")).toBeVisible();
  await expect
    .poll(async () => (await page.locator("#quality-status").textContent()) ?? "", {
      timeout: 25_000,
    })
    .not.toBe("Preparando paisaje…");
  expect(originsMonitors.pageErrors).toEqual([]);
  expect(originsMonitors.consoleErrors).toEqual([]);
});
