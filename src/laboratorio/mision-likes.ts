// Misión piloto del laboratorio (versión B) de «Descubre qué necesita alguien para comprarte».
// Conserva el objetivo pedagógico de la misión v1 (control A) y de la guía
// «Ejemplo textil: ¿por qué los likes no son ventas?». Personajes, negocio, precios y cifras
// son FICTICIOS: forman parte de una simulación educativa, no de un caso de cliente.

import type { LabMission } from "./bloques.ts";

const HUIPIL = "/brand/laboratorio/huipil.svg";
const HUIPIL_ALT = "Ilustración de un huipil color crema con bordado geométrico terracota y verde, sobre una mesa de trabajo.";

export const MISION_LIKES: LabMission = {
  id: "likes-no-son-ventas",
  controlMissionId: "likes-no-son-ventas",
  routeId: "empezar-a-vender",
  title: "86 me gusta, 0 pedidos",
  minutes: 6,
  simulationNotice:
    "Simulación educativa: Itzel, su taller, sus precios y todas las cifras son ficticios. No es un caso de cliente.",
  blocks: [
    {
      kind: "escena",
      id: "escena",
      moment: "engancha",
      title: "La semana de Itzel",
      lead: "Itzel borda huipiles en su taller de Oaxaca. El lunes publicó su pieza favorita. Es viernes.",
      post: {
        author: "Taller Itzel · Textiles",
        place: "Oaxaca",
        when: "Lunes",
        caption: "Nuevo huipil bordado a mano. Hecho con mucho amor.",
        illustration: HUIPIL,
        illustrationAlt: HUIPIL_ALT,
        reactions: 86,
        commentCount: 12,
        orders: 0,
        comments: [
          { author: "Mariana", text: "¡Qué belleza!" },
          { author: "Jorge", text: "¿Precio?", unansweredQuestion: true },
          { author: "Lucía", text: "¿Qué talla es?", unansweredQuestion: true },
          { author: "Ana", text: "Hermoso trabajo, felicidades" },
          { author: "Rafa", text: "¿Hacen envíos a Puebla?", unansweredQuestion: true },
          { author: "Sofía", text: "Info por inbox", unansweredQuestion: true },
        ],
      },
      question: "A 86 personas les gustó. Nadie compró. ¿Dónde se perdieron?",
      discovery: {
        action: "Lee los comentarios como lo haría Itzel",
        text: "Cuatro de los seis comentarios que ves son preguntas de compra: precio, talla, envío, información. La publicación no responde ninguna. Esas personas estaban a un paso de pedir.",
      },
    },
    {
      kind: "medio",
      id: "video-itzel",
      moment: "engancha",
      title: "Itzel cuenta su semana",
      format: "historia",
      purpose: "Que la frustración de tener atención sin pedidos se sienta en una voz humana antes de decidir.",
      status: "planeado",
      durationSec: 30,
      transcript:
        "Guion propuesto: «El lunes subí mi huipil favorito. Para el miércoles tenía más de ochenta me gusta y no podía contestar todos los mensajes. El viernes me di cuenta: nadie me había pedido nada. ¿Qué hice mal?» Personaje ficticio, interpretado.",
      narration: { provider: "elevenlabs", status: "guion" },
      producer: "CÍDIKS Studio",
      consent: "pendiente",
    },
    {
      kind: "decision",
      id: "estrategia",
      moment: "decide",
      title: "Una hora para cambiar las cosas",
      context: "Itzel tiene una sola hora libre esta semana para mejorar sus ventas.",
      question: "¿En qué la invertirías tú?",
      options: [
        {
          id: "publicar-mas",
          label: "Publicar con más frecuencia",
          detail: "Subir una pieza nueva cada día en lugar de dos por semana.",
          consequence: {
            canHelp: "Más publicaciones pueden aumentar cuántas personas ven el taller y mantenerlo presente.",
            limit: "Si cada publicación sigue sin precio, tallas ni forma de pedir, también multiplica las preguntas sin respuesta y el tiempo que Itzel pasa contestando.",
            inThisScenario: "Itzel ya tiene atención: 86 reacciones. Su problema no es que no la vean, sino lo que pasa después.",
          },
          effects: { atencion: "sube", interes: "sube", informacion: "igual", contacto: "igual", pedido: "incierto" },
        },
        {
          id: "mejorar-informacion",
          label: "Completar la información y el camino para pedir",
          detail: "Añadir precio, medidas, envío y una forma clara de pedir y pagar.",
          consequence: {
            canHelp: "Quien ya está interesado puede decidir sin esperar respuesta y sabe exactamente cómo pedir.",
            limit: "No atrae a gente nueva por sí sola, y al ver el precio algunas personas se descartarán; eso también es información útil.",
            inThisScenario: "Responde justo las preguntas que se repiten en los comentarios, con el tiempo que Itzel tiene.",
          },
          effects: { atencion: "igual", confianza: "sube", informacion: "sube", contacto: "sube", pedido: "incierto" },
        },
        {
          id: "pagina-web",
          label: "Crear una página web",
          detail: "Hacer un sitio con el catálogo de sus piezas.",
          consequence: {
            canHelp: "Un catálogo propio ordena precios y condiciones en un lugar que Itzel controla y da confianza a compradores de otras ciudades.",
            limit: "En una hora no se construye una web útil; además requiere mantenimiento, y si la publicación no lleva a ella, nadie la visitará.",
            inThisScenario: "Podría ser un buen siguiente paso cuando la información ya esté clara. Hoy resolvería el problema más tarde y con más costo.",
          },
          effects: { atencion: "igual", confianza: "sube", informacion: "sube", contacto: "incierto", pedido: "incierto" },
        },
      ],
      priority: {
        optionId: "mejorar-informacion",
        conditions: [
          "Ya hay atención: 86 reacciones y 12 comentarios.",
          "Las preguntas sin respuesta son de compra: precio, talla y envío.",
          "Itzel tiene una sola hora esta semana.",
        ],
        why: "Con estas condiciones, la fuga está después de la atención. Completar la información ataca ese punto con el tiempo disponible.",
        whenOtherWins:
          "Si casi nadie viera sus publicaciones, publicar más (o en otros lugares) tendría prioridad. Si la información ya fuera clara y llegaran muchas consultas de otras ciudades, una página web podría ser el siguiente paso.",
      },
    },
    {
      kind: "embudo",
      id: "recorrido",
      moment: "comprende",
      title: "El recorrido de una compra",
      intro: "Entre ver una publicación y pedir, una persona pasa por seis etapas. En cada una se puede perder.",
      stages: [
        { id: "atencion", label: "Atención", meaning: "Ve la publicación y se detiene.", signal: "86 me gusta." },
        { id: "interes", label: "Interés", meaning: "Quiere saber más.", signal: "12 comentarios; varios preguntan." },
        { id: "confianza", label: "Confianza", meaning: "Cree que el taller es serio y que pagar es seguro.", signal: "No se ve ninguna condición de compra ni de pago." },
        { id: "informacion", label: "Información", meaning: "Tiene lo necesario para decidir: precio, talla, envío.", signal: "Precio, talla y envío siguen sin respuesta." },
        { id: "contacto", label: "Contacto", meaning: "Sabe cómo y dónde pedir.", signal: "«Info por inbox»: el camino para pedir no está claro." },
        { id: "pedido", label: "Pedido", meaning: "Compra.", signal: "0 pedidos esta semana." },
      ],
      predict: "¿En qué etapa crees que Itzel pierde a la mayoría de sus posibles clientes?",
      leakStages: ["informacion", "contacto"],
      explanation:
        "La atención existe; el recorrido se corta cuando la persona busca información y una forma de pedir. Por eso más alcance no basta: llegaría más gente a la misma fuga. En otro negocio la fuga podría estar en la atención o en la confianza; pensar en etapas te ayuda a buscar dónde.",
    },
    {
      kind: "comparador",
      id: "dos-publicaciones",
      moment: "comprende",
      title: "La misma pieza, dos publicaciones",
      intro: "Toca una pregunta de quien quiere comprar y mira qué publicación la responde.",
      variants: [
        {
          label: "Publicación A",
          caption: "Nuevo huipil bordado a mano. Hecho con mucho amor.",
          illustration: HUIPIL,
          illustrationAlt: HUIPIL_ALT,
        },
        {
          label: "Publicación B",
          caption:
            "Huipil bordado a mano en algodón. Talla única: 60 cm de ancho, 70 cm de largo. $1,200 MXN. Envíos a todo México (3 a 5 días, $150). Para pedirlo, escribe «HUIPIL» por WhatsApp; pago por transferencia o en efectivo en el taller.",
          illustration: HUIPIL,
          illustrationAlt: HUIPIL_ALT,
        },
      ],
      questions: [
        { id: "precio", text: "¿Cuánto cuesta?", answers: [null, "$1,200 MXN"] },
        { id: "talla", text: "¿Me queda?", answers: [null, "Talla única: 60 × 70 cm"] },
        { id: "material", text: "¿Cómo está hecho?", answers: ["Bordado a mano", "Algodón, bordado a mano"] },
        { id: "envio", text: "¿Llega a mi ciudad?", answers: [null, "A todo México, 3 a 5 días, $150"] },
        { id: "pedir", text: "¿Cómo lo pido y lo pago?", answers: [null, "WhatsApp con «HUIPIL»; transferencia o efectivo"] },
      ],
      takeaway:
        "La publicación A no es mala: es bonita y dice que es hecha a mano. Pero deja cuatro de cinco preguntas al comprador. La B no es menos humana; es más fácil de comprar.",
    },
    {
      kind: "reto",
      id: "reto-publicacion",
      moment: "aplica",
      title: "Revisa o diseña una publicación",
      modes: [
        {
          id: "negocio",
          label: "Tengo un negocio",
          prompt: "Abre una publicación reciente de tu negocio y revísala como si fueras alguien que quiere comprar hoy.",
        },
        {
          id: "idea",
          label: "Estoy explorando una idea",
          prompt: "Imagina algo que te gustaría vender (café de Pluma, alebrijes, clases particulares…) y diseña su publicación.",
        },
      ],
      checklist: [
        { id: "descripcion", label: "Dice qué es el producto", fix: "Di qué es, para qué sirve y qué lo hace distinto, en una frase." },
        { id: "precio", label: "Muestra el precio (o desde cuánto)", fix: "Si varía, escribe «desde $…» y de qué depende." },
        { id: "caracteristicas", label: "Incluye medidas, tallas o materiales", fix: "Piensa qué te preguntan siempre y respóndelo antes." },
        { id: "entrega", label: "Explica cómo y cuándo se entrega", fix: "Zona, tiempo y costo de envío o de entrega." },
        { id: "contacto", label: "Dice por dónde escribirte", fix: "Un solo canal claro: WhatsApp, mensaje o teléfono." },
        { id: "proceso", label: "Explica cómo se pide y se paga", fix: "Qué mensaje enviar, cómo pagar y cuándo se confirma." },
      ],
      builder: {
        intro: "Escribe tu versión mejorada. La vista previa se arma mientras escribes y puedes copiarla.",
        fields: [
          { id: "producto", label: "Qué es", placeholder: "Huipil bordado a mano en algodón", covers: "descripcion" },
          { id: "precio", label: "Precio", placeholder: "$1,200 MXN", covers: "precio" },
          { id: "caracteristicas", label: "Medidas, tallas o materiales", placeholder: "Talla única: 60 × 70 cm", covers: "caracteristicas" },
          { id: "entrega", label: "Entrega", placeholder: "Envíos a todo México, 3 a 5 días", covers: "entrega" },
          { id: "contacto", label: "Por dónde escribirte", placeholder: "WhatsApp 951 000 0000", covers: "contacto" },
          { id: "proceso", label: "Cómo se pide y se paga", placeholder: "Escribe «HUIPIL»; pago por transferencia", covers: "proceso" },
        ],
      },
      evidence: "Tu publicación revisada o tu borrador, y la lista de lo que te faltaba.",
    },
    {
      kind: "crece",
      id: "crece",
      moment: "crece",
      skill: "Dar la información que convierte el interés en pedido",
      learned: [
        "Un «me gusta» mide atención, no intención de compra.",
        "Las ventas se pierden en etapas concretas: antes de actuar, busca dónde.",
        "La mejor estrategia depende de las condiciones; con atención y preguntas sin respuesta, la información va primero.",
      ],
      useIt:
        "Cada vez que publiques, repasa las seis preguntas del reto. Durante dos semanas anota cuántas personas te escriben ya sabiendo el precio y cómo pedir.",
      nextMissionId: "seguimiento-sin-perder-clientes",
      guideSlug: "caso-textil-por-que-los-likes-no-son-ventas",
      courseIds: ["meta-blueprint-use-whatsapp-business"],
    },
  ],
};

export const LAB_MISSIONS: readonly LabMission[] = [MISION_LIKES];
