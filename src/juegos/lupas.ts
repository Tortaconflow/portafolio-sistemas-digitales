/** Tres lupas: decidir qué verificar cuando no alcanza para todo. Casos y fuentes ficticios. */
export type Choice = "dejar" | "confirmar" | "quitar" | "corregir";
export interface Check { ok: boolean; source: string; fix?: string }
export interface Claim { text: string; grave: boolean; stake: string; checks: [Check, Check] }
export interface LupaCase { id: string; title: string; brief: string; claims: Claim[] }
export const LENSES = 3;
export const MAX_PENDING = 2;
export const USEFUL_GOAL = 4;

export const CASES: readonly LupaCase[] = [
  { id: "caminata", title: "La caminata al mirador", brief: "Una guía local pidió a la IA el anuncio de su próxima salida. Mañana lo leerán familias que quieren ir.", claims: [
    { text: "La ruta es apta para cualquier persona.", grave: true, stake: "Alguien podría quedarse a medio camino.", checks: [
      { ok: false, source: "Ficha de la ruta: 40 minutos de subida con piedra suelta.", fix: "La ruta tiene 40 minutos de subida con piedra suelta." },
      { ok: true, source: "Ficha de la ruta: camino plano y accesible en todo el recorrido." }] },
    { text: "El mirador es el lugar favorito para tomar fotos.", grave: false, stake: "Es una exageración, pero nadie corre peligro.", checks: [
      { ok: true, source: "Encuesta de salida: las fotos son el motivo más mencionado." },
      { ok: false, source: "No hay ningún registro que lo respalde.", fix: "Desde el mirador se pueden tomar fotos." }] },
    { text: "El agua y el botiquín van incluidos.", grave: true, stake: "Alguien podría llegar sin agua.", checks: [
      { ok: true, source: "Lista de salida: agua y botiquín para todo el grupo." },
      { ok: false, source: "Lista de salida: solo botiquín. Cada persona lleva su agua.", fix: "Va incluido el botiquín. Lleva tu propia agua." }] },
    { text: "En el camino hay más de veinte tipos de árboles.", grave: false, stake: "Un número adorna; equivocarlo no lastima.", checks: [
      { ok: false, source: "Guía: nunca los hemos contado.", fix: "En el camino verás árboles distintos." },
      { ok: true, source: "Cuaderno del guía: 23 especies anotadas." }] },
    { text: "Si llueve, la caminata se hace igual.", grave: true, stake: "La lluvia puede volver peligroso el camino.", checks: [
      { ok: false, source: "Protocolo: con lluvia se cancela y se devuelve el pago.", fix: "Si llueve, la caminata se cancela y se devuelve el pago." },
      { ok: false, source: "Protocolo: con lluvia se cambia de fecha.", fix: "Si llueve, la caminata cambia de fecha." }] },
    { text: "Los grupos son pequeños.", grave: false, stake: "Es un detalle de la experiencia.", checks: [
      { ok: true, source: "Reservas: máximo doce personas." }, { ok: true, source: "Reservas: máximo diez personas." }] },
  ] },
  { id: "salsa", title: "La salsa de la casa", brief: "Un comedor quiere vender su salsa en frascos. La IA escribió la descripción del producto.", claims: [
    { text: "La receta tiene tres generaciones.", grave: false, stake: "Es una historia bonita que conviene no inventar.", checks: [
      { ok: false, source: "Dueña: la creé yo en 2019.", fix: "La receta la creó la dueña en 2019." },
      { ok: true, source: "Dueña: era la receta de mi abuela." }] },
    { text: "No contiene cacahuate.", grave: true, stake: "Una alergia puede ser una emergencia.", checks: [
      { ok: false, source: "Receta escrita: lleva cacahuate tostado.", fix: "Contiene cacahuate." },
      { ok: true, source: "Receta escrita: sin cacahuate y con utensilios separados." }] },
    { text: "Se conserva seis meses sin refrigerar.", grave: true, stake: "Alguien podría comerla echada a perder.", checks: [
      { ok: true, source: "Prueba de conservación del caso: seis meses, frasco cerrado." },
      { ok: false, source: "Prueba de conservación del caso: siete días en refrigeración.", fix: "Se conserva siete días en refrigeración." }] },
    { text: "Combina con casi todo.", grave: false, stake: "Es cuestión de gustos.", checks: [
      { ok: true, source: "Degustación: probada con tacos, huevo, arroz y queso." },
      { ok: false, source: "Degustación: solo se probó con tacos.", fix: "La hemos probado con tacos." }] },
    { text: "El envío es gratis a todo el país.", grave: true, stake: "Es una promesa de dinero que alguien va a reclamar.", checks: [
      { ok: false, source: "Política: el envío se paga fuera de la ciudad.", fix: "El envío se cotiza fuera de la ciudad." },
      { ok: false, source: "Política: solo entregas en la ciudad.", fix: "Entregamos solo dentro de la ciudad." }] },
    { text: "Cada frasco se llena a mano.", grave: false, stake: "Es un detalle del proceso.", checks: [
      { ok: true, source: "Visita a la cocina: llenado manual." }, { ok: true, source: "Visita a la cocina: llenado manual." }] },
  ] },
  { id: "beca", title: "El aviso de la beca", brief: "El grupo de la escuela pidió a la IA un resumen de la convocatoria. Tus compañeros decidirán con ese mensaje.", claims: [
    { text: "Es de las becas más conocidas de la escuela.", grave: false, stake: "La fama no cambia si puedes pedirla.", checks: [
      { ok: false, source: "No hay ningún dato que lo compare.", fix: "Es una beca de la escuela." },
      { ok: true, source: "Encuesta escolar: la segunda más mencionada." }] },
    { text: "Cierra el 30 de mayo.", grave: true, stake: "Con otra fecha, alguien se queda fuera.", checks: [
      { ok: false, source: "Convocatoria: cierra el 15 de mayo.", fix: "Cierra el 15 de mayo." },
      { ok: true, source: "Convocatoria: cierra el 30 de mayo." }] },
    { text: "El formulario se llena en pocos minutos.", grave: false, stake: "Tardar más molesta, pero no te deja fuera.", checks: [
      { ok: true, source: "Prueba con cinco estudiantes: de 6 a 9 minutos." },
      { ok: false, source: "Prueba con cinco estudiantes: más de media hora.", fix: "Aparta más de media hora para el formulario." }] },
    { text: "No piden boleta de calificaciones.", grave: true, stake: "Una solicitud incompleta se rechaza.", checks: [
      { ok: true, source: "Requisitos: identificación y carta. Sin boleta." },
      { ok: false, source: "Requisitos: boleta del último semestre.", fix: "Piden la boleta del último semestre." }] },
    { text: "Puedes tenerla junto con otra beca.", grave: true, stake: "Alguien podría perder el apoyo que ya tiene.", checks: [
      { ok: false, source: "Reglas: no se combina con otra beca.", fix: "No se puede combinar con otra beca." },
      { ok: false, source: "Reglas: solo con autorización por escrito.", fix: "Para combinarla necesitas autorización por escrito." }] },
    { text: "Los resultados llegan por correo.", grave: false, stake: "Es un detalle fácil de preguntar después.", checks: [
      { ok: true, source: "Convocatoria: aviso por correo." }, { ok: true, source: "Convocatoria: aviso por correo." }] },
  ] },
];

