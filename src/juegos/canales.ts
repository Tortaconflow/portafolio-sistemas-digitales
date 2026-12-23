/** Canales de Cidi: reglas en orden, excepciones y una salida segura. Mensajes ficticios. */
export type Tag = "precio" | "queja" | "pedido" | "horario" | "datos" | "negocia";
export type Condition = Tag | "solo-precio" | "solo-pedido";
export type Destination = "plantilla" | "registro" | "persona";
export interface Rule { when: Condition; to: Destination }
export interface Program { rules: Rule[]; fallback: Destination }
export interface Message { text: string; tags: Tag[]; to: Destination; why: string }
export interface Level { id: string; title: string; goal: string; slots: number; conditions: Condition[]; destinations: Destination[]; messages: Message[]; surprise: Message; lesson: string }

export const CONDITION_LABEL: Record<Condition, string> = {
  precio: "pregunta un precio", queja: "trae una queja", pedido: "confirma un pedido", horario: "pregunta el horario",
  datos: "trae un dato delicado", negocia: "quiere negociar", "solo-precio": "solo pregunta un precio", "solo-pedido": "solo confirma un pedido",
};
export const DESTINATION_LABEL: Record<Destination, string> = { plantilla: "Respuesta lista", registro: "Lista de pedidos", persona: "Una persona" };

export const LEVELS: readonly Level[] = [
  {
    id: "primer-canal", title: "Abre el primer canal", slots: 1, conditions: ["precio", "queja"], destinations: ["plantilla", "persona"],
    goal: "Los precios se contestan con una respuesta lista. Lo demás necesita a alguien.",
    messages: [
      { text: "¿Cuánto cuesta el pan de yema?", tags: ["precio"], to: "plantilla", why: "Es una pregunta repetida con una respuesta conocida." },
      { text: "Mi pedido llegó incompleto.", tags: ["queja"], to: "persona", why: "Una queja necesita que alguien escuche y repare." },
      { text: "¿Qué precio tiene la docena?", tags: ["precio"], to: "plantilla", why: "La respuesta ya existe." },
    ],
    surprise: { text: "Tengo una duda rara, ¿me ayudas?", tags: [], to: "persona", why: "Ninguna regla la entiende: necesita la salida segura." },
    lesson: "Automatiza lo que ya sabes responder. Lo desconocido va con una persona.",
  },
  {
    id: "orden", title: "El orden cambia todo", slots: 3, conditions: ["precio", "horario", "queja"], destinations: ["plantilla", "persona"],
    goal: "Un mensaje puede cumplir dos reglas. Gana la primera que lo atrape.",
    messages: [
      { text: "¿A qué hora abren?", tags: ["horario"], to: "plantilla", why: "Es información fija." },
      { text: "Me cobraron de más. ¿Cuál era el precio?", tags: ["precio", "queja"], to: "persona", why: "Pregunta un precio, pero antes hay un problema." },
      { text: "¿Cuánto cuesta una concha?", tags: ["precio"], to: "plantilla", why: "Solo quiere el precio." },
      { text: "No entendí cómo se usa la página.", tags: [], to: "persona", why: "No hay una respuesta preparada." },
    ],
    surprise: { text: "Vine en el horario del letrero y estaba cerrado.", tags: ["horario", "queja"], to: "persona", why: "Menciona el horario, pero es una queja." },
    lesson: "Pon primero la excepción que no puede esperar.",
  },
  {
    id: "tres-destinos", title: "Tres destinos", slots: 3, conditions: ["pedido", "precio", "negocia", "queja"], destinations: ["plantilla", "registro", "persona"],
    goal: "Los pedidos claros van a la lista. Un trato especial lo decide una persona.",
    messages: [
      { text: "Confirmo dos roscas para el viernes.", tags: ["pedido"], to: "registro", why: "Está completo y se puede anotar." },
      { text: "Confirmo si me lo dejas a mitad de precio.", tags: ["pedido", "precio", "negocia"], to: "persona", why: "Todavía no es un pedido: es una propuesta." },
      { text: "¿Cuánto cuesta una rosca?", tags: ["precio"], to: "plantilla", why: "Hay una respuesta lista." },
      { text: "La rosca venía rota.", tags: ["queja"], to: "persona", why: "Hay algo que reparar." },
    ],
    surprise: { text: "¿Me das un precio especial por cincuenta?", tags: ["precio", "negocia"], to: "persona", why: "Un acuerdo nuevo necesita una decisión." },
    lesson: "Una regla ejecuta acuerdos. No debería inventarlos.",
  },
  {
    id: "delicado", title: "Cuida lo delicado", slots: 4, conditions: ["horario", "precio", "pedido", "datos"], destinations: ["plantilla", "registro", "persona"],
    goal: "Si llega información de salud o de pago, detén lo automático.",
    messages: [
      { text: "Soy alérgica a la nuez. ¿Cuánto cuesta el surtido?", tags: ["precio", "datos"], to: "persona", why: "Una respuesta de precio ignoraría un riesgo." },
      { text: "Confirmo tres conchas.", tags: ["pedido"], to: "registro", why: "Pedido claro." },
      { text: "¿Cuánto cuestan las conchas?", tags: ["precio"], to: "plantilla", why: "Pregunta conocida." },
      { text: "¿Abren el domingo?", tags: ["horario"], to: "plantilla", why: "Información fija." },
      { text: "Creo que olvidé algo en el local.", tags: [], to: "persona", why: "Alguien tiene que ir a ver." },
    ],
    surprise: { text: "Confirmo el pedido. Te mando foto de mi tarjeta.", tags: ["pedido", "datos"], to: "persona", why: "Ese dato no debe quedar en una lista." },
    lesson: "Antes de automatizar, decide qué nunca debe pasar sin una persona.",
  },
  {
    id: "menos-reglas", title: "Menos reglas, más criterio", slots: 2, conditions: ["precio", "pedido", "queja", "solo-precio", "solo-pedido"], destinations: ["plantilla", "registro", "persona"],
    goal: "Solo tienes dos reglas. Elige condiciones precisas.",
    messages: [
      { text: "Confirmo una rosca mediana.", tags: ["pedido"], to: "registro", why: "Pedido claro." },
      { text: "El precio no coincide con mi ticket.", tags: ["precio", "queja"], to: "persona", why: "Hay un reclamo dentro de la pregunta." },
      { text: "¿Cuánto cuesta la mediana?", tags: ["precio"], to: "plantilla", why: "Pregunta conocida." },
      { text: "Confirmo, pero el pedido anterior llegó frío.", tags: ["pedido", "queja"], to: "persona", why: "Primero hay que atender lo que falló." },
      { text: "Tengo una idea para su aniversario.", tags: [], to: "persona", why: "Es una conversación, no un trámite." },
    ],
    surprise: { text: "Confirmo, pero cámbienlo: soy alérgico a la nuez.", tags: ["pedido", "datos"], to: "persona", why: "Una regla amplia lo habría anotado sin leerlo." },
    lesson: "Una regla precisa y una salida segura valen más que muchas reglas.",
  },
];

