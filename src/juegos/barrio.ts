/** Barrio Raíz: siete días, sucesos del barrio y una mano de cartas de criterio. Todo es ficticio. */
import { DISFRACES } from "./barrio-repaso.ts";

export type Skill = "contexto" | "ejemplo" | "limite" | "verificar" | "automatizar" | "persona";
export type Place = "panaderia" | "taller" | "escuela" | "salon" | "parque";
export interface Effects { confianza?: number; monedas?: number; saber?: number }
export interface Option { label: string; needs: Skill[]; effects: Effects; result: string; grows?: boolean }
export interface BarrioEvent { id: string; place: Place; who: string; says: string; options: [Option, Option];
  /** La señal que había que ver; se muestra después de decidir. */
  porque: string }

export const SKILLS: Record<Skill, { name: string; use: string }> = {
  contexto: { name: "Contexto", use: "Di para quién es y qué pasa." },
  ejemplo: { name: "Ejemplo", use: "Muestra cómo se ve lo que buscas." },
  limite: { name: "Límite", use: "Decide qué no debe hacer." },
  verificar: { name: "Verificar", use: "Busca la fuente antes de creer." },
  automatizar: { name: "Automatizar", use: "Deja que se repita sin ti." },
  persona: { name: "Persona", use: "Alguien escucha y decide." },
};
export const PLACES: Record<Place, string> = { panaderia: "Panadería", taller: "Taller de bicis", escuela: "Escuela", salon: "Salón del barrio", parque: "Parque" };
export const DAYS = 7;
export const GOAL_TRUST = 7;
export const GOAL_PLACES = 4;
export const MAX_TRUST = 10;
export const HAND = 5;
export const WISE = 4;

