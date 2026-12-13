import { INITIAL_SKILLS, type InitialSkillId } from "./lab-zero-capital.ts";

export interface ZeroJourneyAttempt {
  skill: InitialSkillId;
  choices: string[];
  reflection: string;
}
export interface ZeroJourneyState {
  version: 2;
  skill: InitialSkillId | null;
  choices: string[];
  revealed: boolean;
  finished: boolean;
  reflection: string;
  attempts: ZeroJourneyAttempt[];
}
export interface ZeroJourneyChoice {
  id: string;
  label: string;
  detail: string;
  /** Hours worked now plus any hours reserved for a pending commitment. */
  hours: number;
  consequence: string;
  feedback: string;
}
export interface ZeroJourneyScene {
  id: string;
  turn: 1 | 2 | 3;
  title: string;
  situation: string;
  question: string;
  choices: ZeroJourneyChoice[];
}
export interface ZeroJourneyCommitment { label: string; hours: number; advance: number }
export interface ZeroJourneyLedger {
  cash: number;
  /** Free hours: excludes both work already done and reserved work. */
  hours: number;
  hoursSpent: number;
  hoursReserved: number;
  needCovered: boolean;
  needLabel: string;
  commitments: ZeroJourneyCommitment[];
  evidence: string[];
}
export interface ZeroJourneyEnding { id: string; title: string; summary: string; question: string; nextStep: string }
export interface ZeroJourneyHistory {
  turn: 1 | 2 | 3;
  sceneTitle: string;
  choiceId: string;
  label: string;
  hours: number;
  consequence: string;
  feedback: string;
}

type JourneyPath = Pick<ZeroJourneyAttempt, "skill" | "choices"> | Pick<ZeroJourneyState, "skill" | "choices">;
type Lead = "none" | "concrete" | "question" | "barter";
type Evidence = "none" | "sample" | "delivery";
interface Effect {
  cash?: number;
  needCovered?: boolean;
  evidence?: string;
  evidenceKind?: Evidence;
  lead?: Lead;
  commitment?: ZeroJourneyCommitment;
  outcome?: string;
}
interface ChoiceDefinition extends ZeroJourneyChoice { effect?: Effect }
interface SceneDefinition extends Omit<ZeroJourneyScene, "choices"> { choices: ChoiceDefinition[] }
interface World {
  ledger: ZeroJourneyLedger;
  evidenceKind: Evidence;
  lead: Lead;
  outcome: string;
}
interface Trace { world: World; history: ZeroJourneyHistory[]; scenes: SceneDefinition[]; selected: ChoiceDefinition[] }

const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
const isSkill = (value: unknown): value is InitialSkillId => INITIAL_SKILLS.some((skill) => skill.id === value);
const product = (skill: InitialSkillId) => skill === "diseno" ? "una pieza con precios legibles" : skill === "redaccion" ? "un aviso breve que explica qué se ofrece y cómo pedirlo" : "un registro sencillo para ordenar pedidos";
const freshWorld = (): World => ({
  ledger: { cash: 0, hours: 10, hoursSpent: 0, hoursReserved: 0, needCovered: false, needLabel: "Impresiones para mi proyecto", commitments: [], evidence: [] },
  evidenceKind: "none", lead: "none", outcome: "en-curso",
});
export const createZeroJourney = (): ZeroJourneyState => ({ version: 2, skill: null, choices: [], revealed: false, finished: false, reflection: "", attempts: [] });

