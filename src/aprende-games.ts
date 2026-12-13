import { INITIAL_SKILLS, ZERO_CAPITAL_TURNS, type InitialSkillId } from "./lab-zero-capital.ts";

export interface ZeroAttempt { skill: InitialSkillId; choices: string[]; reflection: string }
export interface ZeroState {
  skill: InitialSkillId | null;
  choices: string[];
  revealed: boolean;
  finished: boolean;
  reflection: string;
  attempts: ZeroAttempt[];
}
export const createZeroState = (): ZeroState => ({ skill: null, choices: [], revealed: false, finished: false, reflection: "", attempts: [] });
export function zeroBalance(choices: string[]) {
  return choices.reduce((sum, id, index) => {
    const option = ZERO_CAPITAL_TURNS[index]?.choices.find((item) => item.id === id);
    if (!option) return sum;
    return { capital: sum.capital + option.deltaCapital, time: sum.time + option.deltaTime, trust: Math.max(0, Math.min(100, sum.trust + option.deltaTrust)) };
  }, { capital: 0, time: 10, trust: 20 });
}
export function normalizeZeroState(value: unknown): ZeroState {
  const fresh = createZeroState();
  if (!value || typeof value !== "object" || Array.isArray(value)) return fresh;
  const v = value as Partial<ZeroState>;
  const skill = INITIAL_SKILLS.some((item) => item.id === v.skill) ? v.skill! : null;
  const choices: string[] = [];
  if (skill && Array.isArray(v.choices)) {
    for (const id of v.choices.slice(0, ZERO_CAPITAL_TURNS.length)) {
      const option = ZERO_CAPITAL_TURNS[choices.length]?.choices.find((item) => item.id === id);
      if (!option || zeroBalance(choices).time + option.deltaTime < 0) break;
      choices.push(option.id);
    }
  }
  const attempts = Array.isArray(v.attempts) ? v.attempts.filter((a): a is ZeroAttempt => !!a && typeof a === "object" && INITIAL_SKILLS.some((s) => s.id === a.skill) && Array.isArray(a.choices) && a.choices.every((id) => typeof id === "string") && typeof a.reflection === "string") : [];
  const revealed = choices.length > 0 && v.revealed === true;
  return { skill, choices, revealed, finished: (v.finished === true && choices.length > 0) || (choices.length === ZERO_CAPITAL_TURNS.length && !revealed), reflection: typeof v.reflection === "string" ? v.reflection : "", attempts };
}
export function chooseZero(state: ZeroState, id: string): ZeroState {
  if (!state.skill || state.revealed || state.finished) return state;
  const option = ZERO_CAPITAL_TURNS[state.choices.length]?.choices.find((item) => item.id === id);
  if (!option || zeroBalance(state.choices).time + option.deltaTime < 0) return state;
  return { ...state, choices: [...state.choices, id], revealed: true };
}
export function replayZero(state: ZeroState): ZeroState {
  const attempts = state.skill && state.choices.length ? [...state.attempts, { skill: state.skill, choices: [...state.choices], reflection: state.reflection }] : state.attempts;
  return { ...createZeroState(), attempts };
}

export interface StrategyAttempt { selectedId: string; reason: string; reflection: string }
export interface StrategyState { selectedId: string | null; revealed: boolean; reason: string; reflection: string; explored: string[]; attempts: StrategyAttempt[] }
export const createStrategyState = (): StrategyState => ({ selectedId: null, revealed: false, reason: "", reflection: "", explored: [], attempts: [] });
export function normalizeStrategyState(value: unknown, allowedIds?: readonly string[]): StrategyState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return createStrategyState();
  const v = value as Partial<StrategyState>;
  const allowed = (id: unknown): id is string => typeof id === "string" && (!allowedIds || allowedIds.includes(id));
  const selectedId = allowed(v.selectedId) ? v.selectedId : null;
  const attempts = Array.isArray(v.attempts) ? v.attempts.filter((a): a is StrategyAttempt => !!a && typeof a === "object" && typeof a.selectedId === "string" && typeof a.reason === "string" && typeof a.reflection === "string") : [];
  return { selectedId, revealed: selectedId !== null && v.revealed === true, reason: typeof v.reason === "string" ? v.reason : "", reflection: typeof v.reflection === "string" ? v.reflection : "", explored: Array.isArray(v.explored) ? [...new Set(v.explored.filter(allowed))] : [], attempts };
}
export function replayStrategy(state: StrategyState): StrategyState {
  const attempt = state.selectedId ? { selectedId: state.selectedId, reason: state.reason, reflection: state.reflection } : null;
  const duplicate = attempt && state.attempts.some((old) => old.selectedId === attempt.selectedId && old.reason === attempt.reason && old.reflection === attempt.reflection);
  return { ...createStrategyState(), explored: state.explored, attempts: attempt && !duplicate ? [...state.attempts, attempt] : state.attempts };
}
