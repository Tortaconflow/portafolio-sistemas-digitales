/** Mapa de avance de los juegos. Nada está bloqueado: el orden es una sugerencia. */
import type { LabId } from "../aprende-camino.ts";
export interface Stop { id: LabId; title: string; skill: string; done: number; total: number }
type Box = Record<string, unknown>;
const box = (value: unknown): Box => (value && typeof value === "object" && !Array.isArray(value) ? (value as Box) : {});
export const TOTALS = { destellos: 24, peticion: 3, lupas: 3, canales: 5, agente: 3, barrio: 1 };
export function routeStops(activities: unknown): Stop[] {
  const root = box(activities), of = (id: LabId) => box(root[`juego-${id}`]);
  const list = (value: unknown) => (Array.isArray(value) ? value.length : 0);
  const stop = (id: keyof typeof TOTALS, title: string, skill: string, done: number): Stop => ({ id, title, skill, done: Math.min(done, TOTALS[id]), total: TOTALS[id] });
  return [
    stop("destellos", "Cinco destellos", "Distinguir", Object.values(box(of("destellos").box)).filter((n) => Number(n) >= 2).length),
    stop("peticion", "Dile a Cidi", "Pedir", Object.keys(box(of("peticion").solved)).length),
    stop("lupas", "Tres lupas", "Verificar", list(of("lupas").won)),
    stop("canales", "Canales de Cidi", "Automatizar", list(of("canales").solved)),
    stop("agente", "Guardián del agente", "Supervisar", list(of("agente").won)),
    stop("barrio", "Barrio Raíz", "Ponerlo todo junto", Number(of("barrio").wins) > 0 ? 1 : 0),
  ];
}
