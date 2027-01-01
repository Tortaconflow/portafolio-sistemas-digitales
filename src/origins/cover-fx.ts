function initCinemaJourney(): void {
  const cover = document.getElementById("cover");
  const btn = document.getElementById("cinema-toggle");
  const meter = document.getElementById("cinema-meter");
  const cap = document.getElementById("cinema-caption");
  const motion = document.getElementById("motion");
  if (!cover || !btn || !meter || !cap || !motion) return;

  const shots = Array.from(
    cover.querySelectorAll<HTMLButtonElement>(".shots button"),
  );
  const phrases = [
    "Toda creación comienza en la raíz.",
    "El agua nos enseña a cambiar sin dejar de ser.",
    "El futuro también puede crecer desde el sur.",
  ];
  let active = false;
  let start = 0;
  let frame = 0;
  let index = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function select(i: number): void {
    index = i;
    shots[i]?.click();
    cap!.textContent = phrases[i] ?? "";
    start = performance.now();
  }

  function stop(): void {
    const opening = cover!.querySelector<HTMLElement>(".opening");
    if (opening) opening.inert = false;
    cap!.setAttribute("aria-hidden", "true");
    active = false;
    cancelAnimationFrame(frame);
    cover!.classList.remove("cinematic");
    btn!.setAttribute("aria-pressed", "false");
    btn!.textContent = "Iniciar viaje";
    meter!.hidden = true;
  }

  function tick(t: number): void {
    if (!active) return;
    let elapsed = t - start;
    if (elapsed >= 18000) {
      select((index + 1) % 3);
      elapsed = 0;
    }
    const bar = meter!.firstElementChild as HTMLElement | null;
    if (bar) {
      bar.style.width = `${Math.min(100, elapsed / 180)}%`;
    }
    frame = requestAnimationFrame(tick);
  }

  btn.addEventListener("click", () => {
    if (active) {
      stop();
      return;
    }
    active = true;
    const opening = cover.querySelector<HTMLElement>(".opening");
    if (opening) opening.inert = true;
    cap.setAttribute("aria-hidden", "false");
    cover.classList.add("cinematic");
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "Terminar viaje";
    meter.hidden =
      reduced.matches || motion.getAttribute("aria-pressed") === "true";
    select(
      Math.max(
        0,
        shots.findIndex((x) => x.getAttribute("aria-pressed") === "true"),
      ),
    );
    if (!meter.hidden) frame = requestAnimationFrame(tick);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && active) stop();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  motion.addEventListener("click", stop);
  shots.forEach((x, i) =>
    x.addEventListener("click", () => {
      if (active) {
        index = i;
        cap.textContent = phrases[i] ?? "";
        start = performance.now();
      }
    }),
  );
  new IntersectionObserver(
    (entries) => {
      if (!entries[0]?.isIntersecting && active) stop();
    },
    { threshold: 0.1 },
  ).observe(cover);
}

function initBioAtmosphere(): void {
  const c = document.querySelector<HTMLCanvasElement>("#bio-atmosphere");
  const b = document.querySelector<HTMLButtonElement>("#bio-toggle");
  const cover = document.querySelector<HTMLElement>("#cover");
  const motion = document.querySelector<HTMLElement>("#motion");
  const cinema = document.querySelector<HTMLElement>("#cinema");
  if (!c || !b || !cover || !motion || !cinema) return;

  const ctx = c.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let active = true;
  let visible = true;
  let raf = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let seed = 29;
  const rand = (): number =>
    ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const pts: [number, number, number, number][] = Array.from(
    { length: 110 },
    () => [rand(), rand(), rand(), rand()],
  );

  function resize(): void {
    w = c!.width = Math.min(1600, cover!.clientWidth);
    h = c!.height = Math.min(1000, cover!.clientHeight);
  }
  new ResizeObserver(resize).observe(cover);
  resize();

  const sprites = ["255,213,104", "64,255,226", "144,216,255"].map((rgb) => {
    const a = document.createElement("canvas");
    a.width = a.height = 64;
    const g = a.getContext("2d")!;
    const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, "white");
    f.addColorStop(0.1, `rgb(${rgb})`);
    f.addColorStop(0.34, `rgba(${rgb},.33)`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(0, 0, 64, 64);
    return a;
  });

  const bursts: [number, number, number, number][] = [];
  cinema.append(b);
  let last = -100;
  let prev = -500;
  let sceneIndex = 0;
  const plates = Array.from(cover.querySelectorAll<HTMLElement>(".plate"));
  const detect = (): void => {
    sceneIndex = Math.max(
      0,
      plates.findIndex((el) => el.classList.contains("chosen")),
    );
    bursts.length = 0;
  };
  const watcher = new MutationObserver(detect);
  plates.forEach((el) => watcher.observe(el, { attributeFilter: ["class"] }));
  detect();

  const ripple = document.createElement("canvas");
  ripple.width = 128;
  ripple.height = 12;
  const rc = ripple.getContext("2d");
  rc?.drawImage(sprites[1], 0, 0, 128, 12);

  function wake(e: PointerEvent): void {
    const target = e.target as HTMLElement | null;
    if (
      !active ||
      reduced.matches ||
      motion!.getAttribute("aria-pressed") === "true" ||
      target?.closest("button,a,input,nav")
    ) {
      return;
    }
    const now = performance.now();
    if (e.type === "pointermove" && (e.pointerType !== "mouse" || now - prev < 160)) {
      return;
    }
    prev = now;
    const r = c!.getBoundingClientRect();
    if (!r.width || !r.height) return;
    bursts.push([
      ((e.clientX - r.left) * w) / r.width,
      ((e.clientY - r.top) * h) / r.height,
      now,
      e.type === "pointerdown" ? 1 : 0.36,
    ]);
    if (bursts.length > 7) bursts.shift();
  }

  cover.addEventListener("pointerdown", wake, { passive: true });
  cover.addEventListener("pointermove", wake, { passive: true });

  function draw(t: number): void {
    raf = 0;
    if (!active || !visible || document.hidden || reduced.matches) return;
    raf = requestAnimationFrame(draw);
    if (t - last < 40) return;
    last = t;
    const scene = sceneIndex;
    const time = t / 1000;
    ctx!.clearRect(0, 0, w, h);
    ctx!.globalCompositeOperation = "lighter";

    const glow = (x: number, y: number, r: number, a: number): void => {
      ctx!.globalAlpha = Math.min(1, a);
      ctx!.drawImage(sprites[scene] ?? sprites[0], x - r, y - r, r * 2, r * 2);
    };

    const ptCount = w < 650 ? 42 : 110;
    for (let i = 0; i < ptCount; i++) {
      const [x, y, z, q] = pts[i];
      glow(
        (((x + Math.sin(time * 0.09 + q * 6) * 0.045 + 1) % 1) * w),
        ((((y - time * (0.002 + z * 0.005)) % 1) + 1) % 1) * h,
        5 + z * 10,
        (0.18 + 0.54 * z) * (0.55 + 0.45 * Math.sin(time * (0.5 + q) + q * 30)),
      );
    }

    while (bursts.length && t - bursts[0][2] > 1800) bursts.shift();

    if (scene === 1) {
      const rCount = w < 650 ? 28 : 64;
      for (let i = 0; i < rCount; i++) {
        const [x, y, z, q] = pts[i];
        const phase = time * (0.45 + z) + q * 42;
        ctx!.globalAlpha = 0.48 * Math.pow(Math.max(0, Math.sin(phase)), 4);
        const length = 10 + z * 50;
        ctx!.drawImage(
          ripple,
          w * (x + 0.018 * Math.sin(phase * 0.7)),
          h * ((w < 650 ? 0.27 : 0.55) + y * (w < 650 ? 0.16 : 0.33)) +
            Math.sin(phase) * 3,
          length,
          2 + z * 3,
        );
      }
    }

    for (const [x, y, startTime, k] of bursts) {
      const u = Math.max(0, (t - startTime) / 1800);
      const d = (1 - (1 - u) ** 3) * k * 128;
      glow(x, y, 18 + d * 0.7, (1 - u) ** 2 * k * 0.65);
      for (let i = 0; i < 36; i++) {
        const angle = i * 2.4 + u * 0.45;
        const r = d * (0.65 + 0.35 * Math.sin(i * 43));
        glow(
          x + r * Math.cos(angle),
          y + r * Math.sin(angle) * (scene === 1 ? 0.36 : 1) - u * (scene === 1 ? 0 : 85),
          4 + (i % 9),
          (1 - u) ** 2 * k,
        );
      }
      if (scene === 1) {
        ctx!.strokeStyle = "#83ffe9";
        for (const scale of [1, 0.68]) {
          ctx!.globalAlpha = (1 - u) ** 2 * k * 0.55;
          ctx!.beginPath();
          ctx!.ellipse(x, y, d * scale, d * 0.36 * scale, 0, 0, Math.PI * 2);
          ctx!.stroke();
        }
      }
    }
    ctx!.globalAlpha = 1;
  }

  function sync(): void {
    bursts.length = 0;
    cancelAnimationFrame(raf);
    ctx!.clearRect(0, 0, w, h);
    const paused =
      motion!.getAttribute("aria-pressed") === "true" || reduced.matches;
    b!.setAttribute("aria-pressed", String(active));
    b!.textContent = active ? "Bruma viva" : "Sin bruma";
    cover!.classList.toggle("liveMist", active && visible && !document.hidden);
    for (const el of cover!.querySelectorAll(".plate")) {
      el.classList.toggle("frozen", paused);
    }
    if (active && visible && !paused && !document.hidden) {
      raf = requestAnimationFrame(draw);
    }
  }

  b.onclick = () => {
    active = !active;
    sync();
  };
  new MutationObserver(sync).observe(motion, {
    attributes: true,
    attributeFilter: ["aria-pressed"],
  });
  new IntersectionObserver((e) => {
    visible = Boolean(e[0]?.isIntersecting);
    sync();
  }).observe(cover);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  sync();
}

function initSwipeAndLabels(): void {
  const cover = document.querySelector<HTMLElement>("#cover");
  const cap = document.querySelector<HTMLElement>("#cinema-caption");
  if (!cover || !cap) return;

  const shots = Array.from(
    cover.querySelectorAll<HTMLButtonElement>(".shots button"),
  );
  for (const id of ["cinema-toggle", "bio-toggle"]) {
    const el = document.getElementById(id);
    if (!el) continue;
    const label = () => {
      el.title = el.textContent ?? "";
      el.setAttribute(
        "aria-label",
        id === "bio-toggle" ? "Bruma y destellos" : el.textContent ?? "",
      );
    };
    new MutationObserver(label).observe(el, { childList: true });
    label();
  }

  const index = () =>
    Math.max(
      0,
      shots.findIndex((el) => el.getAttribute("aria-pressed") === "true"),
    );

  function chapter(): void {
    const i = index();
    const shot = shots[i];
    if (!shot) return;
    cap!.dataset.place = `0${i + 1}  /  ${shot.textContent?.toUpperCase() ?? ""}`;
  }

  shots.forEach((el) =>
    new MutationObserver(chapter).observe(el, {
      attributes: true,
      attributeFilter: ["aria-pressed"],
    }),
  );
  chapter();

  let start: [number, number, number, number] | null = null;
  cover.addEventListener("pointerdown", (e) => {
    const target = e.target as HTMLElement | null;
    start =
      e.isPrimary &&
      e.pointerType === "touch" &&
      !target?.closest("a,button,input,nav,[role=dialog]")
        ? [e.clientX, e.clientY, e.pointerId, index()]
        : null;
  });
  cover.addEventListener("pointercancel", () => {
    start = null;
  });
  cover.addEventListener("pointerup", (e) => {
    if (!start || start[2] !== e.pointerId) return;
    const [x, y, , i] = start;
    start = null;
    const dx = e.clientX - x;
    if (
      Math.abs(dx) > 55 &&
      Math.abs(dx) > 2 * Math.abs(e.clientY - y) &&
      i === index()
    ) {
      shots[(i + (dx < 0 ? 1 : 2)) % 3]?.click();
    }
  });
}

function initHourToggle(): void {
  const cover = document.querySelector<HTMLElement>("#cover");
  const cinema = document.querySelector<HTMLElement>("#cinema");
  if (!cover || !cinema) return;

  const button = document.createElement("button");
  button.id = "hour";
  button.type = "button";
  const names = ["Día", "Ocaso", "Noche"];
  const icons = [
    '<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    '<path d="M5 15a7 7 0 0114 0M2 15h20M5 19h14M12 2v3M3 6l2 2m14 0 2-2"/>',
    '<path d="M20 15A9 9 0 019 3a9.5 9.5 0 1011 12Z"/><path d="M17 2v8m-4-4h8"/>',
  ];
  let i = 0;

  function set(): void {
    cover!.dataset.hour = button.dataset.i = String(i);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[i]}</svg><span>${names[i]}</span>`;
    button.title = `${names[i]} · Cambiar a ${names[(i + 1) % 3]}`;
    button.setAttribute("aria-label", button.title);
  }

  button.onclick = () => {
    i = (i + 1) % 3;
    set();
  };
  set();
  cinema.append(button);
}

function initRain(): void {
  const cover = document.getElementById("cover");
  const cinema = document.getElementById("cinema");
  const motion = document.getElementById("motion");
  if (!cover || !cinema || !motion) return;

  const b = document.createElement("button");
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  if (!ctx) return;

  const low = matchMedia("(prefers-reduced-motion: reduce)");
  c.id = "rainfield";
  c.setAttribute("aria-hidden", "true");
  cover.append(c);

  b.id = "rain";
  b.title = "Lluvia tropical";
  b.setAttribute("aria-label", b.title);
  b.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 4 4 0 1 1 2 7H5ZM8 17l-2 4m7-4-2 4m7-4-2 4"/></svg><span>Lluvia</span>';
  cinema.append(b);

  let wet = false;
  let visible = true;
  let id = 0;
  let last = 0;
  let t = 0;
  let w = 0;
  let h = 0;
  const drops: [number, number, number][] = Array.from(
    { length: 225 },
    (_, i) => [(i * 0.618034) % 1, (i * 0.414213) % 1, i % 3],
  );

  function draw(now: number): void {
    id = requestAnimationFrame(draw);
    if (now - last < 40) return;
    t += Math.min(64, now - last) / 1000;
    last = now;
    ctx!.clearRect(0, 0, w, h);
    const wind = 0.13 + 0.07 * Math.sin(t * 0.8);
    const n = w < 700 ? 90 : 225;
    for (let z = 0; z < 3; z++) {
      ctx!.strokeStyle = `rgba(214,246,255,${0.19 + z * 0.105})`;
      ctx!.lineWidth = 0.65 + z * 0.25;
      ctx!.beginPath();
      for (let i = z; i < n; i += 3) {
        const [a, d] = drops[i];
        const y = ((d + t * (0.48 + 0.22 * z)) % 1) * (h + 32);
        const x = ((a + 1 - (y * wind) / w + 0.03 * Math.sin(t * 0.4 + i)) % 1) * w;
        const len = 7 + z * 7;
        ctx!.moveTo(x, y);
        ctx!.lineTo(x + wind * len, y - len);
      }
      ctx!.stroke();
    }
    if (cover!.dataset.scene === "2") return;
    ctx!.lineWidth = 1;
    const rippleCount = w < 700 ? 8 : 22;
    for (let i = 0; i < rippleCount; i++) {
      const [a, d] = drops[i];
      const u = (t * 1.15 + d) % 1;
      ctx!.strokeStyle = `rgba(187,255,250,${0.5 * (1 - u)})`;
      ctx!.beginPath();
      ctx!.ellipse(
        a * w,
        h * (w < 700 ? 0.313 + d * 0.08 : 0.67 + d * 0.21),
        u * 21,
        u * 4,
        0,
        0,
        Math.PI * 2,
      );
      ctx!.stroke();
    }
  }

  function sync(): void {
    cancelAnimationFrame(id);
    id = 0;
    b.setAttribute("aria-pressed", String(wet));
    cover!.classList.toggle("wet", wet);
    c.hidden =
      !wet ||
      low.matches ||
      motion!.getAttribute("aria-pressed") === "true" ||
      !visible ||
      document.hidden;
    if (!c.hidden && cover!.clientWidth > 0) {
      w = c.width = Math.min(1500, cover!.clientWidth);
      h = c.height = Math.round((w * cover!.clientHeight) / cover!.clientWidth);
      last = performance.now();
      id = requestAnimationFrame(draw);
    }
  }

  b.onclick = () => {
    wet = !wet;
    sync();
  };
  new MutationObserver(sync).observe(motion, { attributeFilter: ["aria-pressed"] });
  new ResizeObserver(sync).observe(cover);
  new IntersectionObserver(([e]) => {
    visible = Boolean(e?.isIntersecting);
    sync();
  }).observe(cover);
  document.addEventListener("visibilitychange", sync);
  low.addEventListener("change", sync);
  sync();
}

function initGrove(): void {
  const cover = document.querySelector<HTMLElement>("#cover");
  const motion = document.querySelector<HTMLElement>("#motion");
  const landscapes = cover?.querySelector<HTMLElement>(".landscapes");
  if (!cover || !motion || !landscapes) return;

  const root = document.createElement("div");
  root.id = "grove";
  root.setAttribute("aria-hidden", "true");

  function fern(n: number): string {
    let leaves = "";
    for (let i = 0; i < 16; i++) {
      const t = i / 16;
      const x = 310 - 298 * t;
      const y = 250 - 355 * t + 139 * t * t;
      const size = 1.09 * Math.sin((0.22 + 0.77 * t) * Math.PI);
      for (const side of [-1, 1]) {
        const angle =
          180 +
          (Math.atan2(355 - 278 * t, 298) * 180) / Math.PI +
          side * (58 - t * 28 + 4 * Math.sin(i));
        leaves += `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size} ${size * side})"><path fill="url(#leaf${n})" d="M0 0 Q27 -23 101 7 Q47 -3 26 6 Q9 11 0 0"/><path fill="none" stroke="#a4db76" opacity=".32" d="M0 0Q34 -10 88 4"/></g>`;
      }
    }
    return `<svg class="fern ${n ? "near" : ""}" viewBox="0 0 320 260"><defs><linearGradient id="leaf${n}" x2="1" y2=".25"><stop stop-color="#032821"/><stop offset=".62" stop-color="#10604a"/><stop offset="1" stop-color="#82b859"/></linearGradient></defs>${leaves}<path d="M310 250Q161 72.5 12 34" stroke="#487c42" stroke-width="2" fill="none"/></svg>`;
  }

  root.innerHTML = `${fern(0)}${fern(1)}<div class="flock">${'<svg class="bird" viewBox="0 0 44 14"><path d="M0 1Q12 -1 22 9Q31 0 44 1Q29 4 22 14Q14 4 0 1"/></svg>'.repeat(3)}</div>`;
  landscapes.append(root);

  let seen = true;
  function sync(): void {
    root.classList.toggle(
      "sleep",
      !seen ||
        document.hidden ||
        cover!.dataset.scene !== "0" ||
        motion!.getAttribute("aria-pressed") === "true",
    );
  }
  const o = new MutationObserver(sync);
  o.observe(cover, { attributeFilter: ["data-scene"] });
  o.observe(motion, { attributeFilter: ["aria-pressed"] });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([e]) => {
    seen = Boolean(e?.isIntersecting);
    sync();
  }).observe(cover);
  sync();
}

