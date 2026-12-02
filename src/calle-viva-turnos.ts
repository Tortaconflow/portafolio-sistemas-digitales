export interface TurnoOption {
  label: string;
  cost: number;
  trust: number;
  result: string;
}

interface TurnoRound {
  spot: "taller" | "cafe" | "tienda";
  customer: string;
  request: string;
  clue: string;
  options: TurnoOption[];
}

export const TURNO_SPOTS = {
  taller: { name: "Bruma Textil", symbol: "◆", art: "/aprende/ruta-ventas-taller-sm.webp" },
  cafe: { name: "Café La Raíz", symbol: "☕", art: "/aprende/ruta-organizar-cocina-sm.webp" },
  tienda: { name: "Esquina Viva", symbol: "✦", art: "/aprende/ruta-presencia-barrio-sm.webp" },
} as const;

export const TURNO_ROUNDS: TurnoRound[] = [
  {
    spot: "taller",
    customer: "Mariana",
    request: "La bolsa es para mañana. ¿Cuánto cuesta y la puedo recoger en el centro?",
    clue: "Mariana ya eligió el producto. La incertidumbre está en el precio y la entrega.",
    options: [
      { label: "Publicar otra foto de la bolsa", cost: 1, trust: 0, result: "La foto atrae más miradas, pero Mariana sigue sin saber si llega a tiempo." },
      { label: "Responder con el precio", cost: 1, trust: 1, result: "Mariana sabe cuánto cuesta. Aún tiene que preguntar cuándo puede recogerla." },
      { label: "Confirmar precio, horario y punto de entrega", cost: 2, trust: 3, result: "Mariana confirma el pedido porque ya sabe cuánto paga y dónde recogerlo." },
    ],
  },
  {
    spot: "cafe",
    customer: "Iván",
    request: "Somos cinco. ¿Tienen pan para llevar? Si sí, ¿cómo les encargo?",
    clue: "El cliente necesita saber qué hay disponible y dejar un pedido que cualquiera del turno pueda leer.",
    options: [
      { label: "Enviar el menú de la semana", cost: 1, trust: 0, result: "El menú suena apetitoso, pero Iván aún no sabe qué panes quedan hoy." },
      { label: "Indicar qué queda y tomar su pedido", cost: 1, trust: 2, result: "Iván hace el pedido. El siguiente turno aún depende de encontrar tu conversación." },
      { label: "Tomar el pedido y dejarlo en una lista compartida", cost: 2, trust: 3, result: "Iván encarga el pan y el turno de la tarde puede preparar su bolsa sin preguntarte." },
    ],
  },
  {
    spot: "tienda",
    customer: "Sofía",
    request: "Voy saliendo del trabajo. En Maps dice que cierran a las seis y en Instagram a las siete.",
    clue: "Resuelve la visita de hoy y, si puedes, evita que mañana vuelva a surgir la misma duda.",
    options: [
      { label: "Confirmar por mensaje el horario de hoy", cost: 1, trust: 1, result: "Sofía llega a tiempo. La gente que encuentre el horario viejo tendrá que escribir de nuevo." },
      { label: "Subir una foto de lo que llegó hoy", cost: 1, trust: 0, result: "Sofía ve los productos, pero decide ir a otra tienda porque desconoce el horario." },
      { label: "Confirmar el horario y corregir ambos perfiles", cost: 2, trust: 2, result: "Sofía pasa por la tienda y la próxima persona encuentra el mismo horario en ambos sitios." },
    ],
  },
  {
    spot: "taller",
    customer: "Renata",
    request: "¿Haces bolsas para un regalo de equipo? No sé qué tamaño elegir para que quepa una libreta.",
    clue: "La pregunta es sobre medidas y uso. Importa que la comparación le sirva para decidir.",
    options: [
      { label: "Enviar el precio por volumen", cost: 1, trust: 0, result: "Renata recibe una cifra, pero todavía no sabe si la libreta cabe." },
      { label: "Mandar las medidas de los modelos disponibles", cost: 1, trust: 2, result: "Renata elimina los modelos más pequeños y puede comparar los demás." },
      { label: "Mostrar una libreta dentro de dos modelos y anotar sus medidas", cost: 2, trust: 3, result: "Renata elige un modelo y guarda la foto para compartirla con su equipo." },
    ],
  },
  {
    spot: "cafe",
    customer: "Luz",
    request: "Mi pedido de ayer quedó pendiente. ¿Puedo pasar hoy o tengo que volver a pedirlo?",
    clue: "Primero verifica el estado del pedido. La rapidez sirve si la respuesta es fiable.",
    options: [
      { label: "Pedir que haga todo el pedido otra vez", cost: 1, trust: 0, result: "Luz tiene que repetir el trabajo y queda la duda de si se prepararán dos pedidos." },
      { label: "Buscar el mensaje y confirmar lo que encuentres", cost: 1, trust: 1, result: "Luz sabe qué pidió, pero el turno actual todavía no tiene el pedido a la vista." },
      { label: "Verificar el pedido, actualizar su estado y confirmar la hora", cost: 2, trust: 3, result: "Luz recibe una hora de entrega y el equipo sabe cuál pedido sigue pendiente." },
    ],
  },
  {
    spot: "tienda",
    customer: "Mateo",
    request: "Estoy a dos calles. El mapa me manda a la entrada de atrás y la puerta está cerrada.",
    clue: "Hay una necesidad inmediata de orientación y una corrección que le ahorraría lo mismo al siguiente cliente.",
    options: [
      { label: "Enviar la ubicación correcta y una referencia de la fachada", cost: 1, trust: 2, result: "Mateo reconoce la entrada correcta sin tener que volver a llamar." },
      { label: "Enviar otra vez el enlace del perfil", cost: 1, trust: 0, result: "El mismo enlace lo manda de nuevo a la puerta cerrada." },
      { label: "Guiar a Mateo y corregir la entrada del mapa", cost: 2, trust: 3, result: "Mateo llega al local y el próximo cliente puede encontrar la entrada por su cuenta." },
    ],
  },
];

export const TURNO_MODES = {
  rapido: { label: "Turno rápido", rounds: 3, budget: 5, target: 6 },
  pico: { label: "Hora pico", rounds: 6, budget: 8, target: 12 },
} as const;

export type TurnoMode = keyof typeof TURNO_MODES;
