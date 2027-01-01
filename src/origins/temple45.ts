import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DodecahedronGeometry,
  DoubleSide,
  Float32BufferAttribute,
  FogExp2,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NoColorSpace,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";
import type { TempleController } from "./portfolio-loader.ts";

type PbrChannel = "albedo" | "normal" | "roughness" | "ao";
type TextureTier = 512 | 1024;

interface V45MetricsPayload {
  project?: string;
  gpu_name?: string;
  seed?: number;
  benchmark_2048?: {
    gpu_median_ms?: number;
    cpu_median_ms?: number;
    speedup_x?: number;
  };
  webp_totals_bytes?: {
    pack_1024?: number;
    pack_512?: number;
  };
}

let initialized = false;
let engine: WebGLRenderer | null = null;
let scene: Scene | null = null;
let camera: PerspectiveCamera | null = null;
let observer: ResizeObserver | null = null;
let show = false;
let frame = 0;
let distance = 43;
let az = 0.6;
let el = 0.46;
let lookY = 3.8;
let drag: [number, number, number] | null = null;
let activeTier: TextureTier = 1024;
const loadedMaps = new Set<PbrChannel>();
const fallbackMaps = new Set<PbrChannel>();
let metricsLoaded = false;

function selectTextureTier(maxTextureSize: number): TextureTier {
  const params = new URLSearchParams(window.location.search);
  const texParam = params.get("tex");
  if (texParam === "1024") return 1024;
  if (texParam === "512") return 512;

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (
    nav.connection?.saveData === true ||
    (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) ||
    window.innerWidth < 701 ||
    maxTextureSize < 2048
  ) {
    return 512;
  }
  return 1024;
}

function loadMetricsTelemetry(): void {
  if (metricsLoaded) return;
  metricsLoaded = true;
  const summaryEl = document.getElementById("v45-metrics-summary");
  if (!summaryEl) return;
  fetch("./showcase/metrics_v45_pbr.json")
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as V45MetricsPayload;
    })
    .then((data) => {
      const kb1024 = data.webp_totals_bytes?.pack_1024
        ? `${(data.webp_totals_bytes.pack_1024 / 1024).toFixed(0)} KB`
        : "1087 KB";
      const kb512 = data.webp_totals_bytes?.pack_512
        ? `${(data.webp_totals_bytes.pack_512 / 1024).toFixed(0)} KB`
        : "297 KB";
      const gpuMs = data.benchmark_2048?.gpu_median_ms ?? 70.76;
      const speedup = data.benchmark_2048?.speedup_x ?? 45.67;
      const gpu = data.gpu_name ?? "Tesla T4";
      summaryEl.textContent = `Pack activo: ${activeTier}² WebP (${kb1024} pack 1024² · ${kb512} fallback 512²). Síntesis procedural 2048² en ${gpu}: ${gpuMs} ms (${speedup}× vs CPU).`;
    })
    .catch(() => {
      metricsLoaded = false;
      summaryEl.textContent = `Pack activo: ${activeTier}² WebP (1024² primario con fallback automático 512²).`;
    });
}

