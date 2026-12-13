/** First IA lesson: deterministic fictional cases; no generated evaluation. */
export type IAChoiceId = "matizar" | "alcance" | "medir";
export type IAClaimDecision = "conservar" | "proponer" | "comprobar";
export type IASelfCheck = "pendiente" | "revisar" | "en-proceso" | "sustentado";

export interface IAChoiceAttempt {
  choiceId: IAChoiceId;
  reason: string;
}

export interface IAVerificationSheet {
  context: "ficticio" | "escolar" | "propio";
  question: string;
  original: string;
  source: string;
  decision: "conservar" | "acotar" | "proponer" | "preguntar" | "quitar";
  revision: string;
  reason: string;
  changingEvidence: string;
  status: "borrador-revisado" | "pendiente-comprobar" | "aplicado-con-evidencia";
}

export interface IAState {
  version: 1;
  step: number;
  unlockedStep: number;
  prediction: string;
  choiceId: IAChoiceId | null;
  reason: string;
  revealed: boolean;
  attempts: IAChoiceAttempt[];
  exampleHidden: boolean;
  retrieval: string;
  usedHint: boolean;
  transfer: {
    claims: { free: IAClaimDecision | null; time: IAClaimDecision | null; room: IAClaimDecision | null };
    revision: string;
    reason: string;
    changingEvidence: string;
    reviewed: boolean;
    usedHelp: boolean;
  };
  selfCheck: { support: IASelfCheck; relevance: IASelfCheck; reasoning: IASelfCheck };
  sheet: IAVerificationSheet;
  finished: boolean;
}

export const IA_STEPS = ["Observa", "Conecta", "Decide", "Recuerda", "Prueba", "Llévatelo"] as const;
export const IA_ORIGINAL = "La primera entrega será tu catálogo publicado este viernes. Con él vas a reducir las preguntas repetidas por WhatsApp.";
export const IA_SCHOOL_ORIGINAL = "El repaso gratuito será el sábado a las 9 en el aula 20. Practicar juntos podría ayudarnos a llegar con menos dudas.";

export const IA_FACTS = [
  { id: "E1", text: "Se propone una maqueta de tres productos. Todavía no es una web publicada." },
  { id: "E2", text: "Fecha y precio siguen pendientes de acuerdo." },
  { id: "E3", text: "Se busca facilitar consultas. No se ha medido reducción de preguntas ni aumento de ventas." },
] as const;

export const IA_SCHOOL_FACTS = [
  { id: "P1", text: "Se propone el sábado a las 9. El grupo aún debe acordar el horario." },
  { id: "P2", text: "No hay un aula autorizada." },
  { id: "P3", text: "La actividad propuesta no tendrá cobro. Ya prepararon un ejercicio." },
  { id: "P4", text: "La pregunta es: ¿qué sabemos ya para organizarnos?" },
] as const;

export const IA_CHOICES: ReadonlyArray<{
  id: IAChoiceId;
  title: string;
  label: string;
  result: string;
  explanation: string;
  condition: string;
}> = [
  {
    id: "matizar",
    title: "Ajustar la promesa",
    label: "Cambiar «vas a reducir» por «podrías reducir» y conservar el resto.",
    result: "Corregiste una parte",
    explanation: "La posibilidad deja de ser garantía, pero aún prometes publicar el viernes. E1 habla de una maqueta y E2 no confirma fecha. Falta revisar qué entregas y cuándo.",
    condition: "Esta estrategia serviría si el alcance y la fecha ya estuvieran acordados y solo faltara matizar el efecto esperado.",
  },
  {
    id: "alcance",
    title: "Aclarar lo acordado",
    label: "Contestar con el alcance propuesto y señalar lo que falta acordar.",
    result: "Puedes responder con los datos disponibles",
    explanation: "E1 respalda una maqueta de tres productos; E2 deja fecha y precio pendientes; E3 expresa un propósito. Puedes responder al encargo sin completar esos huecos con suposiciones.",
    condition: "Aún falta redactar una respuesta sustentada. Elegir esta carta no demuestra por sí solo que puedas aplicarlo.",
  },
  {
    id: "medir",
    title: "Buscar una medición",
    label: "Pedir un registro de preguntas por WhatsApp antes de contestar.",
    result: "Buscaste un dato útil para otra pregunta",
    explanation: "El registro ayudaría a investigar ahorro. Para explicar la primera entrega, E1 y E2 ya permiten responder. Esperar la medición retrasa una respuesta que sí puedes preparar.",
    condition: "Esta información sería necesaria si te preguntaran cuánto tiempo ahorrará el catálogo. El dato útil depende de la pregunta.",
  },
];

