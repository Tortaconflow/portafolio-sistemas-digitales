export type InitialSkillId = "diseno" | "redaccion" | "organizacion";

export interface ZeroLabChoice {
  id: string;
  label: string;
  rationale: string;
  deltaCapital: number;
  deltaTime: number;
  deltaTrust: number;
  consequence: string;
  feedback: string;
}

export interface ZeroLabTurn {
  turn: number;
  title: string;
  situation: string;
  choices: ZeroLabChoice[];
}

export const INITIAL_SKILLS: readonly { id: InitialSkillId; label: string; asset: string }[] = [
  { id: "diseno", label: "Diseño y criterio visual", asset: "Sabes ordenar información y hacer piezas claras en Canva o papel." },
  { id: "redaccion", label: "Comunicación y redacción", asset: "Sabes explicar ideas complejas de forma sencilla y persuasiva." },
  { id: "organizacion", label: "Orden y hojas de cálculo", asset: "Sabes estructurar inventarios, tiempos y cuentas básicas." },
];

export const ZERO_CAPITAL_TURNS: readonly ZeroLabTurn[] = [
  {
    turn: 1,
    title: "Turno 1 · Capital $0: tu primer intercambio",
    situation:
      "Tienes $0 en efectivo y 10 horas disponibles esta semana. Necesitas validar que tu habilidad resuelve un problema real sin gastar dinero.",
    choices: [
      {
        id: "trueque-justo",
        label: "Proponer un trueque justo a un negocio local: ordenas su catálogo a cambio de difusión o producto",
        rationale: "Intercambio directo de valor sin dinero de por medio.",
        deltaCapital: 0,
        deltaTime: -4,
        deltaTrust: 25,
        consequence:
          "En este escenario el negocio acepta el intercambio. Dedicas cuatro horas a la entrega y recibes el producto o la difusión que acordaron.",
        feedback:
          "Antes de un intercambio real, acuerden qué aporta cada persona, cuánto tiempo requiere y cómo revisarán la entrega. La difusión puede ser incierta: comprueba que el intercambio también te sirva a ti.",
      },
      {
        id: "esperar-perfecto",
        label: "Preparar una muestra pequeña de tu trabajo y pedir opinión a dos personas",
        rationale: "Hacer visible lo que puedes aportar antes de proponer un intercambio.",
        deltaCapital: 0,
        deltaTime: -3,
        deltaTrust: 10,
        consequence:
          "En este escenario obtienes comentarios sobre una muestra. Aún no hay un acuerdo, pero conservas más horas para ajustar tu oferta.",
        feedback:
          "Una muestra puede ayudarte a explicar tu trabajo. La siguiente comprobación es si resuelve una necesidad concreta y qué condiciones aceptaría la otra persona.",
      },
    ],
  },
  {
    turn: 2,
    title: "Turno 2 · Prospección ética y propuesta de valor",
    situation:
      "Ya tienes una primera evidencia. Ahora quieres conseguir tu primer ingreso real sin hacer spam ni prometer resultados mágicos.",
    choices: [
      {
        id: "diagnostico-breve",
        label: "Enviar 5 mensajes personalizados señalando 1 mejora concreta que notaste en su negocio",
        rationale: "Prospección ética basada en observación real.",
        deltaCapital: 350,
        deltaTime: -3,
        deltaTrust: 30,
        consequence:
          "Ejemplo hipotético: 2 negocios responden con interés y 1 contrata un servicio acotado de $350 MXN.",
        feedback:
          "Una observación pertinente puede iniciar una conversación. El resultado depende del contexto, el alcance y la decisión de la otra persona; el ingreso de este turno es simulado.",
      },
      {
        id: "mensaje-masivo",
        label: "Publicar una oferta concreta en un grupo que permite anuncios y responder las consultas",
        rationale: "Mostrar la oferta a una comunidad sin enviar mensajes privados no solicitados.",
        deltaCapital: 0,
        deltaTime: -2,
        deltaTrust: 10,
        consequence:
          "En este escenario recibes dos preguntas, pero todavía no se acuerda un servicio. Conservas más tiempo para responder y ajustar lo que ofreces.",
        feedback:
          "Una publicación puede abrir una conversación. Observa las dudas que se repiten; la cantidad de mensajes no demuestra por sí sola que habrá un acuerdo.",
      },
    ],
  },
  {
    turn: 3,
    title: "Turno 3 · Negociación, costos y reinvención",
    situation:
      "Un cliente quiere contratar tu servicio, pero te pide un descuento del 40% porque «vas empezando».",
    choices: [
      {
        id: "ajustar-alcance",
        label: "Mantener tu tarifa por hora, pero reducir el alcance a una versión inicial más pequeña",
        rationale: "Proteger el valor de tu tiempo adaptando lo que entregas.",
        deltaCapital: 250,
        deltaTime: -2,
        deltaTrust: 25,
        consequence:
          "Ejemplo hipotético: el cliente acepta la versión inicial. Cobras justo por tu tiempo y dejas abierta la puerta a una segunda fase.",
        feedback:
          "Negociar no es regalar tu trabajo; es ajustar el alcance al presupuesto disponible manteniendo el respeto mutuo.",
      },
      {
        id: "aceptar-descuento",
        label: "Aceptar el 40% de descuento haciendo exactamente el mismo trabajo",
        rationale: "Conseguir una primera colaboración dentro de las horas que todavía tienes.",
        deltaCapital: 120,
        deltaTime: -5,
        deltaTrust: 5,
        consequence:
          "En este escenario recibes $120 MXN por cinco horas. Usaste todo el tiempo de esta semana, así que una revisión adicional requeriría otro acuerdo.",
        feedback:
          "Compara el pago con las horas y con lo que necesitas cubrir. Si decides hacer una colaboración inicial, delimita la entrega y el descuento para que no se vuelvan una obligación permanente.",
      },
    ],
  },
];

