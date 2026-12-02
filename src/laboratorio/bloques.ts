// CÍDIKS Aprende 2.0 · Laboratorio: sistema de bloques educativos.
//
// Una misión del laboratorio es una lista de bloques de datos (sin JSX). LabMission.tsx los convierte
// en HTML estático legible sin JavaScript y laboratorio-app.ts añade la interacción. Para crear una
// misión nueva se escribe un archivo de datos; no se programa una página.
//
// Cinco momentos pedagógicos, siempre en este orden: Engancha → Decide → Comprende → Aplica → Crece.

import type { CommunityRouteId } from "../comunidad.ts";

export type Moment = "engancha" | "decide" | "comprende" | "aplica" | "crece";

export const MOMENTS: readonly { id: Moment; label: string; purpose: string }[] = [
  { id: "engancha", label: "Engancha", purpose: "Una situación concreta despierta la curiosidad antes de cualquier teoría." },
  { id: "decide", label: "Decide", purpose: "Eliges antes de conocer la explicación; equivocarte no cuesta nada." },
  { id: "comprende", label: "Comprende", purpose: "El concepto se ve: causas, efectos y comparaciones." },
  { id: "aplica", label: "Aplica", purpose: "Una acción real con tu negocio o con tu idea." },
  { id: "crece", label: "Crece", purpose: "Qué practicaste, cómo usarlo y a dónde seguir." },
];

/** Etapas del recorrido de compra que usa el diagrama de causa y efecto. */
export type FunnelStageId = "atencion" | "interes" | "confianza" | "informacion" | "contacto" | "pedido";
export type Change = "sube" | "igual" | "baja" | "incierto";

export interface SimulatedComment {
  author: string;
  text: string;
  /** Es una pregunta del cliente que la publicación no responde. */
  unansweredQuestion?: boolean;
}

/** Publicación ficticia. Todo lo que muestra es parte de la simulación. */
export interface SimulatedPost {
  author: string;
  place: string;
  when: string;
  caption: string;
  /** Ruta de una ilustración propia (no fotografía de una persona real). */
  illustration: string;
  illustrationAlt: string;
  reactions: number;
  commentCount: number;
  orders: number;
  /** Comentarios visibles (una muestra de commentCount). */
  comments: readonly SimulatedComment[];
}

export interface SceneBlock {
  kind: "escena";
  id: string;
  moment: "engancha";
  title: string;
  /** Narración breve: quién, dónde, qué pasa. */
  lead: string;
  post: SimulatedPost;
  /** Pregunta que deja la escena abierta. */
  question: string;
  /** Pista que se descubre al interactuar (lectura atenta de la escena). */
  discovery: { action: string; text: string };
}

export interface DecisionOption {
  id: string;
  label: string;
  /** Lo que haría la persona, en una frase. */
  detail: string;
  consequence: {
    canHelp: string;
    limit: string;
    inThisScenario: string;
  };
  /** Efecto cualitativo esperado en cada etapa (simulación, no predicción numérica). */
  effects: Partial<Record<FunnelStageId, Change>>;
}

export interface DecisionBlock {
  kind: "decision";
  id: string;
  moment: "decide";
  title: string;
  context: string;
  question: string;
  options: readonly DecisionOption[];
  /** Por qué una estrategia tiene prioridad DADAS las condiciones (no es una verdad universal). */
  priority: { optionId: string; conditions: readonly string[]; why: string; whenOtherWins: string };
}

export interface FunnelBlock {
  kind: "embudo";
  id: string;
  moment: "comprende";
  title: string;
  intro: string;
  stages: readonly { id: FunnelStageId; label: string; meaning: string; signal: string }[];
  /** Predicción antes de ver la respuesta. */
  predict: string;
  leakStages: readonly FunnelStageId[];
  explanation: string;
}

export interface CompareBlock {
  kind: "comparador";
  id: string;
  moment: "comprende";
  title: string;
  intro: string;
  variants: readonly [CompareVariant, CompareVariant];
  /** Preguntas reales de quien compra; cada variante la responde o no. */
  questions: readonly { id: string; text: string; answers: readonly [string | null, string | null] }[];
  takeaway: string;
}

export interface CompareVariant {
  label: string;
  caption: string;
  illustration: string;
  illustrationAlt: string;
}