function firstScene(skill: InitialSkillId): SceneDefinition {
  const work = product(skill);
  return {
    id: "primer-paso", turn: 1, title: "Tu habilidad también es un recurso",
    situation: "Tienes $0 y diez horas libres esta semana. Necesitas impresiones para un proyecto. Un negocio propone ocho horas de trabajo a cambio de mencionarte en sus redes; esa difusión no cubre tus impresiones.",
    question: "¿Cómo empezarías sin comprometer toda tu semana?",
    choices: [
      { id: "trueque-impresiones", label: "Acordar una entrega a cambio de impresiones", detail: "4 h de acuerdo, producción y revisión. Pides un intercambio que cubra tu necesidad.", hours: 4,
        consequence: `En este caso, una imprenta acepta ${work} por las impresiones acordadas. Delimitan una revisión, haces la entrega y recibes tus impresiones. No cambia tu efectivo.`,
        feedback: "Cubrir una necesidad también usa tiempo. Antes de aceptar, comprueba qué recibirás, qué entregarás y si ese intercambio te sirve; puedes rechazarlo.",
        effect: { needCovered: true, evidenceKind: "delivery", evidence: `Entrega revisada: ${work}.` } },
      { id: "muestra-propia", label: "Crear una muestra pequeña de mi trabajo", detail: "2 h para preparar y revisar una muestra. Mantienes más tiempo disponible.", hours: 2,
        consequence: `Preparas ${work} para un negocio ficticio y corriges una duda que detecta una compañera. Tienes una muestra; nadie la ha contratado ni debes trabajo a otra persona.`,
        feedback: "Una muestra explica lo que puedes aportar. No demuestra demanda: todavía necesitas escuchar una necesidad y acordar condiciones.",
        effect: { evidenceKind: "sample", evidence: `Muestra propia: ${work}.` } },
      { id: "rechazar-difusion", label: "Rechazar ocho horas a cambio de difusión incierta", detail: "1 h para escuchar, aclarar y declinar el intercambio. Conservas tu tiempo.", hours: 1,
        consequence: "Explicas que la propuesta no cubre lo que necesitas y no aceptas el encargo. Conservas nueve horas. No recibes dinero ni impresiones, y tampoco quedas con una obligación.",
        feedback: "Decir que no puede proteger un límite. Ahora puedes buscar otro acuerdo o preparar una alternativa; rechazar esta propuesta no mide tu capacidad." },
    ],
  };
}

