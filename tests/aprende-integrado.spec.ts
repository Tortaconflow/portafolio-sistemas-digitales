import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createAprendeState } from "../src/aprende-storage.ts";

const PATH = "/comunidad/";
const STORE = "cidiks_aprende_integrado_v1";

test("el legado se recupera sin reponer notas borradas y los respaldos se combinan solo al confirmar", async ({ page, browser, baseURL }) => {
  const legacyRaw = JSON.stringify({ savedCardIds: ["kaizen-cuello-botella"], notes: "Nota histórica que debe conservarse", completedLabs: [] });
  await page.addInitScript(({ legacyRaw }) => {
    if (localStorage.getItem("cidiks_mi_espacio_v1") === null) localStorage.setItem("cidiks_mi_espacio_v1", legacyRaw);
  }, { legacyRaw });
  const external: string[] = [];
  page.on("request", (request) => { if (!request.url().startsWith(baseURL!)) external.push(request.url()); });
  await page.goto(`${PATH}#mi-espacio`, { waitUntil: "networkidle" });
  const notes = page.getByLabel("Notas personales", { exact: true });
  await expect(notes).toHaveValue("Nota histórica que debe conservarse");
  await expect(page.locator('[aria-labelledby="mis-ideas"]').getByRole("heading", { name: "Mejora continua de 15 minutos" })).toBeVisible();
  await notes.fill("");
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || "{}").notes, STORE)).toBe("");
  await page.reload();
  await expect(notes).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("cidiks_mi_espacio_v1"))).toBe(legacyRaw);

  await notes.fill("Mi borrador actual");
  const importFile = page.getByLabel("Importar respaldo JSON", { exact: true });
  await importFile.setInputFiles({ name: "respaldo-anterior.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ savedCardIds: ["ia-criterio-no-prompts"], notes: "Otra nota de la versión anterior", completedLabs: [] })) });
  await expect(page.getByRole("button", { name: "Combinar con mi cuaderno", exact: true })).toBeVisible();
  await expect(notes).toHaveValue("Mi borrador actual");
  await page.getByRole("button", { name: "Cancelar importación", exact: true }).click();
  await expect(notes).toHaveValue("Mi borrador actual");

  await importFile.setInputFiles({ name: "respaldo-anterior.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ savedCardIds: ["ia-criterio-no-prompts"], notes: "Otra nota de la versión anterior", completedLabs: [] })) });
  await page.getByRole("button", { name: "Combinar con mi cuaderno", exact: true }).click();
  await expect(notes).toHaveValue("Mi borrador actual");
  await page.getByText("Historial recuperado y versiones conservadas", { exact: true }).click();
  await expect(page.getByText("Otra nota de la versión anterior", { exact: true })).toBeVisible();
  const beforeInvalid = await page.evaluate((key) => localStorage.getItem(key), STORE);
  await importFile.setInputFiles({ name: "respaldo-invalido.json", mimeType: "application/json", buffer: Buffer.from('{"format":"cidiks-aprende-backup","version":999,"notes":"No debe reemplazar nada"}') });
  await expect(page.getByText("No es un respaldo compatible de CÍDIKS Aprende v1. No se cambió tu cuaderno.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Combinar con mi cuaderno", exact: true })).toHaveCount(0);
  expect(await page.evaluate((key) => localStorage.getItem(key), STORE)).toBe(beforeInvalid);
  await expect(notes).toHaveValue("Mi borrador actual");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar respaldo JSON", exact: true }).click();
  const download = await downloadPromise;
  const exported = readFileSync((await download.path())!, "utf8");
  const backup = JSON.parse(exported);
  expect(backup.format).toBe("cidiks-aprende-backup");
  expect(exported).toContain("Mi borrador actual");
  expect(exported).toContain("Otra nota de la versión anterior");
  expect(exported).toContain("Nota histórica que debe conservarse");
  await page.reload();
  await expect(notes).toHaveValue("Mi borrador actual");
  expect(await page.evaluate(() => localStorage.getItem("cidiks_mi_espacio_v1"))).toBe(legacyRaw);

  // El archivo exportado también debe restaurar el contenido en un navegador vacío.
  const emptyBrowser = await browser.newContext({ baseURL });
  const restoredPage = await emptyBrowser.newPage();
  restoredPage.on("request", (request) => { if (!request.url().startsWith(baseURL!)) external.push(request.url()); });
  await restoredPage.goto(`${PATH}#mi-espacio`, { waitUntil: "networkidle" });
  await restoredPage.getByLabel("Importar respaldo JSON", { exact: true }).setInputFiles({ name: "restaurar.json", mimeType: "application/json", buffer: Buffer.from(exported) });
  await restoredPage.getByRole("button", { name: "Combinar con mi cuaderno", exact: true }).click();
  await expect(restoredPage.getByLabel("Notas personales", { exact: true })).toHaveValue("Mi borrador actual");
  await expect(restoredPage.locator('[aria-labelledby="mis-ideas"]').getByRole("heading", { name: "Mejora continua de 15 minutos" })).toBeVisible();
  await expect(restoredPage.locator('[aria-labelledby="mis-ideas"]').getByRole("heading", { name: "IA con criterio: primero el proceso, luego el agente" })).toBeVisible();
  await restoredPage.getByText("Historial recuperado y versiones conservadas", { exact: true }).click();
  await expect(restoredPage.getByText("Otra nota de la versión anterior", { exact: true })).toBeVisible();
  await emptyBrowser.close();
  expect(external).toEqual([]);
});

test("una partida anterior de Empezar desde cero sigue jugable y conserva sus horas, notas e intentos", async ({ page }) => {
  const previous = createAprendeState();
  previous.activities["empezar-cero"] = { skill: null, choices: [], revealed: false, finished: false, reflection: "Mi nota del laboratorio anterior.", attempts: [] };
  await page.addInitScript(({ key, value }) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
  }, { key: STORE, value: JSON.stringify(previous) });
  await page.goto(`${PATH}#lab-empezar-cero`);
  await page.getByText("Tu partida anterior", { exact: true }).click();
  const game = page.locator('[aria-labelledby="cero-title"]');
  await game.getByRole("button", { name: /^Diseño y criterio visual/ }).click();
  await game.getByRole("group", { name: "Decisiones del turno 1" }).getByRole("button", { name: /^Proponer un trueque justo/ }).click();
  await expect(game.getByRole("heading", { name: "Así cambia este escenario" })).toBeVisible();
  await page.reload();
  await page.getByText("Tu partida anterior", { exact: true }).click();
  await expect(game.getByText("Turno 1 de 3", { exact: true })).toBeVisible();
  await expect(game.getByText("6 h", { exact: true })).toBeVisible();
  await game.getByRole("button", { name: "Siguiente turno", exact: true }).click();
  await game.getByRole("group", { name: "Decisiones del turno 2" }).getByRole("button", { name: /^Enviar 5 mensajes personalizados/ }).click();
  await game.getByRole("button", { name: "Siguiente turno", exact: true }).click();
  const finalChoices = game.getByRole("group", { name: "Decisiones del turno 3" });
  await expect(finalChoices.getByRole("button", { name: /^Aceptar el 40%/ })).toBeDisabled();
  await finalChoices.getByRole("button", { name: /^Mantener tu tarifa por hora/ }).click();
  await game.getByRole("button", { name: "Revisar mi recorrido", exact: true }).click();
  await expect(game.getByLabel("¿Qué acuerdo pequeño propondrías y qué límite pondrías?", { exact: true })).toHaveValue("Mi nota del laboratorio anterior.");
  const reflection = "Puedo ordenar tres productos. Acordaría una entrega de dos horas antes de aceptar.";
  await game.getByLabel("¿Qué acuerdo pequeño propondrías y qué límite pondrías?", { exact: true }).fill(reflection);
  await game.getByRole("button", { name: "Guardar mi plan", exact: true }).click();
  await expect(game.getByText("Plan añadido a Mi espacio.", { exact: true })).toBeVisible();
  await game.getByRole("button", { name: "Jugar otra estrategia", exact: true }).click();
  await game.getByText("Comparar mis 1 intentos anteriores", { exact: true }).click();
  await expect(game.getByText(reflection, { exact: true })).toBeVisible();
  await page.reload();
  await page.getByText("Tu partida anterior", { exact: true }).click();
  await expect(game.getByRole("heading", { name: "¿Con qué habilidad quieres practicar?" })).toBeVisible();
  await game.getByText("Comparar mis 1 intentos anteriores", { exact: true }).click();
  await expect(game.getByText(reflection, { exact: true })).toBeVisible();
  await page.goto(`${PATH}#mi-espacio`);
  await expect(page.getByText("Mi primer acuerdo · Empezar desde cero", { exact: true })).toBeVisible();
});

