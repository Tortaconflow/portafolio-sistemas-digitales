export interface SimulationDecision {
  id: string;
  label: string;
  hypothesis: string;
  consequenceTitle: string;
  consequenceDetail: string;
  indicators: { label: string; value: string }[];
  feedback: string;
}

export interface SimulationScenario {
  id: string;
  badge: string;
  title: string;
  role: string;
  context: string;
  goal: string;
  resources: string[];
  constraints: string[];
  decisions: SimulationDecision[];
  reflectionPrompt: string;
  realWorldTransfer: string;
}

export const FOUNDER_GROWTH_LAB: SimulationScenario = {
  id: "escalar-cidiks-criterio",
  badge: "Laboratorio del fundador · Estrategia CÍDIKS",
  title: "Escalar CÍDIKS sin perder el criterio",
  role: "Fundador y arquitecto de sistemas digitales en CÍDIKS",
  context:
    "CÍDIKS tiene demanda creciente de PyMEs que piden páginas web rápidas, y al mismo tiempo universitarios que usan la academia abierta. Tienes 20 horas semanales disponibles para construir.",
  goal: "Aumentar los ingresos sostenibles de CÍDIKS sin sacrificar la calidad técnica ni abandonar la misión educativa abierta.",
  resources: [
    "20 horas/semana de capacidad directa",
    "Portafolio con casos reales documentados",
    "Plataforma abierta CÍDIKS Aprende como puerta de confianza",
  ],
  constraints: [
    "Sin contratar equipo fijo todavía",
    "No mezclar formación gratuita con promesas comerciales engañosas",
  ],
  decisions: [
    {
      id: "tomar-todo-barato",
      label: "Aceptar 4 proyectos pequeños a precio bajo para generar flujo rápido",
      hypothesis: "Hipótesis: más volumen de clientes pequeños dará estabilidad inmediata.",
      consequenceTitle: "Ejemplo hipotético: saturación operativa y cero tiempo estratégico",
      consequenceDetail:
        "Ejemplo hipotético (no empírico): 4 clientes simultáneos consumen tus 20 horas en soporte y cambios menores. No queda tiempo para documentar casos ni mejorar la academia.",
      indicators: [
        { label: "Carga operativa", value: "Muy alta" },
        { label: "Margen por hora", value: "Bajo" },
        { label: "Tiempo para escalar", value: "0 h/semana" },
      ],
      feedback:
        "El volumen sin estandarización atrapa al fundador en operación manual. Es útil solo como puente temporal si defines un alcance cerrado.",
    },
    {
      id: "producto-estandarizado",
      label: "Ofrecer 1 diagnóstico pagado + 1 sistema digital acotado, y derivar dudas básicas a Aprende",
      hypothesis: "Hipótesis: filtrar con diagnóstico y estandarizar la entrega libera horas para crecer.",
      consequenceTitle: "Ejemplo hipotético: mejor margen y sinergia con la academia",
      consequenceDetail:
        "Ejemplo hipotético: quienes aún no están listos para invertir aprenden gratis en CÍDIKS Aprende; quienes sí tienen urgencia contratan un diagnóstico claro y una implementación acotada.",
      indicators: [
        { label: "Carga operativa", value: "Controlada" },
        { label: "Margen por hora", value: "Alto" },
        { label: "Sinergia educativa", value: "Directa" },
      ],
      feedback:
        "Separar educación abierta de servicios profesionales protege tu tiempo, eleva la calidad del cliente que llega y mantiene íntegra la misión social.",
    },
    {
      id: "solo-cursos-pago",
      label: "Cerrar los servicios y convertir CÍDIKS en plataforma de cursos de pago",
      hypothesis: "Hipótesis: vender cursos grabados escala sin límite de horas.",
      consequenceTitle: "Ejemplo hipotético: pérdida de casos reales y menor diferenciación",
      consequenceDetail:
        "Ejemplo hipotético: sin proyectos reales de consultoría, pierdes el laboratorio vivo que alimenta tus casos de estudio y compites contra plataformas masivas.",
      indicators: [
        { label: "Casos reales nuevos", value: "0" },
        { label: "Diferenciación", value: "Baja" },
        { label: "Costo de adquisición", value: "Alto" },
      ],
      feedback:
        "La fuerza de CÍDIKS nace de resolver problemas reales y convertirlos en aprendizaje abierto. Abandonar la práctica debilita la enseñanza.",
    },
  ],
  reflectionPrompt:
    "¿Qué parte de tu trabajo actual podrías estandarizar esta semana para liberar 4 horas de desarrollo estratégico?",
  realWorldTransfer:
    "Define por escrito en una hoja: 1) qué enseñas gratis en Aprende, 2) qué diagnosticas, y 3) qué implementas con alcance cerrado.",
};