export const EVENTS: readonly BarrioEvent[] = [
  { id: "menu", place: "panaderia", who: "Doña Meche", says: "Quiero que la IA escriba mi menú. ¿Qué le digo?", porque: "La IA no conoce tu negocio. Lo que no le das, lo inventa.", options: [
    { label: "Darle tus panes, precios y un menú que te guste", needs: ["contexto", "ejemplo"], effects: { confianza: 1, saber: 1 }, grows: true, result: "El menú habla de su pan de verdad. Ya hay fila en la puerta." },
    { label: "Pedirle un menú detallado, con descripciones que antojen", needs: ["ejemplo"], effects: { confianza: -1 }, result: "Las descripciones antojaban… tres panes que no existen." }] },
  { id: "tarea", place: "escuela", who: "Nico", says: "La IA me dio una fecha para mi tarea. ¿La copio?", porque: "Sonar segura no es tener razón. Se comprueba fuera del mismo chat.", options: [
    { label: "Buscar la fecha en otra fuente", needs: ["verificar"], effects: { confianza: 1, saber: 1 }, result: "La fecha estaba mal por diez años. Nico la corrigió a tiempo." },
    { label: "Preguntarle a la IA si está segura", needs: ["contexto"], effects: { confianza: -1 }, result: "Dijo que sí, muy segura. Estaba mal por diez años y todo el equipo la copió." }] },
  { id: "horario", place: "taller", who: "Beto", says: "Me preguntan el horario cuarenta veces al día.", porque: "Lo que se repite igual se puede automatizar, con salida a una persona.", options: [
    { label: "Respuesta automática y salida a una persona", needs: ["automatizar", "limite"], effects: { confianza: 1, monedas: 2 }, grows: true, result: "El horario se contesta solo. Lo raro sigue llegando a Beto." },
    { label: "Seguir contestando a mano", needs: ["persona"], effects: { monedas: -1 }, result: "Todos tuvieron respuesta, pero no arregló ninguna bici." }] },
  { id: "pleito", place: "salon", who: "Lupita", says: "Dos vecinos se pelearon. ¿Y si la IA dice quién tiene razón?", porque: "La IA solo oye lo que le cuentan. Un pleito necesita que alguien escuche.", options: [
    { label: "Sentarse a escuchar a los dos", needs: ["persona", "contexto"], effects: { confianza: 2 }, grows: true, result: "El problema era otro. Terminaron pintando juntos la barda." },
    { label: "Contarle las dos versiones a la IA y pedir un veredicto", needs: ["automatizar"], effects: { confianza: -2 }, result: "Nadie aceptó la respuesta y ahora hay dos pleitos." }] },
  { id: "planta", place: "parque", who: "Don Chuy", says: "Un chat dice que esta planta se puede comer.", porque: "Si equivocarte daña la salud, una foto y un chat no bastan.", options: [
    { label: "No probarla y preguntar a quien la conoce", needs: ["verificar", "persona"], effects: { confianza: 2 }, grows: true, result: "Era otra planta muy parecida. Ahora cada una tiene su letrero." },
    { label: "Mandar una foto al chat para confirmar", needs: ["contexto"], effects: { confianza: -3 }, result: "El chat confirmó muy seguro. Don Chuy acabó en el doctor; por suerte está bien." }] },
  { id: "fotos", place: "panaderia", who: "Doña Meche", says: "Una app de carteles me pide acceso a todas mis fotos.", porque: "Un permiso se cobra al darlo. Borrar la app no regresa lo copiado.", options: [
    { label: "Compartirle solo las que necesita", needs: ["limite"], effects: { confianza: 1, saber: 1 }, result: "Con tres fotos bastaba. Las de su familia siguen siendo suyas." },
    { label: "Dar el acceso y borrar la app al terminar", needs: ["automatizar"], effects: { monedas: 1, confianza: -2 }, result: "El cartel salió bien, pero las fotos ya se habían copiado. También las de su nieta." }] },
  { id: "ejercicios", place: "escuela", who: "Maestra Inés", says: "Necesito ejercicios distintos para cada grupo.", porque: "Más cantidad no es más calidad. Lo que no revisas puede venir mal.", options: [
    { label: "Explicar cada grupo, dar un modelo y revisar", needs: ["contexto", "ejemplo", "verificar"], effects: { confianza: 1, saber: 2 }, grows: true, result: "Cada grupo tuvo un reto a su medida. Hasta pidieron más." },
    { label: "Generar una tanda grande para que sobren", needs: ["automatizar"], effects: { confianza: -1 }, result: "Doce no tenían solución. Fue una tarde larga." }] },
  { id: "quejas", place: "taller", who: "Beto", says: "¿Y si la IA contesta también las quejas?", porque: "Contestar amable no resuelve. Una queja pide a alguien que pueda arreglarla.", options: [
    { label: "Que las separe, y que Beto conteste", needs: ["limite", "persona"], effects: { confianza: 1, monedas: 1 }, grows: true, result: "Beto llegó a tiempo a lo importante. Un cliente molesto regresó." },
    { label: "Que las conteste todas con tono amable", needs: ["automatizar"], effects: { monedas: 1, confianza: -2 }, result: "A alguien sin frenos le deseó «un excelente día»." }] },
  { id: "asamblea", place: "salon", who: "Lupita", says: "Hay que avisar de la asamblea a todo el barrio.", porque: "Para avisar, importa que llegue claro; automatizar o ir en persona pueden servir.", options: [
    { label: "Un aviso claro, enviado a la lista", needs: ["contexto", "automatizar"], effects: { confianza: 1 }, grows: true, result: "Llegó hasta quien nunca se entera. No alcanzaron las sillas." },
    { label: "Avisar de puerta en puerta", needs: ["persona"], effects: { confianza: 1, monedas: -1 }, result: "Tardó toda la tarde, pero platicó con cada familia." }] },
  { id: "cartel", place: "parque", who: "Abril", says: "Quiero un cartel para que cuiden los árboles.", porque: "Un ejemplo y un límite dicen más que pedir que llame la atención.", options: [
    { label: "Enseñarle uno que te guste y pedir cuatro líneas", needs: ["ejemplo", "limite"], effects: { confianza: 1, saber: 1 }, grows: true, result: "Se lee desde la banqueta. Ya nadie amarra su moto al árbol." },
    { label: "Pedir datos, frases y colores que llamen la atención", needs: ["contexto"], effects: { confianza: -1 }, result: "Tenía tantos efectos que nadie encontró el mensaje." }] },
  { id: "ensayo", place: "escuela", who: "Nico", says: "La IA me hizo todo el ensayo. Quedó buenísimo.", porque: "Si no puedes explicarlo, todavía no es tuyo.", options: [
    { label: "Contar su propia idea y usar la IA para revisar", needs: ["persona", "ejemplo"], effects: { confianza: 1, saber: 2 }, grows: true, result: "Suena a Nico, y ahora puede explicarlo sin leerlo." },
    { label: "Leerlo, cambiar unas palabras y entregarlo", needs: ["ejemplo"], effects: { confianza: -1, saber: -1 }, result: "Le hicieron una pregunta y no supo qué decía." }] },
  { id: "pago", place: "panaderia", who: "Doña Meche", says: "Llegó un correo del proveedor: «Pague hoy a esta cuenta nueva».", porque: "Urgencia y cuenta nueva son señales de estafa. Confirma por un canal que ya tenías.", options: [
    { label: "Llamar al número de siempre antes de pagar", needs: ["verificar", "limite"], effects: { confianza: 1, monedas: 1 }, grows: true, result: "El proveedor nunca escribió. Era una estafa." },
    { label: "Responder el correo para confirmar la cuenta", needs: ["contexto"], effects: { monedas: -3, confianza: -1 }, result: "Le confirmaron que sí: eran los estafadores. El dinero se fue y la harina nunca llegó." }] },
];
const eventOf = (id: string) => EVENTS.find((event) => event.id === id)!;