export interface ChallengeBlock {
  kind: "reto";
  id: string;
  moment: "aplica";
  title: string;
  modes: readonly { id: "negocio" | "idea"; label: string; prompt: string }[];
  checklist: readonly { id: string; label: string; fix: string }[];
  /** Constructor de publicación: cada campo cubre un punto de la lista. */
  builder: { intro: string; fields: readonly { id: string; label: string; placeholder: string; covers: string }[] };
  evidence: string;
}

/**
 * Microvideo o pieza audiovisual de CÍDIKS Studio (motor ALMA). Siempre opcional: la misión funciona
 * sin él. Solo se muestra cuando está "disponible"; los "planeados" documentan la producción pendiente.
 */
export interface MediaBlock {
  kind: "medio";
  id: string;
  moment: Moment;
  title: string;
  format: "microvideo" | "historia" | "explicacion" | "animacion" | "documental" | "simulacion";
  /** Para qué sirve pedagógicamente; si no hay razón, no se produce. */
  purpose: string;
  status: "planeado" | "disponible";
  /** 15 a 40 segundos. */
  durationSec: number;
  /** Transcripción completa: alternativa accesible y para conexiones lentas. Obligatoria. */
  transcript: string;
  src?: string;
  poster?: string;
  /** Subtítulos WebVTT. Obligatorios si está disponible. */
  captions?: string;
  sizeKb?: number;
  narration: { provider: "ninguna" | "voz-humana" | "elevenlabs"; status: "no-aplica" | "guion" | "grabada" };
  producer: "CÍDIKS Studio";
  /** Consentimiento de personas reales que aparezcan. */
  consent: "no-aplica" | "pendiente" | "firmado";
}

export interface GrowBlock {
  kind: "crece";
  id: string;
  moment: "crece";
  skill: string;
  learned: readonly string[];
  useIt: string;
  nextMissionId: string;
  guideSlug: string;
  courseIds: readonly string[];
}

export type LabBlock =
  | SceneBlock
  | DecisionBlock
  | FunnelBlock
  | CompareBlock
  | ChallengeBlock
  | MediaBlock
  | GrowBlock;

export interface LabMission {
  /** Segmento de URL: /comunidad/laboratorio/<id>/ */
  id: string;
  /** Misión v1 equivalente (control A). Comparten el registro de avance. */
  controlMissionId: string;
  routeId: CommunityRouteId;
  title: string;
  minutes: number;
  /** Aviso visible de que personajes y cifras son ficticios. */
  simulationNotice: string;
  blocks: readonly LabBlock[];
}

/** Niveles de avance en una habilidad. Ninguno certifica dominio. */
export const SKILL_LEVELS = {
  explorada: { label: "Explorada", meaning: "Abriste la misión y conociste el problema." },
  practicada: { label: "Practicada", meaning: "Tomaste decisiones y completaste el reto con un caso." },
  aplicada: { label: "Aplicada", meaning: "Dijiste que la usaste en una publicación real de tu negocio (autodeclarado)." },
} as const;
export type SkillLevel = keyof typeof SKILL_LEVELS;

export const labPath = (mission: Pick<LabMission, "id">) => `/comunidad/laboratorio/${mission.id}/`;
export const LAB_INDEX_PATH = "/comunidad/laboratorio/";

/** Pantallas visibles: los medios planeados no se muestran. */
export function visibleBlocks(mission: LabMission): LabBlock[] {
  return mission.blocks.filter((block) => block.kind !== "medio" || block.status === "disponible");
}

const MOMENT_ORDER = MOMENTS.map((m) => m.id);
const STAGES: readonly FunnelStageId[] = ["atencion", "interes", "confianza", "informacion", "contacto", "pedido"];

