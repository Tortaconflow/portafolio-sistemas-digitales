import type { CommunityRouteId } from "./comunidad.ts";

export type SceneMood = "initial" | "overload" | "discount" | "clear";

export interface BusinessMeters {
  /** 1..5: Qué tan fácil entiende un desconocido qué vendes, cuánto cuesta y cómo pedir. */
  clarity: 1 | 2 | 3 | 4 | 5;
  /** 1..5: Horas libres que conservas para producir y descansar sin ahogarte en mensajes. */
  time: 1 | 2 | 3 | 4 | 5;
  /** 1..5: Certeza que siente alguien nuevo antes de visitarte o hacerte un pedido. */
  trust: 1 | 2 | 3 | 4 | 5;
  /** 1..5: Cuidado de tu margen y dinero antes de gastar sin evidencia. */
  budget: 1 | 2 | 3 | 4 | 5;
}

export interface MissionDecisionOption {
  id: string;
  roman: "I" | "II" | "III";
  label: string;
  effortTag: string;
  hypothesis: string;
  isRecommended: boolean;
  sceneMood: SceneMood;
  customerBubble: {
    speaker: string;
    role: string;
    quote: string;
  };
  metersAfter: BusinessMeters;
  consequenceTitle: string;
  consequenceDetail: string;
  beforeAfter: {
    label: string;
    before: string;
    after: string;
  }[];
  feedback: string;
}

export interface MissionRetrievalQuestion {
  prompt: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }[];
}

export interface OfferPiece {
  id: string;
  label: string;
  previewLine: string;
  doubtRemoved: string;
  defaultOn?: boolean;
}

export interface ChannelContradiction {
  id: string;
  channel: string;
  brokenLabel: string;
  fixedLabel: string;
  impact: string;
}

export interface CommunityMission {
  id: string;
  routeId: CommunityRouteId;
  shopNumber: string;
  shopName: string;
  shopKind: string;
  placeLabel: string;
  title: string;
  hookQuestion: string;
  duration: string;
  skillPracticed: string;
  relatedGuideSlug: string;
  relatedResourceId: string;
  initialBubble: {
    speaker: string;
    role: string;
    quote: string;
  };
  initialMeters: BusinessMeters;
  curiosity: {
    context: string;
    signals: { value: string; label: string; tone: "warm" | "alert" | "neutral" }[];
  };
  decision: {
    prompt: string;
    options: MissionDecisionOption[];
  };
  lab:
    | {
        kind: "offer-builder";
        title: string;
        instruction: string;
        pieces: OfferPiece[];
      }
    | {
        kind: "time-lab";
        title: string;
        instruction: string;
        presetsTimesPerDay: number[];
        presetsMinutesEach: number[];
      }
    | {
        kind: "channel-inspector";
        title: string;
        instruction: string;
        contradictions: ChannelContradiction[];
      };
  comprehension: {
    conceptName: string;
    explanation: string;
    concreteExample: string;
    retrieval: MissionRetrievalQuestion;
  };
}

export const METER_DEFINITIONS: {
  key: keyof BusinessMeters;
  label: string;
  hint: string;
}[] = [
  {
    key: "clarity",
    label: "Claridad al cliente",
    hint: "¿Se entiende qué ofreces, precio y pedido sin preguntar?",
  },
  {
    key: "time",
    label: "Tiempo libre",
    hint: "¿Conservas horas para tu oficio o todo se va en chats?",
  },
  {
    key: "trust",
    label: "Confianza",
    hint: "¿Quien no te conoce siente certeza al contactarte?",
  },
  {
    key: "budget",
    label: "Cuidado del margen",
    hint: "¿Pruebas con orden antes de gastar o regalar margen?",
  },
];

