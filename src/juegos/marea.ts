/** Marea alta: flujo de trabajo con un cuello de botella. Reglas ficticias y deterministas. */
export type Station = 0 | 1 | 2;
export type Upgrade = "plantilla" | "lotes";
export const STATIONS = ["Responder", "Preparar", "Entregar"] as const;
export const ENERGY = 6;
export const ARRIVALS = [2, 3, 3, 3, 3, 2, 0, 0] as const;
export const TIDES = ARRIVALS.length;
/** Mareas completas que un pedido espera antes de irse. */
export const PATIENCE = 4;
export const UPGRADE_COST = 3;
export const GOAL = 12;
export const MAX_LOST = 1;
const BASE_COST = [1, 2, 1] as const;

export interface Order { id: number; born: number }
export interface TideNote { tide: number; moved: [number, number, number]; lost: number; unused: number; paused: boolean }
export interface MareaState {
  version: 1; tide: number; queues: [Order[], Order[], Order[]]; delivered: number; lost: number; postponed: number;
  nextId: number; upgrade: Upgrade | null; notes: TideNote[]; plays: number; best: number; won: boolean;
}
export interface TidePlan { work: [number, number, number]; pause: boolean; buy: Upgrade | null }

export const costs = (upgrade: Upgrade | null): [number, number, number] =>
  [BASE_COST[0] - (upgrade === "plantilla" ? 0.5 : 0), BASE_COST[1] - (upgrade === "lotes" ? 1 : 0), BASE_COST[2]];
export function createMarea(plays = 0, best = 0, won = false): MareaState {
  const first = Array.from({ length: ARRIVALS[0] }, (_, i) => ({ id: i, born: 0 }));
  return { version: 1, tide: 0, queues: [first, [], []], delivered: 0, lost: 0, postponed: 0, nextId: first.length, upgrade: null, notes: [], plays, best, won };
}
export const planEnergy = (state: MareaState, plan: TidePlan) => {
  const cost = costs(state.upgrade);
  return plan.work.reduce((sum, amount, i) => sum + amount * cost[i], 0) + (plan.buy ? UPGRADE_COST : 0);
};
export const isOver = (state: MareaState) => state.tide >= TIDES;
export const hasWon = (state: MareaState) => isOver(state) && state.delivered >= GOAL && state.lost <= MAX_LOST;
export function canPlay(state: MareaState, plan: TidePlan): boolean {
  return !isOver(state) && plan.work.every((n, i) => Number.isInteger(n) && n >= 0 && n <= state.queues[i].length)
    && !(plan.buy && state.upgrade) && planEnergy(state, plan) <= ENERGY;
}
export function playTide(state: MareaState, plan: TidePlan): MareaState {
  if (!canPlay(state, plan)) return state;
  const [a, b, c] = plan.work;
  const tide = state.tide + 1;
  const next: [Order[], Order[], Order[]] = [
    state.queues[0].slice(a),
    [...state.queues[1].slice(b), ...state.queues[0].slice(0, a)],
    [...state.queues[2].slice(c), ...state.queues[1].slice(0, b)],
  ];
  let lost = 0;
  const queues = next.map((queue) => queue.filter((order) => { const stays = tide - order.born <= PATIENCE; if (!stays) lost += 1; return stays; })) as [Order[], Order[], Order[]];
  const arriving = ARRIVALS[tide] ?? 0;
  if (!plan.pause) queues[0] = [...queues[0], ...Array.from({ length: arriving }, (_, i) => ({ id: state.nextId + i, born: tide }))];
  const result: MareaState = {
    ...state, tide, queues, delivered: state.delivered + c, lost: state.lost + lost,
    postponed: state.postponed + (plan.pause ? arriving : 0), nextId: state.nextId + arriving, upgrade: state.upgrade ?? plan.buy,
    notes: [...state.notes, { tide, moved: [a, b, c], lost, unused: ENERGY - planEnergy(state, plan), paused: plan.pause && arriving > 0 }],
  };
  return isOver(result) ? { ...result, plays: state.plays + 1, best: Math.max(state.best, result.delivered), won: state.won || hasWon(result) } : result;
}
/** Dónde se acumuló más espera al terminar cada marea. */
export function bottleneck(state: MareaState): Station {
  const sizes = state.queues.map((queue) => queue.length);
  return sizes.indexOf(Math.max(...sizes)) as Station;
}

/** Acepta solo partidas guardadas con forma válida; si no, empieza una nueva. */
export function normalizeMarea(value: unknown): MareaState {
  const fresh = createMarea();
  if (!value || typeof value !== "object") return fresh;
  const v = value as Partial<MareaState>;
  const count = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 1e6;
  const plays = count(v.plays) ? v.plays : 0, best = count(v.best) ? Math.min(v.best, 99) : 0, won = v.won === true;
  const orders = (q: unknown): q is Order[] => Array.isArray(q) && q.length < 60 && q.every((o) => o && count(o.id) && count(o.born));
  const valid = v.version === 1 && count(v.tide) && v.tide <= TIDES && Array.isArray(v.queues) && v.queues.length === 3 && v.queues.every(orders)
    && count(v.delivered) && count(v.lost) && count(v.postponed) && count(v.nextId) && (v.upgrade === null || v.upgrade === "plantilla" || v.upgrade === "lotes")
    && Array.isArray(v.notes) && v.notes.length === v.tide && v.notes.every((n) => n && count(n.tide) && Array.isArray(n.moved) && n.moved.length === 3 && n.moved.every(count) && count(n.lost) && typeof n.unused === "number");
  return valid ? { ...(v as MareaState), plays, best, won } : createMarea(plays, best, won);
}
