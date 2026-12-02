export const ESQUINA_FIELD_TASK = "Compara el horario de tu negocio en dos canales y corrige cualquier diferencia. Pide a alguien que no te conozca que lo busque desde su celular y te diga cuándo puede ir. Anota qué encontró.";

export const DAY_BUDGET = 2;
export const ESQUINA_DAYS = [1, 2, 3] as const;

export const ESQUINA_CUSTOMERS = {
  sofia: { day: 1, name: "Sofía", question: "En Maps dice que cierran a las seis y en Instagram a las siete. ¿Alcanzo a pasar?", topic: "hours", reply: "Sofía llega antes de que cierre la tienda." },
  luis: { day: 1, name: "Luis", question: "¿Cuánto cuesta la bolsa de café molido?", topic: "price", reply: "Luis recibe el precio y decide pasar el fin de semana." },
  elena: { day: 2, name: "Elena", question: "Quiero ir antes del trabajo. ¿A qué hora abren?", topic: "hours", reply: "Elena sabe cuándo pasar antes de entrar a trabajar." },
  alicia: { day: 2, name: "Alicia", question: "¿A las seis y media todavía están abiertos?", topic: "hours", reply: "Alicia confirma que todavía alcanza a pasar." },
  mateo: { day: 2, name: "Mateo", question: "¿Cuánto cuesta el kilo de naranjas?", topic: "price", reply: "Mateo recibe el precio mientras está haciendo su lista." },
  renata: { day: 2, name: "Renata", question: "¿Puedo apartar una canasta y recogerla por la tarde?", topic: "pickup", reply: "Renata acuerda la hora para recoger su canasta." },
  clara: { day: 3, name: "Clara", question: "Hoy hay feria. ¿La tienda sigue abierta hasta las siete?", topic: "hours", reply: "Clara adelanta su visita al enterarse de que hoy cierran a las cinco." },
  diego: { day: 3, name: "Diego", question: "Vengo del Café La Raíz. ¿Puedo recoger la fruta antes de que abra nuestro puesto?", topic: "pickup", reply: "Diego confirma la recogida. El Café La Raíz puede servir su agua de fruta en la feria." },
  ines: { day: 3, name: "Inés", question: "Solo puedo salir del trabajo a las seis. ¿Alcanzo a ir hoy?", topic: "hours", reply: "Inés deja la compra para mañana y se ahorra el viaje." },
  rosa: { day: 3, name: "Rosa", question: "La feria bloqueó la calle principal. ¿Por dónde entro a la tienda?", topic: "access", reply: "Rosa llega por la calle lateral con las indicaciones que le enviaste." },
} as const;

export type EsquinaCustomerId = keyof typeof ESQUINA_CUSTOMERS;
export type EsquinaDay = (typeof ESQUINA_DAYS)[number];

export type EsquinaRun = {
  day: EsquinaDay | "finished";
  hoursPublished: boolean;
  fairNoticePublished: boolean;
  outcomes: Partial<Record<EsquinaCustomerId, "direct" | "self-service">>;
  timeSpent: Record<EsquinaDay, number>;
};

export type EsquinaAction =
  | { type: "reply"; customer: EsquinaCustomerId }
  | { type: "publish-hours" }
  | { type: "publish-fair-notice" }
  | { type: "close-day" };

export function newEsquinaRun(): EsquinaRun {
  return { day: 1, hoursPublished: false, fairNoticePublished: false, outcomes: {}, timeSpent: { 1: 0, 2: 0, 3: 0 } };
}

export function esquinaCustomersFor(day: EsquinaDay) {
  return (Object.keys(ESQUINA_CUSTOMERS) as EsquinaCustomerId[])
    .filter((id) => ESQUINA_CUSTOMERS[id].day === day);
}

export function summarizeEsquinaDay(run: EsquinaRun, day: EsquinaDay) {
  const outcomes = esquinaCustomersFor(day).map((id) => run.outcomes[id]);
  return {
    direct: outcomes.filter((outcome) => outcome === "direct").length,
    selfService: outcomes.filter((outcome) => outcome === "self-service").length,
    unanswered: outcomes.filter((outcome) => !outcome).length,
    spent: run.timeSpent[day],
  };
}

export function fairNoticeCost(run: EsquinaRun) {
  return run.hoursPublished ? 1 : 2;
}

export function canPublishFairNotice(run: EsquinaRun) {
  return run.day === 3 && !run.fairNoticePublished && DAY_BUDGET - run.timeSpent[3] >= fairNoticeCost(run);
}

function resolveHours(run: EsquinaRun, day: EsquinaDay) {
  const outcomes = { ...run.outcomes };
  for (const id of esquinaCustomersFor(day)) {
    if (ESQUINA_CUSTOMERS[id].topic === "hours" && !outcomes[id]) outcomes[id] = "self-service";
  }
  return outcomes;
}

export function applyEsquinaAction(run: EsquinaRun, action: EsquinaAction): EsquinaRun {
  if (run.day === "finished") return run;

  if (action.type === "close-day") {
    if (run.day === 3) return { ...run, day: "finished" };
    if (run.day === 2) return { ...run, day: 3 };
    return { ...run, day: 2, outcomes: run.hoursPublished ? resolveHours(run, 2) : run.outcomes };
  }

  const remaining = DAY_BUDGET - run.timeSpent[run.day];
  if (action.type === "publish-hours") {
    if (run.day !== 1 || remaining < DAY_BUDGET || run.hoursPublished || run.outcomes.sofia) return run;
    return {
      ...run,
      hoursPublished: true,
      outcomes: { ...run.outcomes, sofia: "direct" },
      timeSpent: { ...run.timeSpent, 1: DAY_BUDGET },
    };
  }

  if (action.type === "publish-fair-notice") {
    if (!canPublishFairNotice(run)) return run;
    return {
      ...run,
      fairNoticePublished: true,
      outcomes: resolveHours(run, 3),
      timeSpent: { ...run.timeSpent, 3: run.timeSpent[3] + fairNoticeCost(run) },
    };
  }

  if (remaining === 0 || run.outcomes[action.customer] || ESQUINA_CUSTOMERS[action.customer].day !== run.day) return run;
  return {
    ...run,
    outcomes: { ...run.outcomes, [action.customer]: "direct" },
    timeSpent: { ...run.timeSpent, [run.day]: run.timeSpent[run.day] + 1 },
  };
}
