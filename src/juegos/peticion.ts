/** Dile a Cidi: elegir el contexto que cambia un resultado. Simulación sin IA conectada. */
export interface Card { id: string; text: string; noise?: string }
export interface Need { card: string; name: string; given: string; assumed: string }
export interface PedidoCase { id: string; title: string; brief: string; ask: string; cards: Card[]; needs: Need[] }
export const SLOTS = 4;

export const PEDIDOS: readonly PedidoCase[] = [
  { id: "cartel", title: "El cartel del taller", ask: "Hazme un cartel para un taller de bicicletas.",
    brief: "Tu vecina enseñará gratis a reparar bicicletas, el sábado a las 10 en la cancha. Quiere que se animen personas que nunca han usado una herramienta. El cartel se leerá de lejos.",
    cards: [
      { id: "mejor", text: "Eres el mejor diseñador del mundo.", noise: "Un elogio no le da información." },
      { id: "publico", text: "Es para quien nunca ha usado una herramienta." },
      { id: "cafe", text: "A mi vecina le gusta mucho el café.", noise: "Es cierto, pero no cambia el cartel." },
      { id: "fecha", text: "Sábado a las 10, en la cancha." },
      { id: "largo", text: "Máximo cuatro líneas, para leerse de lejos." },
      { id: "viral", text: "Hazlo increíble y que se haga viral.", noise: "¿Increíble cómo? Cada quien imagina otra cosa." },
      { id: "costo", text: "La entrada es gratis." },
      { id: "palabras", text: "Usa palabras impactantes.", noise: "No dice qué necesita saber la gente." },
    ],
    needs: [
      { card: "publico", name: "Para quién", given: "¿Nunca has usado una herramienta? Empieza aquí.", assumed: "Taller avanzado para mecánicos certificados." },
      { card: "fecha", name: "Cuándo y dónde", given: "Sábado, 10:00. En la cancha.", assumed: "Muy pronto. Lugar por definir." },
      { card: "costo", name: "Costo", given: "Entrada gratis.", assumed: "Inversión: $1,500 por persona." },
      { card: "largo", name: "Extensión", given: "Cuatro líneas que se leen de lejos.", assumed: "Y sigue, en letra chiquita, durante once párrafos más…" },
    ] },
  { id: "respuesta", title: "Una clienta molesta", ask: "Escribe una respuesta para una clienta.",
    brief: "El pastel de una clienta llegó con el nombre mal escrito. Puedes hacerle otro para mañana, pero no puedes devolver el dinero. Quieres responder con calma y sin excusas.",
    cards: [
      { id: "oferta", text: "Puedo hacerle otro pastel para mañana." },
      { id: "historia", text: "Abrimos en 2012 con mucho esfuerzo.", noise: "La clienta necesita una solución, no tu historia." },
      { id: "tono", text: "Con calma, reconociendo el error, sin excusas." },
      { id: "experto", text: "Eres un experto mundial en ventas.", noise: "Aquí no estás vendiendo: estás reparando." },
      { id: "problema", text: "Su pastel llegó con el nombre mal escrito." },
      { id: "posible", text: "Escribe el mejor mensaje posible.", noise: "Sin un criterio, «mejor» no significa nada." },
      { id: "limite", text: "No prometas devolver el dinero." },
      { id: "profesional", text: "Que suene muy profesional.", noise: "Es vago: puede acabar sonando frío." },
    ],
    needs: [
      { card: "problema", name: "Qué pasó", given: "Lamento que el nombre de tu pastel llegara mal escrito.", assumed: "¡Gracias por tu maravillosa reseña de cinco estrellas!" },
      { card: "tono", name: "Tono", given: "Fue nuestro error y quiero repararlo.", assumed: "Le recordamos que debió revisar bien su pedido." },
      { card: "oferta", name: "Qué ofreces", given: "Puedo hacerte otro para mañana.", assumed: "Tomaremos en cuenta sus comentarios." },
      { card: "limite", name: "Límite", given: "¿A qué hora te queda bien recibirlo?", assumed: "Además, le devolveremos el triple de su dinero hoy mismo." },
    ] },
  { id: "estudio", title: "El examen del viernes", ask: "Ayúdame a estudiar biología.",
    brief: "Tu examen es el viernes. Ya entiendes la célula, pero la fotosíntesis no. Tienes 30 minutos al día y aprendes mejor cuando practicas en vez de solo leer.",
    cards: [
      { id: "todo", text: "Explícame todo lo que hay que saber.", noise: "Pedir todo hace difícil encontrar lo que te falta." },
      { id: "tema", text: "Ya entiendo la célula. Me falta la fotosíntesis." },
      { id: "maestro", text: "Eres un maestro brillante.", noise: "Un elogio no le dice qué te cuesta trabajo." },
      { id: "tiempo", text: "Tengo 30 minutos al día." },
      { id: "gusto", text: "Es la materia que menos me gusta.", noise: "Desahoga, pero no cambia el plan." },
      { id: "practica", text: "Hazme una pregunta y espera mi respuesta." },
      { id: "facil", text: "Hazlo fácil y divertido.", noise: "¿Fácil para quién? Falta decir qué ya sabes." },
      { id: "fecha", text: "El examen es el viernes." },
    ],
    needs: [
      { card: "tema", name: "Lo que te falta", given: "Vamos directo a la fotosíntesis.", assumed: "Empecemos por la célula, que ya dominas." },
      { card: "fecha", name: "Fecha", given: "El jueves haremos un repaso completo.", assumed: "Este es tu plan para los próximos seis meses." },
      { card: "tiempo", name: "Tiempo", given: "Hoy: dos ideas en 30 minutos.", assumed: "Sesión de hoy: cinco horas sin descanso." },
      { card: "practica", name: "Forma de trabajar", given: "Primera pregunta: ¿de dónde sale la energía? Te espero.", assumed: "Aquí tienes un resumen de cuarenta páginas." },
    ] },
];