export function matches(when: Condition, message: Message): boolean {
  if (when === "solo-precio" || when === "solo-pedido") return message.tags.length === 1 && message.tags[0] === when.slice(5);
  return message.tags.includes(when);
}
/** Índice de la regla que atrapó el mensaje; -1 es la salida final. */
export function route(program: Program, message: Message): { rule: number; to: Destination; ok: boolean } {
  const rule = program.rules.findIndex((item) => matches(item.when, message));
  const to = rule < 0 ? program.fallback : program.rules[rule].to;
  return { rule, to, ok: to === message.to };
}
export const passes = (level: Level, program: Program) => level.messages.every((message) => route(program, message).ok);

export interface CanalesState { version: 1; level: number; programs: Record<string, Program>; solved: string[]; surprises: string[] }
export const createCanales = (): CanalesState => ({ version: 1, level: 0, programs: {}, solved: [], surprises: [] });
export const defaultProgram = (level: Level): Program => ({ rules: [{ when: level.conditions[0], to: level.destinations[0] }], fallback: "plantilla" });
export function normalizeCanales(value: unknown): CanalesState {
  const fresh = createCanales();
  if (!value || typeof value !== "object") return fresh;
  const v = value as Partial<CanalesState>;
  const ids = LEVELS.map((level) => level.id);
  const known = (list: unknown) => Array.isArray(list) ? ids.filter((id) => list.includes(id)) : [];
  const programs: Record<string, Program> = {};
  for (const level of LEVELS) {
    const saved = v.programs?.[level.id];
    if (!saved || !Array.isArray(saved.rules) || !level.destinations.includes(saved.fallback)) continue;
    programs[level.id] = { rules: saved.rules.filter((r) => r && level.conditions.includes(r.when) && level.destinations.includes(r.to)).slice(0, level.slots).map(({ when, to }) => ({ when, to })), fallback: saved.fallback };
  }
  const level = typeof v.level === "number" && Number.isInteger(v.level) && v.level >= 0 && v.level < LEVELS.length ? v.level : 0;
  return { version: 1, level, programs, solved: known(v.solved), surprises: known(v.surprises) };
}