function initPrefsDialog(): void {
  const d = document.getElementById("prefs") as HTMLDialogElement | null;
  const cinema = document.getElementById("cinema");
  const settings = document.getElementById("settings");
  const done = document.getElementById("done");
  const cover = document.getElementById("cover");
  const hour = document.getElementById("hour");
  const rain = document.getElementById("rain");
  const bioToggle = document.getElementById("bio-toggle");
  if (!d || !cinema || !settings || !done || !cover) return;

  const b = document.createElement("button");
  b.id = "amb";
  b.setAttribute("aria-haspopup", "dialog");
  b.innerHTML =
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 5h18M1 15h18"/><circle cx="6" cy="5" r="3" fill="#00303e"/><circle cx="14" cy="15" r="3" fill="#00303e"/></svg>Ambiente';
  cinema.append(b);
  if (hour) settings.append(hour);
  if (rain) settings.append(rain);
  if (bioToggle) settings.append(bioToggle);

  b.onclick = () => d.showModal();
  done.onclick = () => d.close();
  d.onclose = () => b.focus();

  const a = document.querySelector<HTMLElement>(".open-actions a");
  const r = document.getElementById("route");
  const box = r?.parentElement;
  function order(): void {
    if (!a || !r || !box) return;
    if (cover!.dataset.scene === "0") box.prepend(a);
    else box.prepend(r);
  }
  new MutationObserver(order).observe(cover, { attributeFilter: ["data-scene"] });
  order();
}