test("una oferta sin respuesta no inventa un cliente ni ingresos y repetir conserva el acuerdo y la partida anterior", async ({ page }) => {
  const previous = createAprendeState();
  const legacy = { skill: "diseno", choices: ["trueque-justo"], revealed: true, finished: false, reflection: "Mi intercambio anterior sigue siendo mío.", attempts: [] };
  previous.activities["empezar-cero"] = legacy;
  await page.addInitScript(({ key, value }) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
  }, { key: STORE, value: JSON.stringify(previous) });
  await page.goto(`${PATH}#lab-empezar-cero`);
  const game = page.locator('[aria-labelledby="cero-juego-title"]');
  const meter = (label: string) => game.locator("dt").filter({ hasText: new RegExp(`^${label}$`) }).locator("..").locator("dd");
  await game.getByRole("button", { name: /^Comunicación y redacción/ }).click();
  await game.getByRole("group", { name: "Decisiones del turno 1", exact: true }).getByRole("button", { name: /^Crear una muestra pequeña de mi trabajo/ }).click();
  await expect(game.getByRole("heading", { name: "Así cambia tu recorrido", exact: true })).toBeFocused();
  await expect(meter("Efectivo del caso")).toHaveText("$0 MXN");
  await expect(meter("Tiempo disponible")).toHaveText("8 h");
  await page.reload();
  await expect(game.getByRole("heading", { name: "Así cambia tu recorrido", exact: true })).toBeVisible();
  await expect(meter("Tiempo disponible")).toHaveText("8 h");
  await game.getByRole("button", { name: "Continuar la historia", exact: true }).click();
  await game.getByRole("group", { name: "Decisiones del turno 2", exact: true }).getByRole("button", { name: /^Publicar donde permiten ofertas/ }).click();
  await expect(meter("Efectivo del caso")).toHaveText("$0 MXN");
  await game.getByRole("button", { name: "Continuar la historia", exact: true }).click();
  const choices = game.getByRole("group", { name: "Decisiones del turno 3", exact: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Sin acuerdo: la escena 3 cabe en el ancho del dispositivo").toBe(true);
  await expect(choices.getByRole("button", { name: /^Acordar, entregar y cobrar una versión inicial/ })).toHaveCount(0);
  await choices.getByRole("button", { name: /^Cerrar la semana y conservar mi tiempo/ }).click();
  await game.getByRole("button", { name: "Revisar mi recorrido", exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Sin acuerdo: el cierre cabe en el ancho del dispositivo").toBe(true);
  await expect(meter("Efectivo del caso")).toHaveText("$0 MXN");
  await expect(meter("Tiempo disponible")).toHaveText("7 h");
  await expect(meter("Impresiones")).toHaveText("Pendientes");
  await expect(meter("Compromisos")).toHaveText("Ninguno");
  await expect(game.getByRole("button", { name: "Guardar mi acuerdo", exact: true })).toBeDisabled();
  const reflection = "Puedo revisar un aviso en una hora. Preguntaré si esa ayuda sirve antes de comprometer una entrega; no incluiría diseño.";
  await game.getByLabel("Mi acuerdo de prueba", { exact: true }).fill(reflection);
  await game.getByRole("button", { name: "Guardar mi acuerdo", exact: true }).click();
  await expect(game.getByText("Acuerdo añadido a Mi espacio.", { exact: true })).toBeVisible();
  await game.getByRole("button", { name: "Jugar otra estrategia", exact: true }).click();
  await expect(game.getByRole("heading", { name: "¿Con qué habilidad quieres practicar?", exact: true })).toBeFocused();
  await page.reload();
  await expect(game.getByRole("heading", { name: "¿Con qué habilidad quieres practicar?", exact: true })).toBeVisible();
  await game.getByText("Comparar mis recorridos", { exact: true }).click();
  await game.getByText("Ver mis decisiones y mi acuerdo", { exact: true }).click();
  await expect(game.getByText(reflection, { exact: true })).toBeVisible();
  const activities = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).activities, STORE);
  expect(activities["empezar-cero"]).toEqual(legacy);
  expect(activities["empezar-cero-v2"].attempts).toHaveLength(1);
  expect(activities["empezar-cero-v2"].attempts[0].reflection).toBe(reflection);
  await page.goto(`${PATH}#mi-espacio`);
  await expect(page.getByText("Mi acuerdo de prueba · Empezar desde cero", { exact: true })).toBeVisible();
});


test("la guía de acuerdo ayuda sin sobrescribir el borrador y persiste", async ({ page }) => {
  const state = createAprendeState();
  state.activities["empezar-cero-v2"] = {
    version: 2, skill: "redaccion", choices: ["muestra-propia", "publicar-permitido", "cerrar-semana"],
    revealed: false, finished: true, reflection: "", attempts: [],
  };
  await page.addInitScript(({ key, value }) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
  }, { key: STORE, value: JSON.stringify(state) });
  await page.goto(PATH + "#lab-empezar-cero");
  const game = page.locator('[aria-labelledby="cero-juego-title"]');
  const draft = game.getByLabel("Mi acuerdo de prueba", { exact: true });
  await game.getByText("Necesito ayuda para escribir mi acuerdo", { exact: true }).click();
  const guide = game.getByRole("button", { name: "Usar guía de acuerdo", exact: true });
  await guide.click();
  await expect(draft).toHaveValue(/Yo aportaría:/);
  await expect(draft).toHaveValue(/Límites y cambios por confirmar:/);
  await expect(guide).toBeDisabled();
  const agreement = "Puedo redactar un aviso. A cambio recibiría impresiones; revisaríamos el viernes. No incluye cambios ilimitados.";
  await draft.fill(agreement);
  await page.reload();
  await expect(draft).toHaveValue(agreement);
  await game.getByText("Necesito ayuda para escribir mi acuerdo", { exact: true }).click();
  await expect(guide).toBeDisabled();
  await game.getByRole("button", { name: "Guardar mi acuerdo", exact: true }).click();
  await page.goto(PATH + "#mi-espacio");
  await expect(page.getByText("Mi acuerdo de prueba · Empezar desde cero", { exact: true })).toBeVisible();
});