function secondScene(skill: InitialSkillId, world: World): SceneDefinition {
  const work = product(skill);
  if (world.evidenceKind === "delivery") return {
    id: "desde-una-entrega", turn: 2, title: "Ya entregaste algo. ¿A quién le sirve?",
    situation: `El intercambio anterior dejó tus impresiones cubiertas y una entrega revisada: ${work}. Te quedan ${world.ledger.hours} horas libres; mostrarla requiere permiso de la imprenta.`,
    question: "¿Cómo averiguarías si ese trabajo resuelve otra necesidad?",
    choices: [
      { id: "mostrar-entrega", label: "Mostrar mi entrega y preguntar por una necesidad", detail: "2 h para pedir permiso, conversar y entender el alcance.", hours: 2,
        consequence: "La imprenta autoriza una muestra sin datos de clientes. Otra persona la ve, describe una necesidad concreta y pide una propuesta con precio y fecha. Todavía no contrata ni paga.",
        feedback: "Una conversación concreta permite proponer alcance. La entrega previa ayuda a explicar tu trabajo; no garantiza una venta.", effect: { lead: "concrete" } },
      { id: "abrir-consulta", label: "Preguntar en mi comunidad qué resulta confuso", detail: "1 h para escuchar una consulta sin prometer una entrega.", hours: 1,
        consequence: "Una persona cuenta que sus clientes confunden las opciones de su negocio. Pregunta qué podrías hacer, pero aún faltan alcance, precio y fecha.",
        feedback: "Escuchar puede revelar un problema diferente del que imaginabas. Una consulta aún no es un encargo.", effect: { lead: "question" } },
      { id: "cuidar-semana", label: "Guardar la entrega y cuidar el resto de mi semana", detail: "0 h adicionales. Puedes cerrar sin buscar un encargo ahora.", hours: 0,
        consequence: "Conservas la entrega y las impresiones. No abres conversaciones comerciales ni aparecen clientes nuevos en este recorrido.",
        feedback: "Puedes decidir que cubrir esa necesidad fue suficiente por ahora. El tiempo libre también tiene usos fuera del negocio." },
    ],
  };
  if (world.evidenceKind === "sample") return {
    id: "desde-una-muestra", turn: 2, title: "Una muestra todavía necesita contexto",
    situation: `Tienes ${work} como muestra propia, ${world.ledger.hours} horas libres y las impresiones pendientes. Aún no hay una entrega contratada.`,
    question: "¿Qué información buscarías antes de ofrecer tu trabajo?",
    choices: [
      { id: "compartir-muestra", label: "Compartir la muestra y escuchar una duda", detail: "1 h para mostrarla a alguien que acepta revisarla.", hours: 1,
        consequence: "La persona entiende la muestra y pregunta si podrías adaptarla a su negocio. No han definido qué incluye ni cuánto cuesta.",
        feedback: "El interés sirve para conversar. Antes de trabajar para esa persona, aclara qué espera y qué puedes entregar.", effect: { lead: "question" } },
      { id: "escuchar-necesidad", label: "Escuchar una necesidad y delimitar una propuesta", detail: "2 h para conversar, observar y estimar producción y revisión.", hours: 2,
        consequence: "Una persona acepta conversar, describe su problema y pide una propuesta concreta. Ya tienes datos para estimar el alcance, pero aún no hay contratación ni pago.",
        feedback: "La muestra se vuelve más útil cuando la relacionas con una necesidad. Haber conversado no obliga a ninguna de las partes a contratar.", effect: { lead: "concrete" } },
      { id: "publicar-permitido", label: "Publicar donde permiten ofertas", detail: "1 h para explicar la muestra y responder si llegan consultas.", hours: 1,
        consequence: "El grupo permite la publicación, pero durante esta semana nadie responde. Conservas tu muestra; no hay acuerdo ni ingreso.",
        feedback: "El silencio de un canal no demuestra que tu habilidad no sirva. Puedes revisar el mensaje, hablar con otra persona o parar sin inventar una venta." },
    ],
  };
  return {
    id: "despues-de-decir-no", turn: 2, title: "Poner un límite dejó espacio para elegir",
    situation: `Rechazaste el intercambio de difusión. Tienes ${world.ledger.hours} horas libres, sin muestra, sin encargo y con tus impresiones pendientes.`,
    question: "¿Qué probarías con el tiempo que conservaste?",
    choices: [
      { id: "preguntar-primero", label: "Preguntar por una necesidad antes de preparar algo", detail: "1 h de conversación con una persona que acepta participar.", hours: 1,
        consequence: "Una persona describe un problema de su negocio y pregunta cómo lo abordarías. Como todavía no has mostrado trabajo, propone empezar con algo pequeño y bien delimitado.",
        feedback: "Escuchar primero evita producir una muestra a ciegas. También necesitas hacer comprensible tu propuesta sin exagerar tu experiencia.", effect: { lead: "question" } },
      { id: "preparar-muestra", label: "Preparar ahora una muestra propia", detail: "2 h para hacer visible una habilidad sin ofrecer trabajo gratuito ilimitado.", hours: 2,
        consequence: `Preparas ${work}. Nadie la ha contratado: es un recurso para una conversación futura y no genera efectivo.`,
        feedback: "Una muestra puede ser un paso útil incluso si esta semana no consigue un acuerdo. Decide cuánto tiempo quieres dedicarle.", effect: { evidenceKind: "sample", evidence: `Muestra propia: ${work}.` } },
      { id: "buscar-trueque", label: "Consultar otro intercambio que sí cubra mis impresiones", detail: "1 h para preguntar qué entrega acepta una imprenta y delimitarla.", hours: 1,
        consequence: "Otra imprenta propone una entrega pequeña por tus impresiones. Aún no aceptas: sabes qué necesita, qué recibirías y que completarlo llevaría tres horas más.",
        feedback: "La propuesta es más clara que la difusión inicial. Aun así, compararla con tus necesidades y tu tiempo es parte de decidir.", effect: { lead: "barter" } },
    ],
  };
}

