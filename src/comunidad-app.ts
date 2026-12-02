// CÍDIKS Comunidad: mejora progresiva de las páginas estáticas /comunidad/…
// Sin dependencias, sin cuentas y sin enviar datos: el avance vive solo en localStorage del visitante.
// Si el almacenamiento no está disponible (modo privado, bloqueos), todo sigue funcionando sin guardar.

const STORE_KEY = "cidiks-aprende-v1";
const REVIEW_AFTER_MS = 20 * 60 * 60 * 1000; // repaso espaciado: al día siguiente, no en la misma sesión

interface MissionRecord {
  done?: string;
  choice?: number;
  firstChoice?: number;
  route?: string;
  title?: string;
  skill?: string;
  question?: string;
  /** Nivel de la habilidad (laboratorio): explorada, practicada o aplicada (autodeclarada). */
  level?: "explorada" | "practicada" | "aplicada";
}
interface SavedCourse {
  id: string;
  title: string;
  institution: string;
}
interface Progress {
  v: 1;
  missions: Record<string, MissionRecord>;
  notes: Record<string, string>;
  saved: SavedCourse[];
  last?: { href: string; title: string; at: string };
}

const empty = (): Progress => ({ v: 1, missions: {}, notes: {}, saved: [] });

function load(): Progress {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw) as Partial<Progress>;
    if (data?.v !== 1) return empty();
    return {
      v: 1,
      missions: data.missions && typeof data.missions === "object" ? data.missions : {},
      notes: data.notes && typeof data.notes === "object" ? data.notes : {},
      saved: Array.isArray(data.saved) ? data.saved.filter((c) => c && typeof c.id === "string") : [],
      last: data.last,
    };
  } catch {
    return empty();
  }
}

let progress = load();
let storageWorks = true;

function save(): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(progress));
  } catch {
    storageWorks = false;
  }
}

const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T & HTMLElement>(selector);
const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  [...root.querySelectorAll<T & HTMLElement>(selector)];

const missionHref = (id: string) => `/comunidad/misiones/${id}/`;
const doneMissions = () => Object.entries(progress.missions).filter(([, m]) => m.done);

function setMeter(meter: HTMLElement, done: number, total: number): void {
  const fill = $(".ap-meter-bar > span", meter);
  const text = $(".ap-meter-text", meter);
  const ratio = total ? Math.min(1, done / total) : 0;
  if (fill) fill.style.transform = `scaleX(${ratio})`;
  if (text) text.textContent = done === total ? `Ruta completada: ${done} de ${total} misiones` : `${done} de ${total} misiones completadas`;
  meter.hidden = false;
}

function remember(title: string): void {
  progress.last = { href: location.pathname, title, at: new Date().toISOString() };
  save();
}

// ---------- Guardar cursos (catálogo, inicio y rutas) ----------
function syncSaveButtons(): void {
  const saved = new Set(progress.saved.map((c) => c.id));
  for (const button of $$<HTMLButtonElement>("[data-ap-save]")) {
    const isSaved = saved.has(button.dataset.apSave!);
    button.hidden = false;
    button.setAttribute("aria-pressed", String(isSaved));
    const label = $("[data-ap-save-label]", button);
    if (label) label.textContent = isSaved ? "Guardado" : "Guardar";
  }
}

function initSaveButtons(onChange?: () => void): void {
  for (const button of $$<HTMLButtonElement>("[data-ap-save]")) {
    button.addEventListener("click", () => {
      const id = button.dataset.apSave!;
      const card = button.closest<HTMLElement>("[data-community-resource]");
      if (progress.saved.some((c) => c.id === id)) progress.saved = progress.saved.filter((c) => c.id !== id);
      else
        progress.saved.push({
          id,
          title: $(".ap-course-title", card ?? document)?.textContent?.trim() ?? id,
          institution: $(".ap-course-institution", card ?? document)?.textContent?.trim() ?? "",
        });
      save();
      syncSaveButtons();
      onChange?.();
    });
  }
  syncSaveButtons();
}

