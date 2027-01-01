export interface OriginsData {
  ORIGINS_AUDIO: Record<string, string>;
  ORIGINS_REFUGES: string;
}

export interface Archive33Timings {
  trigger: string | null;
  fetch_ms: number | null;
  text_ms: number | null;
  parse_ms: number | null;
  build_ms: number | null;
  total_ms: number | null;
  bytes: number;
  cached: boolean;
  released_count: number;
}

declare global {
  interface Window {
    ORIGINS_PORTFOLIO?: boolean;
    ORIGINS_AUDIO?: Record<string, string>;
    ORIGINS_REFUGES?: string;
    ORIGINS_ASSETS?: Record<string, string>;
    __ARCHIVE33_HTML__?: string | null;
    __ARCHIVE33_PROMISE__?: Promise<string> | null;
    __ARCHIVE33_ABORT__?: AbortController | null;
    __ARCHIVE33_TIMINGS__?: Archive33Timings;
    cancelPortfolioPrefetch?: () => void;
    releasePortfolio?: () => void;
    prefetchPortfolio?: (trigger?: string) => Promise<string>;
    readPortfolio?: () => Promise<string>;
    __TEMPLE_RENDER_COUNT__?: number;
    __TEMPLE45_CTRL__?: TempleController;
    __TEMPLE44_CTRL__?: TempleController;
  }
}

export interface TempleState {
  az: number;
  el: number;
  distance: number;
  renders: number;
  tier: 512 | 1024;
  loadedMaps: string[];
  fallbackMaps: string[];
}

export interface TempleController {
  setOrbit: (a: number, e: number, d?: number) => void;
  getState: () => TempleState;
}

window.ORIGINS_PORTFOLIO = true;

let originsDataCache: OriginsData | null = null;
let originsDataPromise: Promise<OriginsData> | null = null;

export function ensureOriginsData(): Promise<OriginsData> {
  if (originsDataCache) {
    return Promise.resolve(originsDataCache);
  }
  if (
    window.ORIGINS_AUDIO &&
    typeof window.ORIGINS_REFUGES === "string" &&
    window.ORIGINS_REFUGES.length > 0
  ) {
    originsDataCache = {
      ORIGINS_AUDIO: window.ORIGINS_AUDIO,
      ORIGINS_REFUGES: window.ORIGINS_REFUGES,
    };
    return Promise.resolve(originsDataCache);
  }
  if (originsDataPromise) {
    return originsDataPromise;
  }
  originsDataPromise = fetch("./origins-data.json")
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`origins-data.json HTTP ${res.status}`);
      }
      const data = (await res.json()) as Partial<OriginsData>;
      if (
        !data ||
        typeof data.ORIGINS_REFUGES !== "string" ||
        !data.ORIGINS_AUDIO ||
        typeof data.ORIGINS_AUDIO !== "object"
      ) {
        throw new Error("origins-data.json payload inválido");
      }
      const normalized: OriginsData = {
        ORIGINS_AUDIO: data.ORIGINS_AUDIO,
        ORIGINS_REFUGES: data.ORIGINS_REFUGES,
      };
      window.ORIGINS_AUDIO = normalized.ORIGINS_AUDIO;
      window.ORIGINS_REFUGES = normalized.ORIGINS_REFUGES;
      originsDataCache = normalized;
      return normalized;
    })
    .catch((err) => {
      originsDataPromise = null;
      throw err;
    });
  return originsDataPromise;
}

type ResetCallback = () => void;
const resetCallbacks = new Set<ResetCallback>();
let portfolioFrame: HTMLIFrameElement | null = null;
let refugeFrame: HTMLIFrameElement | null = null;

function replaceAndClearIframe(
  frame: HTMLIFrameElement | null,
): HTMLIFrameElement | null {
  if (!frame) return null;
  frame.onload = null;
  frame.removeAttribute("srcdoc");
  frame.removeAttribute("src");
  if (frame.parentNode) {
    const fresh = frame.cloneNode(false) as HTMLIFrameElement;
    frame.replaceWith(fresh);
    return fresh;
  }
  return frame;
}

export const iframeCtrl = {
  getPortfolioFrame(): HTMLIFrameElement | null {
    return (
      portfolioFrame ??
      (document.getElementById("portfolio-frame") as HTMLIFrameElement | null)
    );
  },
  setPortfolioFrame(frame: HTMLIFrameElement | null): void {
    portfolioFrame = frame;
  },
  getRefugeFrame(): HTMLIFrameElement | null {
    return (
      refugeFrame ??
      (document.getElementById("refuge-frame") as HTMLIFrameElement | null)
    );
  },
  setRefugeFrame(frame: HTMLIFrameElement | null): void {
    refugeFrame = frame;
  },
  onReset(cb: ResetCallback): void {
    resetCallbacks.add(cb);
  },
  resetFrames(): void {
    const currentPortfolio = this.getPortfolioFrame();
    const currentRefuge = this.getRefugeFrame();
    portfolioFrame = replaceAndClearIframe(currentPortfolio);
    refugeFrame = replaceAndClearIframe(currentRefuge);
    for (const cb of resetCallbacks) {
      cb();
    }
  },
};

