// CÍDIKS Comunidad: misiones de microaprendizaje.
//
// Cada misión es la puerta de entrada a una guía existente de education.ts (no la sustituye):
// pregunta → idea breve → ejemplo → decisión con retroalimentación → aplicación a tu negocio → profundizar.
// Las ideas y ejemplos se resumen de su guía y conservan sus límites ("hipotético", "relatado por el
// fundador"). Las decisiones son escenarios editoriales de CÍDIKS: no describen clientes reales.

import { EDUCATION_ARTICLES } from "./education.ts";
import { COMMUNITY_ROUTES, type CommunityRouteId } from "./comunidad.ts";

/** "mejor": la opción que la guía recomienda; "parcial": ayuda pero deja el problema; "riesgo": la guía la desaconseja. */
export type OptionQuality = "mejor" | "parcial" | "riesgo";

export interface MissionOption {
  text: string;
  quality: OptionQuality;
  /** Consecuencia y porqué, sin juzgar a la persona. */
  feedback: string;
}

export interface CommunityMission {
  /** Identificador y segmento de URL: /comunidad/misiones/<id>/ */
  id: string;
  routeId: CommunityRouteId;
  /** Guía de education.ts en la que se basa y a la que invita a profundizar. */
  guideSlug: string;
  title: string;
  /** Pregunta que abre la misión y despierta curiosidad. */
  hook: string;
  /** La idea en dos o tres frases. */
  idea: string;
  example: { label: string; text: string };
  decision: { scenario: string; question: string; options: readonly MissionOption[] };
  apply: {
    prompt: string;
    /** Sugerencia para la nota privada (se queda en el dispositivo). */
    placeholder: string;
  };
  /** Habilidad que se practica; se muestra en el avance. */
  skill: string;
  minutes: number;
}

