import type { CommunityRouteId } from "./comunidad.ts";

export interface MissionDecisionOption {
  id: string;
  label: string;
  summary: string;
  consequenceTitle: string;
  consequenceDetail: string;
  simulatedMetrics: {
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

export interface CommunityMission {
  id: string;
  routeId: CommunityRouteId;
  badge: string;
  title: string;
  hookQuestion: string;
  duration: string;
  skillPracticed: string;
  curiosity: {
    context: string;
    metrics: { value: string; label: string; tone: "warm" | "alert" | "neutral" }[];
  };
  decision: {
    prompt: string;
    options: MissionDecisionOption[];
  };
  comprehension: {
    conceptName: string;
    explanation: string;
    concreteExample: string;
    retrieval: MissionRetrievalQuestion;
  };
  transfer: {
    prompt: string;
    checklist: string[];
    calculatorType: "conversion" | "time-cost" | "visibility";
    relatedResourceId: string;
  };
}

export const COMMUNITY_MISSIONS: readonly CommunityMission[] = [
  {
    id: "86-me-gusta-0-pedidos",
    routeId: "empezar-a-vender",
    badge: "Misión destacada · Ventas reales",
    title: "86 me gusta, 0 pedidos",
    hookQuestion: "¿Por qué la gente reacciona a tu publicación, pero nadie te compra?",
    duration: "6 minutos",
    skillPracticed: "Conversión clara de interés en pedidos",
    curiosity: {
      context:
        "Valeria vende tote bags estampadas en «Bruma Textil». Ayer publicó su diseño nuevo: en 24 horas recibió buena respuesta visual, pero su libreta de pedidos sigue en cero.",
      metrics: [
        { value: "86", label: "Me gusta", tone: "warm" },
        { value: "14", label: "Comentarios «Info»", tone: "neutral" },
        { value: "0", label: "Pedidos cerrados", tone: "alert" },
      ],
    },
    decision: {
      prompt: "Valeria tiene tiempo y presupuesto limitados esta semana. ¿Qué experimento le recomiendas probar primero?",
      options: [
        {
          id: "pagar-pauta",
          label: "Invertir \$300 en publicidad para llegar a más personas",
          summary: "Hipótesis: si 86 personas dieron me gusta, quizá con 1,000 alcances sí lleguen compradores.",
          consequenceTitle: "Ejemplo hipotético: más visitas, el mismo cuello de botella",
          consequenceDetail:
            "Ejemplo hipotético (no es una predicción garantizada): aumentas el alcance, pero quienes entran siguen sin ver precio, tiempos de entrega ni cómo pedir. Valeria termina respondiendo 40 mensajes manuales con la misma fricción.",
          simulatedMetrics: [
            { label: "Alcance hipotético", before: "420", after: "1,850" },
            { label: "Mensajes «¿Precio?»", before: "14", after: "52" },
            { label: "Pedidos cerrados", before: "0", after: "1–2 (con alta fricción)" },
          ],
          feedback:
            "Pagar anuncios amplifica lo que ya existe. Si tu hipótesis es que falta alcance, primero asegúrate de que quienes ya llegan puedan comprar sin fricción.",
        },
        {
          id: "bajar-precio",
          label: "Hacer una promoción de 20% de descuento por 48 horas",
          summary: "Hipótesis: tal vez el producto se percibe caro y un descuento destrabe la primera compra.",
          consequenceTitle: "Ejemplo hipotético: menos margen sin validar si el precio era el problema",
          consequenceDetail:
            "Ejemplo hipotético: el público ni siquiera conocía el precio original. Bajar el margen antes de comprobar si el obstáculo era la falta de información reduce tu ganancia.",
          simulatedMetrics: [
            { label: "Margen por unidad", before: "35%", after: "15%" },
            { label: "Dudas sobre entrega", before: "Altas", after: "Iguales" },
            { label: "Pedidos cerrados", before: "0", after: "1 (con margen bajo)" },
          ],
          feedback:
            "Un descuento puede funcionar cuando el cliente ya conoce el valor y compara opciones, pero no resuelve la falta de claridad básica.",
        },
        {
          id: "aclarar-oferta",
          label: "Corregir la ficha: precio visible, qué incluye y botón directo de pedido",
          summary: "Hipótesis: antes de buscar más gente, eliminar las dudas de quienes ya mostraron interés.",
          consequenceTitle: "Ejemplo hipotético: fricción reducida desde el primer contacto",
          consequenceDetail:
            "Ejemplo hipotético: quienes ya siguen a Bruma Textil ven el precio, medidas y cómo apartar en 2 pasos. Puedes comprobar si funciona midiendo cuántos mensajes pasan de «¿info?» a «¿tienes en negro?».",
          simulatedMetrics: [
            { label: "Claridad de oferta", before: "Baja", after: "Alta" },
            { label: "Preguntas repetidas", before: "14", after: "3" },
            { label: "Consultas calificadas", before: "0", after: "4–6 consultas" },
          ],
          feedback:
            "Buen primer experimento. Cuando ya hay interés visible pero cero pedidos, aclarar precio y entrega es la hipótesis más rápida y económica de comprobar antes de invertir en pauta.",
        },
      ],
    },
    comprehension: {
      conceptName: "Fricción de compra vs. Alcance",
      explanation:
        "Un «me gusta» mide atención, no intención de compra. Cuando un cliente interesado tiene que adivinar el precio, preguntar por mensaje y esperar horas para saber cómo pagar, abandona. A eso se le llama fricción de compra.",
      concreteExample:
        "Ejemplo real: Un taller textil pasó de publicar solo fotos bonitas a incluir en cada publicación: precio exacto, medidas disponibles, tiempo de entrega y enlace directo a WhatsApp con mensaje prellenado.",
      retrieval: {
        prompt: "Si tienes 100 visitas y 0 pedidos, ¿qué debes revisar antes de pagar publicidad?",
        options: [
          {
            id: "a",
            label: "Si el precio, lo que incluye y la forma de pedir están visibles sin preguntar",
            isCorrect: true,
            explanation:
              "Correcto. Eliminar la fricción de compra asegura que el tráfico que ya tienes pueda convertirse en pedidos.",
          },
          {
            id: "b",
            label: "Cambiar el logotipo y los colores de la cuenta",
            isCorrect: false,
            explanation:
              "El diseño ayuda a generar confianza, pero no resuelve la falta de información básica para comprar.",
          },
          {
            id: "c",
            label: "Publicar tres veces más seguido sin cambiar el texto",
            isCorrect: false,
            explanation:
              "Repetir una publicación incompleta genera más trabajo sin resolver por qué la gente no compra.",
          },
        ],
      },
    },
    transfer: {
      prompt:
        "Aplica esto hoy mismo a tu producto o servicio principal usando la calculadora de conversión y la lista de verificación.",
      checklist: [
        "Precio o rango de precio visible desde el primer vistazo.",
        "Qué incluye exactamente y tiempo estimado de entrega.",
        "Un solo paso claro para pedir (sin obligar a preguntar «¿info?»).",
      ],
      calculatorType: "conversion",
      relatedResourceId: "meta-blueprint-whatsapp-business",
    },
  },
  {
    id: "costo-oculto-a-mano",
    routeId: "organizar-mi-negocio",
    badge: "Misión · Operación y tiempo",
    title: "El costo oculto de hacerlo todo a mano",
    hookQuestion: "¿Cuántas horas a la semana pierdes en tareas que crees que «solo toman 5 minutos»?",
    duration: "5 minutos",
    skillPracticed: "Medición de procesos antes de automatizar",
    curiosity: {
      context:
        "Cada día respondes precios, copias direcciones a mano y buscas comprobantes en chats. Sientes que trabajas todo el día, pero no avanzas en lo importante.",
      metrics: [
        { value: "18", label: "Veces al día", tone: "neutral" },
        { value: "6 min", label: "Por cada vez", tone: "warm" },
        { value: "?", label: "Horas al mes", tone: "alert" },
      ],
    },
    decision: {
      prompt: "Quieres recuperar tiempo esta semana. ¿Cuál es tu primer movimiento?",
      options: [
        {
          id: "comprar-software",
          label: "Contratar un sistema CRM completo desde hoy",
          summary: "Si las empresas grandes usan CRM, quizá eso ordene todo de golpe.",
          consequenceTitle: "Herramienta compleja sobre un proceso desordenado",
          consequenceDetail:
            "Simulación editorial: sin haber medido qué pasos sobran, terminas pagando una suscripción que nadie usa porque toma más tiempo llenarla que seguir en WhatsApp.",
          simulatedMetrics: [
            { label: "Costo mensual", before: "\$0", after: "\$600 MXN" },
            { label: "Adopción real", before: "N/A", after: "Baja (se abandona en 10 días)" },
            { label: "Tiempo ahorrado", before: "0 h", after: "0 h" },
          ],
          feedback:
            "Automatizar un desorden solo produce un desorden más rápido y más caro.",
        },
        {
          id: "medir-semana",
          label: "Registrar 5 días cuántas veces repites la tarea y estandarizar 3 respuestas",
          summary: "Primero medir el tamaño real del problema y probar una mejora gratuita.",
          consequenceTitle: "Claridad operativa sin gastar un peso",
          consequenceDetail:
            "Simulación editorial: descubres que esa tarea te quita 9 horas al mes. Con 3 respuestas rápidas y una hoja de cálculo simple reduces el tiempo a la mitad.",
          simulatedMetrics: [
            { label: "Costo mensual", before: "\$0", after: "\$0" },
            { label: "Tiempo mensual en la tarea", before: "9 h", after: "4 h" },
            { label: "Control del proceso", before: "Bajo", after: "Alto" },
          ],
          feedback:
            "Medir antes de cambiar te da evidencia real para saber si necesitas software o solo orden.",
        },
        {
          id: "delegar-sin-guia",
          label: "Pedirle a alguien más que conteste los mensajes como pueda",
          summary: "Así te quitas el pendiente de encima rápidamente.",
          consequenceTitle: "Errores de precio y falta de control",
          consequenceDetail:
            "Simulación editorial: sin una guía escrita de precios y entregas, la otra persona te pregunta cada 15 minutos y terminas invirtiendo el mismo tiempo supervisando.",
          simulatedMetrics: [
            { label: "Interrupciones diarias", before: "0", after: "12" },
            { label: "Errores en cotización", before: "Bajos", after: "Medios" },
            { label: "Tiempo libre real", before: "0 h", after: "1 h" },
          ],
          feedback:
            "No se puede delegar lo que solo existe en tu cabeza. Primero documéntalo en 5 pasos.",
        },
      ],
    },
    comprehension: {
      conceptName: "Medir antes de automatizar",
      explanation:
        "Las tareas pequeñas y repetitivas son invisibles hasta que las multiplicas por 30 días. Antes de comprar herramientas o delegar, mide frecuencia y duración, y escribe los 5 pasos básicos del proceso.",
      concreteExample:
        "Ejemplo real: Una cocina económica anotó durante una semana cuántas veces daba el menú del día por chat. Al crear una sola imagen diaria fija en su estado, ahorró 45 minutos diarios.",
      retrieval: {
        prompt: "¿Cuándo conviene pasar de una libreta o plantilla gratuita a un software de pago?",
        options: [
          {
            id: "a",
            label: "Cuando ya mediste el proceso, lo ordenaste y el volumen actual supera la plantilla",
            isCorrect: true,
            explanation:
              "Exacto. El software amplifica un proceso que ya funciona, no lo inventa.",
          },
          {
            id: "b",
            label: "Desde el día uno, para verse más profesional",
            isCorrect: false,
            explanation:
              "Pagar herramientas sin volumen ni proceso claro suele convertirse en gasto fijo innecesario.",
          },
        ],
      },
    },
    transfer: {
      prompt: "Calcula cuántas horas al mes te cuesta hoy tu tarea más repetitiva.",
      checklist: [
        "Elige una sola tarea repetitiva (cotizar, agendar, confirmar pagos).",
        "Escríbela en 5 pasos claros.",
        "Guarda quién controla las cuentas digitales del negocio (sin anotar contraseñas).",
      ],
      calculatorType: "time-cost",
      relatedResourceId: "microsoft-learn-ia-productividad",
    },
  },
  {
    id: "invisible-en-tu-colonia",
    routeId: "mejorar-mi-presencia-digital",
    badge: "Misión · Presencia local",
    title: "Invisible en tu propia colonia",
    hookQuestion: "Si alguien busca lo que vendes a 3 cuadras de tu local, ¿apareces tú o tu competencia?",
    duration: "5 minutos",
    skillPracticed: "Coherencia de presencia local sin depender de web compleja",
    curiosity: {
      context:
        "Tienes Instagram activo, pero cuando alguien nuevo busca tu servicio en Google Maps, no apareces o tu horario está desactualizado.",
      metrics: [
        { value: "Google", label: "Búsqueda local", tone: "neutral" },
        { value: "0", label: "Ficha verificada", tone: "alert" },
        { value: "3", label: "Horarios distintos", tone: "warm" },
      ],
    },
    decision: {
      prompt: "Quieres que clientes nuevos de tu zona te encuentren esta semana. ¿Qué priorizas?",
      options: [
        {
          id: "crear-web-compleja",
          label: "Mandar hacer una página web de 5 secciones con blog",
          summary: "Tener dominio propio da seriedad y posiciona en Google.",
          consequenceTitle: "Más tiempo y costo antes de cubrir lo básico",
          consequenceDetail:
            "Simulación editorial: una web nueva tarda semanas en posicionarse en búsquedas locales si no tienes primero tu perfil de negocio en Google Maps actualizado.",
          simulatedMetrics: [
            { label: "Tiempo de lanzamiento", before: "Hoy", after: "3–4 semanas" },
            { label: "Aparición en Maps", before: "Nula", after: "Sigue nula" },
          ],
          feedback:
            "Una web es útil cuando ya tienes claro qué vendes, pero para búsquedas locales el primer paso gratuito es Google Maps.",
        },
        {
          id: "unificar-ficha-maps",
          label: "Completar tu perfil en Google Maps y unificar nombre, horario y WhatsApp",
          summary: "Asegurar que quien te busque en el mapa te encuentre abierto y con cómo llegar.",
          consequenceTitle: "Visibilidad inmediata para quien ya te busca",
          consequenceDetail:
            "Simulación editorial: en pocos días tu negocio aparece con ubicación exacta, fotos reales, horario correcto y botón de llamada o WhatsApp.",
          simulatedMetrics: [
            { label: "Coherencia de datos", before: "33%", after: "100%" },
            { label: "Costo", before: "\$0", after: "\$0" },
          ],
          feedback:
            "¡Bien hecho! Antes de invertir en una web, asegura que tus datos básicos sean idénticos en todos lados.",
        },
      ],
    },
    comprehension: {
      conceptName: "Presencia digital coherente",
      explanation:
        "No necesitas estar en todas las redes ni tener una web costosa desde el inicio. Necesitas que tu nombre, horario, ubicación y medio de contacto coincidan exactamente en los lugares donde tus clientes te buscan.",
      concreteExample:
        "Ejemplo real: Una papelería local corrigió su horario en Google Maps y agregó 4 fotos reales de su fachada. Las llamadas preguntando «¿están abiertos?» bajaron y aumentaron las visitas directas.",
      retrieval: {
        prompt: "¿Cuál es la señal más clara de que tu presencia digital básica está lista?",
        options: [
          {
            id: "a",
            label: "Un desconocido puede encontrarte en Google, saber si estás abierto y contactarte en 1 clic",
            isCorrect: true,
            explanation:
              "Exacto. La presencia digital cumple su función cuando reduce la incertidumbre del cliente nuevo.",
          },
          {
            id: "b",
            label: "Tener cuenta en al menos 5 redes sociales diferentes",
            isCorrect: false,
            explanation:
              "Estar en muchas redes sin mantenerlas actualizadas genera desconfianza.",
          },
        ],
      },
    },
    transfer: {
      prompt: "Haz una auditoría rápida de 3 puntos como si fueras un cliente nuevo.",
      checklist: [
        "Búscate en Google desde tu celular sin usar tu cuenta personal.",
        "Verifica que horario, teléfono y dirección coincidan en Maps y redes.",
        "Confirma que tu foto de perfil o fachada sea reconocible.",
      ],
      calculatorType: "visibility",
      relatedResourceId: "google-skillshop-negocio",
    },
  },
];
