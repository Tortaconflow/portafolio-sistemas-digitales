// Adaptive quality controller for Organic Aero based on user preference,
// hardware concurrency/memory hints, Save-Data, and observed frame pacing
// with startup stabilization and hysteresis (no user-agent sniffing).
export type AeroQualityTier = "high" | "medium" | "light" | "reduced";

type NetInfo = { saveData?: boolean; effectiveType?: string };

export function initAdaptiveQuality(): () => void {
  const root = document.documentElement;
  const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: NetInfo };

  function baselineTier(): AeroQualityTier {
    if (reducedQuery.matches) return "reduced";
    if (nav.connection?.saveData) return "light";
    const cores = nav.hardwareConcurrency || 8;
    const mem = nav.deviceMemory || 8;
    if (cores <= 2 || mem <= 2) return "light";
    if (cores <= 4 || mem <= 4) return "medium";
    return "high";
  }

  let tier: AeroQualityTier = baselineTier();
  root.dataset.aeroQuality = tier;

  let rafId = 0;
  let stopped = false;
  const startTs = performance.now();
  let lockUntil = startTs + 2500; // 2.5s startup stabilization period
  let lastFrame = startTs;
  const windowSamples: number[] = [];

  function setTier(next: AeroQualityTier) {
    if (tier === next) return;
    tier = next;
    root.dataset.aeroQuality = next;
    lockUntil = performance.now() + 12000; // 12s hysteresis lock prevents visual oscillation
  }

  function tick(now: number) {
    if (stopped) return;
    const dt = now - lastFrame;
    lastFrame = now;

    if (!document.hidden && tier !== "reduced" && now >= lockUntil && dt < 600) {
      windowSamples.push(dt);
      if (windowSamples.length >= 45) {
        const sorted = [...windowSamples].sort((a, b) => a - b);
        windowSamples.length = 0;
        const p95 = sorted[Math.floor(sorted.length * 0.95)];
        // Step down at most one level per hysteresis window on sustained frame pressure
        if (p95 > 44) {
          setTier(tier === "high" ? "medium" : "light");
        } else if (p95 < 18.5 && tier === "light" && baselineTier() !== "light") {
          setTier("medium");
        }
      }
    } else if (document.hidden) {
      windowSamples.length = 0;
    }

    if (tier !== "reduced" && tier !== "light") {
      rafId = requestAnimationFrame(tick);
    }
  }

  function onMotionChange() {
    windowSamples.length = 0;
    const next = baselineTier();
    tier = next;
    root.dataset.aeroQuality = next;
    cancelAnimationFrame(rafId);
    if (next !== "reduced" && next !== "light") {
      lastFrame = performance.now();
      lockUntil = lastFrame + 2000;
      rafId = requestAnimationFrame(tick);
    }
  }

  reducedQuery.addEventListener("change", onMotionChange);
  if (tier !== "reduced" && tier !== "light") {
    rafId = requestAnimationFrame(tick);
  }

  return () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    reducedQuery.removeEventListener("change", onMotionChange);
  };
}
