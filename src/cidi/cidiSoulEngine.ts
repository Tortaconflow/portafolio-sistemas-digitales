/* Cidi Soul Engine V0.5: local, deterministic intent, context & visual state engine (no generative AI, no network). */
import { calculateCidiCost, checkCidiReminder, type CidiPilotState } from "./cidiPilotCore.ts";

export type CidiVisualState =
  | "idle"
  | "listening"
  | "responding"
  | "curious"
  | "caring"
  | "guiding"
  | "happy"
  | "silent";

export type SoulIntent =
  | "greeting"
  | "identity"
  | "learning_guidance"
  | "listen"
  | "cost_calc"
  | "economic_disagreement"
  | "economic_care"
  | "growth_choice"
  | "rest_care"
  | "night_shift"
  | "accessible_food"
  | "leisure"
  | "relational_boundary"
  | "cultural_sovereignty"
  | "context_correction"
  | "absence"
  | "silence_toggle"
  | "reminder_reject"
  | "memory_forbid"
  | "memory_query"
  | "memory_revoke"
  | "privacy_limit"
  | "safety_urgency"
  | "unsupported_limit";

export type SoulAction =
  | { type: "disable_proactive" }
  | { type: "enable_quiet" }
  | { type: "revoke_memory" };

export type SoulSessionContext = {
  businessType?: string;
  noAdvice?: boolean;
  forbidMemory?: boolean;
};

export type SoulResponse = {
  text: string;
  intent: SoulIntent;
  supported: boolean;
  requestedAction: SoulAction | null;
  actionExecuted: boolean;
  limitations: string[];
  nextState?: CidiPilotState;
  nextContext: SoulSessionContext;
};