function thirdScene(skill: InitialSkillId, world: World): SceneDefinition {
  const work = product(skill);
  if (world.lead === "concrete") return {
    id: "negociar-alcance", turn: 3, title: "Hay una petición concreta. El trabajo debe caber",
    situation: `La conversación anterior dejó una petición de propuesta, no una venta. Tienes ${world.ledger.hours} horas libres. Un paquete completo necesita cinco horas; una versión inicial necesita tres, incluida una revisión.`,
    question: "¿Qué acuerdo podrías cumplir esta semana?",
    choices: [
      { id: "entregar-inicial", label: "Acordar, entregar y cobrar una versión inicial", detail: "3 h: acuerdo, producción y una revisión. Pago del caso: $250 MXN después de la entrega.", hours: 3,
        consequence: `En este caso acuerdan una versión inicial de ${work} por $250 MXN y una revisión. La produces, la revisan y se completa el pago. El trabajo acordado queda entregado.`,
        feedback: "Reducir alcance puede hacer posible un acuerdo. El pago aparece aquí después de producir y revisar, no por haber enviado una propuesta.", effect: { cash: 250, evidenceKind: "delivery", evidence: `Versión inicial entregada: ${work}.`, outcome: "entrega-inicial" } },
      { id: "entregar-completo", label: "Acordar, entregar y cobrar el paquete completo", detail: "5 h: acuerdo, producción de más piezas y una revisión. Pago del caso: $400 MXN al entregar.", hours: 5,
        consequence: "La otra persona acepta el paquete delimitado. Usas cinco horas para producirlo y revisarlo; después recibes $400 MXN. No quedan revisiones incluidas por hacer.",
        feedback: "El paquete obtiene más efectivo y consume más tiempo. Solo es una opción si cabe en las horas que conservaste.", effect: { cash: 400, evidenceKind: "delivery", evidence: `Paquete completo entregado a partir de ${work}.`, outcome: "entrega-completa" } },
      { id: "acordar-anticipo", label: "Recibir un anticipo y reservar la entrega", detail: "1 h de acuerdo + 3 h reservadas. Recibes $100 de un total de $250; todavía debes el trabajo.", hours: 4,
        consequence: "Acuerdan una entrega de tres horas para más adelante esta misma semana. Recibes $100 MXN de anticipo y reservas esas horas. Faltan entregar, revisar y cobrar los $150 restantes.",
        feedback: "Efectivo recibido no significa trabajo terminado ni ganancia. El anticipo trae una obligación: respeta el alcance y la fecha acordados.",
        effect: { cash: 100, commitment: { label: `Entregar y revisar ${work}; saldo por cobrar al cumplir: $150 MXN.`, hours: 3, advance: 100 }, outcome: "anticipo" } },
      { id: "declinar-encargo", label: "Declinar el encargo y conservar mi tiempo", detail: "0 h adicionales. No aceptas dinero ni prometes una entrega.", hours: 0,
        consequence: "Explicas que esta semana prefieres no asumir el encargo. No hay cobro ni trabajo pendiente. Puedes conservar la conversación sin prometer una fecha que no has decidido.",
        feedback: "Una oportunidad puede no convenirte ahora. Cerrar con claridad también evita obligaciones que no quieres asumir.", effect: { outcome: "limite" } },
    ],
  };
  if (world.lead === "question") return {
    id: "de-consulta-a-acuerdo", turn: 3, title: "Una pregunta todavía no es un pedido",
    situation: `La persona mostró interés, pero faltan condiciones. Te quedan ${world.ledger.hours} horas. Puedes acordar una prueba pequeña, pedir precisión o cerrar la conversación.`,
    question: "¿Cómo evitarías trabajar sobre expectativas distintas?",
    choices: [
      { id: "entregar-piloto", label: "Acordar una prueba pequeña, entregarla y cobrar", detail: "3 h: aclarar una necesidad, producir y revisar. Pago del caso: $180 MXN al entregar.", hours: 3,
        consequence: `Definen una sola adaptación de ${work}, una revisión y $180 MXN. En este caso la persona acepta; produces la prueba, la revisan y paga al recibirla.`,
        feedback: "La prueba deja una entrega y un acuerdo acotado. No implica que después habrá un proyecto más grande.", effect: { cash: 180, evidenceKind: "delivery", evidence: `Prueba acotada entregada: ${work}.`, outcome: "piloto" } },
      { id: "pedir-acuerdo", label: "Aclarar alcance y esperar una confirmación", detail: "1 h para enviar condiciones; no empiezas producción todavía.", hours: 1,
        consequence: "Envías qué incluiría, cuánto costaría y cuándo podrías hacerlo. La otra persona pide tiempo para decidir. No se confirma el encargo, no cobras y no reservas trabajo sin acuerdo.",
        feedback: "Una propuesta clara puede terminar pendiente. Registra qué falta y acuerda un seguimiento sin presión falsa.", effect: { outcome: "propuesta-pendiente" } },
      { id: "declinar-presion", label: "Cerrar la conversación sin aceptar trabajo abierto", detail: "0 h adicionales. No asumes una entrega sin límites.", hours: 0,
        consequence: "La conversación termina sin encargo. Conservas tu tiempo y no quedas debiendo revisiones ni muestras para esa persona.",
        feedback: "No todas las conversaciones deben convertirse en clientes. Puedes reconocer cuándo las condiciones no te sirven.", effect: { outcome: "limite" } },
    ],
  };
  if (world.lead === "barter") return {
    id: "elegir-intercambio", turn: 3, title: "Conoces lo que das y lo que recibes",
    situation: "La imprenta ofreció las impresiones por una entrega pequeña. El acuerdo aún necesita tu aceptación; incluye tres horas de producción y una revisión.",
    question: "¿Ese intercambio te sirve ahora?",
    choices: [
      { id: "completar-trueque", label: "Aceptar el intercambio, entregar y recibir impresiones", detail: "3 h de producción y revisión. Recibes impresiones, no efectivo.", hours: 3,
        consequence: `Confirman el alcance y haces ${work}. La imprenta revisa la entrega y te da las impresiones acordadas. El efectivo permanece en $0.`,
        feedback: "El resultado cubrió una necesidad concreta sin dinero. Valora también el tiempo que invertiste; el trueque no tiene que convenirte siempre.", effect: { needCovered: true, evidenceKind: "delivery", evidence: `Intercambio entregado: ${work}.`, outcome: "trueque" } },
      { id: "declinar-trueque", label: "Rechazar el intercambio y conservar mi tiempo", detail: "0 h adicionales. Tus impresiones siguen pendientes.", hours: 0,
        consequence: "Decides que las condiciones no te convienen. No recibes impresiones, no cobras y no quedas con una obligación.",
        feedback: "Tener una necesidad no te obliga a aceptar cualquier condición. El siguiente paso puede ser buscar otra alternativa fuera de este caso.", effect: { outcome: "limite" } },
    ],
  };
  const covered = world.ledger.needCovered;
  return {
    id: covered ? "cuidar-lo-conseguido" : "sin-acuerdo-todavia", turn: 3,
    title: covered ? "Tu necesidad ya está cubierta" : "Esta semana aún no hubo un acuerdo",
    situation: covered
      ? `Elegiste no abrir una oferta nueva. Conservas tus impresiones, una entrega y ${world.ledger.hours} horas libres. No hay un cliente nuevo esperando trabajo.`
      : `Después del paso anterior no hay un pedido confirmado. Tienes ${world.ledger.hours} horas libres y tus impresiones siguen pendientes. Un cierre sin venta también deja información para decidir.`,
    question: "¿Qué harías con el tiempo que queda?",
    choices: [
      { id: "mejorar-muestra", label: "Mejorar mi muestra con una observación concreta", detail: "2 h para revisar claridad y anotar qué comprobar después.", hours: 2,
        consequence: `Revisas ${work} con una compañera y corriges una confusión. Obtienes una muestra más clara, sin atribuirle clientes ni pagos que todavía no existen.`,
        feedback: "La mejora deja algo que puedes volver a usar. La próxima prueba es observar cómo lo entiende alguien con una necesidad concreta.", effect: { evidenceKind: world.evidenceKind === "delivery" ? "delivery" : "sample", evidence: `Muestra revisada: ${work}.`, outcome: "muestra" } },
      ...(!covered ? [{ id: "intercambio-acotado", label: "Proponer y completar un intercambio pequeño", detail: "3 h de acuerdo, producción y revisión por las impresiones.", hours: 3,
        consequence: `Preguntas en una imprenta, acuerdan ${work} por tus impresiones y completas la entrega con una revisión. El intercambio cubre esa necesidad; no recibes efectivo.`,
        feedback: "Aquí la otra parte acepta como supuesto del caso. En una situación real puede rechazarlo; no empieces sin confirmar lo que ambas partes recibirán.", effect: { needCovered: true, evidenceKind: "delivery" as const, evidence: `Intercambio entregado: ${work}.`, outcome: "trueque" } }] : []),
      { id: "cerrar-semana", label: "Cerrar la semana y conservar mi tiempo", detail: "0 h adicionales. No necesitas forzar un acuerdo para terminar.", hours: 0,
        consequence: covered ? "Terminas con las impresiones cubiertas y tiempo disponible. No hay dinero nuevo ni compromisos pendientes." : "Terminas sin efectivo ni impresiones nuevas. Conservas tiempo y lo que preparaste; no tienes encargos pendientes ni deudas por un anticipo.",
        feedback: "Anota qué sabes ahora y qué te falta comprobar. Un resultado sin venta no mide tu valor ni te obliga a seguir trabajando hoy.", effect: { outcome: "pausa" } },
    ],
  };
}

