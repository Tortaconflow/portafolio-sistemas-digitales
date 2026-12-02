// CÍDIKS Aprende 2.0 · interacción de las misiones del laboratorio (mejora progresiva).
// Sin dependencias ni envíos de datos. Estado de cada misión en localStorage ("cidiks-laboratorio-v1");
// al terminar se refleja también en el avance general de Aprende ("cidiks-aprende-v1").

const LAB_KEY = "cidiks-laboratorio-v1";
const APRENDE_KEY = "cidiks-aprende-v1";

type Level = "explorada" | "practicada" | "aplicada";
interface LabState {
  screen: number;
  choice?: string;
  explored: string[];
  prediction?: string;
  questions: string[];
  mode: "negocio" | "idea";
  checks: string[];
  fields: Record<string, string>;
  level: Level;
  finishedAt?: string;
}

function readJson<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}
function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const $ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);
const $$ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

export function initLabMission(article: HTMLElement): void {
  const id = article.dataset.labMission!;
  const all = readJson<{ v: 1; missions: Record<string, Partial<LabState>> }>(LAB_KEY);
  const store = all?.v === 1 && all.missions && typeof all.missions === "object" ? all : { v: 1 as const, missions: {} };
  const savedRaw = store.missions[id];
  const saved: Partial<LabState> = savedRaw && typeof savedRaw === "object" ? savedRaw : {};
  const state: LabState = {
    screen: typeof saved.screen === "number" ? saved.screen : 0,
    choice: saved.choice,
    explored: Array.isArray(saved.explored) ? saved.explored : [],
    prediction: saved.prediction,
    questions: Array.isArray(saved.questions) ? saved.questions : [],
    mode: saved.mode === "idea" ? "idea" : "negocio",
    checks: Array.isArray(saved.checks) ? saved.checks : [],
    fields: saved.fields && typeof saved.fields === "object" ? saved.fields : {},
    level: saved.level === "practicada" || saved.level === "aplicada" ? saved.level : "explorada",
    finishedAt: saved.finishedAt,
  };
  let storageWorks = true;
  const persist = () => {
    store.missions[id] = state;
    storageWorks = writeJson(LAB_KEY, store);
  };

  const screens = $$("[data-lab-screen]", article);
  const stepper = $("[data-lab-stepper]", article)!;
  const prev = $<HTMLButtonElement>("[data-lab-prev]", stepper)!;
  const next = $<HTMLButtonElement>("[data-lab-next]", stepper)!;
  const hint = $("[data-lab-hint]", article)!;
  const count = $("[data-lab-step-count]", article)!;
  const moments = $$("[data-lab-moments] li", article);
  article.classList.add("is-enhanced");

  // ---------- Escena ----------
  for (const discovery of $$<HTMLDetailsElement>("[data-lab-discovery]", article)) {
    const post = discovery.closest("[data-lab-screen]")?.querySelector("[data-lab-post]");
    discovery.addEventListener("toggle", () => post?.classList.toggle("is-revealed", discovery.open));
  }

  // ---------- Decisión: estrategias como botones, consecuencias en contexto ----------
  const live = $("[data-lab-consequence-live]", article);
  const priority = $("[data-lab-priority]", article);
  const strategies = $$("[data-lab-option]", article).map((li, index) => {
    const optionId = li.dataset.labOption!;
    const summary = $("summary", li)!;
    const consequence = $("[data-lab-consequence]", li)!;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lab-strategy-btn";
    button.setAttribute("aria-pressed", "false");
    button.append(...summary.childNodes);
    li.replaceChildren(button);
    button.addEventListener("click", () => choose(optionId, true));
    return { optionId, button, consequence, index };
  });
  function choose(optionId: string, fromUser: boolean): void {
    const option = strategies.find((s) => s.optionId === optionId);
    if (!option || !live) return;
    for (const s of strategies) {
      s.button.setAttribute("aria-pressed", String(s === option));
      s.button.closest("li")!.dataset.explored = state.explored.includes(s.optionId) || s === option ? "true" : "";
    }
    const card = option.consequence.cloneNode(true) as HTMLElement;
    card.classList.add("lab-consequence--live");
    live.replaceChildren(card);
    if (priority) priority.hidden = false;
    if (fromUser) {
      state.choice ??= optionId;
      if (!state.explored.includes(optionId)) state.explored.push(optionId);
      persist();
      const remaining = strategies.length - state.explored.length;
      setHint(remaining > 0 ? `Puedes explorar ${remaining === 1 ? "la otra estrategia" : `las otras ${remaining}`} antes de seguir.` : "");
      live.scrollIntoView({ block: "nearest" });
    }
  }
  if (priority && strategies.length) priority.hidden = true;
  const lastExplored = state.explored[state.explored.length - 1] ?? state.choice;
  if (lastExplored) choose(lastExplored, false);

  // ---------- Recorrido: predecir antes de ver dónde se pierde ----------
  const funnel = $("[data-lab-funnel]", article);
  const predictionLive = $("[data-lab-prediction-live]", article);
  const funnelExplanation = $("[data-lab-funnel-explanation]", article);
  if (funnel) {
    funnel.classList.add("is-interactive");
    if (funnelExplanation) funnelExplanation.hidden = true;
    for (const li of $$("li[data-stage]", funnel)) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "lab-funnel-btn";
      button.setAttribute("aria-pressed", "false");
      button.append(...li.childNodes);
      li.replaceChildren(button);
      button.addEventListener("click", () => predict(li.dataset.stage!, true));
    }
  }
  function predict(stage: string, fromUser: boolean): void {
    if (!funnel || !predictionLive) return;
    const chosen = $(`li[data-stage="${stage}"]`, funnel);
    if (!chosen) return;
    if (fromUser && !state.prediction) {
      state.prediction = stage;
      persist();
    }
    const first = state.prediction ?? stage;
    for (const li of $$("li[data-stage]", funnel)) {
      li.dataset.predicted = li.dataset.stage === first ? "true" : "";
      $("button", li)?.setAttribute("aria-pressed", String(li.dataset.stage === first));
    }
    funnel.classList.add("is-revealed");
    if (funnelExplanation) funnelExplanation.hidden = false;
    const label = $(".lab-funnel-label", $(`li[data-stage="${first}"]`, funnel)!)?.textContent ?? "";
    const leaks = $$("li[data-leak]", funnel).map((li) => $(".lab-funnel-label", li)?.textContent ?? "");
    const isLeak = Boolean($(`li[data-stage="${first}"][data-leak]`, funnel));
    const p = document.createElement("p");
    p.className = isLeak ? "lab-verdict lab-verdict--match" : "lab-verdict";
    p.textContent = isLeak
      ? `Coincides con el análisis: en ${label} se corta el recorrido.`
      : `Elegiste ${label}. Vale la pena revisarla, pero en esta simulación la fuga principal está en ${leaks.join(" y ")}. Mira la señal de cada etapa.`;
    predictionLive.replaceChildren(p);
    if (fromUser) predictionLive.scrollIntoView({ block: "nearest" });
  }
  if (state.prediction) predict(state.prediction, false);

  // ---------- Comparador: preguntas de quien compra ----------
  const questionsGroup = $("[data-lab-questions]", article);
  const compareScreen = questionsGroup?.closest<HTMLElement>("[data-lab-screen]");
  const takeaway = $("[data-lab-takeaway]", article);
  if (questionsGroup && compareScreen) {
    questionsGroup.hidden = false;
    compareScreen.classList.add("is-interactive");
    const announce = document.createElement("p");
    announce.className = "lab-visually-hidden";
    announce.setAttribute("aria-live", "polite");
    questionsGroup.after(announce);
    const showQuestion = (questionId: string, fromUser: boolean) => {
      $(`[data-lab-question="${questionId}"]`, questionsGroup)?.setAttribute("aria-pressed", "true");
      const answers = $$(`[data-answer="${questionId}"]`, compareScreen);
      answers.forEach((li) => li.classList.add("is-shown"));
      if (fromUser) {
        if (!state.questions.includes(questionId)) state.questions.push(questionId);
        persist();
        announce.textContent = answers
          .map((li, i) => `Publicación ${i === 0 ? "A" : "B"}: ${$(".lab-answer-a", li)?.textContent}`)
          .join(". ");
      }
      const total = $$("[data-lab-question]", questionsGroup).length;
      compareScreen.classList.toggle("is-complete", state.questions.length >= Math.min(3, total));
      if (takeaway) takeaway.hidden = state.questions.length < Math.min(3, total);
    };
    if (takeaway) takeaway.hidden = true;
    for (const button of $$<HTMLButtonElement>("[data-lab-question]", questionsGroup))
      button.addEventListener("click", () => showQuestion(button.dataset.labQuestion!, true));
    for (const q of state.questions) showQuestion(q, false);
  }

  // ---------- Reto ----------
  const modeInputs = $$<HTMLInputElement>("[data-lab-mode]", article);
  const applied = $("[data-lab-applied]", article);
  const appliedInput = $<HTMLInputElement>("[data-lab-applied-input]", article);
  function setMode(mode: "negocio" | "idea", fromUser: boolean): void {
    state.mode = mode;
    for (const input of modeInputs) input.checked = input.value === mode;
    for (const p of $$("[data-lab-mode-prompt]", article)) p.hidden = p.dataset.labModePrompt !== mode;
    if (applied) applied.hidden = mode !== "negocio";
    if (fromUser) persist();
  }
  for (const input of modeInputs) input.addEventListener("change", () => input.checked && setMode(input.value as "negocio" | "idea", true));
  if (modeInputs.length) setMode(state.mode, false);

  const checks = $$<HTMLInputElement>("[data-lab-check]", article);
  const result = $("[data-lab-check-result]", article);
  function renderChecks(): void {
    if (!result || !checks.length) return;
    const missing = checks.filter((c) => !c.checked);
    const done = checks.length - missing.length;
    const wrap = document.createElement("div");
    const head = document.createElement("p");
    head.className = "lab-check-count";
    head.textContent = `Incluye ${done} de ${checks.length}.`;
    const meter = document.createElement("span");
    meter.className = "lab-check-meter";
    meter.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.style.transform = `scaleX(${done / checks.length})`;
    meter.append(fill);
    wrap.append(head, meter);
    if (missing.length) {
      const intro = document.createElement("p");
      intro.textContent = "Para completarla:";
      const list = document.createElement("ul");
      for (const c of missing) {
        const li = document.createElement("li");
        li.textContent = c.dataset.fix ?? "";
        list.append(li);
      }
      wrap.append(intro, list);
    } else {
      const ok = document.createElement("p");
      ok.textContent = "Tu publicación responde lo que alguien necesita para pedir. Ahora mide si cambia cuántas personas te escriben listas para comprar.";
      wrap.append(ok);
    }
    result.replaceChildren(wrap);
  }
  for (const c of checks) {
    c.checked = state.checks.includes(c.value);
    c.addEventListener("change", () => {
      state.checks = checks.filter((x) => x.checked).map((x) => x.value);
      persist();
      renderChecks();
    });
  }
  if (state.checks.length) renderChecks();

  const builder = $("[data-lab-builder]", article);
  const preview = $("[data-lab-preview]", article);
  const fields = $$<HTMLInputElement>("[data-lab-field]", article);
  const composePost = () => {
    const v = (key: string) => (state.fields[key] ?? "").trim();
    const parts = [v("producto"), v("caracteristicas"), v("precio"), v("entrega")].filter(Boolean);
    const order = [v("proceso"), v("contacto")].filter(Boolean).join(" · ");
    return [parts.join(". "), order ? `Para pedir: ${order}` : ""].filter(Boolean).join(". ").replace(/\.\./g, ".");
  };
  function renderPreview(): void {
    if (!preview) return;
    const text = composePost();
    preview.textContent = text || "Tu publicación aparecerá aquí.";
    preview.classList.toggle("is-empty", !text);
  }
  if (builder && fields.length) {
    builder.hidden = false;
    for (const field of fields) {
      field.value = state.fields[field.dataset.labField!] ?? "";
      field.addEventListener("input", () => {
        state.fields[field.dataset.labField!] = field.value.slice(0, 160);
        // En modo idea, escribir un dato significa que tu publicación ya lo incluye.
        if (state.mode === "idea") {
          const box = checks.find((c) => c.value === field.dataset.covers);
          if (box && field.value.trim() && !box.checked) {
            box.checked = true;
            state.checks = checks.filter((x) => x.checked).map((x) => x.value);
            renderChecks();
          }
        }
        persist();
        renderPreview();
      });
    }
    renderPreview();
    const copy = $<HTMLButtonElement>("[data-lab-copy]", builder);
    const copyStatus = $("[data-lab-copy-status]", builder);
    copy?.addEventListener("click", async () => {
      const text = composePost();
      if (!text || !copyStatus) return;
      try {
        if (!navigator.clipboard?.writeText) throw new Error("sin portapapeles");
        await navigator.clipboard.writeText(text);
        copyStatus.textContent = "Texto copiado. Pégalo en tu publicación y ajústalo.";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(preview!);
        const selection = getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        copyStatus.textContent = "No se pudo copiar solo: el texto quedó seleccionado para que lo copies.";
      }
    });
  }

  // ---------- Crece: nivel de la habilidad ----------
  const levelStatus = $("[data-lab-level-status]", article);
  function renderLevel(): void {
    const order: Level[] = ["explorada", "practicada", "aplicada"];
    for (const li of $$("[data-lab-levels] li", article))
      li.dataset.reached = order.indexOf(li.dataset.level as Level) <= order.indexOf(state.level) ? "true" : "";
    if (levelStatus)
      levelStatus.textContent =
        state.level === "explorada"
          ? "Nivel actual: explorada. Decide y haz el reto para practicarla."
          : state.level === "practicada"
            ? "Nivel actual: practicada."
            : "Nivel actual: aplicada (autodeclarado).";
    if (appliedInput) appliedInput.checked = state.level === "aplicada";
  }
  appliedInput?.addEventListener("change", () => {
    state.level = appliedInput.checked ? "aplicada" : state.choice && state.checks.length ? "practicada" : "explorada";
    persist();
    syncAprende();
    renderLevel();
  });

  /** Refleja la misión en «Mi avance» de Aprende (comparte el registro con la versión A). */
  function syncAprende(): void {
    const control = article.dataset.labControl!;
    const aprende = readJson<{ v: 1; missions?: Record<string, Record<string, unknown>>; notes?: object; saved?: unknown[] }>(APRENDE_KEY);
    const base = aprende && typeof aprende === "object" && aprende.v === 1 ? aprende : { v: 1 as const, missions: {}, notes: {}, saved: [] };
    if (!base.missions || typeof base.missions !== "object" || Array.isArray(base.missions)) base.missions = {};
    const existing = base.missions[control];
    const record = (base.missions[control] = existing && typeof existing === "object" ? existing : {});
    if (state.level !== "explorada") {
      record.done ??= state.finishedAt ?? new Date().toISOString();
      record.route = article.dataset.labRoute;
      record.title = article.dataset.labTitle;
      record.skill = article.dataset.labSkill;
      record.question = article.dataset.labQuestion;
    }
    record.level = state.level;
    record.version = "B";
    (base as Record<string, unknown>).last = { href: location.pathname, title: article.dataset.labTitle, at: new Date().toISOString() };
    writeJson(APRENDE_KEY, base);
  }

  // ---------- Pantallas ----------
  function setHint(text: string): void {
    hint.textContent = text;
  }
  function canLeave(index: number): string | null {
    const kind = screens[index]?.dataset.labKind;
    if (kind === "decision" && !state.choice) return "Elige una estrategia antes de seguir. No hay respuesta de examen: verás qué podría pasar.";
    if (kind === "embudo" && !state.prediction) return "Toca la etapa donde crees que se pierden. Equivocarte aquí es parte del ejercicio.";
    return null;
  }
  function show(index: number, focus: boolean): void {
    const current = Math.max(0, Math.min(screens.length - 1, index));
    state.screen = current;
    screens.forEach((screen, i) => (screen.hidden = i !== current));
    const moment = screens[current].dataset.labMoment;
    const order = moments.map((li) => li.dataset.moment);
    for (const li of moments) {
      const pos = order.indexOf(li.dataset.moment);
      li.dataset.state = pos < order.indexOf(moment) ? "done" : pos === order.indexOf(moment) ? "current" : "";
      if (li.dataset.moment === moment) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    }
    count.textContent = `Pantalla ${current + 1} de ${screens.length}`;
    prev.hidden = current === 0;
    next.hidden = current === screens.length - 1;
    next.textContent = screens[current + 1]?.dataset.labKind === "crece" ? "Terminar y ver lo que lograste" : "Continuar";
    setHint("");
    if (screens[current].dataset.labKind === "crece") finish();
    persist();
    syncLast();
    if (focus) {
      const heading = $(".lab-title", screens[current]);
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      // Salto instantáneo: un desplazamiento animado mueve los botones mientras la persona toca.
      article.scrollIntoView({ block: "start" });
    }
  }
  function finish(): void {
    if (state.level === "explorada" && state.choice && state.checks.length) state.level = "practicada";
    if (state.level !== "explorada") state.finishedAt ??= new Date().toISOString();
    syncAprende();
    renderLevel();
    if (!storageWorks && levelStatus) levelStatus.textContent += " (Este navegador no permite guardar el avance.)";
  }
  function syncLast(): void {
    const stored = readJson<Record<string, unknown>>(APRENDE_KEY);
    const aprende = stored && typeof stored === "object" ? stored : { v: 1, missions: {}, notes: {}, saved: [] };
    if (aprende.v !== 1) return;
    aprende.last = { href: location.pathname, title: article.dataset.labTitle, at: new Date().toISOString() };
    writeJson(APRENDE_KEY, aprende);
  }
  prev.addEventListener("click", () => show(state.screen - 1, true));
  next.addEventListener("click", () => {
    const blocked = canLeave(state.screen);
    if (blocked) {
      setHint(blocked);
      const target = $("button", screens[state.screen]);
      target?.focus();
      return;
    }
    show(state.screen + 1, true);
  });
  $("[data-lab-skip]", article)?.addEventListener("click", (event) => {
    const target = screens.findIndex((s) => s.dataset.labKind === "reto");
    if (target < 0) return;
    event.preventDefault();
    show(target, true);
  });
  window.addEventListener("hashchange", () => {
    const target = screens.findIndex((s) => `#${s.id}` === location.hash);
    if (target >= 0) show(target, true);
  });

  stepper.hidden = false;
  renderLevel();
  const fromHash = screens.findIndex((s) => `#${s.id}` === location.hash);
  const resumed = fromHash < 0 && state.screen > 0;
  show(fromHash >= 0 ? fromHash : state.screen, fromHash >= 0);
  if (resumed) setHint(`Retomaste donde te quedaste: pantalla ${state.screen + 1}. Puedes volver con «Atrás».`);

  // ---------- Medios de CÍDIKS Studio: solo bajo demanda ----------
  for (const media of $$("[data-lab-media]", article)) {
    const play = $<HTMLButtonElement>("[data-lab-media-play]", media);
    const src = media.dataset.src;
    if (!play || !src) continue;
    play.hidden = false;
    play.addEventListener("click", () => {
      const video = document.createElement("video");
      video.controls = true;
      video.preload = "metadata";
      video.playsInline = true;
      video.src = src;
      if (media.dataset.captions) {
        const track = document.createElement("track");
        track.kind = "captions";
        track.srclang = "es";
        track.label = "Español";
        track.src = media.dataset.captions;
        track.default = true;
        video.append(track);
      }
      play.replaceWith(video);
      video.focus();
    });
  }
}