// ---------- Inicio ----------
function initHome(): void {
  const last = progress.last;
  const continueBox = $("[data-ap-continue]");
  if (continueBox && last?.href && last.href.startsWith("/comunidad/")) {
    const link = $<HTMLAnchorElement>("[data-ap-continue-link]", continueBox)!;
    link.href = last.href;
    $("[data-ap-continue-title]", continueBox)!.textContent = last.title;
    continueBox.hidden = false;
  }
  for (const meter of $$("[data-ap-route-meter]")) {
    const route = meter.dataset.apRouteMeter!;
    const total = Number(meter.dataset.apTotal || 0);
    const done = doneMissions().filter(([, m]) => m.route === route).length;
    if (done) setMeter(meter, done, total);
  }
  renderProgress();
  const start = $<HTMLAnchorElement>("[data-ap-start]");
  if (start && last?.href?.startsWith("/comunidad/misiones/")) {
    start.href = last.href;
    start.firstChild!.textContent = "Continúa tu misión ";
  }
  initSaveButtons(renderProgress);
  $("[data-ap-reset]")?.addEventListener("click", () => {
    if (!window.confirm("¿Borrar tu avance, notas y cursos guardados de este dispositivo?")) return;
    progress = empty();
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {
      /* sin almacenamiento: no hay nada que borrar */
    }
    renderProgress();
    syncSaveButtons();
    for (const meter of $$("[data-ap-route-meter]")) meter.hidden = true;
    const box = $("[data-ap-continue]");
    if (box) box.hidden = true;
    $("[data-ap-status]")!.textContent = "Listo: tu avance se borró de este dispositivo.";
  });
}

function renderProgress(): void {
  const panel = $("[data-ap-progress]");
  if (!panel) return;
  const done = doneMissions();
  const hasAnything = done.length > 0 || progress.saved.length > 0;
  panel.hidden = !hasAnything;
  const intro = $("[data-ap-progress-empty]");
  if (intro)
    intro.textContent = hasAnything
      ? "Se guarda solo en este dispositivo: sin cuentas ni datos personales."
      : "Cuando termines una misión, aquí verás lo que practicaste y los cursos que guardes. Se guarda solo en este dispositivo: sin cuentas ni datos personales.";
  if (!hasAnything) return;
  const total = Number(panel.dataset.apTotal || 10);
  $("[data-ap-progress-count]", panel)!.textContent = `${done.length} de ${total} misiones completadas`;
  const skills = $("[data-ap-skills]", panel)!;
  skills.replaceChildren(
    ...(done.length
      ? done.map(([id, m]) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = missionHref(id);
          a.textContent = m.skill || m.title || id;
          li.append(a);
          if (m.level) {
            const tag = document.createElement("span");
            tag.className = "ap-level";
            tag.textContent = m.level === "aplicada" ? "Aplicada" : m.level === "practicada" ? "Practicada" : "Explorada";
            li.append(tag);
          }
          return li;
        })
      : [Object.assign(document.createElement("li"), { textContent: "Todavía ninguna misión terminada." })]),
  );
  const review = $("[data-ap-review]", panel)!;
  const due = done
    .filter(([, m]) => m.question && Date.now() - Date.parse(m.done!) > REVIEW_AFTER_MS)
    .sort(([, a], [, b]) => Date.parse(a.done!) - Date.parse(b.done!))[0];
  review.hidden = !due;
  if (due) {
    $("[data-ap-review-question]", review)!.textContent = `${due[1].title}: ${due[1].question} ¿Lo recuerdas sin mirar?`;
    $<HTMLAnchorElement>("[data-ap-review-link]", review)!.href = `${missionHref(due[0])}#decide`;
  }
  const list = $("[data-ap-saved]", panel)!;
  list.replaceChildren(
    ...(progress.saved.length
      ? progress.saved.map((course) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = `/comunidad/cursos/#${course.id}`;
          a.textContent = course.institution ? `${course.title} · ${course.institution}` : course.title;
          li.append(a);
          return li;
        })
      : [Object.assign(document.createElement("li"), { textContent: "Aún no guardas cursos." })]),
  );
}

// ---------- Ruta ----------
function initRoute(main: HTMLElement): void {
  const route = main.dataset.apRoute!;
  remember(document.querySelector("h1")?.textContent?.trim() ?? "Tu ruta");
  const links = $$<HTMLAnchorElement>("[data-ap-mission-link]");
  let firstPending: HTMLAnchorElement | undefined;
  for (const link of links) {
    const id = link.dataset.apMissionLink!;
    const state = $(`[data-ap-mission-state="${id}"]`);
    const done = Boolean(progress.missions[id]?.done);
    link.classList.toggle("is-done", done);
    if (state) state.textContent = done ? "Completada" : "";
    if (!done && !firstPending) firstPending = link;
  }
  const meter = $(`[data-ap-route-meter="${route}"]`);
  const done = links.filter((l) => progress.missions[l.dataset.apMissionLink!]?.done).length;
  if (meter && done) setMeter(meter, done, links.length);
  const cta = $<HTMLAnchorElement>(`[data-ap-route-cta="${route}"]`);
  const label = $("[data-ap-route-cta-label]", cta ?? document);
  if (cta && label && done) {
    if (firstPending) {
      cta.href = firstPending.href;
      label.textContent = `Continuar con la misión ${$(".ap-mission-number", firstPending)?.textContent?.trim() ?? ""}`;
    } else label.textContent = "Repasar desde la primera misión";
  }
  initSaveButtons();
  // Con buena conexión, deja listas sin conexión las misiones de esta ruta.
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!connection?.saveData) cacheForOffline(links.map((l) => l.pathname));
}