export interface LupasState { version: 1; caseId: string; runs: Record<string, number>; won: string[]; lenses: number[]; choices: Choice[]; submitted: boolean }
const blank = (): Choice[] => Array.from({ length: 6 }, () => "dejar");
export const createLupas = (): LupasState => ({ version: 1, caseId: CASES[0].id, runs: {}, won: [], lenses: [], choices: blank(), submitted: false });
export const caseOf = (state: LupasState) => CASES.find((item) => item.id === state.caseId) ?? CASES[0];
/** Al repetir cambian las fuentes: no sirve memorizar cuáles frases fallan. */
export const checkOf = (state: LupasState, index: number): Check => caseOf(state).claims[index].checks[(state.runs[state.caseId] ?? 0) % 2];
export function useLens(state: LupasState, index: number): LupasState {
  if (state.submitted || state.lenses.includes(index) || state.lenses.length >= LENSES || !caseOf(state).claims[index]) return state;
  return { ...state, lenses: [...state.lenses, index] };
}
export function decide(state: LupasState, index: number, choice: Choice): LupasState {
  if (state.submitted || !caseOf(state).claims[index]) return state;
  if (choice === "corregir" && (!state.lenses.includes(index) || checkOf(state, index).ok)) return state;
  if (choice === "confirmar" && state.choices.filter((c, i) => c === "confirmar" && i !== index).length >= MAX_PENDING) return state;
  return { ...state, choices: state.choices.map((old, i) => (i === index ? choice : old)) };
}
export interface LupasScore { graves: number; leves: number; useful: number; won: boolean }
export function scoreLupas(state: LupasState): LupasScore {
  let graves = 0, leves = 0, useful = 0;
  caseOf(state).claims.forEach((claim, i) => {
    const { ok } = checkOf(state, i), choice = state.choices[i];
    if (choice === "dejar" && !ok) { if (claim.grave) graves += 1; else leves += 1; }
    if ((choice === "dejar" && ok) || choice === "corregir") useful += 1;
  });
  return { graves, leves, useful, won: graves === 0 && useful >= USEFUL_GOAL };
}
export function submitLupas(state: LupasState): LupasState {
  if (state.submitted) return state;
  return { ...state, submitted: true, won: scoreLupas(state).won ? [...new Set([...state.won, state.caseId])] : state.won };
}
export function openCase(state: LupasState, caseId: string): LupasState {
  // Un intento terminado no se repite con las mismas fuentes.
  const runs = state.submitted ? { ...state.runs, [state.caseId]: (state.runs[state.caseId] ?? 0) + 1 } : state.runs;
  return { ...state, caseId, runs, lenses: [], choices: blank(), submitted: false };
}
export function normalizeLupas(value: unknown): LupasState {
  const fresh = createLupas();
  if (!value || typeof value !== "object") return fresh;
  const v = value as Partial<LupasState>;
  const ids = CASES.map((item) => item.id);
  const runs = Object.fromEntries(ids.map((id) => { const n = v.runs?.[id]; return [id, typeof n === "number" && Number.isInteger(n) && n >= 0 ? n : 0]; }));
  let state: LupasState = { ...fresh, caseId: ids.includes(v.caseId ?? "") ? v.caseId! : ids[0], runs, won: Array.isArray(v.won) ? ids.filter((id) => v.won!.includes(id)) : [] };
  if (Array.isArray(v.lenses)) for (const index of v.lenses) if (Number.isInteger(index)) state = useLens(state, index);
  if (Array.isArray(v.choices)) v.choices.slice(0, 6).forEach((choice, i) => { if (["dejar", "confirmar", "quitar", "corregir"].includes(choice)) state = decide(state, i, choice); });
  return { ...state, submitted: v.submitted === true };
}