function initCaseBackButton(): void {
  const list = document.getElementById("case-list");
  const panel = document.getElementById("case-view");
  const filters = document.getElementById("case-filters");
  if (!list || !panel || !filters) return;

  const back = document.createElement("button");
  back.id = "back39";
  back.textContent = "← Volver a la lista";
  panel.prepend(back);

  const go = (box: HTMLElement | null, target: HTMLElement | null) => {
    target?.focus({ preventScroll: true });
    box?.scrollIntoView({ behavior: "instant", block: "start" });
  };

  list.addEventListener(
    "click",
    (e) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest("button") &&
        matchMedia("(max-width:950px)").matches
      ) {
        requestAnimationFrame(() =>
          go(panel, document.getElementById("case-title")),
        );
      }
    },
    true,
  );
  back.onclick = () =>
    go(
      filters,
      list.querySelector<HTMLElement>("[aria-pressed=true]") ??
        list.querySelector<HTMLElement>("button"),
    );
}

const POOL40_DATA_URI =
  "data:image/webp;base64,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";

function initWaterPool(): void {
  const hero = document.getElementById("cover");
  const settings = document.getElementById("settings");
  const motion = document.getElementById("motion");
  const landscapes = hero?.querySelector<HTMLElement>(".landscapes");
  if (!hero || !settings || !motion || !landscapes) return;

  const c = document.createElement("canvas");
  c.id = "pool40";
  c.setAttribute("aria-hidden", "true");
  landscapes.append(c);
  settings.insertAdjacentHTML(
    "beforeend",
    '<label for="shine40">Reflejos del agua <output id="level40">65 %</output></label><input id="shine40" type="range" min="0" max="100" step="5" value="65">',
  );

  const g = c.getContext("2d");
  const slider = document.getElementById("shine40") as HTMLInputElement | null;
  const level40 = document.getElementById("level40");
  if (!g || !slider || !level40) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let t = 0;
  let last = 0;
  let visible = true;

  function resize(): void {
    c.width = innerWidth < 701 ? 384 : 768;
    c.height = 192;
    sync();
  }

  const map41 = new Image();
  map41.onload = sync;
  map41.src = POOL40_DATA_URI;

  function render(): void {
    if (!map41.naturalWidth) return;
    const w = c.width;
    const h = c.height;
    g!.clearRect(0, 0, w, h);
    g!.globalCompositeOperation = "source-over";
    for (let layer = 0; layer < 2; layer++) {
      g!.globalAlpha = layer ? 0.38 : 0.85;
      g!.globalCompositeOperation = layer ? "lighter" : "source-over";
      const size = layer ? 310 : 440;
      const offset = (t * (layer ? -5 : 8) + size * 100) % size;
      for (let y = 0; y < h; y += 3) {
        const f = y / h;
        const sy =
          (512 +
            ((layer ? 23 : 10) * t +
              f * (layer ? 390 : 285) +
              6 * Math.sin(f * 8 + t))) %
          506;
        const xx = offset + 7 * Math.sin(y * 0.065 + t * (layer ? 1.1 : 0.75));
        for (let x = xx - size * 2; x < w; x += size) {
          g!.drawImage(map41, 0, sy, 512, 5, x, y, size + 1, 3);
        }
      }
    }
    g!.globalAlpha = 1;
    g!.globalCompositeOperation = "multiply";
    g!.fillStyle = "#64ffe1";
    g!.fillRect(0, 0, w, h);
    g!.globalCompositeOperation = "source-over";
  }

  function loop(now: number): void {
    if (now - last >= 60) {
      t += Math.min(85, now - last) / 1250;
      last = now;
      render();
    }
    frame = requestAnimationFrame(loop);
  }

  function sync(): void {
    cancelAnimationFrame(frame);
    const value = Number(slider!.value);
    level40!.textContent = `${value} %`;
    c.style.opacity = String((value / 100) * (hero!.dataset.scene === "2" ? 0.4 : 1));
    if (!value || !visible || document.hidden) return;
    render();
    if (!reduce.matches && motion!.getAttribute("aria-pressed") !== "true") {
      frame = requestAnimationFrame(loop);
    }
  }

  const obs = new MutationObserver(sync);
  obs.observe(hero, { attributeFilter: ["data-scene"] });
  obs.observe(motion, { attributeFilter: ["aria-pressed"] });
  slider.oninput = sync;
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([e]) => {
    visible = Boolean(e?.isIntersecting);
    sync();
  }).observe(hero);
  new ResizeObserver(resize).observe(hero);
  resize();
}

function initSunToggle(): void {
  const cover = document.querySelector<HTMLElement>("#cover");
  const settings = document.querySelector<HTMLElement>("#settings");
  if (!cover || !settings) return;

  const b = document.createElement("button");
  b.id = "sunToggle";
  b.textContent = "Rayos de luz · Selva";
  b.setAttribute("aria-pressed", "true");
  b.onclick = () =>
    b.setAttribute("aria-pressed", String(!cover.classList.toggle("dark42")));
  settings.append(b);
}

export function initCoverFx(): void {
  initCinemaJourney();
  initBioAtmosphere();
  initSwipeAndLabels();
  initHourToggle();
  initRain();
  initGrove();
  initPrefsDialog();
  initCaseBackButton();
  initWaterPool();
  initSunToggle();
}