test("un trueque cubre una necesidad sin crear efectivo y el acuerdo entregado se restaura con su respaldo", async ({ page, browser, baseURL }) => {
  await page.goto(`${PATH}#lab-empezar-cero`);
  const game = page.locator('[aria-labelledby="cero-juego-title"]');
  const meter = (label: string) => game.locator("dt").filter({ hasText: new RegExp(`^${label}$`) }).locator("..").locator("dd");
  await game.getByRole("button", { name: /^Diseño y criterio visual/ }).click();
  await game.getByRole("group", { name: "Decisiones del turno 1", exact: true }).getByRole("button", { name: /^Acordar una entrega a cambio de impresiones/ }).click();
  await expect(meter("Efectivo del caso")).toHaveText("$0 MXN");
  await expect(meter("Impresiones")).toHaveText("Cubiertas");
  await expect(meter("Tiempo disponible")).toHaveText("6 h");
  await game.getByRole("button", { name: "Continuar la historia", exact: true }).click();
  await game.getByRole("group", { name: "Decisiones del turno 2", exact: true }).getByRole("button", { name: /^Mostrar mi entrega y preguntar por una necesidad/ }).click();
  await expect(meter("Efectivo del caso")).toHaveText("$0 MXN");
  await expect(meter("Tiempo disponible")).toHaveText("4 h");
  await game.getByRole("button", { name: "Continuar la historia", exact: true }).click();
  const choices = game.getByRole("group", { name: "Decisiones del turno 3", exact: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Entrega: la escena 3 cabe en el ancho del dispositivo").toBe(true);
  const completePackage = choices.getByRole("button", { name: /^Acordar, entregar y cobrar el paquete completo/ });
  await expect(completePackage).toBeDisabled();
  await expect(completePackage).toContainText("Necesitas 5 h y te quedan 4 h.");
  await choices.getByRole("button", { name: /^Acordar, entregar y cobrar una versión inicial/ }).click();
  await expect(meter("Efectivo del caso")).toHaveText("$250 MXN");
  await expect(meter("Tiempo disponible")).toHaveText("1 h");
  await expect(meter("Compromisos")).toHaveText("Ninguno");
  await game.getByRole("button", { name: "Revisar mi recorrido", exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Entrega: el cierre cabe en el ancho del dispositivo").toBe(true);
  const reflection = "Propongo ordenar tres productos en dos horas, a cambio de veinte impresiones. Antes confirmaríamos tamaño y fecha; una segunda revisión queda fuera.";
  await game.getByLabel("Mi acuerdo de prueba", { exact: true }).fill(reflection);
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
  const agreementDownload = page.waitForEvent("download");
  await game.getByRole("button", { name: "Descargar mi acuerdo", exact: true }).click();
  const agreement = readFileSync((await (await agreementDownload).path())!, "utf8");
  expect(agreement).toContain(reflection);
  expect(agreement).toContain("Efectivo del caso: $250 MXN. Tiempo disponible: 1 h.");
  expect(agreement).toContain("no son ingresos ni acuerdos reales");
  await game.getByRole("button", { name: "Guardar mi acuerdo", exact: true }).click();
  await expect(game.getByText("Acuerdo añadido a Mi espacio.", { exact: true })).toBeVisible();
  const savedJourney = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).activities["empezar-cero-v2"], STORE);
  await game.getByRole("link", { name: "Ver mis trabajos", exact: true }).click();
  await expect(page.getByText("Mi acuerdo de prueba · Empezar desde cero", { exact: true })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar respaldo JSON", exact: true }).click();
  const exported = readFileSync((await (await downloadPromise).path())!, "utf8");

  const emptyBrowser = await browser.newContext({ baseURL });
  const restored = await emptyBrowser.newPage();
  await restored.goto(`${PATH}#mi-espacio`, { waitUntil: "networkidle" });
  await restored.getByLabel("Importar respaldo JSON", { exact: true }).setInputFiles({ name: "recorrido.json", mimeType: "application/json", buffer: Buffer.from(exported) });
  await restored.getByRole("button", { name: "Combinar con mi cuaderno", exact: true }).click();
  await expect(restored.getByText("Mi acuerdo de prueba · Empezar desde cero", { exact: true })).toBeVisible();
  await restored.goto(`${PATH}#lab-empezar-cero`);
  const restoredGame = restored.locator('[aria-labelledby="cero-juego-title"]');
  await expect(restoredGame.getByLabel("Mi acuerdo de prueba", { exact: true })).toHaveValue(reflection);
  expect(await restored.evaluate((key) => JSON.parse(localStorage.getItem(key)!).activities["empezar-cero-v2"], STORE)).toEqual(savedJourney);
  await expect(restoredGame.locator("dt").filter({ hasText: /^Efectivo del caso$/ }).locator("..").locator("dd")).toHaveText("$250 MXN");
  await emptyBrowser.close();
});

test("IA permite comparar una decisión, escribir una ficha y retomar el trabajo sin confundirlo con una certificación", async ({ page }) => {
  await page.goto(`${PATH}#academia`);
  const lab = page.locator(".ia-lab");
  const next = () => lab.getByRole("button", { name: "Continuar", exact: true });
  await expect(next()).toBeDisabled();
  await lab.getByLabel(/Si lo enviaras así/).fill("Daría por acordados el viernes y una web publicada, aunque solo hay una maqueta propuesta.");
  await next().click();
  await next().click();
  await lab.getByRole("radio", { name: /^Ajustar la promesa/ }).check();
  await lab.getByLabel("La elijo porque…", { exact: true }).fill("Quiero corregir la garantía; necesito revisar también la fecha.");
  await lab.getByRole("button", { name: "Descubrir qué deja pendiente", exact: true }).click();
  await expect(lab.getByRole("heading", { name: "Corregiste una parte" })).toBeVisible();
  await page.reload();
  await expect(lab.getByRole("heading", { name: "Corregiste una parte" })).toBeVisible();
  await lab.getByRole("button", { name: "Probar otra estrategia", exact: true }).click();
  await lab.getByRole("radio", { name: /^Aclarar lo acordado/ }).check();
  await lab.getByLabel("La elijo porque…", { exact: true }).fill("E1 delimita la maqueta y E2 deja la fecha pendiente.");
  await lab.getByRole("button", { name: "Descubrir qué deja pendiente", exact: true }).click();
  await expect(lab.getByText("Mis decisiones (2)", { exact: true })).toBeVisible();
  await next().click();
  await lab.getByRole("button", { name: "Ocultar el ejemplo y recordarlo", exact: true }).click();
  await lab.getByLabel(/Qué dos preguntas te harías/).fill("¿Qué dato respalda la frase? ¿Qué falta acordar?");
  await next().click();
  await lab.getByLabel("La actividad propuesta no tendrá cobro", { exact: true }).selectOption("conservar");
  await lab.getByLabel("Será el sábado a las 9", { exact: true }).selectOption("proponer");
  await lab.getByLabel("Será en el aula 20", { exact: true }).selectOption("comprobar");
  const revision = "Proponemos un repaso sin cobro. Falta acordar horario y confirmar aula; ya tenemos un ejercicio para practicar.";
  await lab.getByLabel("Escribe tu aviso en dos a cuatro frases", { exact: true }).fill(revision);
  await lab.getByLabel("Explica una corrección usando P1, P2, P3 o P4", { exact: true }).fill("P2 indica que no hay aula autorizada, por eso no anuncio aula 20.");
  await lab.getByLabel("¿Qué información haría cambiar tu versión?", { exact: true }).fill("La confirmación del grupo y la autorización del espacio.");
  await lab.getByRole("button", { name: "Contrastar mi respuesta", exact: true }).click();
  await expect(lab.getByText(/Aquí no hay calificación automática/)).toBeVisible();
  await lab.getByRole("button", { name: "Crear mi ficha", exact: true }).click();
  await expect(lab.getByLabel("Redacción revisada", { exact: true })).toHaveValue(revision);
  await lab.getByRole("button", { name: "Guardar ficha en Mi espacio", exact: true }).click();
  await expect(lab.getByText("Recorrido terminado. Tu criterio sigue creciendo.", { exact: true })).toBeVisible();
  await page.reload();
  await expect(lab.getByLabel("Redacción revisada", { exact: true })).toHaveValue(revision);
  await expect(lab.getByText("Recorrido terminado. Tu criterio sigue creciendo.", { exact: true })).toBeVisible();
  await page.goto(`${PATH}#mi-espacio`);
  await expect(page.getByText("IA con criterio · Mi ficha de verificación", { exact: true })).toBeVisible();
});

test("los cuatro espacios funcionan por teclado, sin desbordes y con accesibilidad A/AA", async ({ page }) => {
  for (const hash of ["explorar", "laboratorios", "academia", "mi-espacio"]) {
    await page.goto(`${PATH}#${hash}`, { waitUntil: "networkidle" });
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(result.violations, `${hash}: ${JSON.stringify(result.violations, null, 2)}`).toEqual([]);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${hash}: desborde a ${width}px`).toBe(true);
    }
    const link = page.getByRole("navigation", { name: "Espacios de aprendizaje", exact: true }).getByRole("link", { name: /^Explorar\b/ });
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#explorar$/);
  }
});
