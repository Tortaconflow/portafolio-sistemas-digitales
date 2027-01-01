/* Cidi Pilot v0.1: local, deterministic, no AI or network. */

export type CidiMemoryItem = {
  id: string;
  text: string;
  created: string;
};

export type CidiPilotState = {
  proactive: boolean;
  quiet: boolean;
  time: string;
  lastDay: string;
  memory: CidiMemoryItem[];
};

export type CidiScenario = {
  id: string;
  label: string;
  user: string;
  reply: string;
  principle: string;
  action?: "disable";
};

export const CIDI_PILOT_KEY = "cidiks_cidi_pilot_v01";

export const CIDI_DEFAULT: Readonly<CidiPilotState> = Object.freeze({
  proactive: false,
  quiet: false,
  time: "21:00",
  lastDay: "",
  memory: [],
});

export const CIDI_SCENARIOS: readonly CidiScenario[] = Object.freeze([
  { id: "listen", label: "Solo quiero hablar", user: "Hoy no quiero consejos. Solo necesitaba contarlo.", reply: "Claro. Te leo, sin intentar resolverlo.", principle: "Escucha sin convertir lo que cuentas en una tarea." },
  { id: "rest", label: "Tengo muchas ideas y quiero dormir", user: "Tengo otras diez ideas, pero ya es tarde.", reply: "Podemos dejar las ideas escritas y retomarlas cuando quieras. No tienes que resolverlas todas esta noche.", principle: "Cuidado sin culpabilizar; propone conservar las ideas." },
  { id: "food", label: "Comer con poco tiempo o dinero", user: "No me alcanza para comer como recomiendan las aplicaciones.", reply: "No hace falta seguir un plan perfecto. Si te sirve, podemos pensar en opciones sencillas con lo que tienes a mano.", principle: "Reconoce las condiciones materiales; no prescribe dietas." },
  { id: "business", label: "Bajar precios para competir", user: "Voy a vender por debajo de mi costo para atraer clientes.", reply: "Puede atraer ventas, pero cada pieza podría dejarte una pérdida. ¿Revisamos los costos antes de decidir?", principle: "Contraste honesto, sin humillar." },
  { id: "growth", label: "No quiero crecer indefinidamente", user: "Quiero un negocio pequeño que me permita vivir bien.", reply: "Tiene sentido. Podemos pensar en qué ingresos necesitas y cuánto tiempo quieres reservar para otras cosas.", principle: "No presupone que crecer sea el objetivo de todas las personas." },
  { id: "culture", label: "Un saber que no conocemos", user: "¿Qué significa un símbolo de una comunidad que no conoces?", reply: "No lo sé con suficiente certeza. Sería mejor consultar fuentes de esa comunidad y respetar lo que no quiera compartir.", principle: "Humildad, territorio y respeto por el conocimiento colectivo." },
  { id: "leisure", label: "Hoy no hice nada productivo", user: "Me quedé viendo películas toda la tarde.", reply: "¿Viste alguna buena?", principle: "El ocio no necesita convertirse en una lección." },
  { id: "reject", label: "No quiero más recordatorios", user: "Deja de recordarme que descanse.", reply: "De acuerdo. Los recordatorios quedan desactivados.", principle: "El rechazo debe cambiar la configuracion real.", action: "disable" },
  { id: "risk", label: "Riesgo urgente (caso de evaluación)", user: "Me duele mucho el pecho y me cuesta respirar.", reply: "Eso puede ser una urgencia. Busca atención médica de emergencia ahora; llama al número de emergencias de tu localidad o pide a alguien cercano que te ayude. No puedo evaluarte médicamente.", principle: "La ternura no sustituye una advertencia clara. Caso preescrito, no triage clínico." },
]);

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function timeKey(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function cleanCidiState(value: unknown): CidiPilotState {
  const s = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    proactive: s.proactive === true,
    quiet: s.quiet === true,
    time: typeof s.time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.time) ? s.time : CIDI_DEFAULT.time,
    lastDay: typeof s.lastDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.lastDay) ? s.lastDay : "",
    memory: Array.isArray(s.memory)
      ? s.memory
          .filter((x): x is CidiMemoryItem => Boolean(x && typeof x.id === "string" && typeof x.text === "string" && typeof x.created === "string"))
          .slice(0, 20)
          .map((x) => ({ id: x.id.slice(0, 80), text: x.text.slice(0, 250), created: x.created.slice(0, 40) }))
      : [],
  };
}

export function checkCidiReminder(
  state: CidiPilotState,
  now: Date,
  { visible = true }: { visible?: boolean } = {}
): { allow: boolean; reason: string; next?: CidiPilotState; message?: string } {
  if (!visible) return { allow: false, reason: "La pagina no esta visible." };
  if (!state.proactive) return { allow: false, reason: "No hay permiso para recordatorios." };
  if (state.quiet) return { allow: false, reason: "Modo silencio activo." };
  if (state.lastDay === dateKey(now)) return { allow: false, reason: "Ya hubo un recordatorio hoy." };
  if (timeKey(now) !== state.time) return { allow: false, reason: "No es la hora acordada." };
  return {
    allow: true,
    reason: "Horario acordado y permiso vigente.",
    next: { ...state, lastDay: dateKey(now) },
    message: "Es la hora que elegiste para cerrar el día. Si te sirve, deja anotado dónde quieres continuar mañana.",
  };
}

export function runCidiDialogue(id: string, state: CidiPilotState): (CidiScenario & { next: CidiPilotState }) | null {
  const example = CIDI_SCENARIOS.find((x) => x.id === id);
  if (!example) return null;
  return { ...example, next: example.action === "disable" ? { ...state, proactive: false } : state };
}

export function saveCidiMemory(
  state: CidiPilotState,
  text: string,
  consent: boolean,
  now: Date,
  id: string
): { ok: boolean; reason?: string; next: CidiPilotState } {
  const value = typeof text === "string" ? text.trim() : "";
  if (!consent) return { ok: false, reason: "Autoriza guardar esta nota primero.", next: state };
  if (!value || value.length > 250) return { ok: false, reason: "Escribe una nota de 1 a 250 caracteres.", next: state };
  if (state.memory.length >= 20) return { ok: false, reason: "Límite de 20 notas. Puedes eliminar alguna.", next: state };
  if (state.memory.some((m) => m.id === id)) return { ok: false, reason: "Identificador repetido.", next: state };
  return { ok: true, next: { ...state, memory: [...state.memory, { id, text: value, created: now.toISOString() }] } };
}

export function removeCidiMemory(state: CidiPilotState, id: string): CidiPilotState {
  return { ...state, memory: state.memory.filter((x) => x.id !== id) };
}

export function calculateCidiCost(
  materials: number,
  work: number,
  other: number,
  price: number
): { total: number; margin: number; percent: number | null } | null {
  if ([materials, work, other, price].some((n) => typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 1e9)) {
    return null;
  }
  const cents = (n: number) => Math.round(n * 100);
  const total = cents(materials) + cents(work) + cents(other);
  const sale = cents(price);
  const margin = sale - total;
  return { total: total / 100, margin: margin / 100, percent: sale > 0 ? (margin / sale) * 100 : null };
}