export const BRANDING_LAB: SimulationScenario = {
  id: "branding-promesa-real",
  badge: "Experiencia práctica · Branding y creatividad",
  title: "Identidad con criterio: del logotipo a la promesa real",
  role: "Responsable de marca de un proyecto universitario",
  context:
    "Un equipo universitario lanza un servicio de asesoría financiera para jóvenes. Tienen un logotipo moderno, pero nadie entiende qué hacen ni por qué confiar en ellos.",
  goal: "Construir una identidad coherente donde el mensaje, la estética y la prueba real trabajen juntos.",
  resources: ["Identidad visual básica", "3 testimonios de pruebas piloto"],
  constraints: ["Sin presupuesto para campañas masivas", "Público escéptico ante promesas vacías"],
  decisions: [
    {
      id: "solo-estetica",
      label: "Rediseñar la paleta de colores y publicar frases motivacionales",
      hypothesis: "Hipótesis: una estética más llamativa atraerá seguidores por sí sola.",
      consequenceTitle: "Ejemplo hipotético: atención pasiva sin confianza",
      consequenceDetail:
        "Ejemplo hipotético: las publicaciones se ven bien, pero el usuario sigue sin saber qué problema resuelves ni qué incluye tu asesoría.",
      indicators: [
        { label: "Claridad de marca", value: "Baja" },
        { label: "Confianza", value: "Neutra" },
      ],
      feedback: "La estética abre la puerta, pero sin una promesa concreta la marca se vuelve decorativa.",
    },
    {
      id: "promesa-y-prueba",
      label: "Definir una promesa en 1 frase + mostrar 1 caso piloto real con cifras verificables",
      hypothesis: "Hipótesis: la claridad + evidencia concreta generan más confianza que el adorno.",
      consequenceTitle: "Ejemplo hipotético: posicionamiento memorable y verificable",
      consequenceDetail:
        "Ejemplo hipotético: quien entra entiende en 5 segundos qué haces, para quién es y ve una prueba real de cómo funciona.",
      indicators: [
        { label: "Claridad de marca", value: "Alta" },
        { label: "Confianza", value: "Alta" },
      ],
      feedback:
        "El branding con criterio une forma y fondo: tono honesto, estética cuidada y evidencia real.",
    },
  ],
  reflectionPrompt: "Si quitaras tu logotipo de tu página, ¿seguiría siendo obvio qué problema resuelves?",
  realWorldTransfer: "Escribe tu promesa de marca en 12 palabras o menos y pruébala con 2 personas ajenas a tu proyecto.",
};

export interface AICurriculumModule {
  step: number;
  title: string;
  focus: string;
  cidiksCase: string;
  outcome: string;
}

export const AI_CURRICULUM_MODULES: readonly AICurriculumModule[] = [
  {
    step: 1,
    title: "Fundamentos y pensamiento crítico",
    focus: "Entender qué es un modelo de lenguaje, sus límites, sesgos y alucinaciones antes de delegar decisiones.",
    cidiksCase: "Caso CÍDIKS (anonimizado): verificación manual de requisitos antes de usar IA para redactar propuestas.",
    outcome: "Evalúas respuestas de IA con evidencia en lugar de aceptarlas por fluidez.",
  },
  {
    step: 2,
    title: "Automatización, agentes y MCP",
    focus: "Diseñar flujos con entradas claras, herramientas conectadas (MCP) y puntos de control humano.",
    cidiksCase: "Caso CÍDIKS: asistente de diagnóstico inicial que estructura necesidades sin inventar precios.",
    outcome: "Diferencias cuándo basta una plantilla simple y cuándo conviene un agente.",
  },
  {
    step: 3,
    title: "Branding, creatividad y productividad",
    focus: "Usar IA como sparring editorial y de exploración visual manteniendo voz propia y criterio estético.",
    cidiksCase: "Caso CÍDIKS: generación de borradores de guías educativas con revisión editorial estricta.",
    outcome: "Aceleras la producción sin sonar genérico ni perder identidad.",
  },
  {
    step: 4,
    title: "Estrategia empresarial, ética y capacitación",
    focus: "Privacidad de datos, transparencia con clientes, separación entre educación abierta y consultoría, y formación de capacitadores.",
    cidiksCase: "Caso CÍDIKS: política de datos locales sin registro obligatorio en CÍDIKS Aprende.",
    outcome: "Implementas IA responsablemente en tu negocio y puedes enseñar a otros con rigor.",
  },
];

