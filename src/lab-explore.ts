export type LearningModeId =
  | "todos"
  | "kaizen"
  | "comercial"
  | "ia"
  | "branding"
  | "ingenieria-inversa"
  | "educacion-comparada"
  | "emprendimiento";

export const LEARNING_MODES: readonly { id: LearningModeId; label: string }[] = [
  { id: "todos", label: "Todos los modos" },
  { id: "kaizen", label: "Kaizen" },
  { id: "comercial", label: "Comercial y negociación" },
  { id: "ia", label: "Inteligencia artificial" },
  { id: "branding", label: "Branding y creatividad" },
  { id: "ingenieria-inversa", label: "Investigación e ingeniería inversa" },
  { id: "educacion-comparada", label: "Educación comparada" },
  { id: "emprendimiento", label: "Emprendimiento y estrategia" },
];

export interface ExploreCard {
  id: string;
  mode: Exclude<LearningModeId, "todos">;
  modeLabel: string;
  kind: "Principio" | "Caso" | "Experimento" | "Herramienta";
  title: string;
  insight: string;
  actionPrompt: string;
  tone: "sage" | "yellow" | "lavender" | "terracotta";
}

export const EXPLORE_CARDS: readonly ExploreCard[] = [
  {
    id: "tetr-aprender-haciendo",
    mode: "educacion-comparada",
    modeLabel: "Educación comparada",
    kind: "Principio",
    title: "Aprender construyendo negocios reales",
    insight:
      "Inspirado en modelos como Tetr College of Business: la teoría cobra sentido cuando el estudiante enfrenta clientes, márgenes y entregas reales.",
    actionPrompt: "Elige un micro-producto esta semana y valida si alguien paga por él antes de diseñar un plan de 30 páginas.",
    tone: "sage",
  },
  {
    id: "kaizen-cuello-botella",
    mode: "kaizen",
    modeLabel: "Kaizen",
    kind: "Experimento",
    title: "Mejora continua de 15 minutos",
    insight:
      "En lugar de rediseñar toda tu operación, mide una sola tarea repetitiva durante 5 días y elimina el paso que más fricción genera.",
    actionPrompt: "Anota cuántas veces respondes la misma pregunta hoy y crea una respuesta base clara.",
    tone: "yellow",
  },
  {
    id: "ia-criterio-no-prompts",
    mode: "ia",
    modeLabel: "Inteligencia artificial",
    kind: "Principio",
    title: "IA con criterio: primero el proceso, luego el agente",
    insight:
      "Automatizar un proceso confuso solo acelera el desorden. Define entradas, reglas y validación humana antes de conectar un modelo o MCP.",
    actionPrompt: "Antes de usar IA en una tarea, escribe en 3 líneas cómo sabrás si el resultado es correcto.",
    tone: "lavender",
  },
  {
    id: "branding-promesa-coherente",
    mode: "branding",
    modeLabel: "Branding y creatividad",
    kind: "Caso",
    title: "Tu marca es lo que el cliente entiende en 5 segundos",
    insight:
      "Un buen logotipo no compensa una oferta confusa. La identidad visual funciona cuando refuerza una promesa clara y verificable.",
    actionPrompt: "Muestra tu perfil o página a alguien nuevo 5 segundos y pregúntale qué vendes y para quién.",
    tone: "terracotta",
  },
  {
    id: "negociacion-valor-precio",
    mode: "comercial",
    modeLabel: "Comercial y negociación",
    kind: "Herramienta",
    title: "Defender el precio explicando el problema que resuelves",
    insight:
      "Cuando el cliente solo ve características técnicas, negocia por precio. Cuando ve el costo de no resolver su problema, evalúa el valor.",
    actionPrompt: "Reescribe tu cotización empezando por el resultado operativo que obtiene el cliente.",
    tone: "sage",
  },
  {
    id: "ingenieria-inversa-referentes",
    mode: "ingenieria-inversa",
    modeLabel: "Investigación e ingeniería inversa",
    kind: "Experimento",
    title: "Desarmar referentes sin copiarlos",
    insight:
      "Analiza qué problema resuelve una plataforma (ej. descubrimiento visual de Pinterest o bloques de Notion) y transfiere el principio a tu contexto.",
    actionPrompt: "Elige una app que uses diario y anota qué decisión de diseño reduce tu esfuerzo cognitivo.",
    tone: "lavender",
  },
  {
    id: "estrategia-foco-cidiks",
    mode: "emprendimiento",
    modeLabel: "Emprendimiento y estrategia",
    kind: "Caso",
    title: "Separar educación abierta de servicios profesionales",
    insight:
      "Regalar conocimiento fundamental construye confianza y criterio; cobrar por implementación a medida financia la sostenibilidad del proyecto.",
    actionPrompt: "Define qué parte de tu saber puede ser abierta y qué parte requiere acompañamiento dedicado.",
    tone: "yellow",
  },
];