export function createIAState(): IAState {
  return {
    version: 1, step: 0, unlockedStep: 0, prediction: "", choiceId: null, reason: "", revealed: false,
    attempts: [], exampleHidden: false, retrieval: "", usedHint: false,
    transfer: { claims: { free: null, time: null, room: null }, revision: "", reason: "", changingEvidence: "", reviewed: false, usedHelp: false },
    selfCheck: { support: "pendiente", relevance: "pendiente", reasoning: "pendiente" },
    sheet: { context: "ficticio", question: "", original: "", source: "", decision: "proponer", revision: "", reason: "", changingEvidence: "", status: "pendiente-comprobar" },
    finished: false,
  };
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function text(value: unknown): string { return typeof value === "string" ? value : ""; }
function choice(value: unknown): IAChoiceId | null { return IA_CHOICES.some((item) => item.id === value) ? value as IAChoiceId : null; }
function oneOf(value: unknown, options: readonly string[]): boolean { return typeof value === "string" && options.includes(value); }
function claim(value: unknown): IAClaimDecision | null { return oneOf(value, ["conservar", "proponer", "comprobar"]) ? value as IAClaimDecision : null; }
function check(value: unknown): IASelfCheck { return oneOf(value, ["revisar", "en-proceso", "sustentado"]) ? value as IASelfCheck : "pendiente"; }
function boundedStep(value: unknown): number { return typeof value === "number" && Number.isInteger(value) ? Math.min(5, Math.max(0, value)) : 0; }

/** Salvage known fields without truncating valid written work. Raw backup preservation is handled by the host. */
export function normalizeIAState(value: unknown): IAState {
  const initial = createIAState();
  const input = record(value);
  const transfer = record(input.transfer);
  const claims = record(transfer.claims);
  const review = record(input.selfCheck);
  const sheet = record(input.sheet);
  const unlockedStep = boundedStep(input.unlockedStep);
  const choiceId = choice(input.choiceId);
  return {
    ...initial,
    step: Math.min(boundedStep(input.step), unlockedStep), unlockedStep,
    prediction: text(input.prediction), choiceId, reason: text(input.reason), revealed: input.revealed === true && choiceId !== null,
    attempts: Array.isArray(input.attempts) ? input.attempts.flatMap((attempt) => {
      const item = record(attempt); const id = choice(item.choiceId);
      return id && typeof item.reason === "string" ? [{ choiceId: id, reason: item.reason }] : [];
    }) : [],
    exampleHidden: input.exampleHidden === true, retrieval: text(input.retrieval), usedHint: input.usedHint === true,
    transfer: { claims: { free: claim(claims.free), time: claim(claims.time), room: claim(claims.room) }, revision: text(transfer.revision), reason: text(transfer.reason), changingEvidence: text(transfer.changingEvidence), reviewed: transfer.reviewed === true, usedHelp: transfer.usedHelp === true },
    selfCheck: { support: check(review.support), relevance: check(review.relevance), reasoning: check(review.reasoning) },
    sheet: {
      context: oneOf(sheet.context, ["ficticio", "escolar", "propio"]) ? sheet.context as IAVerificationSheet["context"] : "ficticio",
      question: text(sheet.question), original: text(sheet.original), source: text(sheet.source),
      decision: oneOf(sheet.decision, ["conservar", "acotar", "proponer", "preguntar", "quitar"]) ? sheet.decision as IAVerificationSheet["decision"] : "proponer",
      revision: text(sheet.revision), reason: text(sheet.reason), changingEvidence: text(sheet.changingEvidence),
      status: oneOf(sheet.status, ["borrador-revisado", "pendiente-comprobar", "aplicado-con-evidencia"]) ? sheet.status as IAVerificationSheet["status"] : "pendiente-comprobar",
    },
    finished: input.finished === true,
  };
}

export function canAdvanceIA(state: IAState): boolean {
  switch (state.step) {
    case 0: return state.prediction.trim().length > 0;
    case 1: return true;
    case 2: return state.revealed && state.choiceId !== null && state.reason.trim().length > 0;
    case 3: return state.exampleHidden && state.retrieval.trim().length > 0;
    case 4: return canReviewIATransfer(state) && state.transfer.reviewed;
    default: return false;
  }
}

export function canReviewIATransfer(state: IAState): boolean {
  return Object.values(state.transfer.claims).every(Boolean)
    && [state.transfer.revision, state.transfer.reason, state.transfer.changingEvidence].every((value) => value.trim().length > 0);
}

export function revealIAChoice(state: IAState): IAState {
  if (!state.choiceId || !state.reason.trim() || state.revealed) return state;
  return { ...state, revealed: true, attempts: [...state.attempts, { choiceId: state.choiceId, reason: state.reason }] };
}

export function replayIAChoice(state: IAState): IAState {
  return { ...state, step: 2, unlockedStep: Math.max(2, state.unlockedStep), choiceId: null, reason: "", revealed: false };
}

export function advanceIA(state: IAState): IAState {
  if (!canAdvanceIA(state)) return state;
  const nextStep = state.step + 1;
  const sheetIsBlank = [state.sheet.question, state.sheet.original, state.sheet.source, state.sheet.revision, state.sheet.reason, state.sheet.changingEvidence].every((value) => !value.trim());
  return {
    ...state,
    step: nextStep,
    unlockedStep: Math.max(state.unlockedStep, nextStep),
    sheet: nextStep === 5 && sheetIsBlank ? {
      ...state.sheet,
      context: "ficticio", question: "¿Qué sabemos ya para organizar el repaso?", original: IA_SCHOOL_ORIGINAL,
      source: "Ficha del caso ficticio: P1, horario propuesto; P2, aula pendiente; P3, sin cobro y ejercicio preparado; P4, informar lo conocido.",
      revision: state.transfer.revision, reason: state.transfer.reason, changingEvidence: state.transfer.changingEvidence,
    } : state.sheet,
  };
}

export function canSaveIASheet(state: IAState): boolean {
  return [state.sheet.question, state.sheet.original, state.sheet.source, state.sheet.revision, state.sheet.reason, state.sheet.changingEvidence].every((value) => value.trim().length > 0);
}

export function buildIAEvidence(state: IAState): string {
  const sheet = state.sheet;
  const lines = [
    "CÍDIKS · Ficha de verificación", "Unidad 1 · Verificar antes de enviar", "",
    `CONTEXTO: ${sheet.context === "ficticio" ? "ejercicio ficticio" : sheet.context === "escolar" ? "escolar" : "propio"}`,
    `PREGUNTA: ${sheet.question}`, `FRASE INICIAL: ${sheet.original}`, `DATO O FUENTE: ${sheet.source}`,
    `DECISIÓN: ${sheet.decision}`, `REDACCIÓN REVISADA: ${sheet.revision}`, `POR QUÉ CAMBIÉ: ${sheet.reason}`,
    `QUÉ DATO CAMBIARÍA MI DECISIÓN: ${sheet.changingEvidence}`, `ESTADO DECLARADO: ${sheet.status.replaceAll("-", " ")}`,
    "", "MI RECORRIDO", `Predicción inicial: ${state.prediction}`,
    ...state.attempts.map((attempt, index) => `Intento ${index + 1} · ${IA_CHOICES.find((item) => item.id === attempt.choiceId)?.title}: ${attempt.reason}`),
    `Preguntas para recordar: ${state.retrieval}`, `Pista de recuerdo consultada: ${state.usedHint ? "sí" : "no"}`,
    `Guía del caso nuevo consultada: ${state.transfer.usedHelp ? "sí" : "no"}`,
    `Revisión propia — respaldo: ${state.selfCheck.support}; pertinencia: ${state.selfCheck.relevance}; justificación: ${state.selfCheck.reasoning}.`,
    "", "Este registro conserva una práctica y una revisión personal. No es una calificación automática ni un certificado. Los dos casos de la lección son ficticios.",
  ];
  return lines.join("\n\n");
}