function sceneFor(skill: InitialSkillId, world: World, turn: number): SceneDefinition | null {
  return turn === 0 ? firstScene(skill) : turn === 1 ? secondScene(skill, world) : turn === 2 ? thirdScene(skill, world) : null;
}
function applyChoice(world: World, choice: ChoiceDefinition): World {
  const effect = choice.effect ?? {};
  const reserved = effect.commitment?.hours ?? 0;
  return {
    ledger: {
      ...world.ledger,
      cash: world.ledger.cash + (effect.cash ?? 0),
      hours: world.ledger.hours - choice.hours,
      hoursSpent: world.ledger.hoursSpent + choice.hours - reserved,
      hoursReserved: world.ledger.hoursReserved + reserved,
      needCovered: world.ledger.needCovered || effect.needCovered === true,
      commitments: effect.commitment ? [...world.ledger.commitments, { ...effect.commitment }] : world.ledger.commitments,
      evidence: effect.evidence ? [...world.ledger.evidence, effect.evidence] : world.ledger.evidence,
    },
    evidenceKind: effect.evidenceKind ?? world.evidenceKind,
    lead: effect.lead ?? world.lead,
    outcome: effect.outcome ?? world.outcome,
  };
}
function tracePath(path: JourneyPath): Trace {
  let world = freshWorld();
  const history: ZeroJourneyHistory[] = [];
  const scenes: SceneDefinition[] = [];
  const selected: ChoiceDefinition[] = [];
  if (!isSkill(path.skill) || !Array.isArray(path.choices)) return { world, history, scenes, selected };
  for (const id of path.choices.slice(0, 3)) {
    const scene = sceneFor(path.skill, world, history.length);
    const choice = scene?.choices.find((item) => item.id === id);
    if (!scene || !choice || choice.hours > world.ledger.hours) break;
    history.push({ turn: scene.turn, sceneTitle: scene.title, choiceId: choice.id, label: choice.label, hours: choice.hours, consequence: choice.consequence, feedback: choice.feedback });
    scenes.push(scene);
    selected.push(choice);
    world = applyChoice(world, choice);
  }
  return { world, history, scenes, selected };
}
function publicChoice({ effect: _effect, ...choice }: ChoiceDefinition): ZeroJourneyChoice { return choice; }
function publicScene(scene: SceneDefinition): ZeroJourneyScene { return { ...scene, choices: scene.choices.map(publicChoice) }; }
export function getZeroLedger(path: JourneyPath): ZeroJourneyLedger { return tracePath(path).world.ledger; }
export function getZeroHistory(path: JourneyPath): ZeroJourneyHistory[] { return tracePath(path).history; }
export function getZeroScene(state: ZeroJourneyState): ZeroJourneyScene | null {
  if (!isSkill(state.skill) || state.finished) return null;
  const trace = tracePath(state);
  const scene = state.revealed ? trace.scenes.at(-1) : sceneFor(state.skill, trace.world, trace.history.length);
  return scene ? publicScene(scene) : null;
}
export function getZeroSelectedChoice(state: ZeroJourneyState): ZeroJourneyChoice | null {
  if (!state.revealed) return null;
  const choice = tracePath(state).selected.at(-1);
  return choice ? publicChoice(choice) : null;
}
export function normalizeZeroJourney(value: unknown): ZeroJourneyState {
  const fresh = createZeroJourney();
  if (!isRecord(value)) return fresh;
  const reflection = typeof value.reflection === "string" ? value.reflection : "";
  const attempts: ZeroJourneyAttempt[] = Array.isArray(value.attempts) ? value.attempts.flatMap((attempt) => {
    if (!isRecord(attempt) || !isSkill(attempt.skill) || !Array.isArray(attempt.choices) || typeof attempt.reflection !== "string") return [];
    const choices = tracePath({ skill: attempt.skill, choices: attempt.choices }).history.map((step) => step.choiceId);
    return [{ skill: attempt.skill, choices, reflection: attempt.reflection }];
  }) : [];
  // Other schema versions stay outside this renderer. Their texts are not reinterpreted as a completed game.
  if (value.version !== 2) return { ...fresh, reflection, attempts };
  const skill = isSkill(value.skill) ? value.skill : null;
  const choices = tracePath({ skill, choices: Array.isArray(value.choices) ? value.choices : [] }).history.map((step) => step.choiceId);
  const revealed = choices.length > 0 && value.revealed === true;
  return { version: 2, skill, choices, revealed, finished: choices.length === 3 && !revealed, reflection, attempts };
}
export function chooseZeroJourney(state: ZeroJourneyState, id: string): ZeroJourneyState {
  if (!isSkill(state.skill) || state.version !== 2 || state.revealed || state.finished || state.choices.length >= 3) return state;
  const trace = tracePath(state);
  if (trace.history.length !== state.choices.length) return state;
  const choice = sceneFor(state.skill, trace.world, state.choices.length)?.choices.find((item) => item.id === id);
  if (!choice || choice.hours > trace.world.ledger.hours) return state;
  return { ...state, choices: [...state.choices, id], revealed: true };
}
export function advanceZeroJourney(state: ZeroJourneyState): ZeroJourneyState {
  if (!state.revealed || state.finished || !state.choices.length || tracePath(state).history.length !== state.choices.length) return state;
  return { ...state, revealed: false, finished: state.choices.length === 3 };
}
export function replayZeroJourney(state: ZeroJourneyState): ZeroJourneyState {
  const attempts = state.attempts.map((attempt) => ({ ...attempt, choices: [...attempt.choices] }));
  if (isSkill(state.skill) && (state.choices.length > 0 || state.reflection.trim())) {
    attempts.push({ skill: state.skill, choices: [...state.choices], reflection: state.reflection });
    return { ...createZeroJourney(), attempts };
  }
  return { ...createZeroJourney(), reflection: state.reflection, attempts };
}
export function getZeroEnding(path: JourneyPath): ZeroJourneyEnding {
  const { world, history } = tracePath(path);
  const { ledger } = world;
  if (history.length < 3) return { id: "en-curso", title: "Tu recorrido sigue abierto", summary: "Todavía hay decisiones por explorar. Los resultados muestran únicamente lo que ya ocurrió en este caso.", question: "¿Qué necesitas saber antes de seguir?", nextStep: "Puedes continuar o conservar tu reflexión y volver después." };
  if (world.outcome === "anticipo") return { id: "anticipo", title: "Recibiste un anticipo. La entrega sigue pendiente", summary: `Tienes $100 MXN recibidos, tres horas reservadas y ${ledger.hours} horas libres. Aún debes producir y revisar; los $150 restantes se cobrarían al cumplir el acuerdo.`, question: "¿Qué fecha y qué entrega concreta pondrías por escrito antes de usar ese anticipo?", nextStep: "Anota alcance, fecha, revisión incluida, anticipo y saldo. El efectivo recibido no acredita trabajo terminado." };
  if (ledger.cash > 0) return {
    id: world.outcome, title: world.outcome === "piloto" ? "Convertiste una consulta en una entrega pequeña" : "Entregaste un trabajo con alcance acordado",
    summary: `El caso termina con $${ledger.cash} MXN cobrados después de entregar, ${ledger.hours} horas libres y sin encargos pendientes. ${ledger.needCovered ? "Tus impresiones también quedaron cubiertas por el intercambio anterior." : "Las impresiones siguen pendientes: el caso no supone que ya usaste ese efectivo para pagarlas."}`,
    question: "Si te pidieran una revisión adicional, ¿qué mantendrías y qué volverías a acordar?",
    nextStep: "Escribe una oferta pequeña con entrega, límite de revisiones y tiempo realista. Comprueba esas condiciones con una persona, sin prometer este resultado.",
  };
  if (world.outcome === "propuesta-pendiente") return { id: "propuesta-pendiente", title: "Dejaste condiciones claras, sin inventar un cierre", summary: `La propuesta sigue sin confirmar. Conservas $0, ${ledger.hours} horas libres y ninguna entrega comprometida. ${ledger.needCovered ? "Las impresiones ya quedaron cubiertas por el intercambio anterior." : "Las impresiones continúan pendientes."}`, question: "¿Qué dato tendría que confirmar la otra persona para que puedas empezar?", nextStep: "Anota una pregunta de seguimiento y una fecha que puedas proponer sin presión falsa." };
  if (world.outcome === "muestra") return { id: "muestra", title: "Mejoraste una muestra; la demanda sigue por comprobar", summary: `Conservas una muestra revisada, $0 y ${ledger.hours} horas libres. No hay un encargo nuevo confirmado. ${ledger.needCovered ? "Tus impresiones ya quedaron cubiertas por el intercambio anterior." : "Las impresiones siguen pendientes."}`, question: "¿A quién podrías preguntar si esa muestra resuelve una necesidad concreta?", nextStep: "Prepara una pregunta de observación. Escucha antes de ampliar la muestra o hacer más trabajo." };
  if (ledger.needCovered) return { id: "necesidad-cubierta", title: "Cubrir una necesidad también cuenta", summary: `Terminas con las impresiones recibidas, $0 de efectivo y ${ledger.hours} horas libres. El intercambio tuvo un costo de tiempo y no dejó trabajo pendiente.`, question: "Si el intercambio pidiera el doble de trabajo, ¿qué aceptarías, cambiarías o rechazarías?", nextStep: "Define qué necesitas recibir y cuál sería tu límite de tiempo antes de proponer un intercambio real." };
  return { id: "limite", title: "Cerraste con tus límites claros", summary: `Terminas con $0 y ${ledger.hours} horas libres. Las impresiones siguen pendientes y no tienes obligaciones de entrega. El resultado no mide tu valor ni tu capacidad.`, question: "¿Qué condición cambiaría para que un acuerdo sí te sirva?", nextStep: "Anota una alternativa posible y un límite que quieras cuidar. También puedes decidir descansar y retomarlo después." };
}