function build(
  dialog: HTMLDialogElement,
  view: HTMLElement,
  status: HTMLElement,
): void {
  let seed = 43;
  const rnd = (): number =>
    ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const material = (color: number, roughness = 0.9) =>
    new MeshStandardMaterial({ color, roughness });

  const tmp = new Object3D();
  const stones: [number, number, number, number, number, number, number, number][] = [];
  const leaves: [number, number, number, number, number, number, number, number][] = [];
  const trunks: [number, number, number, number, number, number, number, number][] = [];

  const stone = new MeshStandardMaterial({
    color: 0xf5f5ee,
    roughness: 1.0,
    normalScale: new Vector2(0.75, 0.75),
    aoMapIntensity: 0.65,
  });
  const mortar = material(0x394a3b);
  const dark = material(0x172e27);
  const earth = material(0x2b5944);

  const block = (
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    rotation = 0,
    c = 1,
  ) => stones.push([x, y, z, sx, sy, sz, rotation, c]);

  function box(
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    m: MeshStandardMaterial,
  ) {
    const ob = new Mesh(new BoxGeometry(sx, sy, sz), m);
    ob.position.set(x, y, z);
    ob.castShadow = true;
    ob.receiveShadow = true;
    scene!.add(ob);
    return ob;
  }

  function batch(
    shape: BufferGeometry,
    mat: MeshStandardMaterial,
    values: [number, number, number, number, number, number, number, number][],
    cast = true,
  ) {
    const ob = new InstancedMesh(shape, mat, values.length);
    for (let i = 0; i < values.length; i++) {
      const [x, y, z, a, b, c, angle, col] = values[i];
      tmp.position.set(x, y, z);
      tmp.rotation.set(0, angle, 0);
      tmp.scale.set(a, b, c);
      tmp.updateMatrix();
      ob.setMatrixAt(i, tmp.matrix);
      ob.setColorAt(i, new Color(col, col, col));
    }
    ob.castShadow = cast;
    ob.receiveShadow = true;
    scene!.add(ob);
    return ob;
  }

  function architecture(): void {
    for (let l = 0; l < 9; l++) {
      const side = 17.2 - l * 1.52;
      const h = 0.82;
      const y = 0.4 + l * h;
      box(0, y + h / 2, 0, side - 0.12, h, side - 0.12, mortar);
      const count = Math.round(side / 1.05);
      const u = side / count;
      for (let row = 0; row < 2; row++) {
        for (let k = 0; k < count; k++) {
          const q = -side / 2 + u * (k + 0.5);
          const v = y + ((row + 0.5) * h) / 2;
          for (const sign of [-1, 1]) {
            block(q, v, (sign * side) / 2, u * 0.96, h * 0.46, 0.27, 0, 0.79 + rnd() * 0.31);
            block((sign * side) / 2, v, q, 0.27, h * 0.46, u * 0.96, 0, 0.79 + rnd() * 0.31);
          }
        }
      }
      block(0, y + h - 0.04, 0, side + 0.28, 0.14, side + 0.28, 0, 0.96);
    }
    for (let i = 0; i < 36; i++) {
      const h = 0.205 * (i + 1);
      const z = 9.8 - i * 0.227;
      block(0, 0.4 + h / 2, z, 3.1, h, 0.245, 0, 0.98);
    }
    for (let k = 0; k < 9; k++) {
      const z = 9.6 - k * 0.91;
      const h = 0.8 * (k + 1);
      for (const side of [-1, 1]) {
        block(side * 1.82, 0.4 + h / 2, z, 0.37, h, 0.94, 0, 0.88);
      }
    }
    const y = 7.78;
    block(0, y + 0.12, 0, 4.62, 0.24, 4.5, 0, 0.98);
    for (let r = 0; r < 5; r++) {
      const yy = y + 0.25 + (r + 0.5) * 0.41;
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          block(sign * 2.03, yy, -1.6 + j * 1.03, 0.42, 0.39, 0.99, 0, 0.93);
        }
        for (let j = 0; j < 2; j++) {
          block(sign * (1.65 + j * 0.52), yy, 2.0, 0.51, 0.39, 0.45, 0, 0.9);
        }
      }
      for (let j = 0; j < 9; j++) {
        block(-1.98 + j * 0.5, yy, -2.0, 0.49, 0.39, 0.43, 0, 0.86);
      }
    }
    box(0, 9.03, 1.76, 2.4, 2.0, 0.08, dark);
    for (const x of [-0.94, 0.94]) {
      block(x, y + 1.23, 2.08, 0.37, 1.98, 0.42, 0, 0.96);
    }
    for (let i = 0; i < 3; i++) {
      block(0, 10.1 + i * 0.17, 0, 4.8 + i * 0.15, 0.17, 4.65 + i * 0.15, 0, 0.94);
    }
    block(0, 10.66, 0, 4.32, 0.4, 4.3, 0, 0.91);
    batch(new BoxGeometry(1, 1, 1), stone, stones);
  }

  function forest(): void {
    for (let i = 0; i < 58; i++) {
      const a = i * 2.399963;
      const r = 14 + rnd() * 18;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (z > 10 && Math.abs(x) < 5) continue;
      const h = (z > 10 ? 2.1 : 4.3) + rnd() * (z > 10 ? 2 : 5.3);
      if (z > 13 && x > 0 && x < 13) continue;
      trunks.push([x, h / 2, z, 0.16 + rnd() * 0.2, h, 0.16 + rnd() * 0.2, rnd() * 6, 0.7 + rnd() * 0.35]);
      for (let j = 0; j < 15; j++) {
        const p = j * 2.4;
        const rr = 0.2 + rnd() * 2.1;
        leaves.push([
          x + Math.cos(p) * rr,
          h + 0.3 + rnd() * 1.5,
          z + Math.sin(p) * rr,
          0.6 + rnd() * 1.2,
          0.48 + rnd() * 0.85,
          0.65 + rnd() * 1.25,
          p,
          0.52 + rnd() * 0.68,
        ]);
      }
    }
    batch(new CylinderGeometry(0.7, 1, 1, 7), material(0x51664b), trunks);
    batch(new IcosahedronGeometry(1, 1), material(0x286d4c, 0.93), leaves);

    const verts: number[] = [];
    const inds: number[] = [];
    for (let j = 0; j <= 12; j++) {
      const u = j / 12;
      const ww = Math.sin(Math.PI * u) * 0.31;
      const x = u * 2.8;
      const yy = 0.7 * Math.sin(u * Math.PI) - 0.22 * u;
      verts.push(x, yy - ww * 0.25, -ww, x, yy, 0, x, yy - ww * 0.25, ww);
      if (j < 12) {
        const k = j * 3;
        inds.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5);
      }
    }
    const leafGeo = new BufferGeometry();
    leafGeo.setAttribute("position", new Float32BufferAttribute(verts, 3));
    leafGeo.setIndex(inds);
    leafGeo.computeVertexNormals();

    const foliage: [number, number, number, number, number, number, number, number][] = [];
    const palms: [number, number, number, number, number, number, number, number][] = [];
    for (let i = 0; i < 140; i++) {
      const x = (rnd() - 0.5) * 53;
      const z = (rnd() - 0.5) * 52;
      if ((Math.abs(x) < 10 && Math.abs(z) < 10) || (Math.abs(x) < 3.5 && z > 8) || (z > 10 && x > 0 && x < 13)) {
        continue;
      }
      const tall = i % 9 === 0;
      const h = tall ? 3.9 + rnd() * 2.7 : 0.18 + rnd() * 0.23;
      if (tall) palms.push([x, h / 2, z, 0.11, h, 0.11, 0, 0.81 + rnd() * 0.2]);
      const count = tall ? 10 : 7;
      for (let j = 0; j < count; j++) {
        const scale = tall ? 0.7 + rnd() * 0.45 : 0.29 + rnd() * 0.33;
        foliage.push([x, h, z, scale, scale, scale, (j * 6.283) / count + i * 0.9, 0.53 + rnd() * 0.64]);
      }
    }
    batch(new CylinderGeometry(0.8, 1, 1, 8), material(0x8b8d61), palms);
    const lm = material(0x38975b);
    lm.side = DoubleSide;
    batch(leafGeo, lm, foliage);

    const pebbles: [number, number, number, number, number, number, number, number][] = [];
    for (let i = 0; i < 125; i++) {
      const x = (rnd() - 0.5) * 51;
      const z = (rnd() - 0.5) * 51;
      if ((Math.abs(x) < 10 && Math.abs(z) < 10) || (Math.abs(x) < 2.7 && z > 7)) continue;
      pebbles.push([x, 0.1, z, 0.3 + rnd() * 0.65, 0.1 + rnd() * 0.3, 0.3 + rnd() * 0.6, rnd() * 6, 0.6 + rnd() * 0.45]);
    }
    batch(new DodecahedronGeometry(1, 0), material(0x526c50), pebbles);
  }

  scene = new Scene();
  scene.background = new Color(0x8dafac);
  scene.fog = new FogExp2(0x8dafac, 0.017);
  camera = new PerspectiveCamera(46, 1, 0.1, 160);
  engine = new WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false });
  engine.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 701 ? 1.15 : 1.6));
  engine.outputColorSpace = SRGBColorSpace;
  engine.toneMapping = ACESFilmicToneMapping;
  engine.toneMappingExposure = 1.17;
  engine.shadowMap.enabled = true;
  engine.shadowMap.type = PCFShadowMap;
  view.prepend(engine.domElement);
  engine.domElement.setAttribute("aria-hidden", "true");

  const ambient = new HemisphereLight(0xd4f1e9, 0x29482f, 1.65);
  scene.add(ambient);
  const sun = new DirectionalLight(0xffe6b3, 3.15);
  sun.position.set(-15, 29, 17);
  sun.castShadow = true;
  const shadow = sun.shadow;
  shadow.mapSize.set(innerWidth < 701 ? 768 : 1536, innerWidth < 701 ? 768 : 1536);
  Object.assign(shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 });
  shadow.bias = -0.0004;
  shadow.normalBias = 0.045;
  scene.add(sun);
  const rim = new DirectionalLight(0x9bffe4, 0.7);
  rim.position.set(10, 8, -15);
  scene.add(rim);

  activeTier = selectTextureTier(engine.capabilities.maxTextureSize);
  const loader = new TextureLoader();
  const maxAniso = Math.min(4, engine.capabilities.getMaxAnisotropy());

  const loadChannel = (
    channel: PbrChannel,
    prop: "map" | "normalMap" | "roughnessMap" | "aoMap",
    tier: TextureTier,
    allowFallback: boolean,
  ): void => {
    const url = `./textures/v45_${channel}_${tier}.webp`;
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = prop === "map" ? SRGBColorSpace : NoColorSpace;
        if (prop === "aoMap") {
          tex.channel = 0;
        }
        tex.wrapS = tex.wrapT = RepeatWrapping;
        tex.anisotropy = maxAniso;
        stone[prop] = tex;
        stone.needsUpdate = true;
        loadedMaps.add(channel);
        draw();
      },
      undefined,
      () => {
        if (allowFallback && tier === 1024) {
          fallbackMaps.add(channel);
          loadChannel(channel, prop, 512, false);
        }
      },
    );
  };

  loadChannel("albedo", "map", activeTier, true);
  loadChannel("normal", "normalMap", activeTier, true);
  loadChannel("roughness", "roughnessMap", activeTier, true);
  loadChannel("ao", "aoMap", activeTier, true);

  box(0, -0.45, 0, 180, 0.9, 180, earth);
  box(0, 0.01, 15, 4.5, 0.07, 21, material(0x878c73));
  architecture();
  forest();

  const pond = new Mesh(
    new CircleGeometry(7.2, 64),
    new MeshPhysicalMaterial({ color: 0x08666a, metalness: 0.48, roughness: 0.22, clearcoat: 1 }),
  );
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(-11.4, 0.045, 13);
  pond.scale.set(1, 0.66, 1);
  scene.add(pond);

  for (let i = 0; i < 9; i++) {
    const ring = new Mesh(
      new RingGeometry(0.6 + i * 0.63, 0.62 + i * 0.63, 64),
      new MeshBasicMaterial({ color: 0x7cd7bc, transparent: true, opacity: 0.13 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(-11.4, 0.055, 13);
    ring.scale.set(1, 0.65, 1);
    scene.add(ring);
  }

  status.textContent = "Arrastra para girar. Usa los botones para cambiar de vista.";
  observer = new ResizeObserver(() => {
    if (show) draw();
  });
  observer.observe(view);
  dialog.dataset.pbrTier = String(activeTier);
  draw();
}

function draw(): void {
  const view = document.getElementById("world43");
  if (!engine || !scene || !camera || !show || !view) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    if (!engine || !scene || !camera || !show) return;
    const w = view.clientWidth;
    const h = view.clientHeight;
    if (!w || !h) return;
    engine.setSize(w, h, false);
    camera.aspect = w / h;
    const d = distance * Math.max(1, 0.96 / camera.aspect);
    camera.position.set(
      Math.sin(az) * Math.cos(el) * d,
      lookY + Math.sin(el) * d,
      Math.cos(az) * Math.cos(el) * d,
    );
    camera.lookAt(0, lookY, 0);
    camera.updateProjectionMatrix();
    window.__TEMPLE_RENDER_COUNT__ = (window.__TEMPLE_RENDER_COUNT__ || 0) + 1;
    engine.render(scene, camera);
  });
}