export const COMMUNITY_MISSIONS: readonly CommunityMission[] = [
  // --- Empezar a vender ---
  {
    id: "likes-no-son-ventas",
    routeId: "empezar-a-vender",
    guideSlug: "caso-textil-por-que-los-likes-no-son-ventas",
    title: "Descubre qué necesita alguien para comprarte",
    hook: "Tu publicación tiene decenas de «me gusta» y ningún pedido. ¿Qué crees que falta?",
    idea: "Un «me gusta» es atención o simpatía del momento, no un compromiso de compra. Para pedir, una persona necesita confiar, tener información clara y un camino directo para contactarte.",
    example: {
      label: "Ejemplo hipotético, no un caso de cliente",
      text: "Una artesana textil publica piezas hermosas en Facebook. Quien se interesa no sabe qué medidas tiene el huipil, cuánto cuesta el envío ni cómo pagar con seguridad, así que la venta no ocurre. Facebook no falla: falta lo que el comprador necesita para decidir.",
    },
    decision: {
      scenario: "Un taller de huipiles recibe muchas reacciones en cada publicación, pero casi ningún mensaje para comprar.",
      question: "¿Qué cambio pruebas primero?",
      options: [
        {
          text: "Publicar más seguido para conseguir todavía más «me gusta».",
          quality: "riesgo",
          feedback: "Más atención no resuelve lo que frena la compra. Si el interesado sigue sin saber precio, medidas o envío, tendrás más reacciones y los mismos pedidos.",
        },
        {
          text: "Añadir a cada pieza precio, medidas, envío y cómo pedirla.",
          quality: "mejor",
          feedback: "Le das al comprador lo que necesita para decidir sin esperar tu respuesta. Después compara cuántas personas escriben para comprar: el efecto hay que medirlo, no suponerlo.",
        },
        {
          text: "Concluir que las redes no sirven y hacer una página web.",
          quality: "parcial",
          feedback: "Es una conclusión apresurada: faltaba información de decisión, no otro canal. Y una web tampoco vende sola si nadie llega a ella.",
        },
      ],
    },
    apply: {
      prompt: "Abre tu publicación con más reacciones. Si alguien de otra ciudad quisiera comprar ahora, ¿sabe cuánto cuesta, cómo se envía y a dónde escribir?",
      placeholder: "Lo que le falta a mi publicación es…",
    },
    skill: "Dar la información que convierte el interés en pedido",
    minutes: 4,
  },
  {
    id: "seguimiento-sin-perder-clientes",
    routeId: "empezar-a-vender",
    guideSlug: "whatsapp-y-seguimiento-de-clientes",
    title: "Que ninguna conversación se enfríe",
    hook: "¿Cuántas personas te dijeron «lo pienso y te aviso» este mes? ¿Sabes quiénes son?",
    idea: "Atender por WhatsApp es responder lo que va llegando. Un flujo de seguimiento es saber en qué etapa está cada persona para no dejar cotizaciones a medias. Muchas ventas se pierden porque nadie volvió a escribir, no porque el cliente dijera que no.",
    example: {
      label: "Ejemplo de la guía",
      text: "Un negocio recibe 15 preguntas a la semana. Si alguien responde «lo consulto con mi socio», ese chat baja en la bandeja y se olvida. Con etiquetas de WhatsApp Business o una hoja de control, a los tres días hay un recordatorio para preguntar si pudo revisarlo.",
    },
    decision: {
      scenario: "El lunes enviaste una cotización. La persona contestó «lo consulto con mi socio y te aviso». Hoy es jueves y no ha escrito.",
      question: "¿Qué haces?",
      options: [
        {
          text: "Esperar a que vuelva a escribir para no presionar.",
          quality: "riesgo",
          feedback: "Es la forma más común de perder una venta: la conversación queda enterrada bajo los chats nuevos y nadie la retoma.",
        },
        {
          text: "Enviar un mensaje breve, sin presión, y marcar el chat como pendiente.",
          quality: "mejor",
          feedback: "Retomas la conversación con respeto y dejas registro de en qué etapa está. Es exactamente lo que hace un flujo de seguimiento mínimo.",
        },
        {
          text: "Añadirla a tu lista de difusión de promociones.",
          quality: "riesgo",
          feedback: "Enviar promociones masivas a quien solo hizo una consulta puntual molesta y puede hacer que te bloqueen o te reporten como spam.",
        },
      ],
    },
    apply: {
      prompt: "Escribe tres respuestas rápidas para tus dudas más frecuentes: bienvenida, horario y seguimiento. La guía trae plantillas listas para copiar.",
      placeholder: "Mi mensaje de seguimiento: «Hola…»",
    },
    skill: "Dar seguimiento a cada cliente",
    minutes: 4,
  },
  {
    id: "medir-lo-que-importa",
    routeId: "empezar-a-vender",
    guideSlug: "como-saber-si-una-herramienta-digital-esta-funcionando",
    title: "Mide lo que de verdad importa",
    hook: "Tu página tuvo 500 visitas este mes. ¿Eso es bueno o malo?",
    idea: "Una herramienta funciona cuando ahorra tiempo comprobable, reduce errores o lleva a personas interesadas a la conversación adecuada. Visitas, seguidores e impresiones no dicen eso por sí solos.",
    example: {
      label: "Ejemplo de la guía",
      text: "En lugar de contar visitas, mide cuántas personas llegaron a WhatsApp ya sabiendo el precio y las condiciones, o cuántas horas a la semana dejaste de mandar cotizaciones a mano. Luego compara ese ahorro con lo que cuesta operar la herramienta.",
    },
    decision: {
      scenario: "Hace un mes pagaste un catálogo digital para tu negocio.",
      question: "¿Qué dato te dice mejor si está funcionando?",
      options: [
        {
          text: "Cuántas veces se abrió el catálogo.",
          quality: "parcial",
          feedback: "Dice que lo vieron, no que resolviera algo. Es útil como pista, pero por sí solo es una métrica de vanidad.",
        },
        {
          text: "Cuántas personas te escriben ya sabiendo precio y condiciones, comparado con antes.",
          quality: "mejor",
          feedback: "Mide la fricción que querías quitar. Para compararlo necesitas un dato de antes: por eso conviene medir antes de cambiar algo.",
        },
        {
          text: "Cuántos «me gusta» tuvo la publicación donde lo anunciaste.",
          quality: "riesgo",
          feedback: "Mide la reacción al anuncio, no la utilidad del catálogo. No tiene relación directa con tu operación.",
        },
      ],
    },
    apply: {
      prompt: "Elige una duda que respondes muy seguido. Esta semana anota cuántas veces la respondes y cuántos minutos te toma cada vez.",
      placeholder: "La duda que más me repiten es… y me toma… minutos.",
    },
    skill: "Medir con datos observables",
    minutes: 4,
  },
  // --- Organizar mi negocio ---
  {
    id: "aprender-de-cada-cambio",
    routeId: "organizar-mi-negocio",
    guideSlug: "aprender-de-cada-proyecto",
    title: "Aprende de cada cambio que haces",
    hook: "Cambiaste algo en tu negocio y esa semana te fue mejor. ¿Cómo sabes que fue por ese cambio?",
    idea: "Un registro útil distingue qué esperabas, qué hiciste, qué ocurrió y qué información todavía falta. Aprender requiere comparar: una impresión aislada no prueba que un cambio funcionó.",
    example: {
      label: "Ejemplo hipotético de la guía",
      text: "Crees que un resumen previo hará más claras las consultas. Registras las consultas antes y después, qué dudas aparecen y cuánto tardas en atender. También revisas si cambió el canal o la temporada antes de atribuirle el resultado.",
    },
    decision: {
      scenario: "Pusiste tus precios en tu perfil. En la primera semana te escribieron cuatro personas más que la semana anterior.",
      question: "¿Qué concluyes?",
      options: [
        {
          text: "Funcionó: mostrar precios aumenta los mensajes.",
          quality: "riesgo",
          feedback: "Es una muestra pequeña y de una sola semana. La temporada, una recomendación o un día festivo pueden explicar la diferencia.",
        },
        {
          text: "Es una señal prometedora: sigo registrando unas semanas y anoto qué más cambió.",
          quality: "mejor",
          feedback: "Tratas el resultado como hipótesis y juntas evidencia antes de decidir. Así aprendes de verdad de cada cambio.",
        },
        {
          text: "Con tan pocos datos no vale la pena medir nada.",
          quality: "parcial",
          feedback: "Tienes razón en desconfiar de una semana, pero dejar de medir te deja sin forma de saber. Pocos datos registrados con cuidado valen más que ninguno.",
        },
      ],
    },
    apply: {
      prompt: "Elige una pregunta sobre tu negocio («¿mostrar precios ayuda?») y registra cómo está hoy, durante una semana, antes de cambiar nada.",
      placeholder: "Mi pregunta: … Hoy observo: …",
    },
    skill: "Decidir con evidencia",
    minutes: 4,
  },
  {
    id: "automatizar-o-no",
    routeId: "organizar-mi-negocio",
    guideSlug: "cuando-vale-la-pena-automatizar-e-ia",
    title: "¿Automatizar o usar IA? Primero, ordena",
    hook: "¿Te conviene usar inteligencia artificial para atender tu negocio?",
    idea: "Automatizar vale la pena cuando la tarea ya tiene pasos claros, se repite con frecuencia y quita tiempo valioso. Automatizar un proceso desordenado solo produce errores más rápido. Lo que produce la IA hay que revisarlo según el riesgo de la tarea.",
    example: {
      label: "Ejemplo de la guía",
      text: "Cada vez que alguien llena tu formulario, copias a mano su nombre, teléfono y necesidad en un documento. Una conexión sencilla puede guardar esa fila sola y avisarte en el teléfono con el enlace listo para responder.",
    },
    decision: {
      scenario: "Anotas cada pedido en tres lugares distintos (libreta, chat y una hoja) y a veces se te olvida uno. Quieres un asistente con IA que lo haga por ti.",
      question: "¿Cuál es tu primer paso?",
      options: [
        {
          text: "Contratar ya el asistente con IA para que se encargue.",
          quality: "riesgo",
          feedback: "Si el proceso está disperso, la IA repetirá el desorden más rápido y será difícil detectar sus errores.",
        },
        {
          text: "Escribir los pasos del 1 al 5 y decidir un solo lugar para anotar los pedidos.",
          quality: "mejor",
          feedback: "Primero ordenas el proceso humano. Con pasos claros podrás medir su frecuencia y decidir si automatizarlo vale la pena.",
        },
        {
          text: "Pagar una suscripción que automatice todo el negocio.",
          quality: "riesgo",
          feedback: "Pagar herramientas complejas sin saber qué tarea concreta van a resolver es uno de los errores más frecuentes.",
        },
      ],
    },
    apply: {
      prompt: "Elige la tarea más repetitiva de tu semana y descríbela en cinco pasos. Si no puedes, ese es tu verdadero primer paso: ordenarla.",
      placeholder: "1) … 2) … 3) … 4) … 5) …",
    },
    skill: "Ordenar un proceso antes de automatizarlo",
    minutes: 4,
  },
  {
    id: "quien-controla-tus-cuentas",
    routeId: "organizar-mi-negocio",
    guideSlug: "seguridad-en-la-entrega-digital",
    title: "¿Quién controla tus cuentas?",
    hook: "Si mañana desaparece quien te hizo tu página, ¿podrías entrar a tu dominio y a tus redes?",
    idea: "Una entrega responsable explica quién controla los accesos, qué información se guarda y cómo se recupera ante un error. Una solución puede verse terminada y seguir dependiendo de una cuenta ajena.",
    example: {
      label: "Ejemplo hipotético de la guía",
      text: "Un sitio informativo que no guarda consultas necesita pocos controles. Un sistema que almacena datos de clientes necesita permisos, respaldos y un procedimiento probado para recuperarlos. Sus controles deben ser diferentes.",
    },
    decision: {
      scenario: "Te entregan tu página nueva. El dominio quedó registrado a nombre de quien la hizo «para que sea más fácil».",
      question: "¿Qué haces?",
      options: [
        {
          text: "Aceptarlo: confías en esa persona.",
          quality: "riesgo",
          feedback: "La confianza no sustituye el control. Si esa persona cambia de trabajo o pierde su cuenta, tu negocio queda sin acceso a su propio dominio.",
        },
        {
          text: "Pedir que el dominio y las cuentas queden a tu nombre, con una lista de accesos.",
          quality: "mejor",
          feedback: "Es lo que la guía recomienda: un inventario de cuentas, datos y dependencias antes de dar la entrega por terminada.",
        },
        {
          text: "Pedir que te compartan la contraseña de su cuenta.",
          quality: "parcial",
          feedback: "Tendrías acceso, pero no control: compartir una cuenta con acceso total es un error frecuente. Lo correcto es que la cuenta sea tuya.",
        },
      ],
    },
    apply: {
      prompt: "Haz una lista de las cuentas de tu negocio (correo, redes, Google, WhatsApp, dominio) y anota quién las administra y con qué correo o número se recuperan. No escribas contraseñas.",
      placeholder: "Cuenta — quién la administra — cómo se recupera (sin contraseñas)",
    },
    skill: "Mantener el control de tus cuentas digitales",
    minutes: 4,
  },
  // --- Mejorar mi presencia digital ---
  {
    id: "presencia-o-sistema",
    routeId: "mejorar-mi-presencia-digital",
    guideSlug: "diferencia-entre-presencia-digital-y-sistema-digital",
    title: "Que tus canales trabajen juntos",
    hook: "Tienes Facebook, Instagram y WhatsApp. ¿Trabajan juntos o cada uno por su lado?",
    idea: "Presencia digital es existir en internet. Un sistema digital conecta cómo te descubren, cómo entienden tu oferta, cómo te contactan y cómo das seguimiento. La presencia pasiva suele generar más trabajo del que resuelve.",
    example: {
      label: "Ejemplo de la guía",
      text: "Presencia: una página de Facebook donde publicas y esperas que alguien pregunte. Sistema: tu perfil de Google conectado con una web ligera donde el cliente ve catálogo y horarios, y al tocar WhatsApp llega un mensaje que ya dice qué le interesa.",
    },
    decision: {
      scenario: "Vas a pagar publicidad por primera vez. Tu perfil no tiene horario, precios ni una forma clara de contactarte.",
      question: "¿Qué haces?",
      options: [
        {
          text: "Lanzar el anuncio ya y completar el perfil después.",
          quality: "riesgo",
          feedback: "Pagarías para enviar personas a un perfil incompleto: llegan, no entienden y se van. Es uno de los errores frecuentes de la guía.",
        },
        {
          text: "Completar primero el perfil y revisar que tus datos coincidan en todos tus canales.",
          quality: "mejor",
          feedback: "Preparas el camino antes de atraer gente: quien llegue entenderá qué vendes y sabrá cómo contactarte.",
        },
        {
          text: "Comprar una herramienta para automatizar las respuestas.",
          quality: "parcial",
          feedback: "Podría ayudar más adelante, pero sin información clara automatizarías respuestas sobre un perfil confuso.",
        },
      ],
    },
    apply: {
      prompt: "Búscate como si fueras un cliente nuevo. ¿Entiendes qué vendes en 30 segundos? ¿Es fácil hacerte una pregunta concreta?",
      placeholder: "Al buscarme encontré… Lo que no se entiende es…",
    },
    skill: "Conectar tus canales en un sistema",
    minutes: 4,
  },
  {
    id: "tu-negocio-en-google-maps",
    routeId: "mejorar-mi-presencia-digital",
    guideSlug: "google-maps-perfil-de-negocio",
    title: "Que te encuentren con los datos correctos",
    hook: "Un turista te busca un domingo y Maps dice «Cerrado». Pero ese día sí abres. ¿Qué pasa con esa visita?",
    idea: "El Perfil de Negocio de Google es la ficha oficial con tu ubicación, horarios, fotos, reseñas y contacto. Aparecer no garantiza ventas, pero los datos desactualizados alejan clientes antes de la primera visita.",
    example: {
      label: "Ejemplo de la guía",
      text: "Un taller artesanal o un restaurante en Oaxaca puede tener excelentes productos, pero si en Maps figura cerrado cuando abre, o no tiene fotos reales de la fachada ni del menú, quien lo busca elegirá otra opción que sí confirme qué ofrece y a qué hora atiende.",
    },
    decision: {
      scenario: "Te cambiaste de local hace dos semanas.",
      question: "¿Qué haces con tu ficha de Google?",
      options: [
        {
          text: "Crear una ficha nueva con la dirección nueva.",
          quality: "riesgo",
          feedback: "Crear perfiles duplicados al cambiar de ubicación es un error frecuente que la guía desaconseja: lo correcto es actualizar la dirección oficial.",
        },
        {
          text: "Actualizar la dirección en tu perfil oficial existente.",
          quality: "mejor",
          feedback: "Mantienes una sola ficha oficial y quien te busque llegará al lugar correcto.",
        },
        {
          text: "Comprar reseñas para que la nueva ubicación arranque fuerte.",
          quality: "riesgo",
          feedback: "Comprar reseñas incumple las políticas de Google: puede retirarlas o restringir tu perfil.",
        },
      ],
    },
    apply: {
      prompt: "Revisa en tu perfil nombre, dirección, teléfono y horario, incluidos los días festivos. Si puedes, sube cinco fotos nítidas con luz natural.",
      placeholder: "Datos que debo corregir: …",
    },
    skill: "Mantener un perfil de negocio confiable",
    minutes: 4,
  },
  {
    id: "necesito-una-pagina-web",
    routeId: "mejorar-mi-presencia-digital",
    guideSlug: "necesito-realmente-una-pagina-web",
    title: "¿Necesitas una web o responder mejor?",
    hook: "¿Tu negocio necesita una página web… o necesita responder mejor lo que ya te preguntan?",
    idea: "No todo negocio necesita un sitio sofisticado desde el primer día. Cuando tus clientes repiten preguntas, piden un catálogo o quieren comprobar que existes antes de pagar, una web sencilla ahorra tiempo y da certeza.",
    example: {
      label: "Ejemplo de la guía",
      text: "Un proveedor de recorridos turísticos atiende por Instagram y pasa horas respondiendo «¿qué incluye?» y «¿cuánto cuesta?». Una página sencilla con experiencias, precios, condiciones y un botón a WhatsApp filtra las consultas realmente interesadas.",
    },
    decision: {
      scenario: "Vendes pasteles por encargo y todavía estás probando si la idea funciona. Casi siempre te preguntan sabores, precios y con cuánta anticipación pedir.",
      question: "¿Qué te conviene primero?",
      options: [
        {
          text: "Una web con animaciones y tienda en línea.",
          quality: "riesgo",
          feedback: "Mientras validas la idea, es una inversión grande. Y las animaciones pesadas pueden hacer que tarde en cargar con datos móviles.",
        },
        {
          text: "Un catálogo gratuito en WhatsApp Business y una respuesta clara a esas tres preguntas.",
          quality: "mejor",
          feedback: "Resuelves las dudas repetidas sin costo y con el canal que ya usas. Esas preguntas serán el contenido base si después haces una web.",
        },
        {
          text: "Nada: seguir respondiendo una por una.",
          quality: "parcial",
          feedback: "Funciona, pero el tiempo que dedicas a repetir respuestas crece con cada cliente nuevo.",
        },
      ],
    },
    apply: {
      prompt: "Anota las cinco preguntas que más te hacen. Si tus respuestas están dispersas o confusas, ese es el contenido con el que debe empezar cualquier página.",
      placeholder: "1) … 2) … 3) … 4) … 5) …",
    },
    skill: "Decidir si hoy necesitas una página web",
    minutes: 4,
  },
  {
    id: "colores-que-se-leen",
    routeId: "mejorar-mi-presencia-digital",
    guideSlug: "elegir-colores-con-criterio",
    title: "Colores que se ven bien y se leen",
    hook: "¿Es cierto que el rojo hace que la gente compre más?",
    idea: "Lo que asociamos con un color depende del contexto: no es una receta universal para vender. Una paleta debe ayudarte a comunicar y permitir leer. El texto normal necesita un contraste de al menos 4.5:1 con su fondo.",
    example: {
      label: "Experiencia relatada por el fundador",
      text: "Para definir una identidad visual, el fundador de CÍDIKS desarrolló una herramienta educativa sobre color para que la clienta participara en la decisión. Se describe el enfoque, sin datos de la clienta ni resultados comerciales.",
    },
    decision: {
      scenario: "Elegiste un verde claro que te encanta. Lo usas como color del texto de tu menú, sobre fondo blanco.",
      question: "¿Qué revisas?",
      options: [
        {
          text: "Nada: se ve bonito en el logotipo.",
          quality: "riesgo",
          feedback: "Una combinación que funciona en una imagen no siempre funciona en textos y botones. Un verde claro sobre blanco suele leerse mal.",
        },
        {
          text: "Que el texto tenga contraste suficiente y probar la paleta en un párrafo, un botón y una ficha.",
          quality: "mejor",
          feedback: "Revisas legibilidad y coherencia antes de aprobar. Puedes medir el contraste con herramientas gratuitas basadas en los criterios de WCAG.",
        },
        {
          text: "Cambiarlo por rojo, porque el rojo vende.",
          quality: "riesgo",
          feedback: "Tratar la psicología del color como garantía de ventas es un error frecuente. Y el problema de lectura seguiría sin revisarse.",
        },
      ],
    },
    apply: {
      prompt: "Prueba tus colores en un párrafo, un botón y una ficha de producto, en tu celular y a pleno sol. ¿Se lee todo sin esfuerzo?",
      placeholder: "Lo que se lee mal es…",
    },
    skill: "Elegir una identidad visual legible",
    minutes: 4,
  },
];

