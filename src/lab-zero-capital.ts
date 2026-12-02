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
    title: "Turno 1 · Capital \$0: tu primer intercambio",
    situation:
      "Tienes \$0 en efectivo y 10 horas disponibles esta semana. Necesitas validar que tu habilidad resuelve un problema real sin gastar dinero.",
    choices: [
      {
        id: "trueque-justo",
        label: "Proponer un trueque justo a un negocio local: ordenas su catálogo a cambio de difusión o producto",
        rationale: "Intercambio directo de valor sin dinero de por medio.",
        deltaCapital: 0,
        deltaTime: -4,
        deltaTrust: 25,
        consequence:
          "Ejemplo hipotético: el negocio acepta. Obtienes tu primer caso real documentado y una recomendación honesta sin gastar \$1.",
        feedback:
          "El trueque justo es una herramienta legítima cuando empiezas desde cero: te da evidencia real y te enseña a cumplir acuerdos.",
      },
      {
        id: "esperar-perfecto",
        label: "Pasar las 10 horas diseñando tu logotipo, tarjeta y redes antes de hablar con nadie",
        rationale: "Querer verse profesional antes de salir al mercado.",
        deltaCapital: 0,
        deltaTime: -8,
        deltaTrust: 5,
        consequence:
          "Ejemplo hipotético: terminas con un perfil bonito, pero sigues sin saber si alguien pagaría por lo que ofreces.",
        feedback:
          "La identidad importa, pero sin contacto con clientes reales es solo decoración.",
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
          "Ejemplo hipotético: 2 negocios responden con interés y 1 contrata un servicio acotado de \$350 MXN.",
        feedback:
          "Demostrar criterio antes de cobrar genera confianza inmediata y te diferencia del spam genérico.",
      },
      {
        id: "mensaje-masivo",
        label: "Copiar y pegar el mismo mensaje genérico en 40 grupos de Facebook",
        rationale: "Buscar volumen rápido con poco esfuerzo.",
        deltaCapital: 0,
        deltaTime: -3,
        deltaTrust: -10,
        consequence:
          "Ejemplo hipotético: recibes cero respuestas serias y tu cuenta queda marcada como spam.",
        feedback:
          "La prospección masiva sin contexto desgasta tu reputación desde el día uno.",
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
        rationale: "No perder al cliente a toda costa.",
        deltaCapital: 120,
        deltaTime: -5,
        deltaTrust: 5,
        consequence:
          "Ejemplo hipotético: terminas agotado, con poco margen y con un precedente difícil de corregir.",
        feedback:
          "Bajar el precio sin ajustar el alcance suele generar resentimiento y baja calidad.",
      },
    ],
  },
];
