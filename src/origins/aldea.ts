import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  FogExp2,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { ensureOriginsData, iframeCtrl } from "./portfolio-loader.ts";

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

  function makeProceduralTexture(kind: "stone" | "wood" | "soil", size = 256): CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(size, size);
    let r = 1541239;
    const rand = (): number =>
      ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296);
    const hash2d = (x: number, y: number): number => {
      const v = Math.sin(x * 127.1 + y * 311.7 + 6.5) * 43758.5453;
      return v - Math.floor(v);
    };
    const noise2d = (x: number, y: number): number => {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      let xf = x - xi;
      let yf = y - yi;
      xf = xf * xf * (3 - 2 * xf);
      yf = yf * yf * (3 - 2 * yf);
      return (
        (hash2d(xi, yi) * (1 - xf) + hash2d(xi + 1, yi) * xf) * (1 - yf) +
        (hash2d(xi, yi + 1) * (1 - xf) + hash2d(xi + 1, yi + 1) * xf) * yf
      );
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u =
          noise2d(x / 34, y / 26) * 0.5 +
          noise2d(x / 9, y / 8) * 0.28 +
          noise2d(x / 2.7, y / 2.7) * 0.12 +
          rand() * 0.1;
        let d =
          kind === "wood"
            ? 0.72 + 0.25 * (0.5 + 0.5 * Math.sin(x * 0.42 + noise2d(x / 22, y / 50) * 7)) + 0.13 * u
            : 0.7 + 0.32 * u;
        if (kind === "stone") {
          const row = Math.floor(y / 64);
          const col = (x + (row % 2) * 64) % 128;
          if (y % 64 < 2 || col < 2) d *= 0.56;
          if ((y % 64 < 5 || col < 5) && rand() < 0.65) d *= 0.85;
          d *= 0.89 + 0.11 * hash2d(Math.floor((x + (row % 2) * 64) / 128), row);
        }
        if (kind === "soil") d = 0.52 + 0.49 * u;
        const p = (y * size + x) * 4;
        img.data[p] = Math.min(255, 255 * d);
        img.data[p + 1] = Math.min(255, 255 * d);
        img.data[p + 2] = Math.min(255, 255 * d * 0.96);
        img.data[p + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.anisotropy = 2;
    return tex;
  }

  function applyProceduralTextures(mats: {
    stone: MeshStandardMaterial;
    pale: MeshStandardMaterial;
    wood: MeshStandardMaterial;
    trunk: MeshStandardMaterial;
    rock: MeshStandardMaterial;
  }): CanvasTexture {
    const stoneTex = makeProceduralTexture("stone");
    const woodTex = makeProceduralTexture("wood");
    const soilTex = makeProceduralTexture("soil");
    for (const key of ["stone", "pale"] as const) {
      mats[key].map = stoneTex;
      mats[key].bumpMap = stoneTex;
      mats[key].bumpScale = 0.05;
    }
    mats.wood.map = woodTex;
    mats.wood.bumpMap = woodTex;
    mats.wood.bumpScale = 0.07;
    mats.trunk.map = woodTex;
    mats.rock.map = soilTex;
    mats.rock.bumpMap = soilTex;
    mats.rock.bumpScale = 0.07;
    const terrainTex = soilTex.clone();
    terrainTex.repeat.set(20, 20);
    terrainTex.needsUpdate = true;
    return terrainTex;
  }

  function createSkyDome(sc: Scene) {
    const uniforms = {
      zenith: { value: new Color("#477e8f") },
      horizon: { value: new Color("#c9e2cb") },
      glow: { value: new Color("#ffe4ac") },
      cloud: { value: new Color("#f1e6c4") },
      dusk: { value: 0 },
    };
    const mat = new ShaderMaterial({
      uniforms,
      side: BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
  varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
      fragmentShader: `
 varying vec3 v;uniform vec3 zenith,horizon,glow,cloud;uniform float dusk;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(v);float h=max(0.,d.y);vec3 sky=mix(horizon,zenith,smoothstep(0.,.82,h));
 vec3 lightDir=normalize(vec3(-.63,.41,-.55));float g=max(0.,dot(d,lightDir));
 sky+=glow*pow(g,16.)*.27;sky=mix(sky,glow,smoothstep(.998,.9998,g)*(.92-dusk*.45));
 vec2 p=d.xz/max(.12,h+.08)*vec2(1.4,2.1);float n=noise(p*1.6)*.53+noise(p*3.5)*.28+noise(p*8.)*.13+noise(p*14.)*.06;
 float c=smoothstep(.50,.72,n)*smoothstep(.015,.17,h)*(1.-smoothstep(.7,1.,h));
 sky=mix(sky,cloud,c*(.68-dusk*.42));gl_FragColor=vec4(sky,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    });
    const dome = new Mesh(new SphereGeometry(180, 28, 16), mat);
    dome.renderOrder = -100;
    sc.add(dome);
    return {
      position: dome.position,
      theme(mode: "day" | "dawn" | "night") {
        const palette = {
          day: ["#4d9ba8", "#dce9bf", "#fff2bd", "#f6eed5", 0],
          dawn: ["#658790", "#f4cd94", "#ffbc78", "#ffc29d", 0.15],
          night: ["#092842", "#355c66", "#b3d9ff", "#799aaa", 1],
        }[mode] as [string, string, string, string, number];
        (["zenith", "horizon", "glow", "cloud"] as const).forEach((k, idx) =>
          uniforms[k].value.set(palette[idx] as string),
        );
        uniforms.dusk.value = palette[4];
      },
    };
  }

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

  const Wt = (x: number, y: number, z: number) => new Vector3(x, y, z);
  const Pi = MathUtils.clamp;
  const Te = (id: string): HTMLElement | null => document.getElementById(id);

  interface RefugePlace {
    id: string;
    name: string;
    person: string;
    role: string;
    symbol: string;
    color: string;
    pos: [number, number];
    anchor: string;
    description: string;
  }

  const bt: RefugePlace[] = [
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
  let _c: CanvasTexture | null = null;
  let zo: ReturnType<typeof createSkyDome> | null = null;
  let Et = -1;
  let Ct: WebGLRenderer | null = null;
  let Ht: Scene;
  let St: PerspectiveCamera;
  let Ir: HemisphereLight;
  let Dn: DirectionalLight;
  let Li: Mesh<PlaneGeometry, ShaderMaterial>;
  let ko: Points<BufferGeometry, PointsMaterial>;
  const Go: { g: Group; y: number; phase: number }[] = [];
  const Bo: HTMLButtonElement[] = [];

  const Cr = Wt(0, 2, 0);
  let Is = Wt(0, 2, 0);
  let Jn = 0.68;
  let Ri = 0.66;
  let Ci = 78;
  let hn = Jn;
  let vn = Ri;
  let yn = Ci;
  let Mn = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let Pr = true;
  let Lr = 0;
  let Un = true;

  const $t = Te("world") as HTMLCanvasElement;
  const Vo = Te("stage")!;
  const gc = Te("quality-status")!;

  const xc = {
    day: {
      sky: 11852742,
      fog: 9682089,
      light: 16772561,
      hemi: 14745584,
      ground: 4681048,
      sun: 2.8,
      ambient: 1.2,
      water: 2921608,
      deep: 744032,
    },
    dawn: {
      sky: 15321492,
      fog: 15847329,
      light: 16761204,
      hemi: 16507828,
      ground: 8610889,
      sun: 2.2,
      ambient: 1.05,
      water: 4034944,
      deep: 1334117,
    },
    night: {
      sky: 1125189,
      fog: 2444120,
      light: 12180991,
      hemi: 7903193,
      ground: 1326645,
      sun: 0.75,
      ambient: 1.05,
      water: 1204835,
      deep: 470085,
    },
  } as const;

  const k0 = matchMedia("(prefers-reduced-motion: reduce)");
  Te("motion")!.setAttribute("aria-pressed", String(Mn));
  Te("motion")!.textContent = Mn ? "Reanudar" : "Pausar";

  const G0 = (x: number, z: number): number => {
    const t = Math.hypot(x / 29, z / 28);
    return Math.max(
      -2.6,
      Math.min(
        4,
        3.1 -
          3.8 * Math.pow(t, 2.5) +
          0.2 * Math.sin(x * 0.4) * Math.sin(z * 0.35) +
          0.15 * Math.cos(z * 0.7 + x * 0.4),
      ),
    );
  };

  const Gu: { g: Group; left: Mesh; right: Mesh; i: number }[] = [];
  let Ou = 2817;
  const De = (): number =>
    ((Ou = (Math.imul(Ou, 1664525) + 1013904223) >>> 0) / 4294967296);
  const hi = (c: number) => new Color(c);

  const bladeGeo = new BufferGeometry();
  bladeGeo.setAttribute(
    "position",
    new Float32BufferAttribute(
      [0, 0, -1, -0.44, -0.04, -0.28, -0.33, -0.08, 0.48, 0, 0, 1, 0.33, -0.08, 0.48, 0.44, -0.04, -0.28, 0, 0.17, 0],
      3,
    ),
  );
  bladeGeo.setIndex([0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6]);
  bladeGeo.computeVertexNormals();

  const cn = {
    box: new BoxGeometry(1, 1, 1),
    rock: new IcosahedronGeometry(1, 1),
    leaf: new IcosahedronGeometry(1, 1),
    tri: new ConeGeometry(1, 1, 5),
    trunk: new CylinderGeometry(0.55, 1, 1, 7),
    sphere: new SphereGeometry(1, 20, 14),
    tile: new CylinderGeometry(1, 1, 1, 6),
    blade: bladeGeo,
  } as const;
  type GeoType = keyof typeof cn;

  const Ho = {
    stone: new MeshStandardMaterial({ color: 13153677, roughness: 0.9 }),
    pale: new MeshStandardMaterial({ color: 14930865, roughness: 0.85 }),
    dark: new MeshStandardMaterial({ color: 5594698, roughness: 1 }),
    wood: new MeshStandardMaterial({ color: 7954500, roughness: 1 }),
    glass: new MeshPhysicalMaterial({
      color: 6539697,
      roughness: 0.18,
      metalness: 0.15,
      transparent: true,
      opacity: 0.72,
      side: DoubleSide,
    }),
    copper: new MeshStandardMaterial({ color: 13084006, metalness: 0.45, roughness: 0.38 }),
    rock: new MeshStandardMaterial({ color: 16777215, roughness: 0.94 }),
    leaf: new MeshStandardMaterial({ color: 16777215, roughness: 0.85 }),
    blade: new MeshStandardMaterial({ color: 16777215, roughness: 0.82, side: DoubleSide }),
    trunk: new MeshStandardMaterial({ color: 16777215, roughness: 1 }),
    flower: new MeshStandardMaterial({ color: 16777215, roughness: 0.7, emissive: 1642763 }),
    lamp: new MeshStandardMaterial({
      color: 16769443,
      emissive: 16763736,
      emissiveIntensity: 1.4,
      roughness: 0.3,
    }),
  } as const;
  type MatType = keyof typeof Ho;

  const Ji = new Map<
    string,
    {
      type: GeoType;
      mat: MatType;
      items: { matrix: InstanceType<typeof Object3D>["matrix"]; color: Color | null }[];
    }
  >();
  const $n = new Object3D();

  function gt(
    type: GeoType,
    mat: MatType,
    pos: [number, number, number],
    scale: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    colorVal: number | null = null,
  ): void {
    const key = `${type}|${mat}`;
    if (!Ji.has(key)) Ji.set(key, { type, mat, items: [] });
    $n.position.set(...pos);
    $n.scale.set(...scale);
    $n.rotation.set(...rot);
    $n.updateMatrix();
    Ji.get(key)!.items.push({
      matrix: $n.matrix.clone(),
      color: colorVal === null ? null : hi(colorVal),
    });
  }

  function un(
    from: [number, number, number],
    to: [number, number, number],
    thickness: number,
    mat: MatType = "wood",
    colorVal = 8416075,
    type: GeoType = "trunk",
  ): void {
    const diff = Wt(...to).sub(Wt(...from));
    const mid = Wt(...from).addScaledVector(diff, 0.5);
    $n.position.copy(mid);
    $n.scale.set(thickness, diff.length(), thickness);
    $n.quaternion.setFromUnitVectors(Wt(0, 1, 0), diff.normalize());
    $n.updateMatrix();
    const key = `${type}|${mat}`;
    if (!Ji.has(key)) Ji.set(key, { type, mat, items: [] });
    Ji.get(key)!.items.push({ matrix: $n.matrix.clone(), color: hi(colorVal) });
  }

  function Vt(
    geo: BufferGeometry,
    mat: MeshStandardMaterial | MeshBasicMaterial | MeshPhysicalMaterial,
    pos: [number, number, number],
    scale: [number, number, number] = [1, 1, 1],
    parent: Object3D = Ht,
  ): Mesh {
    const mesh = new Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function $e(
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    mat: MatType = "stone",
    ry = 0,
  ): void {
    gt("box", mat, [x, y, z], [sx, sy, sz], [0, ry, 0]);
  }

  const Pt = (x: number, z: number): number => G0(x, z);

  function buildTerrain(): void {
    const geo = new PlaneGeometry(68, 68, 112, 112);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = Pt(x, z);
      pos.setY(i, y);
      const c = hi(y < 0.3 ? 13221261 : y < 0.95 ? 10337657 : 5210196);
      c.multiplyScalar(0.93 + De() * 0.13);
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    Vt(
      geo,
      new MeshStandardMaterial({
        vertexColors: true,
        roughness: 1,
        map: _c,
        bumpMap: _c,
        bumpScale: 0.06,
      }),
      [0, 0, 0],
    );
    for (let i = 0; i < 210; i++) {
      const a = De() * Math.PI * 2;
      const r = 24 + De() * 5;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const y = Pt(x, z);
      if (y >= -0.8) {
        gt(
          "rock",
          "rock",
          [x, y + 0.1, z],
          [0.55 + De() * 1.55, 0.6 + De() * 0.7, 0.6 + De() * 1.55],
          [De(), De() * 6, De()],
          De() > 0.4 ? 10198389 : 5336917,
        );
      }
    }
  }

  function buildPalm(x: number, y: number, z: number, height = 5, angle = 0): void {
    const lean = Wt(Math.sin(angle) * height * 0.17, 0, Math.cos(angle) * height * 0.17);
    let prev: [number, number, number] = [x, y, z];
    for (let s = 1; s <= 5; s++) {
      const u = s / 5;
      const next: [number, number, number] = [
        x + lean.x * u * u,
        y + height * u,
        z + lean.z * u * u,
      ];
      un(prev, next, 0.17 * (1 - u * 0.4), "trunk", 8808775);
      prev = next;
    }
    const top = Wt(...prev);
    for (let f = 0; f < 8; f++) {
      const a = angle + (f * Math.PI) / 4 + De() * 0.24;
      const dir = Wt(Math.cos(a), 0, Math.sin(a));
      const perp = Wt(-dir.z, 0, dir.x);
      const len = height * (0.53 + De() * 0.14);
      const col = [3439415, 4361794, 6268493][f % 3];
      let p = top.clone();
      for (let seg = 1; seg <= 6; seg++) {
        const u = seg / 6;
        const np = top.clone().addScaledVector(dir, len * u);
        np.y += Math.sin(u * Math.PI) * len * 0.35 - u * u * len * 0.28;
        un(p.toArray() as [number, number, number], np.toArray() as [number, number, number], 0.032, "trunk", 7906380);
        p = np;
        for (const side of [-1, 1]) {
          const w = len * (0.24 * Math.sin(u * Math.PI) + 0.05);
          const lp = np.clone().addScaledVector(perp, side * w * 0.55).addScaledVector(dir, w * 0.36);
          lp.y -= w * 0.12;
          gt(
            "leaf",
            "leaf",
            lp.toArray() as [number, number, number],
            [w * 0.14, 0.045, w * 0.64],
            [0.18 * side, -a + side * 0.9, 0.22 * side],
            col,
          );
        }
      }
    }
  }

  function buildTree(x: number, z: number, scale = 1): void {
    const y = Pt(x, z);
    if (y < 0.1) return;
    const h = (1.8 + De() * 2.6) * scale;
    un([x, y, z], [x + 0.13, y + h, z], 0.13 * scale, "trunk", 7233600);
    for (let r = 0; r < 6; r++) {
      const a = r * 2.4;
      const rad = (0.5 + De() * 0.55) * scale;
      const lx = x + Math.cos(a) * rad * 0.74;
      const lz = z + Math.sin(a) * rad * 0.74;
      const ly = y + h + rad * 0.15;
      gt(
        "leaf",
        "leaf",
        [lx, ly, lz],
        [rad * 0.83, rad * 0.62, rad * 0.86],
        [De(), De() * 6, De()],
        [3438148, 5083728, 7054170, 2975555][r % 4],
      );
      for (let p = 0; p < 4; p++) {
        const u = a + p * 1.85;
        gt(
          "leaf",
          "leaf",
          [lx + Math.cos(u) * rad * 0.57, ly + rad * (0.28 + De() * 0.2), lz + Math.sin(u) * rad * 0.57],
          [rad * 0.39, rad * 0.35, rad * 0.41],
          [De(), u, De()],
          [4162372, 6726489, 9089635, 2713926][p],
        );
      }
      if (r % 2 === 0) un([x, y + h * 0.57, z], [lx, ly, lz], 0.075 * scale, "trunk", 7167552);
      for (let p = 0; p < 5; p++) {
        const u = a + p * 1.21;
        gt(
          "blade",
          "blade",
          [lx + Math.cos(u) * rad * 0.9, ly + rad * 0.19, lz + Math.sin(u) * rad * 0.9],
          [rad * 0.34, rad * 0.35, rad * 0.51],
          [0.3 + De() * 0.4, u, De() * 0.4 - 0.2],
          [4886602, 7842651, 3045186, 6986322, 9484129][p],
        );
      }
    }
  }

  function buildRingShrubs(cx: number, cz: number, radius: number, y: number, col = 8637319): void {
    for (let r = 0; r < 24; r++) {
      const a = (r * Math.PI) / 12;
      gt("leaf", "leaf", [cx + Math.cos(a) * radius, y, cz + Math.sin(a) * radius], [0.43, 0.21, 0.37], [0, a, 0], col);
    }
  }

  function buildPath(tx: number, tz: number): void {
    const dist = Math.hypot(tx, tz);
    const steps = Math.floor(dist / 0.65);
    for (let s = 0; s <= steps; s++) {
      const r = s / steps;
      const x = tx * r + Math.sin(r * Math.PI) * 0.7;
      const z = tz * r;
      const y = Pt(x, z);
      gt("tile", "pale", [x, y + 0.08, z], [0.87, 0.14, 0.87], [0, s * 0.31, 0]);
      if (s % 8 === 4) {
        const ang = Math.atan2(tz, tx);
        const lx = x + Math.sin(ang) * 1.25;
        const lz = z - Math.cos(ang) * 1.25;
        const ly = Pt(lx, lz);
        $e(lx, ly + 0.32, lz, 0.13, 0.64, 0.13, "dark");
        gt("sphere", "lamp", [lx, ly + 0.7, lz], [0.14, 0.16, 0.14]);
      }
    }
  }

  function buildPlinth(x: number, z: number, sx: number, sz: number, mat: MatType = "stone"): number {
    const y = Pt(x, z) + 0.16;
    $e(x, y - 0.18, z, sx + 0.55, 0.4, sz + 0.55, "dark");
    $e(x, y + 0.06, z, sx, 0.18, sz, mat);
    return y + 0.16;
  }

  function buildStairs(x: number, z: number, y: number, w: number, h: number, d: number, count = 8): void {
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const sh = h * (1 - u);
      $e(x, y + sh / 2, z + (i * d) / count, w, sh, d / count + 0.04, "pale");
    }
  }

  function buildIdeasHouse(): void {
    const t = buildPlinth(-12, 5, 8, 7);
    $e(-12, t + 0.15, 5, 6.8, 0.3, 5.5, "stone");
    for (const dx of [-3.1, 3.1]) {
      for (const dz of [-2.35, 2.35]) {
        $e(-12 + dx, t + 1.55, 5 + dz, 0.4, 3.1, 0.4, "pale");
      }
    }
    $e(-12, t + 1.4, 5 - 2.5, 6.3, 2.8, 0.5, "stone");
    for (const dx of [-3.1, 3.1]) {
      $e(-12 + dx, t + 0.23, 5 + 2.35, 0.75, 0.46, 0.75, "stone");
      $e(-12 + dx, t + 3, 5 + 2.35, 0.65, 0.24, 0.77, "pale");
    }
    $e(-12, t + 3.13, 5 + 2.35, 6.8, 0.26, 0.45, "pale");
    for (let n = 0; n < 15; n++) {
      $e(-15.15 + n * 0.45, t + 3.42, 5 + 2.35, 0.28, 0.19, 0.36, n % 3 ? "stone" : "copper");
    }
    for (let n = 0; n < 18; n++) {
      const s = -2.6 + n * 0.31;
      un([-12 - 3.8, t + 3.15, 5 + s], [-12, t + 4.7, 5 + s], 0.23, "wood", 8746832, "box");
      un([-12, t + 4.7, 5 + s], [-12 + 3.8, t + 3.15, 5 + s], 0.23, "wood", 8746832, "box");
    }
    for (const dx of [-2.6, 2.6]) $e(-12 + dx, t + 0.7, 5 + 1.65, 1.1, 0.45, 1.8, "wood");
    $e(-12, t + 0.65, 5, 0.95, 1.3, 0.95, "wood");
    gt("sphere", "lamp", [-12, t + 1.47, 5], [0.27, 0.27, 0.27]);
    buildStairs(-12, 8, t - 0.4, 2.8, 0.5, 1.5, 4);
  }

  function buildArtPavilion(): void {
    const t = buildPlinth(-12, -11, 8, 8);
    $e(-12, t + 0.09, -11, 6.1, 0.18, 6.1, "pale");
    for (let s = 0; s < 8; s++) {
      const r = (s * Math.PI) / 4;
      const a = r + Math.PI / 4;
      const p1: [number, number, number] = [-12 + 3.4 * Math.cos(r), t, -11 + 3.4 * Math.sin(r)];
      const p2: [number, number, number] = [-12 + 3.4 * Math.cos(a), t, -11 + 3.4 * Math.sin(a)];
      un(p1, [p1[0], t + 2.8, p1[2]], 0.13, "copper", 13215591);
      un([p1[0], t + 2.8, p1[2]], [p2[0], t + 2.8, p2[2]], 0.1, "copper", 13215591);
      un([p1[0], t + 2.8, p1[2]], [-12, t + 4.8, -11], 0.11, "copper", 13215591);
      if (s !== 1 && s !== 2) {
        const wall = new BufferGeometry();
        wall.setAttribute(
          "position",
          new Float32BufferAttribute(
            [p1[0], t + 0.15, p1[2], p2[0], t + 0.15, p2[2], p2[0], t + 2.8, p2[2], p1[0], t + 0.15, p1[2], p2[0], t + 2.8, p2[2], p1[0], t + 2.8, p1[2]],
            3,
          ),
        );
        wall.computeVertexNormals();
        Vt(wall, Ho.glass, [0, 0, 0]).castShadow = false;
      }
      const roof = new BufferGeometry();
      roof.setAttribute(
        "position",
        new Float32BufferAttribute([p1[0], t + 2.8, p1[2], p2[0], t + 2.8, p2[2], -12, t + 4.5, -11], 3),
      );
      roof.computeVertexNormals();
      Vt(roof, Ho.glass, [0, 0, 0]).castShadow = false;
    }
    const orbMat = new MeshStandardMaterial({
      color: 12839638,
      emissive: 9027486,
      emissiveIntensity: 0.36,
      roughness: 0.2,
      metalness: 0.4,
    });
    Vt(cn.sphere, orbMat, [-12, t + 1.65, -11], [0.84, 0.84, 0.84]);
  }

  function buildGenesisLab(): void {
    const t = buildPlinth(13, -9, 9, 7);
    for (let n = 0; n < 3; n++) {
      const s = 10.3 + n * 2.7;
      $e(s, t + 1.25, -9, 2.5, 2.5, 5.4, "pale");
      $e(s, t + 2.65, -9, 2.75, 0.28, 5.7, "dark");
      const solar = Vt(
        cn.box,
        new MeshStandardMaterial({ color: 2318188, metalness: 0.45, roughness: 0.28 }),
        [s, t + 2.87, -9 - 0.6],
        [2.42, 0.11, 3.65],
      );
      solar.rotation.x = 0.13;
      $e(s, t + 1.15, -9 + 2.76, 1.57, 1.95, 0.08, "dark");
      $e(s, t + 1.24, -9 + 2.82, 1.38, 1.62, 0.07, "glass");
    }
    for (let n = 0; n < 4; n++) {
      $e(9.7 + n * 2.2, t + 0.35, -9 + 3.05, 1.6, 0.7, 0.66, "wood");
    }
    buildStairs(13, -9 + 3.36, t - 0.4, 3.9, 0.55, 1.1, 4);
  }

  function buildMemoryTree(): void {
    const t = buildPlinth(10, 12, 8, 8);
    for (let n = 0; n < 8; n++) {
      const s = (n * Math.PI) / 4;
      un([10 + Math.cos(s) * 2.8, t, 12 + Math.sin(s) * 2.8], [10, t + 2.5, 12], 0.32, "trunk", 8416323);
    }
    un([10, t, 12], [10.1, t + 5.6, 11.8], 0.63, "trunk", 8611651);
    for (let n = 0; n < 11; n++) {
      const s = n * 2.4;
      const r = 2 + De() * 1.5;
      const a = 10 + Math.cos(s) * r;
      const o = 12 + Math.sin(s) * r;
      const l = t + 4.8 + De() * 2;
      un([10, t + 2.7 + De() * 1.8, 12], [a, l, o], 0.18, "trunk", 8546376);
      gt("leaf", "leaf", [a, l + 0.45, o], [2.05, 1.4, 1.95], [De(), De() * 6, De()], [4032080, 6923612, 9683819][n % 3]);
      if (n % 2 === 0) {
        un([a, l, o], [a, l - 1.3, o], 0.026, "wood");
        gt("sphere", "lamp", [a, l - 1.3, o], [0.24, 0.32, 0.24]);
      }
    }
    for (let n = 0; n < 12; n++) {
      const s = (n * Math.PI) / 6;
      $e(10 + Math.cos(s) * 3, t + 0.29, 12 + Math.sin(s) * 3, 0.8, 0.58, 0.7, "pale", -s);
    }
    buildRingShrubs(10, 12, 4.1, t + 0.12);
  }

  function buildSanctuary(): void {
    const t = Pt(0, -21) + 0.3;
    const stepH = 0.58;
    for (let r = 0; r < 7; r++) {
      const a = 9.8 - r * 1.06;
      const o = 7.7 - r * 0.82;
      const l = t + r * stepH;
      $e(0, l + stepH / 2, -21, a, stepH, o, "stone");
      $e(0, l + stepH - 0.06, -21, a + 0.15, 0.12, o + 0.15, "pale");
      for (let c = 0; c < Math.floor(a / 0.69); c++) {
        $e(-a / 2 + 0.34 + c * 0.69, l + 0.23, -21 + o / 2 + 0.018, 0.62, 0.3, 0.09, c % 3 === 0 ? "pale" : "stone");
      }
      $e(0, l + stepH / 2, -21 + o / 2 + 0.24, 1.9, stepH, 0.55, "pale");
    }
    const s = t + 7 * stepH;
    $e(0, s + 0.15, -21, 3.4, 0.3, 2.7, "pale");
    $e(0, s + 1.25, -21 - 1.06, 3, 2.2, 0.35, "stone");
    for (const dx of [-1.22, 1.22]) $e(dx, s + 1.25, -21 + 0.2, 0.43, 2.2, 2.1, "pale");
    $e(0, s + 2.48, -21, 3.65, 0.4, 3.02, "pale");
    $e(0, s + 2.85, -21, 2.93, 0.35, 2.42, "stone");
    for (let r = 0; r < 24; r++) {
      const a = r / 24;
      $e(0, t + (4 * (1 - a)) / 2, -21 + 0.62 + 4.25 * a, 1.55, 4 * (1 - a), 0.26, "pale");
    }
    gt("sphere", "lamp", [0, s + 1.13, -21 + 0.32], [0.15, 0.19, 0.15]);
  }

  function buildMountains(): void {
    for (let i = 0; i < 10; i++) {
      const e = -Math.PI * 0.92 + i * 0.25;
      const t = 58 + De() * 18;
      const n = Math.cos(e) * t;
      const s = Math.sin(e) * t - 21;
      const r = 8 + De() * 12;
      const geo = new CylinderGeometry(0.16, 1, 1, 30, 16);
      const pos = geo.attributes.position;
      const colors: number[] = [];
      for (let c = 0; c < pos.count; c++) {
        const hx = pos.getX(c);
        const hy = pos.getY(c);
        const hz = pos.getZ(c);
        const d = hy + 0.5;
        const ang = Math.atan2(hz, hx);
        const mult = 1 + 0.11 * Math.sin(ang * 7 + i) + 0.13 * Math.sin(ang * 3 + d * 4 + i);
        pos.setXYZ(
          c,
          hx * mult * (1 + 0.25 * Math.sin(d * 3)) + 0.25 * Math.sin(d * 2 + i) * d,
          hy + Math.sin(ang * 4 + i) * 0.08 * (1 - d),
          hz * mult,
        );
        const col = hi(d < 0.18 ? 8493957 : d < 0.52 ? 7312000 : 4619104).multiplyScalar(
          0.83 + 0.19 * Math.sin(ang * 9 + d * 5),
        );
        colors.push(col.r, col.g, col.b);
      }
      geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();
      Vt(geo, new MeshStandardMaterial({ vertexColors: true, roughness: 1 }), [n, r * 0.39 - 1, s], [6 + De() * 4, r, 4 + De() * 5]);
    }
  }

  function populateWorld(): void {
    buildTerrain();
    buildMountains();
    bt.forEach((place) => buildPath(...place.pos));
    const centerY = Pt(0, 0);
    gt("tile", "stone", [0, centerY + 0.03, 0], [4.25, 0.25, 4.25], [0, Math.PI / 6, 0]);
    gt("tile", "dark", [0, centerY + 0.22, 0], [2.85, 0.31, 2.85], [0, Math.PI / 6, 0]);
    gt("tile", "glass", [0, centerY + 0.41, 0], [2.66, 0.07, 2.66], [0, Math.PI / 6, 0]);
    for (let e = 0; e < 6; e++) {
      const t = ((e + 0.5) * Math.PI) / 3;
      gt("sphere", "lamp", [Math.cos(t) * 3.5, centerY + 0.27, Math.sin(t) * 3.5], [0.17, 0.17, 0.17]);
    }
    buildIdeasHouse();
    buildArtPavilion();
    buildGenesisLab();
    buildMemoryTree();
    buildSanctuary();

    for (let e = 0; e < 100; e++) {
      const t = De() * Math.PI * 2;
      const n = 3.4 + De() * 19;
      const s = Math.cos(t) * n;
      const r = Math.sin(t) * n;
      const a = Pt(s, r);
      if (
        a < 0.45 ||
        bt.some((l) => Math.hypot(s - l.pos[0], r - l.pos[1]) < 4.7) ||
        bt.some((l) => {
          const c = Pi((s * l.pos[0] + r * l.pos[1]) / (l.pos[0] ** 2 + l.pos[1] ** 2), 0, 1);
          return Math.hypot(s - l.pos[0] * c, r - l.pos[1] * c) < 1.25;
        })
      ) {
        continue;
      }
      const o = 0.38 + De() * 0.4;
      for (let l = 0; l < 7; l++) {
        const c = l * 0.9 + t;
        gt(
          "leaf",
          "leaf",
          [s + Math.cos(c) * o * 0.36, a + o * 0.38, r + Math.sin(c) * o * 0.36],
          [o * 0.18, o * 0.08, o * 0.66],
          [0.5, c + Math.PI * 0.5, 0],
          l % 2 ? 8174706 : 4032863,
        );
      }
      gt("rock", "rock", [s + o * 0.38, a + 0.05, r], [0.23, 0.13, 0.3], [0.1, t, 0], 8420698);
    }

    for (const place of bt) {
      const [px, pz] = place.pos;
      const dist = Math.hypot(px, pz);
      const rx = -px / dist;
      const rz = -pz / dist;
      for (const side of [-1, 1]) {
        const lx = px + rx * 4.5 - rz * side * 1.7;
        const lz = pz + rz * 4.5 + rx * side * 1.7;
        const ly = Pt(lx, lz);
        $e(lx, ly + 0.18, lz, 0.43, 0.36, 0.43, "stone");
        $e(lx, ly + 0.65, lz, 0.25, 0.6, 0.25, "dark");
        gt("sphere", "lamp", [lx, ly + 1.05, lz], [0.28, 0.32, 0.28]);
        $e(lx, ly + 1.36, lz, 0.42, 0.11, 0.42, "copper");
      }
    }

    for (let e = 0; e < 520; e++) {
      const t = De() * 6.28;
      const n = Math.sqrt(De()) * 27;
      const s = Math.cos(t) * n;
      const r = Math.sin(t) * n;
      if (
        n < 5.5 ||
        bt.some((a) => Math.hypot(s - a.pos[0], r - a.pos[1]) < 5.4) ||
        bt.some((a) => {
          const o = Pi((s * a.pos[0] + r * a.pos[1]) / (a.pos[0] ** 2 + a.pos[1] ** 2), 0, 1);
          return Math.hypot(s - a.pos[0] * o, r - a.pos[1] * o) < 2.85;
        })
      ) {
        continue;
      }
      buildTree(s, r, 0.75 + De() * 0.45);
    }

    for (let e = 0; e < 39; e++) {
      const t = e * 0.161 + 0.12;
      const n = 22.3 + De() * 3;
      const s = Math.cos(t) * n;
      const r = Math.sin(t) * n;
      const a = Pt(s, r);
      if (a > 0.3 && !bt.some((o) => Math.hypot(s - o.pos[0], r - o.pos[1]) < 4.1)) {
        buildPalm(s, a, r, 4.1 + De() * 2.8, t);
      }
    }

    for (let e = 0; e < 1100; e++) {
      const t = De() * 6.28;
      const n = Math.sqrt(De()) * 28;
      const s = Math.cos(t) * n;
      const r = Math.sin(t) * n;
      const a = Pt(s, r);
      if (a < 0.4 || n < 5 || bt.some((o) => Math.hypot(s - o.pos[0], r - o.pos[1]) < 4.6)) continue;
      gt(
        "leaf",
        "leaf",
        [s, a + 0.2, r],
        [0.28 + De() * 0.32, 0.17 + De() * 0.2, 0.28 + De() * 0.32],
        [0, t, 0],
        De() > 0.4 ? 5347406 : 8826723,
      );
      if (e % 9 === 0) {
        gt("sphere", "flower", [s, a + 0.46, r], [0.1, 0.11, 0.1], [0, 0, 0], e % 2 ? 16764786 : 15301731);
      }
    }

    for (const entry of Ji.values()) {
      const mesh = new InstancedMesh(cn[entry.type], Ho[entry.mat], entry.items.length);
      entry.items.forEach((item, idx) => {
        mesh.setMatrixAt(idx, item.matrix);
        if (item.color) mesh.setColorAt(idx, item.color);
      });
      mesh.castShadow = entry.mat !== "glass" && entry.mat !== "lamp";
      mesh.receiveShadow = true;
      Ht.add(mesh);
    }
  }

  function buildWater(): void {
    const mat = new ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        shallow: { value: hi(1408117) },
        deep: { value: hi(480852) },
        sky: { value: hi(11130563) },
      },
      vertexShader: `
 varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
 `,
      fragmentShader: `
 precision highp float;varying vec3 w;uniform float time;uniform vec3 shallow,deep,sky;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec2 p=w.xz;float r=length(vec2(w.x/29.,w.z/28.));float shore=exp(-pow((r-.99)*11.,2.));
 float n=noise(p*.15+vec2(time*.035,-time*.02));float n2=noise(p*.72+vec2(n*2.,-time*.11));float n3=noise(p*1.7+vec2(n2*1.1,time*.08));
 float ripple=sin((p.y*.86+p.x*.12)+n*5.+n2*1.2+time*.60);
 float shimmer=pow(max(0.,ripple),19.)*smoothstep(.25,.83,n3);
 vec3 tint=mix(deep,shallow,clamp(.15+shore*.77+n*.30,0.,1.));
 tint+=vec3(.055,.105,.09)*n2+vec3(.24,.34,.22)*shimmer*(.3+shore*.7);
 float fres=pow(1.-clamp(abs(normalize(cameraPosition-w).y),0.,1.),3.);
 tint=mix(tint,sky,fres*.42);
 tint+=vec3(.21,.27,.19)*shore*smoothstep(.59,.83,n2)*(.4+.6*n3);
 gl_FragColor=vec4(tint,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`.replace(";#include", ";\n#include"),
    });
    Li = new Mesh(new PlaneGeometry(400, 400), mat);
    Li.rotation.x = -Math.PI / 2;
    Li.position.y = 0.07;
    Ht.add(Li);
  }

  function buildBirds(): void {
    const wing = new BufferGeometry();
    wing.setAttribute("position", new Float32BufferAttribute([0, 0, 0, 0.78, 0.05, 0.16, 0.32, 0, -0.52], 3));
    wing.computeVertexNormals();
    const wingMat = new MeshStandardMaterial({ color: 16772054, side: DoubleSide, roughness: 0.9 });
    for (let t = 0; t < 8; t++) {
      const grp = new Group();
      const left = new Mesh(wing, wingMat);
      const right = new Mesh(wing, wingMat);
      left.scale.x = -1;
      grp.add(left, right);
      Vt(cn.sphere, new MeshStandardMaterial({ color: 10794400, roughness: 0.8 }), [0, 0, 0], [0.1, 0.1, 0.32], grp);
      grp.position.set(-15 + t * 2, 11 + Math.sin(t) * 1.2, -10 - t * 0.9);
      Ht.add(grp);
      Gu.push({ g: grp, left, right, i: t });
    }
  }

  function buildResidents(): void {
    for (let t = 0; t < bt.length; t++) {
      const n = bt[t];
      const s = n.pos[0];
      const r = n.pos[1] + (t === 4 ? 5.9 : 4.4);
      const a = Pt(s, r) + 1;
      const o = new Group();
      Ht.add(o);
      o.position.set(s, a, r);
      o.scale.setScalar(1.27);
      const l = hi(parseInt(n.color.slice(1), 16));
      const c = new MeshPhysicalMaterial({
        color: l,
        metalness: 0.1,
        roughness: 0.24,
        clearcoat: 1,
        emissive: l.clone().multiplyScalar(0.34),
      });
      const h: [number, number, number] = t === 2 ? [0.67, 0.46, 0.52] : [0.55, 0.67, 0.53];
      Vt(cn.sphere, c, [0, 0, 0], h, o);
      const p = new MeshStandardMaterial({ color: 1587769, roughness: 0.4 });
      for (const d of [-1, 1]) {
        Vt(cn.sphere, p, [d * 0.21, 0.11, 0.46], [0.075, 0.1, 0.055], o);
        Vt(cn.sphere, new MeshBasicMaterial({ color: 16777215 }), [d * 0.21 + 0.022, 0.14, 0.51], [0.021, 0.026, 0.015], o);
        if (t === 2) {
          for (let g = 0; g < 3; g++) {
            const x = Vt(cn.sphere, c, [d * (0.56 + g * 0.06), 0.12 + g * 0.18, 0], [0.21, 0.1, 0.1], o);
            x.rotation.z = d * 0.42;
          }
        } else if (t === 3) {
          const x = Vt(cn.leaf, c, [d * 0.37, 0.66, 0], [0.36, 0.11, 0.18], o);
          x.rotation.z = d * 0.65;
        } else if (t === 4) {
          const x = Vt(cn.tri, c, [d * 0.36, 0.53, 0], [0.23, 0.43, 0.23], o);
          x.rotation.z = -d * 0.23;
        } else {
          Vt(cn.sphere, c, [d * 0.59, -0.1, 0], [0.17, 0.25, 0.15], o);
        }
      }
      if (t === 1) {
        const halo = Vt(new TorusGeometry(0.85, 0.065, 7, 40), new MeshBasicMaterial({ color: l }), [0, 0, 0.02], [1, 1, 1], o);
        halo.rotation.x = 0.25;
      }
      if (t === 0) Vt(cn.tri, c, [0, 0.65, -0.02], [0.24, 0.55, 0.24], o);
      const u = new Mesh(
        new RingGeometry(0.72, 0.8, 36),
        new MeshBasicMaterial({ color: l, side: DoubleSide, transparent: true, opacity: 0.68 }),
      );
      u.rotation.x = -Math.PI / 2;
      u.position.set(s, Pt(s, r) + 0.13, r);
      Ht.add(u);
      Go.push({ g: o, y: a, phase: t * 1.4 });
    }

    const dustPos = new Float32Array(630);
    for (let t = 0; t < 210; t++) {
      const n = De() * 6.28;
      const s = De() * 24;
      dustPos[t * 3] = Math.cos(n) * s;
      dustPos[t * 3 + 1] = 3 + De() * 7;
      dustPos[t * 3 + 2] = Math.sin(n) * s;
    }
    const dustGeo = new BufferGeometry();
    dustGeo.setAttribute("position", new BufferAttribute(dustPos, 3));
    ko = new Points(
      dustGeo,
      new PointsMaterial({ size: 0.1, color: 15204283, transparent: true, opacity: 0.57, depthWrite: false }),
    );
    Ht.add(ko);
  }

  function Hu(mode: "dawn" | "day" | "night"): void {
    for (const k of ["dawn", "day", "night"] as const) {
      Te(k)?.setAttribute("aria-pressed", String(k === mode));
    }
    if (!Ct) return;
    const e = xc[mode];
    zo?.theme(mode);
    (Ht.background as Color).set(e.sky);
    (Ht.fog as FogExp2).color.set(e.fog);
    Dn.color.set(e.light);
    Dn.intensity = e.sun;
    const sunPos = { day: [-31, 57, 17], dawn: [-49, 22, -33], night: [-18, 39, -34] }[mode] as [
      number,
      number,
      number,
    ];
    Dn.position.set(...sunPos);
    Ct.shadowMap.needsUpdate = true;
    Ir.color.set(e.hemi);
    Ir.groundColor.set(e.ground);
    Ir.intensity = e.ambient;
    Li.material.uniforms.shallow.value.set(e.water);
    Li.material.uniforms.deep.value.set(e.deep);
    Li.material.uniforms.sky.value.set(e.sky);
    ko.material.opacity = mode === "night" ? 0.9 : 0.38;
    Un = true;
  }

  function Dr(): void {
    if (!Ct) return;
    const i = $t.clientWidth;
    const e = $t.clientHeight;
    if (!i || !e) return;
    const t = Lr === 1 ? 1 : Lr === 2 ? 1.65 : matchMedia("(max-width:760px)").matches ? 1 : 1.45;
    Ct.setPixelRatio(Math.min(devicePixelRatio, t));
    Ct.setSize(i, e, false);
    St.aspect = i / e;
    St.fov = ut && Et >= 0 ? (i < 760 ? 54 : 47) : 41;
    if (Ps) {
      St.clearViewOffset();
    } else if (i > 760) {
      St.setViewOffset(i, e, Et >= 0 && ut ? -i * 0.145 : -i * 0.105, 0, i, e);
    } else {
      St.setViewOffset(i, e, 0, Et >= 0 ? e * 0.15 : -e * 0.16, i, e);
    }
    St.updateProjectionMatrix();
    Un = true;
  }

  function Nr(i: number): void {
    if (i < 0) {
      Is = Wt(0, 2, 0);
      yn = matchMedia("(max-width:760px)").matches ? 116 : 70;
      hn = 0.45;
      vn = 0.59;
    } else if (ut) {
      const e = bt[i];
      const t = e.pos[0];
      const n = e.pos[1];
      const s = Math.hypot(t, n);
      Is = Wt(t, Pt(t, n) + (i === 4 ? 3.3 : i === 3 ? 3.5 : 2.4), n);
      yn = Math.min(15, Math.max(10, s - 3.8)) * (matchMedia("(max-width:760px)").matches ? 1.08 : 1);
      hn = Math.atan2(-t, -n);
      vn = i === 4 ? 0.21 : 0.13;
    } else {
      const e = bt[i];
      Is = Wt(e.pos[0], Pt(...e.pos) + 1.5, e.pos[1]);
      yn = matchMedia("(max-width:760px)").matches ? 37 : 25;
      hn = 0.45;
      vn = 0.46;
    }
    hn = Jn + Math.atan2(Math.sin(hn - Jn), Math.cos(hn - Jn));
    if (Ct) Dr();
    Un = true;
  }

  function toggleWalk(): void {
    ut = !ut;
    Te("walk")!.setAttribute("aria-pressed", String(ut));
    Te("walk")!.textContent = "Vista a pie";
    Te("instructions")!.textContent = ut
      ? "Encuadres a pie · selecciona un refugio"
      : "Arrastra para orbitar · rueda para acercar";
    if (Et < 0 && ut) Kn(0);
    else Nr(Et);
    Kt();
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
    if (Ct) {
      Dr();
      Nr(Et);
      Kt();
    }
  }

  function updatePins(): void {
    const w = $t.clientWidth;
    const h = $t.clientHeight;
    for (let t = 0; t < bt.length; t++) {
      const n = bt[t];
      const s = (
        Et === t
          ? Go[t].g.position.clone().add(Wt(0, 1.3, 0))
          : Wt(n.pos[0], Pt(...n.pos) + (t === 4 ? 8.8 : t === 3 ? 8.5 : 5.5), n.pos[1])
      ).project(St);
      Bo[t].style.left = `${((s.x + 1) * w) / 2}px`;
      Bo[t].style.top = `${((1 - s.y) * h) / 2}px`;
      Bo[t].hidden =
        s.z < 0 ||
        s.z > 1 ||
        Math.abs(s.x) > 0.93 ||
        Math.abs(s.y) > 0.93 ||
        (Et >= 0 && Et !== t) ||
        (w < 760 && Et < 0);
    }
  }

  const $i = Te("refuge") as HTMLDialogElement;
  let Bu = 0;
  let Nn = 0;

  function Kt(): void {
    if (!Nn && Pr && !document.hidden && Ct && !$i.open) {
      Nn = requestAnimationFrame(renderFrame);
    }
  }

  function renderFrame(now: number): void {
    Nn = 0;
    if (!Pr || document.hidden || !Ct || $i.open) return;
    const e = Math.min(0.05, (now - Bu) / 1000 || 0.016);
    Bu = now;
    const t = Mn ? 1 : 1 - Math.exp(-e * 5);
    const n = Math.abs(Ci - yn) + Math.abs(Jn - hn) + Math.abs(Ri - vn) + Cr.distanceTo(Is);
    if (n > 0.003) {
      Jn += (hn - Jn) * t;
      Ri += (vn - Ri) * t;
      Ci += (yn - Ci) * t;
      Cr.lerp(Is, t);
      Un = true;
    }
    if (!Mn) {
      if (Ps && Et < 0 && !Ii) hn += e * 0.045;
      Li.material.uniforms.time.value += e;
      Go.forEach(({ g: s, y: r, phase: a }) => {
        s.position.y = r + 0.14 * Math.sin(now * 0.0014 + a);
        s.rotation.y = Math.atan2(St.position.x - s.position.x, St.position.z - s.position.z);
      });
      ko.rotation.y += e * 0.018;
      Gu.forEach(({ g: s, left: r, right: a, i: o }) => {
        const l = now * 17e-5 + o * 0.15;
        s.position.set(Math.cos(l) * 35, 11 + Math.sin(l * 2 + o) * 1.5, Math.sin(l) * 29);
        s.rotation.y = -l;
        r.rotation.z = 0.53 * Math.sin(now * 0.005 + o);
        a.rotation.z = -r.rotation.z;
      });
      Un = true;
    }
    if (Un) {
      St.position
        .copy(Cr)
        .add(Wt(Ci * Math.cos(Ri) * Math.sin(Jn), Ci * Math.sin(Ri), Ci * Math.cos(Ri) * Math.cos(Jn)));
      if (ut && Et >= 0) {
        St.position.y = Math.max(St.position.y, Pt(St.position.x, St.position.z) + 1.65);
      }
      St.lookAt(Cr);
      if (zo) zo.position.copy(St.position);
      Go.forEach(({ g: s }) => {
        s.rotation.y = Math.atan2(St.position.x - s.position.x, St.position.z - s.position.z);
      });
      Ct.render(Ht, St);
      updatePins();
      Un = false;
    }
    if (!Mn || n > 0.003) Kt();
  }

  function startScene(): void {
    try {
      Ct = new WebGLRenderer({ canvas: $t, antialias: true, powerPreference: "low-power", alpha: false });
      Ct.outputColorSpace = SRGBColorSpace;
      Ct.toneMapping = ACESFilmicToneMapping;
      Ct.toneMappingExposure = 1.06;
      Ht = new Scene();
      Ht.background = hi(xc.day.sky);
      Ht.fog = new FogExp2(xc.day.fog, 0.0082);
      zo = createSkyDome(Ht);
      _c = applyProceduralTextures(Ho);
      St = new PerspectiveCamera(41, 1, 0.2, 400);
      Ir = new HemisphereLight(14745584, 4681048, 1.5);
      Ht.add(Ir);
      Dn = new DirectionalLight(16772561, 2.45);
      Dn.position.set(-31, 57, 17);
      Dn.castShadow = true;
      Dn.shadow.mapSize.set(1536, 1536);
      Object.assign(Dn.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 125 });
      Dn.shadow.normalBias = 0.085;
      Dn.shadow.bias = -2e-4;
      Ht.add(Dn);
      Ct.shadowMap.enabled = !matchMedia("(max-width:760px)").matches;
      Ct.shadowMap.autoUpdate = false;
      Ct.shadowMap.needsUpdate = true;
      Ct.shadowMap.type = PCFShadowMap;
      populateWorld();
      buildWater();
      buildResidents();
      buildBirds();
      Hu("day");
      Nr(-1);
      Dr();
      Cr.copy(Is);
      Ci = yn;
      Jn = hn;
      Ri = vn;
      new ResizeObserver(() => {
        Dr();
        if (Et < 0) Nr(-1);
        Kt();
      }).observe(Vo);
      new IntersectionObserver((entries) => {
        Pr = Boolean(entries[0]?.isIntersecting);
        if (Pr) {
          Un = true;
          Kt();
        } else {
          cancelAnimationFrame(Nn);
          Nn = 0;
        }
      }).observe(Vo);
      $t.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        cancelAnimationFrame(Nn);
        Nn = 0;
        Pr = false;
        $t.style.visibility = "hidden";
        gc.textContent = "Vista ilustrada · render 3D no disponible";
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          cancelAnimationFrame(Nn);
          Nn = 0;
        } else {
          Un = true;
          Kt();
        }
      });
      gc.textContent = `3D en tiempo real · ${bt.length} refugios`;
      Kt();
    } catch (err) {
      console.warn("Origins: vista alternativa", err);
      Ct = null;
      $t.style.visibility = "hidden";
      gc.textContent = "Vista ilustrada · WebGL no disponible";
    }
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
    Nr(i);
    Kt();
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
      Kt();
    };
  }
  Te("motion")!.onclick = () => {
    Mn = !Mn;
    Te("motion")!.setAttribute("aria-pressed", String(Mn));
    Te("motion")!.textContent = Mn ? "Reanudar" : "Pausar";
    Kt();
  };
  k0.addEventListener("change", (i) => {
    if (i.matches && !Mn) Te("motion")!.click();
  });
  Te("quality")!.onclick = () => {
    Lr = (Lr + 1) % 3;
    Te("quality")!.textContent = ["Calidad automática", "Calidad ligera", "Calidad alta"][Lr]!;
    Dr();
    Kt();
  };

  let Ii: { x: number; y: number } | null = null;
  $t.addEventListener("pointerdown", (i) => {
    if (i.pointerType === "touch" && i.isPrimary === false) return;
    Ii = { x: i.clientX, y: i.clientY };
    $t.setPointerCapture(i.pointerId);
  });
  $t.addEventListener("pointermove", (i) => {
    if (!Ii) return;
    hn -= (i.clientX - Ii.x) * 0.006;
    vn = Pi(vn + (i.clientY - Ii.y) * 0.005, ut ? 0.08 : 0.2, ut ? 0.45 : 1.3);
    Ii.x = i.clientX;
    Ii.y = i.clientY;
    Un = true;
    Kt();
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    $t.addEventListener(type, () => {
      Ii = null;
    });
  }
  $t.addEventListener(
    "wheel",
    (i) => {
      if (!$t.matches(":focus") && !i.ctrlKey) return;
      i.preventDefault();
      yn = Pi(yn + i.deltaY * 0.06, ut ? 8 : 15, ut ? 25 : 125);
      Kt();
    },
    { passive: false },
  );
  $t.addEventListener("keydown", (i) => {
    let handled = true;
    switch (i.key) {
      case "ArrowLeft":
        hn -= 0.14;
        break;
      case "ArrowRight":
        hn += 0.14;
        break;
      case "ArrowUp":
        vn = Pi(vn + 0.08, ut ? 0.08 : 0.2, ut ? 0.45 : 1.3);
        break;
      case "ArrowDown":
        vn = Pi(vn - 0.08, ut ? 0.08 : 0.2, ut ? 0.45 : 1.3);
        break;
      case "+":
      case "=":
        yn = Pi(yn - 5, ut ? 8 : 15, ut ? 25 : 125);
        break;
      case "-":
        yn = Pi(yn + 5, ut ? 8 : 15, ut ? 25 : 125);
        break;
      default:
        handled = false;
    }
    if (handled) {
      i.preventDefault();
      Kt();
    }
  });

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
    cancelAnimationFrame(Nn);
    Nn = 0;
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
    Un = true;
    Kt();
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

  let ku = false;
  function Wu(): void {
    Te("village")!.hidden = false;
    if (!ku) {
      ku = true;
      startScene();
    }
  }

  const o_ = Lc(Wu);
}