export const COMMUNITY_MISSIONS: readonly CommunityMission[] = [
  {
    id: "86-me-gusta-0-pedidos",
    routeId: "empezar-a-vender",
    shopNumber: "Local 01",
    shopName: "Taller «Bruma Textil»",
    shopKind: "Textil y diseño hecho a mano",
    placeLabel: "Oaxaca · Ruta Empezar a vender",
    title: "86 «me gusta» y ningún pedido",
    hookQuestion: "¿Por qué la gente reacciona con entusiasmo a tu foto, pero nadie concreta la compra?",
    duration: "5 min",
    skillPracticed: "Convertir atención en consultas claras sin gastar de más",
    relatedGuideSlug: "caso-textil-por-que-los-likes-no-son-ventas",
    relatedResourceId: "meta-blueprint-use-whatsapp-business",
    initialBubble: {
      speaker: "Mariana",
      role: "Vecina mirando desde su celular",
      quote: "«Qué bolsa tan bonita… pero no dice cuánto cuesta, qué mide ni si entregan en el centro. Luego pregunto.»",
    },
    initialMeters: {
      clarity: 1,
      time: 3,
      trust: 2,
      budget: 4,
    },
    curiosity: {
      context:
        "Valeria teje y estampa bolsas de manta en «Bruma Textil». Ayer subió una foto preciosa con luz de tarde: recibió decenas de reacciones y catorce comentarios diciendo «Info», pero hoy su libreta de pedidos sigue en cero.",
      signals: [
        { value: "86", label: "Reacciones a la foto", tone: "warm" },
        { value: "14", label: "Comentarios «¿Info?»", tone: "neutral" },
        { value: "0", label: "Pedidos anotados", tone: "alert" },
      ],
    },
    decision: {
      prompt: "Valeria tiene poco tiempo y presupuesto cuidado esta semana. Elige una carta para poner a prueba en su taller:",
      options: [
        {
          id: "pagar-pauta",
          roman: "I",
          label: "Pagar $300 MXN de anuncios con la misma publicación",
          effortTag: "Gasto inmediato · Sin cambiar el mensaje",
          hypothesis: "Supuesto: si 86 personas reaccionaron, con más alcance aparecerán compradores.",
          isRecommended: false,
          sceneMood: "overload",
          customerBubble: {
            speaker: "42 mensajes en espera",
            role: "Bandeja saturada a las 9:30 pm",
            quote: "«¿Precio?» · «¿Cuánto mide?» · «¿Dónde entregas?» — y cuando Valeria responde horas después, ya se enfriaron.",
          },
          metersAfter: {
            clarity: 1,
            time: 1,
            trust: 2,
            budget: 2,
          },
          consequenceTitle: "Escenario hipotético: multiplicas las dudas, no los pedidos",
          consequenceDetail:
            "En este escenario pedagógico (no es una predicción garantizada), pagar alcance sobre una publicación incompleta atrae más curiosos al mismo cuello de botella: nadie sabe cuánto cuesta ni cómo apartar.",
          beforeAfter: [
            { label: "Mensajes repetidos «¿Precio?»", before: "14", after: "48 por responder a mano" },
            { label: "Horas libres en el taller", before: "Estables", after: "Se van contestando lo mismo" },
            { label: "Certeza para comprar", before: "Baja", after: "Sigue baja" },
          ],
          feedback:
            "Los anuncios amplifican lo que ya existe. Si hay interés pero nadie pide, primero revisa si falta información básica para decidir.",
        },
        {
          id: "bajar-precio",
          roman: "II",
          label: "Lanzar 20% de descuento relámpago por dos días",
          effortTag: "Sacrifica margen · Sin evidencia",
          hypothesis: "Supuesto: quizá no compran porque sienten caro el producto.",
          isRecommended: false,
          sceneMood: "discount",
          customerBubble: {
            speaker: "Luis",
            role: "Comprador buscando regalo",
            quote: "«Dice 20% menos, pero veinte por ciento ¿de cuánto? Tampoco veo si llega antes del viernes.»",
          },
          metersAfter: {
            clarity: 2,
            time: 2,
            trust: 2,
            budget: 1,
          },
          consequenceTitle: "Escenario hipotético: entregas tu ganancia sin saber cuál era la traba",
          consequenceDetail:
            "En este escenario educativo, las personas ni siquiera conocían el precio original ni las condiciones de entrega. Reducir tu margen a ciegas castiga tu trabajo artesanal sin quitar la incertidumbre.",
          beforeAfter: [
            { label: "Margen para materiales y trabajo", before: "Saludable", after: "Recortado sin probar antes" },
            { label: "Dudas sobre medidas y envío", before: "Altas", after: "Idénticas" },
            { label: "Aprendizaje real", before: "Incierto", after: "Sigues sin saber qué frenaba" },
          ],
          feedback:
            "Bajar precio sin haber mostrado antes qué incluye y cómo se entrega desgasta tu oficio y no resuelve la confusión.",
        },
        {
          id: "aclarar-oferta",
          roman: "III",
          label: "Completar la ficha: precio, medidas, entrega y enlace directo de pedido",
          effortTag: "$0 MXN · 35 min de orden",
          hypothesis: "Supuesto: si quien ya tuvo interés ve todo claro en un vistazo, podrá pedir sin trabas.",
          isRecommended: true,
          sceneMood: "clear",
          customerBubble: {
            speaker: "Mariana",
            role: "Vecina escribiendo por WhatsApp",
            quote: "«Hola Valeria, vi la bolsa azul de 38×42 cm ($420). ¿Me apartas una para recoger el jueves en el taller?»",
          },
          metersAfter: {
            clarity: 5,
            time: 4,
            trust: 5,
            budget: 5,
          },
          consequenceTitle: "Escenario hipotético: menos preguntas sueltas, conversaciones listas para cerrar",
          consequenceDetail:
            "En este escenario educativo, quienes ya miraban el trabajo de Valeria ahora entienden en 20 segundos qué incluye, cuánto cuesta y cómo pedirlo. Puedes comprobarlo comparando una semana de mensajes antes y después.",
          beforeAfter: [
            { label: "Tipo de mensaje que llega", before: "«¿Info?»", after: "«¿Tienes disponible en azul para el jueves?»" },
            { label: "Gasto adicional", before: "$0", after: "$0 (solo claridad editorial)" },
            { label: "Seguimiento en libreta", before: "Disperso", after: "Ordenado por cliente y fecha" },
          ],
          feedback:
            "Criterio clave: antes de buscar más ojos o bajar tu precio, quita las piedras del camino a las personas que ya se detuvieron frente a tu mostrador.",
        },
      ],
    },
    lab: {
      kind: "offer-builder",
      title: "Mesa de prueba: arma una ficha que se entienda sola",
      instruction:
        "Activa y desactiva las 4 piezas de la publicación de «Bruma Textil» y observa qué dudas desaparecen en el celular del cliente:",
      pieces: [
        {
          id: "foto-oficio",
          label: "1. Foto real con luz natural y escala",
          previewLine: "Fotografía real de bolsa tejida en manta gruesa (cabe libreta tamaño carta).",
          doubtRemoved: "Ya no dudan cómo luce en realidad ni de qué tamaño aproximado es.",
          defaultOn: true,
        },
        {
          id: "precio-visible",
          label: "2. Precio claro (o «desde cuánto»)",
          previewLine: "Precio: $420 MXN (pieza lista) · Personalizada desde $490 MXN.",
          doubtRemoved: "Evitas el miedo a preguntar «¿precio?» y filtras a quien sí busca ese rango.",
        },
        {
          id: "entrega-medidas",
          label: "3. Medidas, material y entrega",
          previewLine: "Mide 38 × 42 cm · Algodón lavado · Entrega jueves en Centro o envío nacional.",
          doubtRemoved: "Resuelves cuándo y dónde la reciben antes de que abandonen la publicación.",
        },
        {
          id: "paso-unico",
          label: "4. Un solo paso claro para apartar",
          previewLine: "Botón a WhatsApp: «Hola, quiero apartar la bolsa [color] para el jueves».",
          doubtRemoved: "El cliente no tiene que inventar qué escribirte para iniciar el pedido.",
        },
      ],
    },
    comprehension: {
      conceptName: "Atención estética no es sistema de pedido",
      explanation:
        "Un «me gusta» significa que tu trabajo llamó la atención un segundo. Para que esa chispa se vuelva pedido hacen falta tres certezas visibles sin esperar respuesta: qué es exactamente, cuánto cuesta y cuál es el primer paso concreto para pedirlo.",
      concreteExample:
        "Cómo comprobarlo en 7 días: escribe en una sola hoja tu producto principal con esos cuatro datos, dásela a leer a alguien que no conozca tu negocio y anota en qué parte tuvo que hacerte una pregunta.",
      retrieval: {
        prompt: "Si una publicación ya recibe reacciones y comentarios, pero cero pedidos, ¿qué conviene probar primero?",
        options: [
          {
            id: "a",
            label: "Revisar que precio, qué incluye, entrega y forma de pedir se entiendan sin preguntar",
            isCorrect: true,
            explanation:
              "Así es. Quitar la fricción de compra cuesta cero pesos y te permite medir con claridad si el interés real se convierte en pedidos.",
          },
          {
            id: "b",
            label: "Invertir de inmediato en anuncios pagados para triplicar las visitas",
            isCorrect: false,
            explanation:
              "Más tráfico hacia una ficha confusa suele multiplicar mensajes sin respuesta y cansancio operativo.",
          },
          {
            id: "c",
            label: "Abrir otra red social nueva para publicar el mismo contenido",
            isCorrect: false,
            explanation:
              "Sumar canales duplica tu carga semanal sin resolver la duda que hoy frena a quien ya te encontró.",
          },
        ],
      },
    },
  },
  {
    id: "costo-oculto-a-mano",
    routeId: "organizar-mi-negocio",
    shopNumber: "Local 02",
    shopName: "Cocina y Café «La Raíz»",
    shopKind: "Alimentos y pedidos del día",
    placeLabel: "Villahermosa · Ruta Organizar mi negocio",
    title: "El tiempo invisible de repetir todo a mano",
    hookQuestion: "¿Cuántas horas al mes se te escapan en tareas que parecen «de cinco minutitos»?",
    duration: "5 min",
    skillPracticed: "Medir una tarea repetida antes de comprar software o automatizar",
    relatedGuideSlug: "cuando-vale-la-pena-automatizar-e-ia",
    relatedResourceId: "microsoft-learn-work-smarter-with-ai",
    initialBubble: {
      speaker: "Don Mateo",
      role: "Encargado entre la estufa y el teléfono",
      quote: "«Otra vez me piden el menú, la cuenta para transferir y si hay envío… siento que trabajo todo el día y no avanzo.»",
    },
    initialMeters: {
      clarity: 2,
      time: 1,
      trust: 3,
      budget: 4,
    },
    curiosity: {
      context:
        "En «La Raíz» preparan comida casera deliciosa. Cada mañana Mateo escribe el menú a cada chat, busca el número de tarjeta en fotos viejas y anota pedidos en papelitos sueltos. Alguien le ofreció ayer un software mensual «con inteligencia artificial».",
      signals: [
        { value: "18", label: "Veces al día que repite lo mismo", tone: "neutral" },
        { value: "6 min", label: "Por cada conversación", tone: "warm" },
        { value: "?", label: "Horas al mes perdidas", tone: "alert" },
      ],
    },
    decision: {
      prompt: "Mateo quiere recuperar aire esta misma semana sin poner en riesgo la cocina. ¿Qué carta eliges?",
      options: [
        {
          id: "comprar-crm",
          roman: "I",
          label: "Contratar hoy mismo un sistema mensual complejo con chatbot",
          effortTag: "Renta fija mensual · Curva pesada",
          hypothesis: "Supuesto: comprar una herramienta avanzada ordenará automáticamente la cocina.",
          isRecommended: false,
          sceneMood: "overload",
          customerBubble: {
            speaker: "Cliente habitual",
            role: "Intentando pedir a la 1:45 pm",
            quote: "«El bot me pide elegir opciones del 1 al 9 y no me deja pedir media orden sin picante… mejor compro aquí al lado.»",
          },
          metersAfter: {
            clarity: 2,
            time: 1,
            trust: 2,
            budget: 1,
          },
          consequenceTitle: "Escenario hipotético: automatizar el desorden sale caro y aleja clientes",
          consequenceDetail:
            "En este escenario pedagógico, instalar software complejo sin haber definido primero los 5 pasos reales del pedido crea doble trabajo: nadie actualiza el sistema en hora pico y sigues pagando la mensualidad.",
          beforeAfter: [
            { label: "Gasto fijo mensual", before: "$0", after: "Suscripción aunque no se use" },
            { label: "Calidez en la atención", before: "Cercana", after: "Rígida y frustrante" },
            { label: "Orden real en cocina", before: "Bajo", after: "Doble bandeja por revisar" },
          ],
          feedback:
            "Ninguna herramienta ni IA arregla un proceso cuyos pasos humanos todavía no están claros en papel.",
        },
        {
          id: "delegar-improvisado",
          roman: "II",
          label: "Pasarle el teléfono a un ayudante sin guía escrita ni control de cuentas",
          effortTag: "Riesgo de errores · Accesos sueltos",
          hypothesis: "Supuesto: que otra persona conteste como pueda liberará tiempo enseguida.",
          isRecommended: false,
          sceneMood: "discount",
          customerBubble: {
            speaker: "Ayudante en mostrador",
            role: "Interrumpiendo cada 10 minutos",
            quote: "«Oye Mateo, ¿a cuánto damos el envío a Tamulté? ¿Y cuál era la clave del correo donde llegan los comprobantes?»",
          },
          metersAfter: {
            clarity: 2,
            time: 2,
            trust: 2,
            budget: 3,
          },
          consequenceTitle: "Escenario hipotético: interrupciones constantes y cuentas sin resguardo",
          consequenceDetail:
            "En este escenario educativo, delegar lo que solo vive en tu cabeza provoca precios distintos según quién conteste y expone el control de las cuentas digitales del negocio.",
          beforeAfter: [
            { label: "Interrupciones en cocina", before: "Constantes", after: "Siguen cada pocos minutos" },
            { label: "Control de accesos", before: "Informal", after: "Cuentas compartidas sin registro" },
            { label: "Errores en pedidos", before: "Ocasionales", after: "Más frecuentes" },
          ],
          feedback:
            "Antes de delegar o automatizar, escribe el proceso en 5 pasos y registra quién administra cada cuenta (sin anotar contraseñas).",
        },
        {
          id: "medir-y-ordenar",
          roman: "III",
          label: "Medir 5 días la tarea, escribir 5 pasos y fijar 3 respuestas rápidas",
          effortTag: "$0 MXN · Orden desde la raíz",
          hypothesis: "Supuesto: medir cuántas veces ocurre y estandarizar lo repetido ahorrará horas sin gastar.",
          isRecommended: true,
          sceneMood: "clear",
          customerBubble: {
            speaker: "Don Mateo",
            role: "Viernes por la tarde con libreta en mano",
            quote: "«Con una sola foto fija del menú del día y el atajo /pedido pasé de 6 minutos a 1 minuto por chat, sin pagar renta.»",
          },
          metersAfter: {
            clarity: 5,
            time: 5,
            trust: 4,
            budget: 5,
          },
          consequenceTitle: "Escenario hipotético: recuperas horas reales y decides con números propios",
          consequenceDetail:
            "En este escenario educativo, anotar frecuencia y minutos durante una semana revela el tamaño verdadero del problema. Con el proceso limpio en 5 pasos sabes si basta con orden o si ya amerita automatizar.",
          beforeAfter: [
            { label: "Tiempo por consulta repetida", before: "6 min escribiendo todo", after: "1 min con atajo claro" },
            { label: "Seguridad del negocio", before: "Sin inventario", after: "Lista clara de cuentas y recuperación" },
            { label: "Base para decidir IA/software", before: "Corazonada", after: "Datos reales de tu semana" },
          ],
          feedback:
            "Medir antes de cambiar te devuelve el mando: primero ordenas a mano, luego decides con evidencia si vale la pena automatizar.",
        },
      ],
    },
    lab: {
      kind: "time-lab",
      title: "Mesa de prueba: descubre cuántas horas al mes se lleva una tarea repetida",
      instruction:
        "Elige cuántas veces al día repites una tarea manual y cuántos minutos te toma cada vez (considerando 22 días de trabajo al mes):",
      presetsTimesPerDay: [5, 12, 18, 30],
      presetsMinutesEach: [3, 6, 10, 15],
    },
    comprehension: {
      conceptName: "Primero ordenar y medir; después automatizar",
      explanation:
        "Una tarea de 6 minutos repetida 18 veces al día consume casi 40 horas al mes: una semana laboral entera oculta en pedacitos. Pero la solución rara vez empieza comprando software: empieza escribiendo los 5 pasos en papel y quitando lo que sobra.",
      concreteExample:
        "Regla de seguridad CÍDIKS: al ordenar tu negocio, haz también el inventario de tus cuentas (correo, Google, redes, WhatsApp, dominio) anotando quién las controla y con qué teléfono se recuperan, sin escribir jamás las contraseñas.",
      retrieval: {
        prompt: "¿Cuándo tiene sentido incorporar una automatización o herramienta de pago en un negocio pequeño?",
        options: [
          {
            id: "a",
            label: "Cuando la tarea ya tiene pasos claros en papel, mediste que se repite mucho y el ahorro supera el costo",
            isCorrect: true,
            explanation:
              "Exacto. Con pasos claros y frecuencia medida sabes qué automatizar, cuánto tiempo recuperas y cómo detectar fallas.",
          },
          {
            id: "b",
            label: "Cuando el negocio está desordenado y esperas que la herramienta invente el proceso por ti",
            isCorrect: false,
            explanation:
              "Automatizar un proceso confuso solo multiplica errores y genera gastos mensuales que pronto se abandonan.",
          },
        ],
      },
    },
  },
  {
    id: "invisible-en-tu-colonia",
    routeId: "mejorar-mi-presencia-digital",
    shopNumber: "Local 03",
    shopName: "Tienda «Esquina Viva»",
    shopKind: "Comercio local con atención en barrio",
    placeLabel: "Oaxaca · Ruta Mejorar mi presencia digital",
    title: "Invisible a tres cuadras de tu propia puerta",
    hookQuestion: "Si alguien nuevo busca hoy lo que ofreces desde su celular, ¿te encuentra abierto o se va con la duda?",
    duration: "5 min",
    skillPracticed: "Unificar tus datos básicos y decidir con criterio si hoy necesitas web",
    relatedGuideSlug: "google-maps-perfil-de-negocio",
    relatedResourceId: "google-skillshop-promote-with-content",
    initialBubble: {
      speaker: "Sofía",
      role: "Caminando a dos calles con su teléfono",
      quote: "«En Maps dice cerrado, en Instagram tiene otro horario y el teléfono no enlaza a WhatsApp… mejor no me arriesgo a ir.»",
    },
    initialMeters: {
      clarity: 2,
      time: 3,
      trust: 1,
      budget: 4,
    },
    curiosity: {
      context:
        "Doña Elena atiende «Esquina Viva» con esmero de martes a domingo. Sin embargo, una ficha vieja en Google marca que cierra a las 2 pm, su biografía de redes no dice en qué colonia está y ella se pregunta si debería gastar de golpe en una web grande.",
      signals: [
        { value: "3", label: "Horarios distintos publicados", tone: "alert" },
        { value: "30 s", label: "Tiempo en que decide un desconocido", tone: "warm" },
        { value: "0", label: "Fotos recientes de fachada", tone: "neutral" },
      ],
    },
    decision: {
      prompt: "Elena quiere que quienes ya buscan su giro en la zona lleguen con confianza. ¿Qué carta juegas primero?",
      options: [
        {
          id: "web-pesada-primero",
          roman: "I",
          label: "Encargar una web grande de 6 secciones sin corregir antes Maps ni redes",
          effortTag: "Mayor inversión · Deja datos rotos afuera",
          hypothesis: "Supuesto: tener dominio propio bastará para que la gente llegue al local.",
          isRecommended: false,
          sceneMood: "overload",
          customerBubble: {
            speaker: "Sofía",
            role: "Buscando rápido en el mapa desde la calle",
            quote: "«Yo busqué en Google Maps quién estaba abierto ahorita cerca de mí; ni llegué a ver su página porque seguía diciendo cerrado.»",
          },
          metersAfter: {
            clarity: 3,
            time: 2,
            trust: 2,
            budget: 2,
          },
          consequenceTitle: "Escenario hipotético: construyes casa nueva dejando cerrado el portón de la calle",
          consequenceDetail:
            "En este escenario educativo, una página web es muy valiosa cuando necesitas mostrar catálogo o resolver preguntas frecuentes, pero no sustituye tener tu ficha local de Google Maps y tus canales con los mismos datos reales.",
          beforeAfter: [
            { label: "Búsquedas cercanas en el mapa", before: "Confusas", after: "Siguen viendo el horario erróneo" },
            { label: "Tiempo para ver cambios", before: "Hoy", after: "Semanas de espera" },
            { label: "Coherencia entre canales", before: "Rota", after: "Un canal más que mantener" },
          ],
          feedback:
            "Antes de construir una web, alinea tus datos básicos gratuitos y anota qué problema concreto resolvería esa página.",
        },
        {
          id: "abrir-mas-redes",
          roman: "II",
          label: "Abrir cuentas nuevas en tres redes más para «tener más presencia»",
          effortTag: "Más carga semanal · Más dispersión",
          hypothesis: "Supuesto: estar en todas las aplicaciones hará más visible el negocio.",
          isRecommended: false,
          sceneMood: "discount",
          customerBubble: {
            speaker: "Visitante nuevo",
            role: "Encontrando un perfil sin actualizar desde hace meses",
            quote: "«Su última publicación fue el año pasado… ¿seguirá existiendo el negocio?»",
          },
          metersAfter: {
            clarity: 1,
            time: 1,
            trust: 1,
            budget: 4,
          },
          consequenceTitle: "Escenario hipotético: perfiles abandonados que siembran desconfianza",
          consequenceDetail:
            "En este escenario pedagógico, abrir perfiles que no puedes atender genera el efecto contrario: quien entra a una cuenta abandonada asume que el negocio cerró.",
          beforeAfter: [
            { label: "Canales por atender", before: "2 mal alineados", after: "5 a medias" },
            { label: "Confianza al primer vistazo", before: "Baja", after: "Más baja por abandono" },
            { label: "Claridad en 30 segundos", before: "Incierta", after: "Dispersa" },
          ],
          feedback:
            "Existir en muchos sitios no es tener un sistema. Mejor dos canales impecables y coherentes que cinco olvidados.",
        },
        {
          id: "alinear-presencia",
          roman: "III",
          label: "Buscarte como cliente nuevo, unificar horario/ubicación/contacto y evaluar si requieres web",
          effortTag: "$0 MXN · 1 hora enfocada",
          hypothesis: "Supuesto: datos idénticos y fotos reales dan confianza inmediata a quien ya busca en la zona.",
          isRecommended: true,
          sceneMood: "clear",
          customerBubble: {
            speaker: "Sofía",
            role: "Llegando directo a la puerta del local",
            quote: "«En Maps vi la foto de la fachada verde, que hoy abren hasta las 7 pm y el botón de WhatsApp funcionó a la primera.»",
          },
          metersAfter: {
            clarity: 5,
            time: 4,
            trust: 5,
            budget: 5,
          },
          consequenceTitle: "Escenario hipotético: un desconocido entiende quién eres y cómo llegar en 30 segundos",
          consequenceDetail:
            "En este escenario educativo, unificar nombre, dirección, horario, teléfono y descripción elimina la desconfianza inicial. Y con las 5 preguntas más frecuentes en mano, Elena decide con razón si ya necesita una página web.",
          beforeAfter: [
            { label: "Datos en Maps, redes y WhatsApp", before: "Se contradicen", after: "100% idénticos" },
            { label: "Decisión sobre página web", before: "Por presión o moda", after: "Basada en necesidades reales" },
            { label: "Llamadas «¿están abiertos?»", before: "Frecuentes", after: "Resueltas desde la ficha" },
          ],
          feedback:
            "La presencia digital cumple su tarea cuando reduce la duda de un desconocido en medio minuto.",
        },
      ],
    },
    lab: {
      kind: "channel-inspector",
      title: "Mesa de prueba: alinea los 3 canales de «Esquina Viva»",
      instruction:
        "Mira lo que hoy encuentra un cliente nuevo desde su celular. Toca cada dato contradictorio para corregirlo y unificar la presencia del local:",
      contradictions: [
        {
          id: "horario",
          channel: "Google Maps vs. Redes",
          brokenLabel: "Maps dice «Cerrado domingos» · Instagram dice «Abierto diario»",
          fixedLabel: "Horario unificado: Martes a domingo, 10:00 a 19:00 h en todos los canales",
          impact: "Nadie da la vuelta en vano ni descarta visitarte en fin de semana.",
        },
        {
          id: "descripcion",
          channel: "Biografía y categoría",
          brokenLabel: "Dice solo «Calidad y tradición para ti» sin explicar qué vende ni dónde está",
          fixedLabel: "«Tienda de abarrotes locales y café de grano en Barrio de Jalatlaco, Oaxaca»",
          impact: "Cualquier desconocido entiende qué vendes y en qué zona estás en 10 segundos.",
        },
        {
          id: "contacto",
          channel: "Teléfono y botón de contacto",
          brokenLabel: "Número fijo antiguo en Facebook · Enlace roto en biografía",
          fixedLabel: "Mismo número verificado y enlace directo a WhatsApp Business con horario visible",
          impact: "Quien tiene una duda concreta puede escribirte en un solo toque.",
        },
      ],
    },
    comprehension: {
      conceptName: "Coherencia básica antes de complejidad",
      explanation:
        "Antes de preguntarte qué tecnología nueva te falta, haz la prueba del desconocido: búscate desde otro celular. Si tu nombre, qué vendes, dónde atiendes, tu horario y tu contacto coinciden sin contradicciones, ya tienes cimiento firme.",
      concreteExample:
        "¿Cuándo sí dar el paso a una página web propia? Cuando tus clientes necesitan revisar catálogo, precios, preguntas frecuentes o disponibilidad ordenada que ya no cabe en una biografía o ficha de mapa.",
      retrieval: {
        prompt: "¿Qué prueba sencilla confirma que tu presencia digital básica ya está bien cimentada?",
        options: [
          {
            id: "a",
            label: "Una persona que no te conoce te busca en el celular y entiende en 30 segundos qué vendes, horario y cómo contactarte",
            isCorrect: true,
            explanation:
              "Exacto. Esa prueba observable vale más que cualquier métrica de seguidores.",
          },
          {
            id: "b",
            label: "Publicar videos diarios aunque el horario y la dirección sigan desactualizados",
            isCorrect: false,
            explanation:
              "El contenido constante ayuda a que te vean, pero si los datos básicos se contradicen pierdes a quien ya quería visitarte.",
          },
        ],
      },
    },
  },
];
