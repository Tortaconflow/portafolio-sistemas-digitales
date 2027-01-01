import { ensureOriginsData, iframeCtrl } from "./portfolio-loader.ts";
import type {
  AldeaPlaceDef,
  AldeaSceneController,
  AldeaSceneUiState,
  AldeaTheme,
} from "./aldea-scene.ts";

const Qe = (id: string): HTMLElement | null => document.getElementById(id);

function Lc(openVillage: () => void) {
  const scenes: [string, string, string, string | null, string][] = [
    [
      "Tecnología<br>con <em>raíz.</em>",
      "Diseño sitios web, herramientas y experiencias de aprendizaje desde el sur de México.",
      "Explorar la aldea",
      null,
      "Oaxaca · Tabasco",
    ],
    [
      "Paraíso<br><em>Laguna.</em>",
      "De los manglares de Manialtepec a una web donde los viajeros pueden elegir un recorrido y contactar al equipo.",
      "Ver el proyecto",
      "laguna",
      "Turismo · Imagen conceptual",
    ],
    [
      "Organic<br><em>Aero.</em>",
      "Dos imágenes, un mismo encargo. Compara el reflejo, la forma del kayak y la luz antes de elegir.",
      "Comparar imágenes",
      "organic",
      "Laboratorio · Imagen generativa",
    ],
  ];

  const cover = Qe("cover")!;
  const shots = Array.from(document.querySelectorAll<HTMLButtonElement>(".shots button"));
  const plates = Array.from(cover.querySelectorAll<HTMLElement>(".plate"));
  let current = 0;
  let touchStart: Touch | null = null;

  function selectScene(index: number): void {
    current = (index + 3) % 3;
    const [chapterHtml, pitchText, routeLabel, , regionText] = scenes[current];
    shots.forEach((btn, idx) => {
      btn.setAttribute("aria-pressed", String(idx === current));
      plates[idx]?.classList.toggle("chosen", idx === current);
    });
    cover.dataset.scene = String(current);
    const chapterEl = Qe("chapter");
    if (chapterEl) chapterEl.innerHTML = chapterHtml;
    const pitchEl = Qe("pitch");
    if (pitchEl) pitchEl.textContent = pitchText;
    const routeEl = Qe("route");
    if (routeEl?.firstChild) routeEl.firstChild.nodeValue = `${routeLabel} `;
    const regionEl = cover.querySelector<HTMLElement>(".region");
    if (regionEl) regionEl.textContent = regionText;
  }

  shots.forEach((btn, idx) => {
    btn.onclick = () => selectScene(idx);
  });
  const nextShot = Qe("nextshot");
  if (nextShot) nextShot.onclick = () => selectScene(current + 1);
  const backShot = Qe("backshot");
  if (backShot) backShot.onclick = () => selectScene(current - 1);

  cover.addEventListener(
    "touchstart",
    (e) => {
      touchStart = e.touches[0] ?? null;
    },
    { passive: true },
  );
  cover.addEventListener(
    "touchend",
    (e) => {
      if (!touchStart) return;
      const changed = e.changedTouches[0];
      if (!changed) return;
      const dx = changed.clientX - touchStart.clientX;
      const dy = changed.clientY - touchStart.clientY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        selectScene(current + (dx < 0 ? 1 : -1));
      }
      touchStart = null;
    },
    { passive: true },
  );

  const scrollTarget = (el: HTMLElement | null): void => {
    el?.scrollIntoView({
      block: "start",
      behavior: Qe("motion")?.getAttribute("aria-pressed") === "true" ? "instant" : "smooth",
    });
  };

  function enterStage(): void {
    openVillage();
    scrollTarget(Qe("stage"));
    const target = Qe("intro")?.hidden ? Qe("enter") : Qe("tour");
    target?.focus({ preventScroll: true });
  }

  const exploreBtn = Qe("explore");
  if (exploreBtn) exploreBtn.onclick = enterStage;

  const routeBtn = Qe("route");
  if (routeBtn) {
    routeBtn.onclick = () => {
      const targetId = scenes[current][3];
      if (!targetId) return enterStage();
      (Qe("case-filters")?.firstElementChild as HTMLElement | null)?.click();
      document.querySelector<HTMLElement>(`[data-case="${targetId}"]`)?.click();
      scrollTarget(Qe("case-view"));
      Qe("case-title")?.focus({ preventScroll: true });
    };
  }

  const syncStill = (): void => {
    cover.classList.toggle(
      "still",
      Qe("motion")?.getAttribute("aria-pressed") === "true",
    );
  };
  syncStill();
  const motionEl = Qe("motion");
  if (motionEl) {
    new MutationObserver(syncStill).observe(motionEl, {
      attributes: true,
      attributeFilter: ["aria-pressed"],
    });
  }
  new IntersectionObserver(([entry]) => {
    cover.classList.toggle("away", !entry?.isIntersecting);
  }).observe(cover);

  const glintsEl = cover.querySelector<HTMLElement>(".glints");
  if (glintsEl) {
    for (let x = 0; x < 28; x++) {
      const glint = document.createElement("i");
      glint.style.cssText = `left:${(x * 43) % 100}%;top:${40 + ((x * 17) % 48)}%;animation-delay:-${x * 1.28}s;animation-duration:${6 + (x % 8)}s`;
      glintsEl.append(glint);
    }
  }

  const tracks = (["music", "water"] as const).map((name, idx) => {
    const audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.id = `${name}Track`;
    audio.hidden = true;
    Qe("mix")?.append(audio);

    const check = Qe(`${name}On`) as HTMLInputElement;
    const slider = Qe(`${name}Level`) as HTMLInputElement;
    const key = (["luz", "laguna"] as const)[idx];

    const syncVolume = () => {
      audio.volume = Number(slider.value) / 100;
    };
    slider.oninput = syncVolume;
    syncVolume();

    check.onchange = async () => {
      if (check.checked) {
        try {
          if (!audio.src) {
            const data = await ensureOriginsData();
            const audioSrc = data.ORIGINS_AUDIO?.[key] ?? window.ORIGINS_AUDIO?.[key];
            if (!audioSrc) {
              throw new Error(`Audio layer missing: ${key}`);
            }
            audio.src = audioSrc;
          }
          await audio.play();
        } catch {
          check.checked = false;
          updateSoundStatus();
          const mixStatus = Qe("mixStatus");
          if (mixStatus) {
            mixStatus.textContent =
              "No se pudo reproducir el audio. Vuelve a activar la capa.";
          }
          return;
        }
      } else {
        audio.pause();
      }
      updateSoundStatus();
    };
    return { check, el: audio };
  });

  function updateSoundStatus(): void {
    const activeCount = tracks.filter((t) => !t.el.paused).length;
    Qe("sound")?.classList.toggle("playing", activeCount > 0);
    const mixStatus = Qe("mixStatus");
    if (mixStatus) {
      mixStatus.textContent =
        [
          "Activa una capa para escuchar.",
          "Una capa activa",
          "Música y laguna activas",
        ][activeCount] ?? "Activa una capa para escuchar.";
    }
  }

  function stop(): void {
    for (const { el, check } of tracks) {
      el.pause();
      check.checked = false;
    }
    updateSoundStatus();
  }

  function toggleMix(open: boolean): void {
    const mix = Qe("mix");
    if (mix) mix.hidden = !open;
    Qe("sound")?.setAttribute("aria-expanded", String(open));
  }

  const muteBtn = Qe("mute");
  if (muteBtn) muteBtn.onclick = stop;
  const soundBtn = Qe("sound");
  if (soundBtn) soundBtn.onclick = () => toggleMix(Boolean(Qe("mix")?.hidden));

  document.addEventListener("pointerdown", (e) => {
    const target = e.target as HTMLElement | null;
    if (!target?.closest("#mix,#sound")) toggleMix(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !Qe("mix")?.hidden) {
      toggleMix(false);
      Qe("sound")?.focus();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });

  if (location.hash === "#stage" || location.hash === "#places") {
    enterStage();
  }

  return { stop };
}