export interface PeticionState { version: 1; caseId: string; picked: string[]; sent: string[][]; solved: Record<string, number> }
export const createPeticion = (): PeticionState => ({ version: 1, caseId: PEDIDOS[0].id, picked: [], sent: [], solved: {} });
export const pedidoOf = (state: PeticionState) => PEDIDOS.find((item) => item.id === state.caseId) ?? PEDIDOS[0];
export function toggleCard(state: PeticionState, id: string): PeticionState {
  if (state.picked.includes(id)) return { ...state, picked: state.picked.filter((card) => card !== id) };
  if (state.picked.length >= SLOTS || !pedidoOf(state).cards.some((card) => card.id === id)) return state;
  return { ...state, picked: [...state.picked, id] };
}
export const answerFor = (item: PedidoCase, picked: string[]) => item.needs.map((need) => ({ ...need, ok: picked.includes(need.card) }));
export const isSolved = (item: PedidoCase, picked: string[]) => answerFor(item, picked).every((line) => line.ok);
export function send(state: PeticionState): PeticionState {
  const sent = [...state.sent, [...state.picked]].slice(-30);
  const old = state.solved[state.caseId];
  return { ...state, sent, solved: isSolved(pedidoOf(state), state.picked) ? { ...state.solved, [state.caseId]: old ? Math.min(old, sent.length) : sent.length } : state.solved };
}
export const openPedido = (state: PeticionState, caseId: string): PeticionState => ({ ...state, caseId, picked: [], sent: [] });
export function normalizePeticion(value: unknown): PeticionState {
  const fresh = createPeticion();
  if (!value || typeof value !== "object") return fresh;
  const v = value as Partial<PeticionState>;
  const item = PEDIDOS.find((entry) => entry.id === v.caseId) ?? PEDIDOS[0];
  const clean = (list: unknown) => Array.isArray(list) ? item.cards.map((card) => card.id).filter((id) => list.includes(id)).slice(0, SLOTS) : [];
  const solved = Object.fromEntries(PEDIDOS.flatMap(({ id }) => { const n = v.solved?.[id]; return typeof n === "number" && Number.isInteger(n) && n > 0 ? [[id, n]] : []; }));
  return { version: 1, caseId: item.id, picked: clean(v.picked), sent: Array.isArray(v.sent) ? v.sent.slice(-30).map(clean) : [], solved };
}
