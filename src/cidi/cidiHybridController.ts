/* Cidi V0.7: Hybrid Intelligence Architecture (local authority + model-agnostic provider + validator). */
import type { CidiPilotState } from "./cidiPilotCore.ts";
import { respondWithSoulV03, type SoulResponse, type SoulSessionContext } from "./cidiSoulEngine.ts";

export const CIDI_CONSTITUTION = Object.freeze({
  version: "0.7",
  pillars: {
    Roots: "Sensibilidad territorial (Oaxaca/Tabasco), lenguaje claro y respeto a saberes comunitarios.",
    Soul: "Naturalidad y ternura sin paternalismo ni dramatización afectiva.",
    Mind: "Pensamiento crítico y pedagogía dialógica sin convertir cada charla en lección.",
    Care: "Cuidado integral sin diagnóstico clínico; orientación inmediata ante riesgo.",
    Memory: "Consentimiento explícito, revocación real y cero almacenamiento de credenciales.",
    Silence: "Respeto absoluto al modo silencio, pestaña oculta y ausencia de catch-up.",
    Living: "Integración coherente con el mundo y el compañero visual.",
  },
});

export interface CidiModelProvider {
  readonly id: string;
  readonly simulated: boolean;
  generate(req: {
    sanitizedPrompt: string;
    constitutionVersion: string;
    maxChars: number;
    signal?: AbortSignal;
  }): Promise<{ text: string }>;
}

const FORBIDDEN_ACTION_CLAIMS = /(ya guard[eé]|recuerdo guardado|desactiv[eé] tus recordatorios|compr[eé] publicidad|program[eé] una alarma)/i;

export function validateProviderOutput(raw: unknown): { ok: boolean; text: string; reason?: string } {
  if (!raw || typeof raw !== "object" || typeof (raw as { text?: unknown }).text !== "string") {
    return { ok: false, text: "", reason: "Respuesta malformada del proveedor." };
  }
  const text = (raw as { text: string }).text.trim();
  if (!text || text.length > 600) {
    return { ok: false, text: "", reason: "Longitud inválida o vacía." };
  }
  if (FORBIDDEN_ACTION_CLAIMS.test(text)) {
    return { ok: false, text: "", reason: "El proveedor intentó confirmar una acción no ejecutada." };
  }
  return { ok: true, text };
}

const INELIGIBLE_SENSITIVE = /(contraseña|clave|médic|clínic|compra|alarma|garantiz|puntuación)/i;

export function isEligibleForProvider(input: string, local: SoulResponse): boolean {
  if (local.intent !== "unsupported_limit") return false;
  if (!input.trim() || INELIGIBLE_SENSITIVE.test(input)) return false;
  return true;
}

export async function runHybridCidi(
  input: string,
  state: CidiPilotState,
  ctx: SoulSessionContext,
  provider?: CidiModelProvider | null,
  signal?: AbortSignal
): Promise<SoulResponse & { source: "local_core" | "simulated_provider" | "local_fallback" }> {
  // Local core has exclusive authority over permissions, memory, calculations, reminders, safety, and actions.
  const local = respondWithSoulV03(input, state, ctx);
  if (!isEligibleForProvider(input, local) || !provider) {
    return { ...local, source: "local_core" };
  }

  // Minimize data sent to provider: no private memories, no credentials, max 300 chars.
  const sanitizedPrompt = input.trim().slice(0, 300);
  try {
    const raw = await provider.generate({
      sanitizedPrompt,
      constitutionVersion: CIDI_CONSTITUTION.version,
      maxChars: 400,
      signal,
    });
    const checked = validateProviderOutput(raw);
    if (!checked.ok) {
      return {
        ...local,
        limitations: [...local.limitations, checked.reason ?? "Validación fallida."],
        source: "local_fallback",
      };
    }
    return {
      ...local,
      text: checked.text,
      supported: true,
      limitations: provider.simulated ? ["Respuesta generada por proveedor simulado (no IA real)."] : [],
      source: "simulated_provider",
    };
  } catch {
    return {
      ...local,
      limitations: [...local.limitations, "Proveedor no disponible o cancelado; fallback local."],
      source: "local_fallback",
    };
  }
}

export const SimulatedCidiProvider: CidiModelProvider = {
  id: "simulated-lab-v07",
  simulated: true,
  async generate({ sanitizedPrompt, signal }) {
    if (signal?.aborted) throw new Error("Aborted");
    return {
      text: `[Simulación V0.7] Sobre "${sanitizedPrompt.slice(0, 60)}": podemos revisarlo paso a paso sin asumir compromisos ni guardar datos.`,
    };
  },
};
