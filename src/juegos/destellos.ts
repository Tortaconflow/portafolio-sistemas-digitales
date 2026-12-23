/** Cinco destellos: rondas cortas de criterio. Lo que se falla regresa en la ronda siguiente. */
import { shuffle } from "./barrio.ts";

export const ANSWERS = { usar: "Úsalo", revisar: "Compruébalo", persona: "Decide una persona" } as const;
export type Answer = keyof typeof ANSWERS;
export interface Destello { id: string; text: string; answer: Answer; why: string }
const card = (id: string, answer: Answer, text: string, why: string): Destello => ({ id, answer, text, why });
export const DESTELLOS: Destello[] = [
  card("gato", "usar", "Te propone diez nombres para tu gato.", "Son ideas. Si una no sirve, no pasa nada y tú eliges."),
  card("lista", "usar", "Acomoda tu lista del súper por pasillos.", "La lista es tuya y notas de inmediato si algo falta."),
  card("tono", "usar", "Suaviza un mensaje tuyo y lo lees antes de mandarlo.", "Tú sabes qué querías decir y tienes la última palabra."),
  card("entrevista", "usar", "Te hace preguntas para practicar una entrevista.", "Practicar no compromete a nadie. Aquí la IA rinde mucho."),
  card("mesa", "usar", "Te da ideas para decorar un cumpleaños.", "Una mala idea se descarta y ya. Es buen lugar para explorar."),
  card("cuento", "usar", "Sugiere títulos para el cuento que escribiste.", "El cuento es tuyo. Solo te ayuda a mirar opciones."),
  card("chiste", "usar", "Propone un chiste para abrir tu exposición.", "Lo lees, decides si va contigo y lo cambias."),
  card("notas", "usar", "Acorta tus propias notas, que tienes enfrente.", "Puedes comparar con el original en un momento."),
  card("horario", "revisar", "Te da la dirección y el horario de una oficina.", "Pudo cambiar o ser inventado. Míralo en el sitio oficial."),
  card("estudio", "revisar", "Cita un estudio con autor y año para tu tarea.", "La IA puede inventar citas que suenan reales. Busca el estudio."),
  card("suma", "revisar", "Suma los gastos del viaje y te da un total.", "Puede fallar al calcular. Repite la suma con una calculadora."),
  card("fecha", "revisar", "Te dice qué día cierra una convocatoria.", "Un día de error te deja fuera. Lee la convocatoria."),
  card("video", "revisar", "Te llega un video de alguien famoso diciendo algo increíble.", "Pudo hacerse con IA. Busca quién más lo publicó antes de compartir."),
  card("edificio", "revisar", "Te cuenta la historia de un edificio para tu recorrido.", "Suena bien aunque sea falso. Confírmalo antes de contarlo."),
  card("camion", "revisar", "Dice qué camión pasa a las seis de la mañana.", "Las rutas cambian. Pregunta en la terminal."),
  card("formula", "revisar", "Te pasa una fórmula para la hoja de cálculo.", "Pruébala con números que ya conoces antes de confiarle el resto."),
  card("beca", "persona", "Elige quién se queda con la última beca.", "Cambia la vida de alguien. Una persona debe decidir y explicar."),
  card("llanto", "persona", "Quiere contestarle a una clienta que está llorando.", "Necesita que alguien la escuche, no una respuesta rápida."),
  card("pecho", "persona", "Dice que tu dolor en el pecho no es nada.", "Un dolor así se atiende de inmediato con personal médico."),
  card("borrar", "persona", "Quiere borrar las fotos repetidas del negocio.", "Lo borrado puede no volver. Alguien revisa antes de aceptar."),
  card("despido", "persona", "Propone despedir a alguien por cómo escribe.", "No conoce a la persona ni su contexto. Esto no se delega."),
  card("examen", "persona", "Calificó un examen y alguien va a reprobar.", "Quien reprueba merece que alguien lea su trabajo."),
  card("pago", "persona", "Quiere mandar el anticipo a una cuenta nueva.", "Es dinero real. Llama a quien cobra antes de autorizar."),
  card("contrato", "persona", "Redactó el contrato de renta que vas a firmar.", "Firmar te obliga. Que lo lea alguien que sepa de contratos."),
];
export const ROUND = 5;
/** Una frase queda firme al acertarla en dos rondas distintas. */
export const FIRM = 2;
export interface DestellosState { version: 1; round: string[]; answers: Answer[]; box: Record<string, number>; rounds: number }
export const destelloOf = (id: string) => DESTELLOS.find((item) => item.id === id)!;

export function nextRound(box: Record<string, number>, rounds: number): string[] {
  const pool = shuffle(DESTELLOS.map((item) => item.id), rounds * 7 + 3);
  const missed = pool.filter((id) => box[id] === 0), fresh = pool.filter((id) => box[id] === undefined);
  const again = pool.filter((id) => box[id] > 0).sort((a, b) => box[a] - box[b]);
  return shuffle([...missed, ...fresh, ...again].slice(0, ROUND), rounds + 11);
}
export const createDestellos = (box: Record<string, number> = {}, rounds = 0): DestellosState => ({ version: 1, round: nextRound(box, rounds), answers: [], box, rounds });
export const roundOver = (state: DestellosState) => state.answers.length >= ROUND;
export const hits = (state: DestellosState) => state.answers.filter((answer, i) => answer === destelloOf(state.round[i]).answer).length;
export const firm = (state: DestellosState) => Object.values(state.box).filter((n) => n >= FIRM).length;
export function answerDestello(state: DestellosState, answer: Answer): DestellosState {
  if (roundOver(state)) return state;
  const item = destelloOf(state.round[state.answers.length]), ok = item.answer === answer;
  const next = { ...state, answers: [...state.answers, answer], box: { ...state.box, [item.id]: ok ? Math.min(FIRM, (state.box[item.id] ?? 0) + 1) : 0 } };
  return roundOver(next) ? { ...next, rounds: state.rounds + 1 } : next;
}
export function normalizeDestellos(value: unknown): DestellosState {
  if (!value || typeof value !== "object") return createDestellos();
  const v = value as Partial<DestellosState>;
  const box = Object.fromEntries(Object.entries(v.box && typeof v.box === "object" ? v.box : {}).filter(([id, n]) => destelloOf(id) && Number.isInteger(n) && n >= 0 && n <= FIRM));
  const rounds = typeof v.rounds === "number" && Number.isInteger(v.rounds) && v.rounds >= 0 ? v.rounds : 0;
  const ok = v.version === 1 && Array.isArray(v.round) && v.round.length === ROUND && new Set(v.round).size === ROUND && v.round.every((id) => destelloOf(id)) && Array.isArray(v.answers) && v.answers.length <= ROUND && v.answers.every((a) => a in ANSWERS);
  return ok ? { version: 1, round: v.round!, answers: v.answers!, box, rounds } : createDestellos(box, rounds);
}