export function missionPath(mission: Pick<CommunityMission, "id">): string {
  return `/comunidad/misiones/${mission.id}/`;
}

export function routePath(routeId: CommunityRouteId): string {
  return `/comunidad/${routeId}/`;
}

export const CATALOG_PATH = "/comunidad/cursos/";

/** Misiones de una ruta, en el orden de lectura de sus guías. */
export function missionsForRoute(routeId: CommunityRouteId): CommunityMission[] {
  const route = COMMUNITY_ROUTES.find((r) => r.id === routeId);
  if (!route) return [];
  return route.guideSlugs.flatMap((slug) => COMMUNITY_MISSIONS.filter((m) => m.guideSlug === slug));
}

/** Número global de misión (01–10) siguiendo el orden de las rutas. */
export function missionNumber(mission: CommunityMission): string {
  const ordered = COMMUNITY_ROUTES.flatMap((route) => missionsForRoute(route.id));
  return String(ordered.indexOf(mission) + 1).padStart(2, "0");
}

export function orderedMissions(): CommunityMission[] {
  return COMMUNITY_ROUTES.flatMap((route) => missionsForRoute(route.id));
}

/** Lista de problemas; vacía si las misiones son coherentes con las guías y las rutas. */
export function communityMissionIssues(
  missions: readonly CommunityMission[] = COMMUNITY_MISSIONS,
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const guides = new Set<string>();
  for (const mission of missions) {
    const label = mission.id || "(sin id)";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(mission.id)) issues.push(`${label}: id inválido`);
    if (ids.has(mission.id)) issues.push(`${label}: id repetido`);
    ids.add(mission.id);
    const article = EDUCATION_ARTICLES.find((a) => a.slug === mission.guideSlug);
    if (!article) issues.push(`${label}: la guía "${mission.guideSlug}" no existe`);
    if (guides.has(mission.guideSlug)) issues.push(`${label}: la guía "${mission.guideSlug}" ya tiene misión`);
    guides.add(mission.guideSlug);
    const route = COMMUNITY_ROUTES.find((r) => r.id === mission.routeId);
    if (!route) issues.push(`${label}: la ruta "${mission.routeId}" no existe`);
    else if (!route.guideSlugs.includes(mission.guideSlug))
      issues.push(`${label}: su guía no pertenece a la ruta "${mission.routeId}"`);
    for (const [field, value] of [
      ["title", mission.title],
      ["hook", mission.hook],
      ["idea", mission.idea],
      ["example.text", mission.example.text],
      ["example.label", mission.example.label],
      ["decision.scenario", mission.decision.scenario],
      ["decision.question", mission.decision.question],
      ["apply.prompt", mission.apply.prompt],
      ["skill", mission.skill],
    ] as const)
      if (!value.trim()) issues.push(`${label}: ${field} vacío`);
    // Microaprendizaje: la idea es una puerta de entrada breve, no un resumen completo de la guía.
    if (mission.idea.length > 340) issues.push(`${label}: la idea supera 340 caracteres`);
    const options = mission.decision.options;
    if (options.length < 2 || options.length > 4) issues.push(`${label}: la decisión necesita de 2 a 4 opciones`);
    if (options.filter((o) => o.quality === "mejor").length !== 1)
      issues.push(`${label}: la decisión necesita exactamente una opción "mejor"`);
    for (const option of options)
      if (option.text.trim().length < 10 || option.feedback.trim().length < 40)
        issues.push(`${label}: opción o retroalimentación demasiado corta`);
    if (!Number.isInteger(mission.minutes) || mission.minutes < 2 || mission.minutes > 10)
      issues.push(`${label}: minutos fuera de rango (2–10)`);
  }
  for (const article of EDUCATION_ARTICLES)
    if (!guides.has(article.slug)) issues.push(`La guía "${article.slug}" no tiene misión`);
  return issues;
}