export function initAldea(): void {
  const topBar = document.querySelector<HTMLElement>(".top");
  function syncScrollBar(): void {
    topBar?.classList.toggle("scrolled", window.scrollY > 52);
  }
  window.addEventListener("scroll", syncScrollBar, { passive: true });
  syncScrollBar();

  const ln = (id: string): HTMLElement | null => document.getElementById(id);
  const resolveAsset = (path: string): string => window.ORIGINS_ASSETS?.[path] ?? path;

  interface CaseMedia {
    src: string;
    label: string;
    alt: string;
  }

  interface CaseItem {
    id: string;
    name: string;
    type: string;
    discipline: string;
    status: string;
    place: number;
    hash: string | null;
    url: string;
    story: string;
    work: string;
    limit: string;
    media: CaseMedia[];
    compare?: boolean;
  }

  const cases: CaseItem[] = [
    {
      id: "laguna",
      name: "Paraíso Laguna",
      type: "Comercial",
      discipline: "Turismo · Web y dirección de arte",
      status: "Trabajo construido",
      place: 0,
      hash: "#paraiso-laguna",
      url: "../#paraiso-laguna",
      story:
        "Una experiencia digital para conectar el ecoturismo de la costa de Oaxaca con consultas y reservas.",
      work:
        "Sitio de experiencias adaptado a móvil, selección editorial de imágenes y recorrido directo a WhatsApp.",
      limit: "La captura demuestra la interfaz. No demuestra un aumento de reservas.",
      media: [
        {
          src: "../projects/paraiso-laguna/sitio-real-desktop.webp",
          label: "Sitio web real",
          alt: "Captura del sitio Paraíso Laguna con la laguna iluminada y el mensaje de bienvenida",
        },
        {
          src: "../projects/paraiso-laguna/portada-direccion-de-arte.webp",
          label: "Dirección de arte",
          alt: "Selección de piezas editoriales de cabalgata, ballenas y kayak",
        },
      ],
    },
    {
      id: "altitud",
      name: "ALTITUD",
      type: "Conceptual",
      discipline: "Moda · Identidad visual",
      status: "Proyecto conceptual",
      place: 1,
      hash: "#altitud",
      url: "../#altitud",
      story:
        "Una propuesta de moda urbana que relaciona territorio oaxaqueño e identidad contemporánea.",
      work: "Dirección creativa, gráficos para prendas y campaña editorial asistida por IA.",
      limit: "No es un cliente comercial ni acredita ventas.",
      media: [
        {
          src: "../projects/altitud/altitud-001-campaign-900.webp",
          label: "Campaña conceptual",
          alt: "Composición editorial de la campaña ALTITUD con modelos, prendas y sistema gráfico",
        },
        {
          src: "../projects/altitud/altitud-006-lookbook-900.webp",
          label: "Lookbook conceptual",
          alt: "Lookbook de prendas del proyecto conceptual ALTITUD",
        },
      ],
    },
    {
      id: "escudo",
      name: "Escudo Táctil",
      type: "Ingeniería",
      discipline: "Android · Interacción táctil",
      status: "Prototipo en validación",
      place: 2,
      hash: "#ingenieria",
      url: "../#ingenieria",
      story:
        "Una tablet registraba toques que nadie había hecho. El problema condujo a estudiar y registrar las entradas involuntarias.",
      work: "Servicio de accesibilidad, telemetría táctil y ajustes experimentales de brillo y refresco.",
      limit:
        "Se reportaron 544 eventos registrados. La eficacia de la v4 sigue pendiente de contraste con la v3.",
      media: [
        {
          src: "../engineering/escudo-stage-0.webp",
          label: "Entrada · ilustración",
          alt: "Diagrama visual del problema de entradas táctiles",
        },
        {
          src: "../engineering/escudo-stage-2.webp",
          label: "Intervención · ilustración",
          alt: "Representación conceptual de una capa digital de protección táctil",
        },
      ],
    },
    {
      id: "salonnet",
      name: "SalonNet",
      type: "Ingeniería",
      discipline: "Redes · Educación",
      status: "Ensayo de campo reportado",
      place: 2,
      hash: "#ingenieria",
      url: "../#ingenieria",
      story:
        "Equipos conectados a una red escolar se quedaban sin internet. La observación de direcciones locales orientó un diagnóstico.",
      work: "Utilidades portables para recuperación temporal de la configuración de red y una guía móvil offline.",
      limit:
        "El handoff reporta recuperación en seis dispositivos. La causa raíz y la estabilidad a largo plazo siguen abiertas.",
      media: [
        {
          src: "../engineering/salonnet-stage-0.webp",
          label: "Diagnóstico · ilustración",
          alt: "Representación del diagnóstico de una red escolar",
        },
        {
          src: "../engineering/salonnet-stage-2.webp",
          label: "Recuperación · ilustración",
          alt: "Diagrama de red con seis equipos conectados",
        },
      ],
    },
    {
      id: "organic",
      name: "Organic Aero",
      type: "Investigación",
      discipline: "IA generativa · Evaluación visual",
      status: "Experimentación ciega 009",
      place: 1,
      hash: null,
      url: "../comunidad/#laboratorios",
      story: "Investigar imágenes comerciales con textura, luz natural y fidelidad al encargo.",
      work: "Aquí se conserva un par anónimo A/B del encargo kayak. Desplaza el control y compara la forma, el reflejo y la composición.",
      limit:
        "Son conceptos sintéticos, no fotografías del territorio. No se revela la identidad de los modelos ni se afirma superioridad general.",
      media: [
        {
          src: "../projects/organic-aero/02-Kayak-A.webp",
          label: "Concepto A",
          alt: "Concepto sintético A: kayak naranja con bruma sobre una laguna verde",
        },
        {
          src: "../projects/organic-aero/02-Kayak-B.webp",
          label: "Concepto B",
          alt: "Concepto sintético B: kayak naranja con asiento y estela sobre una laguna en bruma",
        },
      ],
      compare: true,
    },
  ];

  function initEvidence({
    openCase,
    selectPlace,
  }: {
    openCase: (hash: string | null, name: string) => boolean;
    selectPlace: (place: number) => void;
  }): void {
    let filterType = "Todos";
    let currentCase = cases[0];
    let mediaIndex = 0;
    const filterTypes = ["Todos", "Comercial", "Conceptual", "Ingeniería", "Investigación"];
    const filtersEl = ln("case-filters")!;
    const listEl = ln("case-list")!;
    const viewEl = ln("case-view")!;

    const makeEl = <K extends keyof HTMLElementTagNameMap>(
      tag: K,
      cls?: string,
      text?: string,
    ): HTMLElementTagNameMap[K] => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text !== undefined) node.textContent = text;
      return node;
    };

    function renderFilters(): void {
      filtersEl.replaceChildren();
      for (const fType of filterTypes) {
        const btn = makeEl("button", "case-filter", fType);
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(fType === filterType));
        btn.onclick = () => {
          filterType = fType;
          const matching = cases.filter((c) => filterType === "Todos" || c.type === filterType);
          if (!matching.includes(currentCase)) {
            currentCase = matching[0] ?? cases[0];
            mediaIndex = 0;
          }
          renderFilters();
          renderList();
          renderDetail();
          filtersEl.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
        };
        filtersEl.append(btn);
      }
    }

    function renderList(): void {
      listEl.replaceChildren();
      for (const item of cases.filter((c) => filterType === "Todos" || c.type === filterType)) {
        const btn = makeEl("button", "case-choice");
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(currentCase === item));
        btn.dataset.case = item.id;
        const img = makeEl("img");
        img.src = resolveAsset(item.media[0].src);
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        const span = makeEl("span");
        span.append(makeEl("strong", "", item.name), makeEl("small", "", item.type));
        btn.append(img, span, makeEl("span", "case-arrow", "↗"));
        btn.onclick = () => {
          currentCase = item;
          mediaIndex = 0;
          renderList();
          renderDetail();
          listEl.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
        };
        listEl.append(btn);
      }
    }

    function renderDetail(): void {
      const item = currentCase;
      viewEl.dataset.current = item.id;
      ln("case-kicker")!.textContent = item.discipline;
      ln("case-status")!.textContent = item.status;
      ln("case-title")!.textContent = item.name;
      ln("case-story")!.textContent = item.story;
      ln("case-work")!.textContent = item.work;
      ln("case-limit")!.textContent = item.limit;

      const mediaBox = ln("case-media")!;
      const controlsBox = ln("case-media-controls")!;
      mediaBox.replaceChildren();
      controlsBox.replaceChildren();
      mediaBox.classList.toggle("compare", Boolean(item.compare));

      const createImg = (m: CaseMedia): HTMLImageElement => {
        const img = makeEl("img");
        img.src = resolveAsset(m.src);
        img.alt = m.alt;
        img.decoding = "async";
        return img;
      };

      if (item.compare) {
        const comparison = makeEl("div", "comparison");
        comparison.style.setProperty("--split", "50%");
        comparison.append(createImg(item.media[1]));
        const imgA = createImg(item.media[0]);
        imgA.className = "compare-a";
        comparison.append(imgA);
        const line = makeEl("span", "split-line");
        line.setAttribute("aria-hidden", "true");
        comparison.append(
          line,
          makeEl("span", "split-badge left", "A"),
          makeEl("span", "split-badge right", "B"),
        );
        mediaBox.append(comparison);

        const wrap = makeEl("div", "range-wrap");
        const label = makeEl("label", "", "Comparar imágenes A y B");
        label.htmlFor = "case-split";
        const output = makeEl("output", "", "50% A · 50% B");
        output.htmlFor = "case-split";
        const slider = makeEl("input");
        slider.id = "case-split";
        slider.type = "range";
        slider.min = "0";
        slider.max = "100";
        slider.value = "50";
        slider.setAttribute("aria-label", "Proporción visible de imagen A");
        slider.oninput = () => {
          comparison.style.setProperty("--split", `${slider.value}%`);
          output.textContent = `${slider.value}% A · ${100 - Number(slider.value)}% B`;
          slider.setAttribute("aria-valuetext", output.textContent);
        };
        wrap.append(label, output, slider);
        controlsBox.append(wrap);
      } else {
        mediaBox.append(createImg(item.media[mediaIndex]));
        for (let idx = 0; idx < item.media.length; idx++) {
          const btn = makeEl("button", "media-choice", item.media[idx].label);
          btn.type = "button";
          btn.setAttribute("aria-pressed", String(idx === mediaIndex));
          btn.onclick = () => {
            mediaIndex = idx;
            renderDetail();
            controlsBox.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
          };
          controlsBox.append(btn);
        }
      }

      const caseLink = ln("case-link") as HTMLAnchorElement;
      caseLink.href = item.url;
      caseLink.textContent = "Ver expediente completo ↗";
      caseLink.hidden = Boolean(window.ORIGINS_PORTFOLIO && item.hash === null);
      caseLink.onclick = (e) => {
        if (window.ORIGINS_PORTFOLIO) {
          e.preventDefault();
          openCase(item.hash, item.name);
        }
      };
      ln("case-visit")!.onclick = () => selectPlace(item.place);
    }

    renderFilters();
    renderList();
    renderDetail();
  }

  const Te = (id: string): HTMLElement | null => document.getElementById(id);

  const bt: AldeaPlaceDef[] = [
    {
      id: "ideas",
      name: "Casa de las ideas",
      person: "Cidi",
      role: "Propósito humano",
      symbol: "✳",
      color: "#b8f3be",
      pos: [-12, 5],
      anchor: "oc-title",
      description:
        "Descubre qué necesita una persona antes de construir. Reúne al consejo creativo y explora nuevas direcciones para tu idea.",
    },
    {
      id: "arte",
      name: "Pabellón de arte",
      person: "Lumen",
      role: "Dirección artística",
      symbol: "✧",
      color: "#ffe5a0",
      pos: [-12, -11],
      anchor: "origins-studio",
      description:
        "Experimenta con composiciones, materiales y percepción. Conecta la expresión visual con una necesidad real.",
    },
    {
      id: "ingenieria",
      name: "Taller Génesis",
      person: "Axolotl",
      role: "Ingeniería experimental",
      symbol: "⌬",
      color: "#9de5ff",
      pos: [13, -9],
      anchor: "origins-genesis",
      description:
        "Cruza disciplinas y experimenta con ramificación, redes, enjambres y recursos renovables. Observa resultados y documenta tus hipótesis.",
    },
    {
      id: "memoria",
      name: "Árbol de la memoria",
      person: "Semilla",
      role: "Aprendizaje colectivo",
      symbol: "❧",
      color: "#d1ef8f",
      pos: [10, 12],
      anchor: "origins-memory",
      description:
        "Conserva tus aprendizajes, recupera experimentos y comparte conocimiento a tu ritmo. La memoria es local y exportable.",
    },
    {
      id: "criterio",
      name: "Santuario del criterio",
      person: "Umbral",
      role: "Auditoría crítica",
      symbol: "◈",
      color: "#d3bcff",
      pos: [0, -21],
      anchor: "origins-sanctuary",
      description:
        "Cuestiona el propósito de una propuesta, sus riesgos y evidencia. Puedes decidir construir, modificar o dejar descansar una idea.",
    },
  ];

  let ut = false;
  let Ps = false;
  let Et = -1;
  let theme: AldeaTheme = "day";
  let Mn = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let Lr = 0;
  const Bo: HTMLButtonElement[] = [];

  const $t = Te("world") as HTMLCanvasElement;
  const Vo = Te("stage")!;
  const gc = Te("quality-status")!;
  const $i = Te("refuge") as HTMLDialogElement;

  const k0 = matchMedia("(prefers-reduced-motion: reduce)");
  Te("motion")!.setAttribute("aria-pressed", String(Mn));
  Te("motion")!.textContent = Mn ? "Reanudar" : "Pausar";

  let ku = false;
  let sceneCtrl: AldeaSceneController | null = null;
  let scenePromise: Promise<void> | null = null;

  function getUiState(): AldeaSceneUiState {
    return {
      et: Et,
      theme,
      motionPaused: Mn,
      quality: Lr,
      walk: ut,
      contemplate: Ps,
      dialogOpen: $i.open,
    };
  }

  function Hu(mode: AldeaTheme): void {
    theme = mode;
    for (const k of ["dawn", "day", "night"] as const) {
      Te(k)?.setAttribute("aria-pressed", String(k === mode));
    }
    sceneCtrl?.setTheme(mode);
  }

  function toggleWalk(): void {
    ut = !ut;
    Te("walk")!.setAttribute("aria-pressed", String(ut));
    Te("walk")!.textContent = "Vista a pie";
    Te("instructions")!.textContent = ut
      ? "Encuadres a pie · selecciona un refugio"
      : "Arrastra para orbitar · rueda para acercar";
    sceneCtrl?.setWalk(ut);
    if (Et < 0 && ut) Kn(0);
  }

  function vc(i = !Ps): void {
    Ps = i;
    Vo.classList.toggle("contemplating", i);
    Te("contemplate")!.setAttribute("aria-pressed", String(i));
    Te("contemplate")!.textContent = i ? "Salir del paisaje" : "Contemplar";
    if (i) {
      ut = false;
      Te("walk")!.setAttribute("aria-pressed", "false");
      Te("instructions")!.textContent = "Arrastra para orbitar · rueda para acercar";
      Vo.scrollIntoView({ block: "start", behavior: Mn ? "instant" : "smooth" });
      if (Et >= 0) Kn(-1);
    }
    sceneCtrl?.setContemplate(i);
  }

  function Kn(i: number): void {
    if (i >= 0 && Ps) vc(false);
    Et = i;
    const e = bt[i];
    Te("intro")!.hidden = i >= 0;
    Te("detail")!.hidden = i < 0;
    if (i >= 0 && e) {
      Te("detail-kicker")!.textContent = `Refugio ${String(i + 1).padStart(2, "0")} de 05`;
      Te("detail-title")!.textContent = e.name;
      Te("detail-description")!.textContent = e.description;
      Te("resident-name")!.textContent = e.person;
      Te("resident-role")!.textContent = e.role;
      Te("portrait")!.textContent = e.symbol;
      Te("portrait")!.style.setProperty("--accent", e.color);
      Te("resident-color")!.style.setProperty("--accent", e.color);
    }
    document.querySelectorAll(".place").forEach((t, n) => t.setAttribute("aria-pressed", String(n === i)));
    sceneCtrl?.setPlace(i);
  }

  bt.forEach((i, e) => {
    const t = document.createElement("button");
    t.className = "place";
    t.style.setProperty("--accent", i.color);
    t.setAttribute("aria-pressed", "false");
    t.innerHTML = `<span class="place-icon" aria-hidden="true">${i.symbol}</span><span><strong>${i.name}</strong><small>${i.person} · ${i.role}</small></span>`;
    t.onclick = () => Kn(e);
    Te("place-buttons")!.append(t);

    const n = document.createElement("button");
    n.type = "button";
    n.tabIndex = -1;
    n.className = "pin";
    n.setAttribute("aria-label", `Visitar ${i.name}`);
    n.onclick = () => Kn(e);
    n.style.setProperty("--accent", i.color);
    n.textContent = i.person;
    n.hidden = true;
    Te("pins")!.append(n);
    Bo.push(n);
  });

  Te("tour")!.onclick = () => Kn(0);
  Te("skip-tour")!.onclick = () => Kn(-1);
  Te("next")!.onclick = () => Kn((Et + 1) % bt.length);
  Te("close-detail")!.onclick = () => {
    Kn(-1);
    Te("tour")!.focus();
  };
  Te("home")!.onclick = () => {
    if (ut) {
      ut = false;
      Te("walk")!.setAttribute("aria-pressed", "false");
      Te("walk")!.textContent = "Vista a pie";
      Te("instructions")!.textContent = "Arrastra para orbitar · rueda para acercar";
      sceneCtrl?.setWalk(false);
    }
    Kn(-1);
  };
  Te("walk")!.onclick = toggleWalk;
  Te("contemplate")!.onclick = () => vc();
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && Ps && !$i.open) vc(false);
  });
  for (const mode of ["dawn", "day", "night"] as const) {
    Te(mode)!.onclick = () => {
      Hu(mode);
    };
  }
  Te("motion")!.onclick = () => {
    Mn = !Mn;
    Te("motion")!.setAttribute("aria-pressed", String(Mn));
    Te("motion")!.textContent = Mn ? "Reanudar" : "Pausar";
    sceneCtrl?.setMotion(Mn);
  };
  k0.addEventListener("change", (i) => {
    if (i.matches && !Mn) Te("motion")!.click();
  });
  Te("quality")!.onclick = () => {
    Lr = (Lr + 1) % 3;
    Te("quality")!.textContent = ["Calidad automática", "Calidad ligera", "Calidad alta"][Lr]!;
    sceneCtrl?.setQuality(Lr);
  };

  const Ai = Te("refuge-frame") as HTMLIFrameElement;
  const Zi = document.createElement("iframe");
  Zi.id = "portfolio-frame";
  Zi.title = "Portafolio de sistemas digitales";
  Zi.hidden = true;
  $i.append(Zi);

  iframeCtrl.setRefugeFrame(Ai);
  iframeCtrl.setPortfolioFrame(Zi);

  let Fo = false;
  let zu = false;
  let openGen = 0;

  iframeCtrl.onReset(() => {
    Fo = false;
    zu = false;
    openGen++;
  });

  function Oo(anchor: string | null, frame: HTMLIFrameElement | null = iframeCtrl.getRefugeFrame()): void {
    if (!anchor || !frame) return;
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.getElementById(anchor)?.scrollIntoView({ block: "start" });
  }

  function yc(title: string, anchor: string | null, isPortfolio = false): void {
    const rf = iframeCtrl.getRefugeFrame();
    const pf = iframeCtrl.getPortfolioFrame();
    const titleEl = Te("refuge-title");
    if (titleEl) titleEl.textContent = title;
    $i.showModal();
    sceneCtrl?.setDialogOpen(true);
    sceneCtrl?.stopLoop();
    if (rf) rf.hidden = isPortfolio;
    if (pf) pf.hidden = !isPortfolio;

    const gen = ++openGen;

    if (isPortfolio) {
      const jumpHash = () => {
        const cur = iframeCtrl.getPortfolioFrame();
        if (anchor && cur?.contentWindow) {
          cur.contentWindow.location.hash = anchor;
        }
      };
      if (zu) {
        jumpHash();
      } else {
        zu = true;
        pf?.addEventListener("load", jumpHash, { once: true });
        Promise.resolve(window.readPortfolio?.())
          .then((html) => {
            if (gen !== openGen || typeof html !== "string") return;
            const cur = iframeCtrl.getPortfolioFrame();
            if (cur) cur.srcdoc = html;
          })
          .catch((err) => {
            if (gen === openGen) zu = false;
            if ((err as { name?: string })?.name === "AbortError") return;
            if (titleEl) titleEl.textContent = "No se pudo cargar el portafolio";
          });
      }
    } else if (Fo) {
      Oo(anchor, rf);
    } else {
      ensureOriginsData()
        .then((data) => {
          if (gen !== openGen) return;
          const cur = iframeCtrl.getRefugeFrame();
          if (!cur) return;
          const html = data.ORIGINS_REFUGES || window.ORIGINS_REFUGES;
          if (!html) {
            if (titleEl) titleEl.textContent = "No se pudo cargar el refugio";
            return;
          }
          Fo = true;
          cur.onload = () => {
            Oo(anchor, cur);
            cur.onload = null;
          };
          cur.srcdoc = html;
        })
        .catch(() => {
          if (gen !== openGen) return;
          Fo = false;
          if (titleEl) titleEl.textContent = "No se pudo cargar el refugio";
        });
    }
    o_.stop();
  }

  Te("enter")!.onclick = () => {
    if (Et >= 0 && bt[Et]) yc(bt[Et].name, bt[Et].anchor);
  };
  Te("portfolio")!.onclick = (e) => {
    if (window.ORIGINS_PORTFOLIO) {
      e.preventDefault();
      yc("Portafolio de Reily Castro", "", true);
    }
  };
  Te("refuge-close")!.onclick = () => $i.close();
  $i.addEventListener("close", () => {
    openGen++;
    window.releasePortfolio?.();
    sceneCtrl?.setDialogOpen(false);
    sceneCtrl?.wake();
    (Et >= 0 ? Te("enter") : Te("portfolio"))?.focus();
  });

  initEvidence({
    openCase: (hash, name) => {
      if (window.ORIGINS_PORTFOLIO) {
        yc(name, hash, true);
        return false;
      }
      return true;
    },
    selectPlace: (placeIdx) => {
      Wu();
      Kn(placeIdx);
      Te("stage")?.scrollIntoView({ block: "start", behavior: Mn ? "instant" : "smooth" });
    },
  });

  function Wu(): void {
    Te("village")!.hidden = false;
    if (!ku) {
      ku = true;
      scenePromise = import("./aldea-scene.ts")
        .then((mod) => {
          sceneCtrl = mod.createAldeaScene({
            canvas: $t,
            stage: Vo,
            qualityStatus: gc,
            places: bt,
            pins: Bo,
            getUiState,
          });
        })
        .catch((err) => {
          console.warn("Origins: vista alternativa", err);
          ku = false;
          scenePromise = null;
          sceneCtrl = null;
          $t.style.visibility = "hidden";
          gc.textContent = "Vista ilustrada · WebGL no disponible";
        });
    }
  }

  void scenePromise;
  const o_ = Lc(Wu);
}