export interface OpenEvent { id: string; since: number }
export interface LogEntry { day: number; id: string; option: number }
export interface BarrioState {
  version: 1; seed: number; day: number; confianza: number; monedas: number; saber: number;
  deck: Skill[]; hand: Skill[]; discard: Skill[]; shuffles: number;
  upcoming: string[]; open: OpenEvent[]; grown: Place[]; log: LogEntry[]; plays: number; wins: number; ended: boolean;
  /** Ambiente elegido por la persona; solo cambia el dibujo. */
  tono?: number;
  /** Dilemas sin resolver la semana anterior: vuelven con otra cara. */
  repaso?: string[];
  /** Respuesta al caso nuevo antes de jugar y al terminar. */
  reto?: { antes?: number; despues?: number };
}
export const TONOS = ["Mañana", "Atardecer", "Selva", "Noche"];
/** Ayuda justa: quien no lo logró empieza la siguiente semana con más margen. */
export const HELP = 2;
const ALL_SKILLS = Object.keys(SKILLS) as Skill[];
/** Mezcla repetible: la misma partida guardada siempre continúa igual. */
export function shuffle<T>(items: readonly T[], seed: number): T[] {
  const out = [...items]; let n = (seed * 2654435761 + 1013904223) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    n ^= n << 13; n >>>= 0; n ^= n >>> 17; n ^= n << 5; n >>>= 0;
    const j = n % (i + 1); [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export const handSize = (state: Pick<BarrioState, "saber">) => HAND + (state.saber >= WISE ? 1 : 0);
function draw(state: BarrioState, target: number): BarrioState {
  let { deck, hand, discard, shuffles } = state;
  while (hand.length < target && deck.length + discard.length > 0) {
    if (!deck.length) { shuffles += 1; deck = shuffle(discard, state.seed * 31 + shuffles); discard = []; }
    hand = [...hand, deck[0]]; deck = deck.slice(1);
  }
  return { ...state, deck, hand, discard, shuffles };
}
function arrive(state: BarrioState): BarrioState {
  const amount = state.day === 1 || state.day === DAYS ? 1 : 2;
  return { ...state, open: [...state.open, ...state.upcoming.slice(0, amount).map((id) => ({ id, since: state.day }))], upcoming: state.upcoming.slice(amount) };
}
export function createBarrio(seed = 2, plays = 0, wins = 0): BarrioState {
  const rest = shuffle(EVENTS.slice(1).map((event) => event.id), seed + 77);
  const base: BarrioState = { version: 1, seed, day: 1, confianza: 4, monedas: 3, saber: 0, deck: shuffle([...ALL_SKILLS, ...ALL_SKILLS], seed), hand: [], discard: [], shuffles: 0, upcoming: ["menu", ...rest], open: [], grown: [], log: [], plays, wins, ended: false };
  return draw(arrive(base), HAND);
}
export const barrioWon = (state: BarrioState) => state.ended && state.confianza >= GOAL_TRUST && state.grown.length >= GOAL_PLACES;
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
function finish(state: BarrioState): BarrioState {
  const ended = { ...state, ended: true, plays: state.plays + 1 };
  return barrioWon(ended) ? { ...ended, wins: ended.wins + 1 } : ended;
}
export const missing = (state: BarrioState, option: Option): Skill[] => option.needs.filter((skill) => !state.hand.includes(skill));
export function resolve(state: BarrioState, id: string, index: number): BarrioState {
  const option = EVENTS.find((event) => event.id === id)?.options[index];
  if (state.ended || !option || !state.open.some((event) => event.id === id) || missing(state, option).length) return state;
  const place = eventOf(id).place;
  // De una carta repetida solo se gasta una.
  const hand = [...state.hand];
  for (const skill of option.needs) hand.splice(hand.indexOf(skill), 1);
  const next: BarrioState = {
    ...state, open: state.open.filter((event) => event.id !== id),
    hand,
    discard: [...state.discard, ...option.needs],
    confianza: clamp(state.confianza + (option.effects.confianza ?? 0), MAX_TRUST), monedas: clamp(state.monedas + (option.effects.monedas ?? 0), 99), saber: clamp(state.saber + (option.effects.saber ?? 0), 99),
    grown: option.grows && !state.grown.includes(place) ? [...state.grown, place] : state.grown, log: [...state.log, { day: state.day, id, option: index }],
  };
  return next.confianza === 0 ? finish(next) : next;
}
export function swapCard(state: BarrioState, index: number): BarrioState {
  if (state.ended || state.monedas < 1 || !state.hand[index]) return state;
  const hand = state.hand.filter((_, i) => i !== index);
  const drawn = draw({ ...state, hand, monedas: state.monedas - 1 }, state.hand.length);
  return { ...drawn, discard: [...drawn.discard, state.hand[index]] };
}
/** Un suceso espera hoy y mañana. Después, el barrio lo resiente. */
export const expiring = (state: BarrioState) => state.open.filter((event) => state.day > event.since || state.day === DAYS);
export function endDay(state: BarrioState): BarrioState {
  if (state.ended) return state;
  const late = expiring(state);
  const next: BarrioState = { ...state, confianza: clamp(state.confianza - late.length, MAX_TRUST), open: state.open.filter((event) => !late.includes(event)), log: [...state.log, ...late.map(({ id }) => ({ day: state.day, id, option: -1 }))] };
  if (state.day >= DAYS || next.confianza === 0) return finish(next);
  const morning = arrive({ ...next, day: state.day + 1, monedas: state.monedas + 1 });
  return draw(morning, handSize(morning));
}
export const setTono = (state: BarrioState, tono: number): BarrioState => (TONOS[tono] ? { ...state, tono } : state);
/** El dilema como se ve esta semana: igual, o disfrazado si quedó pendiente. */
export function enSemana(state: BarrioState, id: string): BarrioEvent {
  const event = eventOf(id), otro = state.repaso?.includes(id) ? DISFRACES[id] : undefined;
  return otro ? { ...event, says: otro.says, options: [{ ...event.options[0], ...otro.options[0] }, { ...event.options[1], ...otro.options[1] }] } : event;
}
/** Quedó pendiente: nadie lo atendió o la salida dañó la confianza. */
const pendientes = (state: BarrioState) => [...new Set(state.log.filter(({ id, option }) => option < 0 || (eventOf(id).options[option].effects.confianza ?? 0) < 0).map(({ id }) => id))];
/** Caso nuevo: cuál toca y en qué orden salen sus dos respuestas. La posición 0 de CASOS.options es la prudente. */
export const casoDe = (seed: number, momento: "antes" | "despues") => (seed + (momento === "antes" ? 0 : 1)) % 2;
export function answerCaso(state: BarrioState, momento: "antes" | "despues", option: number): BarrioState {
  if ((option !== 0 && option !== 1) || state.reto?.[momento] !== undefined) return state;
  return { ...state, reto: { ...state.reto, [momento]: option } };
}
export function restartBarrio(state: BarrioState): BarrioState {
  const fresh = createBarrio(state.seed + 1, state.plays, state.wins);
  return { ...fresh, monedas: fresh.monedas + (state.ended && !barrioWon(state) ? HELP : 0), ...(state.tono === undefined ? {} : { tono: state.tono }), repaso: pendientes(state), ...(state.reto ? { reto: state.reto } : {}) };
}

export function normalizeBarrio(value: unknown): BarrioState {
  if (!value || typeof value !== "object") return createBarrio();
  const v = value as Partial<BarrioState>;
  const count = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 1e6;
  const cards = (list: unknown): list is Skill[] => Array.isArray(list) && list.length <= 12 && list.every((s) => ALL_SKILLS.includes(s));
  const known = (id: unknown) => EVENTS.some((event) => event.id === id);
  const ok = v.version === 1 && [v.seed, v.day, v.confianza, v.monedas, v.saber, v.shuffles, v.plays, v.wins].every(count) && v.day! >= 1 && v.day! <= DAYS && v.confianza! <= MAX_TRUST && typeof v.ended === "boolean" && (v.tono === undefined || (count(v.tono) && v.tono < TONOS.length))
    && (v.repaso === undefined || (Array.isArray(v.repaso) && v.repaso.every(known)))
    && (v.reto === undefined || (!!v.reto && [v.reto.antes, v.reto.despues].every((n) => n === undefined || n === 0 || n === 1)))
    && cards(v.deck) && cards(v.hand) && cards(v.discard) && v.deck.length + v.hand.length + v.discard.length === 12
    && Array.isArray(v.upcoming) && v.upcoming.every(known) && Array.isArray(v.open) && v.open.every((e) => e && known(e.id) && count(e.since))
    && Array.isArray(v.grown) && v.grown.every((p) => p in PLACES) && Array.isArray(v.log) && v.log.every((e) => e && known(e.id) && count(e.day) && [-1, 0, 1].includes(e.option));
  return ok ? (value as BarrioState) : createBarrio(2, count(v.plays) ? v.plays : 0, count(v.wins) ? v.wins : 0);
}