window.__ARCHIVE33_HTML__ = null;
window.__ARCHIVE33_PROMISE__ = null;
window.__ARCHIVE33_ABORT__ = null;
window.__ARCHIVE33_TIMINGS__ = {
  trigger: null,
  fetch_ms: null,
  text_ms: null,
  parse_ms: null,
  build_ms: null,
  total_ms: null,
  bytes: 0,
  cached: false,
  released_count: 0,
};

let hideOverlayTimer: number | undefined;
let loaderOpToken = 0;

function setAeroPhase(active: boolean, phaseText?: string): void {
  const ov = document.getElementById("aero-loader");
  const ph = document.getElementById("aero-phase");
  if (!ov || !ph) return;
  if (hideOverlayTimer !== undefined) {
    window.clearTimeout(hideOverlayTimer);
    hideOverlayTimer = undefined;
  }
  if (phaseText !== undefined) {
    ph.textContent = phaseText;
  }
  if (active) {
    ov.classList.add("active");
  } else {
    ov.classList.remove("active");
  }
}

window.cancelPortfolioPrefetch = () => {
  if (window.__ARCHIVE33_ABORT__) {
    try {
      window.__ARCHIVE33_ABORT__.abort();
    } catch {
      // ignore abort error
    }
    window.__ARCHIVE33_ABORT__ = null;
    window.__ARCHIVE33_PROMISE__ = null;
  }
};

window.releasePortfolio = () => {
  ++loaderOpToken;
  window.cancelPortfolioPrefetch?.();
  window.__ARCHIVE33_HTML__ = null;
  window.__ARCHIVE33_PROMISE__ = null;
  if (window.__ARCHIVE33_TIMINGS__) {
    window.__ARCHIVE33_TIMINGS__.cached = false;
    window.__ARCHIVE33_TIMINGS__.released_count =
      (window.__ARCHIVE33_TIMINGS__.released_count || 0) + 1;
  }
  setAeroPhase(false);
  iframeCtrl.resetFrames();
};

window.prefetchPortfolio = (trigger = "intent"): Promise<string> => {
  if (window.__ARCHIVE33_HTML__) {
    return Promise.resolve(window.__ARCHIVE33_HTML__);
  }
  if (window.__ARCHIVE33_PROMISE__) {
    return window.__ARCHIVE33_PROMISE__;
  }
  const ac = new AbortController();
  window.__ARCHIVE33_ABORT__ = ac;
  if (window.__ARCHIVE33_TIMINGS__) {
    window.__ARCHIVE33_TIMINGS__.trigger = trigger;
  }
  window.__ARCHIVE33_PROMISE__ = (async () => {
    const t0 = performance.now();
    const res = await fetch("./archive33.json", { signal: ac.signal });
    if (!res.ok) {
      throw new Error(`archive33.json HTTP ${res.status}`);
    }
    const t1 = performance.now();
    const txt = await res.text();
    const t2 = performance.now();
    const [html, assets] = JSON.parse(txt) as [string, Record<string, string>];
    const t3 = performance.now();
    const out = html.replace(
      /CIDIKS_RESOURCE_(\d+)_END/g,
      (_, n: string) => assets[n] ?? "",
    );
    const t4 = performance.now();
    window.__ARCHIVE33_HTML__ = out;
    window.__ARCHIVE33_ABORT__ = null;
    const prevReleased = window.__ARCHIVE33_TIMINGS__?.released_count ?? 0;
    window.__ARCHIVE33_TIMINGS__ = {
      trigger,
      fetch_ms: +(t1 - t0).toFixed(1),
      text_ms: +(t2 - t1).toFixed(1),
      parse_ms: +(t3 - t2).toFixed(1),
      build_ms: +(t4 - t3).toFixed(1),
      total_ms: +(t4 - t0).toFixed(1),
      bytes: txt.length,
      cached: true,
      released_count: prevReleased,
    };
    return out;
  })().catch((err) => {
    window.__ARCHIVE33_PROMISE__ = null;
    window.__ARCHIVE33_ABORT__ = null;
    throw err;
  });
  return window.__ARCHIVE33_PROMISE__;
};

window.readPortfolio = async (): Promise<string> => {
  const opToken = ++loaderOpToken;
  const cached = Boolean(window.__ARCHIVE33_HTML__);
  if (!cached) {
    setAeroPhase(true, "Cargando archive33.json…");
  }
  try {
    const html = await window.prefetchPortfolio!("demand");
    if (!cached && opToken === loaderOpToken) {
      setAeroPhase(true, "Abriendo vista interactiva…");
    }
    return html;
  } finally {
    hideOverlayTimer = window.setTimeout(() => {
      if (opToken === loaderOpToken) {
        setAeroPhase(false);
      }
    }, 100);
  }
};

function bindPrefetchIntent(): void {
  const pBtn = document.getElementById("portfolio");
  if (!pBtn) return;
  pBtn.addEventListener(
    "pointerenter",
    () => {
      window.prefetchPortfolio?.("pointerenter").catch(() => {});
    },
    { passive: true },
  );
  pBtn.addEventListener(
    "focus",
    () => {
      window.prefetchPortfolio?.("focus").catch(() => {});
    },
    { passive: true },
  );
  pBtn.addEventListener(
    "touchstart",
    () => {
      window.prefetchPortfolio?.("touchstart").catch(() => {});
    },
    { passive: true },
  );
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", bindPrefetchIntent, { once: true });
} else {
  bindPrefetchIntent();
}