// ---------- Misión ----------
function initMission(article: HTMLElement): void {
  const id = article.dataset.apMission!;
  const steps = $$("[data-ap-step]", article);
  const stepper = $("[data-ap-stepper]", article)!;
  const prev = $<HTMLButtonElement>("[data-ap-prev]", stepper)!;
  const forward = $<HTMLButtonElement>("[data-ap-forward]", stepper)!;
  const progressBox = $("[data-ap-steps-progress]", article)!;
  const complete = $<HTMLButtonElement>("[data-ap-complete]", article)!;
  const completeStatus = $("[data-ap-complete-status]", article)!;
  const feedback = $("[data-ap-feedback]", article)!;
  const record = (progress.missions[id] ??= {});
  const title = article.dataset.apTitle ?? document.title;
  remember(title);
  article.classList.add("is-enhanced");

  // Opciones: de <details> (sin JS) a botones con retroalimentación inmediata.
  const options = $$("[data-ap-option]", article);
  const optionData = options.map((li) => ({
    text: $("summary", li)!.textContent!.trim(),
    label: $(".ap-feedback-label", li)!.textContent!.trim(),
    feedback: $(".ap-feedback p:last-child", li)!.textContent!.trim(),
    quality: li.dataset.quality!,
  }));
  const buttons = options.map((li, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ap-option-btn";
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = `<span class="ap-option-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span></span>`;
    button.lastElementChild!.textContent = optionData[index].text;
    button.addEventListener("click", () => choose(index, true));
    li.replaceChildren(button);
    return button;
  });

  function choose(index: number, fromUser: boolean): void {
    buttons.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === index));
      b.closest("li")!.dataset.state = i === index ? optionData[i].quality : "";
    });
    const chosen = optionData[index];
    const box = document.createElement("div");
    box.className = `ap-feedback-card ap-feedback-card--${chosen.quality}`;
    const head = document.createElement("p");
    head.className = "ap-feedback-label";
    head.textContent = chosen.label;
    const body = document.createElement("p");
    body.textContent = chosen.feedback;
    box.append(head, body);
    if (chosen.quality !== "mejor") {
      const hint = document.createElement("p");
      hint.className = "ap-feedback-hint";
      hint.textContent = "¿Quieres comparar? Prueba otra opción y lee qué pasaría.";
      box.append(hint);
    }
    feedback.replaceChildren(box);
    if (fromUser) {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      feedback.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
      record.choice = index;
      record.firstChoice ??= index;
      save();
    }
  }
  if (typeof record.choice === "number" && buttons[record.choice]) choose(record.choice, false);

  // Nota privada.
  const noteBox = $("[data-ap-note]", article);
  if (noteBox) {
    const textarea = $<HTMLTextAreaElement>("textarea", noteBox)!;
    const status = $("[data-ap-note-status]", noteBox)!;
    textarea.value = progress.notes[id] ?? "";
    noteBox.hidden = false;
    let timer = 0;
    textarea.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const value = textarea.value.trim();
        if (value) progress.notes[id] = textarea.value.slice(0, 1200);
        else delete progress.notes[id];
        save();
        status.textContent = storageWorks ? "Nota guardada en este dispositivo." : "Este navegador no permite guardar: copia tu nota en otro lugar.";
      }, 500);
    });
  }

  // Paso a paso.
  let current = location.hash === "#decide" ? 3 : 1;
  stepper.hidden = false;
  progressBox.hidden = false;
  function show(step: number, focus: boolean): void {
    current = Math.max(1, Math.min(steps.length, step));
    steps.forEach((section, i) => (section.hidden = i + 1 !== current));
    prev.hidden = current === 1;
    forward.hidden = current === steps.length;
    forward.textContent = current === 1 ? "Ver la idea" : current === 3 ? "Continuar" : "Siguiente";
    complete.hidden = current !== steps.length || Boolean(record.done);
    if (current === steps.length && record.done)
      completeStatus.textContent = `Completaste esta misión el ${new Date(record.done).toLocaleDateString("es-MX", { day: "numeric", month: "long" })}.`;
    const fill = $(".ap-meter-bar > span", progressBox)!;
    fill.style.transform = `scaleX(${current / steps.length})`;
    $(".ap-meter-text", progressBox)!.textContent = `Paso ${current} de ${steps.length}`;
    if (focus) {
      const heading = $("h2", steps[current - 1])!;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      article.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }
  prev.addEventListener("click", () => show(current - 1, true));
  forward.addEventListener("click", () => {
    if (current === 3 && typeof record.choice !== "number") {
      feedback.replaceChildren(
        Object.assign(document.createElement("p"), {
          className: "ap-feedback-hint",
          textContent: "Elige una opción antes de seguir. Equivocarte aquí es parte de aprender.",
        }),
      );
      buttons[0]?.focus();
      return;
    }
    show(current + 1, true);
  });
  complete.addEventListener("click", () => {
    record.done = new Date().toISOString();
    record.route = article.dataset.apRoute;
    record.title = title;
    record.skill = article.dataset.apSkill;
    record.question = article.dataset.apQuestion;
    save();
    complete.hidden = true;
    completeStatus.textContent = `Misión completada. Practicaste: ${record.skill}.${storageWorks ? "" : " (Este navegador no permite guardar el avance.)"}`;
    $<HTMLAnchorElement>("[data-ap-next]", article)?.focus();
  });
  show(current, location.hash === "#decide");
  window.addEventListener("hashchange", () => {
    if (location.hash === "#decide") show(3, true);
  });
}

