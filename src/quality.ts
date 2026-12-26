// One-shot static quality tier detection for Organic Aero.
// Respects user preferences and network/hardware hints without running any perpetual rAF loop.
export type AeroQualityTier = "high" | "medium" | "light" | "reduced";

type NetInfo = { saveData?: boolean; effectiveType?: string };

export function detectAeroQuality(): AeroQualityTier {
  if (typeof window === "undefined") return "high";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: NetInfo };
  const conn = nav.connection;
  if (conn?.saveData || conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g") {
    return "light";
  }
  const hasCores = typeof nav.hardwareConcurrency === "number";
  const hasMem = typeof nav.deviceMemory === "number";
  if ((hasCores && nav.hardwareConcurrency <= 2) || (hasMem && nav.deviceMemory! <= 2)) {
    return "light";
  }
  if ((hasCores && nav.hardwareConcurrency <= 4) || (hasMem && nav.deviceMemory! <= 4)) {
    return "medium";
  }
  return "high";
}

export function initAdaptiveQuality(): () => void {
  const root = document.documentElement;
  const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const apply = () => {
    root.dataset.aeroQuality = detectAeroQuality();
  };
  apply();
  reducedQuery.addEventListener("change", apply);
  return () => {
    reducedQuery.removeEventListener("change", apply);
  };
}