function change(kind: string): void {
  if (kind === "overview") {
    distance = 43;
    az = 0.63;
    el = 0.46;
    lookY = 4;
  }
  if (kind === "stairs") {
    distance = 23;
    az = 0.04;
    el = 0.14;
    lookY = 4.6;
  }
  if (kind === "sanctuary") {
    distance = 19;
    az = -0.7;
    el = 0.57;
    lookY = 8.4;
  }
  if (kind === "left") az -= 0.24;
  if (kind === "right") az += 0.24;
  if (kind === "in") distance = Math.max(12, distance - 3);
  if (kind === "out") distance = Math.min(58, distance + 3);
  if (kind === "up") el = Math.min(1.25, el + 0.13);
  if (kind === "down") el = Math.max(0.07, el - 0.13);
  draw();
}

export function initTemple45(): void {
  if (initialized) return;
  const dialog = document.getElementById("temple43") as HTMLDialogElement | null;
  const view = document.getElementById("world43");
  const status = document.getElementById("worldstatus43");
  const closeBtn = document.getElementById("close43");
  const openBtn = document.getElementById("open43");
  if (!dialog || !view || !status || !closeBtn || !openBtn) return;

  initialized = true;

  dialog.querySelectorAll<HTMLButtonElement>("[data-view43]").forEach((b) => {
    b.onclick = () => {
      if (b.dataset.view43) change(b.dataset.view43);
    };
  });

  closeBtn.onclick = () => dialog.close();

  dialog.addEventListener("close", () => {
    show = false;
    cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    openBtn.focus();
  });

  view.addEventListener("pointerdown", (e) => {
    drag = [e.clientX, e.clientY, e.pointerId];
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener("pointermove", (e) => {
    if (!drag || drag[2] !== e.pointerId) return;
    az -= (e.clientX - drag[0]) * 0.008;
    el = Math.max(0.07, Math.min(1.25, el + (e.clientY - drag[1]) * 0.007));
    drag = [e.clientX, e.clientY, e.pointerId];
    draw();
  });
  for (const type of ["pointerup", "pointercancel"]) {
    view.addEventListener(type, () => {
      drag = null;
    });
  }
  view.addEventListener("keydown", (e) => {
    const k = ({
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
      "+": "in",
      "=": "in",
      "-": "out",
    } as Record<string, string | undefined>)[e.key];
    if (k) {
      e.preventDefault();
      change(k);
    }
  });

  const ctrl: TempleController = {
    setOrbit: (a: number, e: number, d?: number) => {
      az = a;
      el = e;
      if (d !== undefined) distance = d;
      draw();
    },
    getState: () => ({
      az,
      el,
      distance,
      renders: window.__TEMPLE_RENDER_COUNT__ || 0,
      tier: activeTier,
      loadedMaps: [...loadedMaps],
      fallbackMaps: [...fallbackMaps],
    }),
  };
  window.__TEMPLE45_CTRL__ = ctrl;
  window.__TEMPLE44_CTRL__ = ctrl;
}

export function openTemple45(): void {
  initTemple45();
  const dialog = document.getElementById("temple43") as HTMLDialogElement | null;
  const view = document.getElementById("world43");
  const status = document.getElementById("worldstatus43");
  if (!dialog || !view || !status) return;

  if (!dialog.open) {
    dialog.showModal();
  }
  show = true;
  try {
    if (!engine) {
      build(dialog, view, status);
    } else {
      observer?.observe(view);
      draw();
    }
  } catch {
    status.textContent =
      "Este dispositivo no inició WebGL. Puedes ver el paisaje de la portada y los proyectos.";
    view.classList.add("fallback43");
    const chosen = document.querySelector<HTMLElement>(".plate.chosen");
    if (chosen) {
      view.style.backgroundImage = getComputedStyle(chosen).backgroundImage;
    }
    view.style.backgroundSize = "cover";
    view.style.backgroundPosition = "center";
    dialog
      .querySelectorAll<HTMLButtonElement>("[data-view43]")
      .forEach((btn) => {
        btn.disabled = true;
      });
  }
  loadMetricsTelemetry();
}