/** Lista de problemas; vacía si la misión cumple el contrato del laboratorio. */
export function labMissionIssues(
  mission: LabMission,
  known: { missions: readonly string[]; guides: readonly string[]; courses: readonly string[] },
): string[] {
  const issues: string[] = [];
  const at = (block: LabBlock, text: string) => issues.push(`${mission.id}/${block.id}: ${text}`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(mission.id)) issues.push(`${mission.id}: id inválido`);
  if (!known.missions.includes(mission.controlMissionId)) issues.push(`${mission.id}: la misión de control no existe`);
  if (mission.simulationNotice.trim().length < 40) issues.push(`${mission.id}: falta el aviso de simulación`);
  // Los cinco momentos, todos presentes y en orden.
  const moments = mission.blocks.map((b) => b.moment);
  for (const moment of MOMENT_ORDER)
    if (!moments.includes(moment)) issues.push(`${mission.id}: falta el momento "${moment}"`);
  for (let i = 1; i < moments.length; i++)
    if (MOMENT_ORDER.indexOf(moments[i]) < MOMENT_ORDER.indexOf(moments[i - 1]))
      issues.push(`${mission.id}: los momentos están fuera de orden`);
  // La decisión llega antes que la explicación.
  const firstDecide = mission.blocks.findIndex((b) => b.kind === "decision");
  const firstExplain = mission.blocks.findIndex((b) => b.kind === "embudo" || b.kind === "comparador");
  if (firstDecide === -1 || (firstExplain !== -1 && firstExplain < firstDecide))
    issues.push(`${mission.id}: la decisión debe ir antes de la explicación`);
  const ids = new Set<string>();
  for (const block of mission.blocks) {
    if (ids.has(block.id)) at(block, "id repetido");
    ids.add(block.id);
    switch (block.kind) {
      case "escena":
        if (block.post.comments.length > block.post.commentCount) at(block, "más comentarios visibles que el total");
        if (!block.post.illustrationAlt.trim()) at(block, "ilustración sin texto alternativo");
        break;
      case "decision": {
        if (block.options.length < 2 || block.options.length > 4) at(block, "de 2 a 4 estrategias");
        for (const option of block.options) {
          const c = option.consequence;
          if ([c.canHelp, c.limit, c.inThisScenario].some((t) => t.trim().length < 30))
            at(block, `${option.id}: cada estrategia explica beneficio, límite y su efecto en este escenario`);
          for (const stage of Object.keys(option.effects))
            if (!STAGES.includes(stage as FunnelStageId)) at(block, `${option.id}: etapa desconocida`);
        }
        if (!block.options.some((o) => o.id === block.priority.optionId)) at(block, "la prioridad apunta a una estrategia inexistente");
        if (!block.priority.conditions.length) at(block, "la prioridad debe declarar sus condiciones");
        if (block.priority.whenOtherWins.trim().length < 30) at(block, "explica cuándo otra estrategia sería mejor");
        break;
      }
      case "embudo":
        if (block.stages.map((s) => s.id).join() !== STAGES.join()) at(block, "las seis etapas, en orden");
        if (!block.leakStages.length || block.leakStages.some((s) => !STAGES.includes(s))) at(block, "fugas inválidas");
        break;
      case "comparador":
        if (block.questions.length < 3) at(block, "al menos tres preguntas de quien compra");
        if (!block.questions.some((q) => q.answers[0] === null))
          at(block, "la primera variante debe dejar al menos una pregunta sin respuesta");
        if (block.questions.some((q) => q.answers[1] === null)) at(block, "la segunda variante responde todas las preguntas");
        break;
      case "reto": {
        if (block.modes.length !== 2) at(block, "dos modos: con negocio y con una idea");
        if (block.checklist.length < 4) at(block, "al menos cuatro puntos de revisión");
        const checks = new Set(block.checklist.map((c) => c.id));
        for (const field of block.builder.fields)
          if (!checks.has(field.covers)) at(block, `el campo ${field.id} no cubre un punto de la lista`);
        break;
      }
      case "medio":
        if (block.durationSec < 15 || block.durationSec > 40) at(block, "un microvideo dura de 15 a 40 segundos");
        if (block.transcript.trim().length < 40) at(block, "transcripción obligatoria");
        if (block.status === "disponible") {
          if (!block.src || !block.captions) at(block, "un medio disponible necesita archivo y subtítulos");
          if (!block.sizeKb) at(block, "indica el peso para que la persona decida si lo descarga");
          if (block.consent === "pendiente") at(block, "no se publica sin consentimiento firmado");
        }
        if (block.narration.provider === "elevenlabs" && block.narration.status === "grabada" && block.status !== "disponible")
          at(block, "una narración grabada pertenece a un medio disponible");
        break;
      case "crece":
        if (!known.missions.includes(block.nextMissionId)) at(block, "siguiente misión inexistente");
        if (!known.guides.includes(block.guideSlug)) at(block, "guía inexistente");
        for (const course of block.courseIds) if (!known.courses.includes(course)) at(block, `curso inexistente: ${course}`);
        if (block.learned.length < 2) at(block, "al menos dos aprendizajes");
        break;
    }
  }
  return issues;
}