// ---------- Catálogo ----------
function initCatalog(): void {
  const filters = $("[data-ap-filters]");
  const items = $$("[data-ap-course-item]");
  const status = $("[data-ap-filter-status]");
  let active = "todos";
  function apply(): void {
    const saved = new Set(progress.saved.map((c) => c.id));
    let visible = 0;
    for (const item of items) {
      const show =
        active === "todos" ||
        (active === "guardados" ? saved.has(item.dataset.apCourseItem!) : item.dataset.route === active);
      item.hidden = !show;
      if (show) visible++;
    }
    if (status)
      status.textContent =
        active === "guardados" && !visible
          ? "Aún no guardas cursos. Usa «Guardar» en cualquier curso."
          : `Mostrando ${visible} ${visible === 1 ? "curso" : "cursos"}.`;
  }
  if (filters) {
    filters.hidden = false;
    for (const button of $$<HTMLButtonElement>("[data-ap-filter]", filters))
      button.addEventListener("click", () => {
        active = button.dataset.apFilter!;
        for (const b of $$("[data-ap-filter]", filters)) b.setAttribute("aria-pressed", String(b === button));
        apply();
      });
  }
  initSaveButtons(() => active === "guardados" && apply());
  // Llegar desde una misión a #curso abre sus detalles.
  const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
  const details = target ? $<HTMLDetailsElement>("details", target) : null;
  if (details) details.open = true;
}

// ---------- Sin conexión ----------
function cacheForOffline(extra: string[] = []): void {
  const sw = navigator.serviceWorker?.controller;
  if (!sw) return;
  const urls = new Set<string>([location.pathname, ...extra]);
  for (const link of $$<HTMLLinkElement>('link[rel="stylesheet"]')) urls.add(new URL(link.href).pathname);
  for (const script of $$<HTMLScriptElement>("script[src]")) urls.add(new URL(script.src).pathname);
  for (const img of $$<HTMLImageElement>("img")) if (img.currentSrc) urls.add(new URL(img.currentSrc).pathname);
  sw.postMessage({ type: "cache-urls", urls: [...urls].filter((u) => u.startsWith("/")) });
}

function initOffline(): void {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  navigator.serviceWorker
    .register("/comunidad/sw.js", { scope: "/comunidad/" })
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      if (navigator.serviceWorker.controller) cacheForOffline();
      else navigator.serviceWorker.addEventListener("controllerchange", () => cacheForOffline(), { once: true });
    })
    .catch(() => {
      /* sin modo sin conexión; el sitio funciona igual */
    });
}

// ---------- Arranque ----------
const main = document.querySelector<HTMLElement>("main[data-ap-page]");
if (main) {
  const page = main.dataset.apPage;
  if (page === "inicio") initHome();
  else if (page === "ruta") initRoute(main);
  else if (page === "mision") {
    const article = $("[data-ap-mission]");
    if (article) initMission(article);
  } else if (page === "cursos") initCatalog();
  initOffline();
}