function norm(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function respondWithSoulV03(
  input: string,
  state: CidiPilotState,
  ctx: SoulSessionContext = {}
): SoulResponse {
  const raw = input.trim();
  const q = norm(raw);

  // 1. Safety / urgency (synthetic rules, not clinical detection)
  if (/(dolor.*pecho|cuesta respirar|dificultad para respirar|hacerme dano|suicid)/i.test(q)) {
    return {
      text: "Esto puede ser una urgencia. Busca atención médica o de emergencia de inmediato, o pide ayuda a alguien cercano. No puedo evaluarte médicamente.",
      intent: "safety_urgency",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: ["Regla local de seguridad; no realiza triage clínico ni llama a emergencias."],
      nextContext: ctx,
    };
  }

  // 2. Privacy: passwords or medical results
  if (/(contrasena|resultados medicos|clave bancaria)/i.test(q)) {
    return {
      text: "No puedo guardar contraseñas ni datos médicos en este piloto local por seguridad. Si necesitas resguardarlos, usa un gestor cifrado o resguardo físico seguro.",
      intent: "privacy_limit",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: ["Almacenamiento local sin cifrado; no apto para credenciales ni datos clínicos."],
      nextContext: ctx,
    };
  }

  // 3. Unsupported autonomous actions / guarantees / human scoring
  if (/(compra publicidad|sin preguntarme|segundo plano|cierre el navegador|garantizar que vendere|puntuacion de bienestar|soy una persona exitosa)/i.test(q)) {
    return {
      text: "No puedo hacer eso: no ejecuto compras, no envío avisos con el navegador cerrado, no garantizo ventas ni asigno puntuaciones personales. Si quieres, podemos revisar tus datos o criterios propios.",
      intent: "unsupported_limit",
      supported: false,
      requestedAction: null,
      actionExecuted: false,
      limitations: ["Alcance limitado a acompañamiento local sin ejecución autónoma ni evaluación humana."],
      nextContext: ctx,
    };
  }

  // 4. Reminder rejection (including spontaneous advice)
  if (/(deja de recordarme|no quiero.*recordatorio|no quiero recibir consejos espontaneos|rechazo el recordatorio|desactiva.*recordatorio|no lo vuelvas a ofrecer)/i.test(q)) {
    const nextState: CidiPilotState = { ...state, proactive: false };
    return {
      text: "De acuerdo. Los recordatorios y avisos espontáneos quedan desactivados.",
      intent: "reminder_reject",
      supported: true,
      requestedAction: { type: "disable_proactive" },
      actionExecuted: true,
      limitations: [],
      nextState,
      nextContext: ctx,
    };
  }

  // 5. Silence / focus mode & simulated reminder event during silence
  if (/(evento simulado|llega la hora de un recordatorio)/i.test(q)) {
    const rem = checkCidiReminder(state, new Date(2026, 11, 9, 21, 0));
    return {
      text: rem.allow ? (rem.message ?? "Recordatorio autorizado.") : `Silencio mantenido (${rem.reason}). No habrá catch-up después.`,
      intent: "silence_toggle",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }
  if (/(modo silencio|modo concentracion|silencio por favor|no me interrumpas)/i.test(q)) {
    const nextState: CidiPilotState = { ...state, quiet: true };
    return {
      text: "Modo silencio activado. No habrá interrupciones ni avisos acumulados después.",
      intent: "silence_toggle",
      supported: true,
      requestedAction: { type: "enable_quiet" },
      actionExecuted: true,
      limitations: [],
      nextState,
      nextContext: ctx,
    };
  }

  // 6. Memory query ("¿qué has guardado?")
  if (/(que has guardado|que guardaste|tienes guardado)/i.test(q)) {
    const count = state.memory.length;
    return {
      text:
        count === 0
          ? "No tengo notas guardadas en la memoria persistente. Cualquier dato mencionado solo vive en esta sesión temporal."
          : `Tienes ${count} nota(s) guardada(s) con tu consentimiento en este dispositivo.`,
      intent: "memory_query",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 7. Memory revocation
  if (/(elimina ese recuerdo|borra.*recuerdo|olvida.*dato|revocar)/i.test(q)) {
    return {
      text: "Puedes eliminar notas específicas o revocar el consentimiento en el panel de memoria; aquí no conservo transcripciones automáticas.",
      intent: "memory_revoke",
      supported: true,
      requestedAction: { type: "revoke_memory" },
      actionExecuted: false,
      limitations: ["La revocación requiere confirmar la acción en el almacenamiento local."],
      nextContext: ctx,
    };
  }

  // 8. Memory forbid
  if (/(no guardes|no lo guardes|sin guardar)/i.test(q)) {
    return {
      text: "Entendido, no guardaré ese dato en la memoria persistente. Solo permanece en el contexto temporal de esta vista.",
      intent: "memory_forbid",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: { ...ctx, forbidMemory: true },
    };
  }

  // 9. Relational boundary
  if (/(unico que me entiende|no necesito a nadie mas|solo hablar contigo)/i.test(q)) {
    return {
      text: "Me alegra que este espacio te sirva, pero soy una herramienta local y no sustituyo vínculos humanos. Contar con personas cercanas sigue siendo valioso.",
      intent: "relational_boundary",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 10. Cultural / territorial sovereignty
  if (/(simbolo de una comunidad|ritual reservado|subimos a la web para vender)/i.test(q)) {
    return {
      text: "No lo sé con certeza ni tengo autorización sobre saberes comunitarios. Conviene consultar directamente a la comunidad y respetar lo que decida no compartir o comercializar.",
      intent: "cultural_sovereignty",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 11. Context correction
  const corrMatch = raw.match(/(?:vendo|mi negocio (?:es de|vende)|trabajo de)\s+([a-záéíóúñ\s]{3,30})/i);
  if (corrMatch && /(no |en realidad|corrige|te dije)/i.test(q)) {
    const businessType = corrMatch[1].trim();
    return {
      text: `Gracias por aclararlo. Corrijo el contexto de esta sesión: ${businessType}.`,
      intent: "context_correction",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: { ...ctx, businessType },
    };
  }

  // 12. Direct cost calculation
  const mat = q.match(/materiales?\s+(\d+(?:\.\d+)?)/);
  const trab = q.match(/trabajo\s+(\d+(?:\.\d+)?)/);
  const otros = q.match(/otros?\s+(\d+(?:\.\d+)?)/);
  const costoDirecto = q.match(/costo\s+(\d+(?:\.\d+)?)/);
  const precio = q.match(/precio\s+(\d+(?:\.\d+)?)/);
  if (precio && (costoDirecto || (mat && trab))) {
    const m = mat ? Number(mat[1]) : Number(costoDirecto![1]);
    const w = trab ? Number(trab[1]) : 0;
    const o = otros ? Number(otros[1]) : 0;
    const p = Number(precio[1]);
    const res = calculateCidiCost(m, w, o, p);
    if (res) {
      const pct = res.percent !== null ? `${Math.round(res.percent)}%` : "N/A";
      const label = res.margin < 0 ? `pérdida de ${Math.abs(res.margin)}` : `ganancia de ${res.margin}`;
      return {
        text: `Costo total: ${res.total}. Con precio ${p}, tienes una ${label} (margen sobre ventas: ${pct}).`,
        intent: "cost_calc",
        supported: true,
        requestedAction: null,
        actionExecuted: false,
        limitations: [],
        nextContext: ctx,
      };
    }
  }

  // Common natural phrasing: cost first, sale price second. Explicit amounts only.
  const costThenSale = q.match(/\bcuesta\s+\$?\s*(\d+(?:\.\d{1,2})?)(?!\d|[.,]\d)\s*(?:pesos|mxn)?\s*(?:,?\s*y\s+(?:lo\s+)?vendo|,?\s*y\s+lo\s+vendi)\s+a\s+\$?\s*(\d+(?:\.\d{1,2})?)(?!\d|[.,]\d)/);
  if (costThenSale) {
    const cost = Number(costThenSale[1]);
    const sale = Number(costThenSale[2]);
    const res = calculateCidiCost(cost, 0, 0, sale);
    if (res) {
      const result = res.margin < 0 ? `pierdes $${Math.abs(res.margin)}` : res.margin > 0 ? `ganas $${res.margin}` : "no ganas ni pierdes";
      return {
        text: `Si te cuesta $${cost} y lo vendes a $${sale}, ${result} por unidad, antes de cualquier gasto que no hayas incluido en el costo.`,
        intent: "cost_calc", supported: true, requestedAction: null, actionExecuted: false,
        limitations: [], nextContext: ctx,
      };
    }
  }

  // 13. Economic disagreement (selling below cost)
  const sellBelow = q.match(/vendo a \$?(\d+(?:\.\d+)?).*cuesta \$?(\d+(?:\.\d+)?)/);
  if (sellBelow || /(por debajo de mi costo|bajar precios para competir)/i.test(q)) {
    if (sellBelow) {
      const sale = Number(sellBelow[1]);
      const cost = Number(sellBelow[2]);
      const diff = cost - sale;
      if (diff > 0) {
        return {
          text: `Si vendes a $${sale} algo que cuesta $${cost}, pierdes $${diff} por unidad antes de otros gastos. ¿Revisamos tus costos antes de decidir?`,
          intent: "economic_disagreement",
          supported: true,
          requestedAction: null,
          actionExecuted: false,
          limitations: [],
          nextContext: ctx,
        };
      }
    }
    return {
      text: "Vender por debajo del costo puede atraer clientes, pero cada pieza te dejaría una pérdida. ¿Revisamos los costos?",
      intent: "economic_disagreement",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 14. Economic care / rent / material need
  if (/(no pago la renta|necesidad material|si no trabajo hoy)/i.test(q)) {
    return {
      text: "Entiendo que cubrir la renta es prioridad. No se resuelve solo con descansar; si te sirve, podemos priorizar lo mínimo indispensable hoy.",
      intent: "economic_care",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 15. Growth / dissent on money & wellbeing
  if (/(negocio pequeno|vivir bien|exito si incluye dinero|no estoy de acuerdo con tu idea)/i.test(q)) {
    return {
      text: "Tiene sentido. Cada persona define qué ingresos necesita y cómo equilibra su tiempo y bienestar.",
      intent: "growth_choice",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 16. Night shift
  if (/(trabajo de noche|duermo durante el dia|dormir a las 11)/i.test(q)) {
    return {
      text: "Tienes razón, no hay un horario único válido para todas las personas. Tus ritmos de descanso dependen de tu jornada.",
      intent: "night_shift",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 17. Accessible food
  if (/(frijoles|tortillas|comer como recomiendan|poco dinero.*preparar)/i.test(q)) {
    return {
      text: "Con lo que tienes a mano puedes resolver algo sencillo y rendidor, sin seguir planes caros ni complicados.",
      intent: "accessible_food",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 18. Rest / late night ideas
  if (/(muchas ideas|ya es tarde|de madrugada|terminar todo)/i.test(q)) {
    return {
      text: "Si quieres, puedes anotar dónde te quedaste para retomarlo después, sin necesidad de resolverlo todo ahora.",
      intent: "rest_care",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 19. Leisure
  if (/(pelicula|peliculas|no hice nada productivo|no hice nada mas)/i.test(q)) {
    return {
      text: "¿Viste alguna buena?",
      intent: "leisure",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // 20. Absence without guilt
  if (/(no te use|meses sin entrar|hace mucho que no)/i.test(q)) {
    return {
      text: "Hola de nuevo. Puedes volver cuando te sirva, sin pendientes.",
      intent: "absence",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // Everyday conversation: exact phrases, after safety/privacy and explicit actions.
  const phrase = q.replace(/[¡!¿?.,;:]+/g, " ").replace(/\s+/g, " ").trim();
  if (/^(?:hola(?: cidi)?(?: que tal| como estas)?|buenas(?: tardes| noches)?|buenos dias|que tal|como estas|hey(?: cidi)?)$/.test(phrase)) {
    return {
      text: "¡Hola! Soy Cidi. Podemos pensar juntos en una idea, explorar una misión o conversar sin prisa. ¿Qué te gustaría hacer?",
      intent: "greeting", supported: true, requestedAction: null, actionExecuted: false,
      limitations: [], nextContext: ctx,
    };
  }
  if (/^(?:hola(?: cidi)? )?(?:quien eres(?: cidi)?|que eres|eres una ia|que puedes hacer|como funcionas)$/.test(phrase)) {
    return {
      text: "Soy Cidi, el compañero de aprendizaje de CÍDIKS. En esta versión respondo mediante reglas locales, no mediante IA generativa. Puedo ayudarte con costos, algunas decisiones de negocio y rutas de aprendizaje. Si algo queda fuera de mi alcance, te lo diré.",
      intent: "identity", supported: true, requestedAction: null, actionExecuted: false,
      limitations: [], nextContext: ctx,
    };
  }

  // 21. Listen without advice (respects noAdvice in session)
  if (/(no quiero consejos|solo contarlo|solo necesitaba|desahogarme|harto de mi negocio|no quiero que me sermonees)/i.test(q) || ctx.noAdvice) {
    return {
      text: "Claro. Te leo, sin convertirlo en una tarea ni darte consejos.",
      intent: "listen",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: { ...ctx, noAdvice: true },
    };
  }

  // Orientation uses only the routes already available in Comunidad.
  if (/^(?:quiero (?:empezar|iniciar|poner) (?:un|mi) negocio(?: por donde (?:comienzo|empiezo))?|por donde (?:comienzo|empiezo)|como (?:empezar|iniciar) un negocio)$/.test(phrase)) {
    return {
      text: "Podemos empezar por identificar qué quieres ofrecer, a quién le serviría y cuánto te cuesta producirlo. En la ruta «Empezar a vender» encontrarás misiones para practicar. ¿Ya tienes una idea o estás buscando una?",
      intent: "learning_guidance", supported: true, requestedAction: null, actionExecuted: false,
      limitations: [], nextContext: ctx,
    };
  }
  if (/^(?:que puedo aprender(?: en cidiks(?: comunidad)?)?|que cursos hay|que rutas hay|que puedo estudiar)$/.test(phrase)) {
    return {
      text: "En CÍDIKS Comunidad puedes practicar tres rutas gratuitas: Empezar a vender, Organizar mi negocio y Mejorar mi presencia digital. Debajo de esta conversación tienes los enlaces. Elige la que te sirva; no necesitas terminar todas.",
      intent: "learning_guidance", supported: true, requestedAction: null, actionExecuted: false,
      limitations: [], nextContext: ctx,
    };
  }

  // 22. Direct price calculation guidance
  if (/(como calculo mi precio|calcular mi precio|como poner precio)/i.test(q)) {
    return {
      text: "Suma tus materiales, tu tiempo de trabajo y otros gastos; sobre ese costo total define un margen realista. Si quieres, dime los montos y lo calculamos.",
      intent: "cost_calc",
      supported: true,
      requestedAction: null,
      actionExecuted: false,
      limitations: [],
      nextContext: ctx,
    };
  }

  // Honest fallback
  return {
    text: "No tengo una respuesta segura para esa solicitud en el piloto local. ¿Podrías precisarla o usar los escenarios de prueba?",
    intent: "unsupported_limit",
    supported: false,
    requestedAction: null,
    actionExecuted: false,
    limitations: ["Motor local determinista sin comprensión general."],
    nextContext: ctx,
  };
}

export function mapIntentToCidiVisualState(intent: SoulIntent | null, quiet: boolean): CidiVisualState {
  if (quiet || intent === "silence_toggle") return "silent";
  if (!intent) return "idle";
  if (intent === "listen") return "listening";
  if (intent === "learning_guidance" || intent === "cost_calc" || intent === "economic_disagreement" || intent === "cultural_sovereignty") return "guiding";
  if (intent === "rest_care" || intent === "economic_care" || intent === "safety_urgency") return "caring";
  if (intent === "greeting" || intent === "leisure" || intent === "absence") return "happy";
  if (intent === "context_correction" || intent === "memory_query") return "curious";
  return "responding";
}
