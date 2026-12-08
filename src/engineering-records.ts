export type CaseRecord = {
  id: string;
  title: string;
  medium: string;
  problem: string;
  diagnosis: string;
  intervention: string;
  evolution: string;
  result: string;
  limit: string;
  source: string;
  steps: [string, string][];
};

export const records: CaseRecord[] = [
  {
    id: "escudo",
    title: "Escudo Táctil",
    medium: "Interacción táctil",
    problem: "La MatePad registraba toques que nadie había hecho.",
    diagnosis:
      "El registro de eventos permitió estudiar las entradas involuntarias. El origen físico sigue abierto.",
    intervention:
      "El handoff describe un servicio de accesibilidad, telemetría táctil y ajustes de brillo y refresco.",
    evolution:
      "La v3 se reportó probada en la tablet. La v4.0 llegó a compilación.",
    result:
      "El resumen del experimento reporta 544 eventos registrados. Ese conteo describe la observación, no la eficacia del filtro.",
    limit:
      "Falta contrastar la v4 con la v3 en el mismo equipo y medir tanto los toques involuntarios como los legítimos.",
    source: "Handoff de apps nativas MatePad · resumen recuperado, 6 dic 2026.",
    steps: [
      [
        "Entrada",
        "Los puntos representan contactos ilustrativos sobre la superficie.",
      ],
      [
        "Registro",
        "La telemetría permite examinar cuándo aparece un contacto.",
      ],
      [
        "Intervención",
        "La capa superior representa el servicio de accesibilidad. Su eficacia en v4 sigue en prueba.",
      ],
    ],
  },
  {
    id: "pulso-pc",
    title: "Pulso Audio PC",
    medium: "Procesamiento de señal",
    problem:
      "Unos audífonos sonaban opacos y distorsionaban al reforzar los graves.",
    diagnosis:
      "El caso distingue el problema acústico de los microcortes asociados a la conexión inalámbrica.",
    intervention:
      "Bass Studio recibe audio vía cable virtual y WASAPI. Su cadena DSP aplica filtros, expansión estéreo y protección de picos.",
    evolution:
      "Cuatro versiones documentan ajustes de eco, volumen, distorsión y microcortes en la aplicación WPF.",
    result:
      "Reily reportó una mejora audible. El handoff registra una compilación Release y el procesamiento a 48 kHz.",
    limit:
      "Quedan pendientes la comparación A/B a volumen igualado y las mediciones de distorsión y respuesta en frecuencia.",
    source: "Bitácora Maestra · Rescate acústico y Bass Studio, 6 dic 2026.",
    steps: [
      ["Captura", "WASAPI recibe el flujo del cable virtual."],
      ["Filtros", "El DSP modifica la señal antes de enviarla a la salida."],
      [
        "Salida",
        "La protección dinámica limita picos. Las ondas del esquema son ilustrativas.",
      ],
    ],
  },
  {
    id: "pulso-matepad",
    title: "Pulso Audio MatePad",
    medium: "Audio móvil",
    problem:
      "Reily quería ajustar la escucha de música directamente en la tablet.",
    diagnosis:
      "El experimento tomó YouTube Music como contexto de uso para investigar el procesamiento de audio móvil.",
    intervention:
      "El resumen describe una aplicación nativa en Kotlin con DSP y ocho perfiles de escucha.",
    evolution: "La v1.0 se reportó empaquetada como APK para la MatePad.",
    result: "El handoff registra el empaquetado y el uso con YouTube Music.",
    limit:
      "Faltan el APK y pruebas comparables para verificar compatibilidad con otras aplicaciones y el efecto de cada perfil.",
    source: "Handoff de apps nativas MatePad · resumen recuperado, 6 dic 2026.",
    steps: [
      ["Fuente", "YouTube Music es la fuente citada en el caso."],
      ["Perfil", "El proyecto reporta ocho configuraciones DSP."],
      [
        "Escucha",
        "La respuesta acústica final requiere medición en el dispositivo.",
      ],
    ],
  },
  {
    id: "salonnet",
    title: "SalonNet",
    medium: "Redes en el aula",
    problem:
      "Algunos equipos se conectaban al Wi-Fi del salón y aun así quedaban sin internet.",
    diagnosis:
      "Se observaron direcciones de enlace local. El agotamiento del grupo de direcciones DHCP es una hipótesis pendiente de revisar en el servidor.",
    intervention:
      "Se documentó la recuperación temporal de la configuración IP y el retorno a DHCP. El procedimiento derivó en utilidades portables.",
    evolution:
      "Del asistente PowerShell y Batch a una utilidad Windows en Rust y una guía móvil disponible sin conexión.",
    result:
      "El handoff reporta recuperación en cuatro laptops Windows, un Android y un iPhone.",
    limit:
      "El ensayo de seis equipos deja abiertas la causa raíz y la estabilidad a largo plazo. La coordinación de direcciones corresponde al administrador.",
    source: "Handoff SalonNet y síntesis De consumidor a creador · 6 dic 2026.",
    steps: [
      ["Asociación", "El equipo puede asociarse al punto de acceso."],
      [
        "Dirección",
        "Una dirección de enlace local es la pista observada en el diagnóstico.",
      ],
      [
        "Recuperación",
        "La conectividad se reportó recuperada durante la prueba de campo.",
      ],
    ],
  },
  {
    id: "infra",
    title: "Infraestructura PC",
    medium: "Memoria y sistema",
    problem:
      "El equipo de trabajo tenía un consumo elevado de memoria en reposo.",
    diagnosis:
      "La bitácora revisó procesos residentes, servicios de una GPU dedicada y configuración de memoria.",
    intervention:
      "Se ajustaron servicios de inicio y el perfil de memoria en BIOS. El registro distingue tres estados del mismo equipo.",
    evolution:
      "La prueba de copia de memoria de 50 MB × 10 pasó por una medición inicial, otra tras ajustar servicios y una final tras A-XMP.",
    result: "Tiempos reportados en orden: 211 ms, 95 ms y 90 ms.",
    limit:
      "Una secuencia con varios ajustes no permite atribuir toda la diferencia a la BIOS. Faltan repeticiones bajo condiciones controladas.",
    source: "Bitácora Maestra · Infraestructura PC, 9–16 nov 2026.",
    steps: [
      ["Inicial", "211 ms en la prueba de copia."],
      ["Servicios", "95 ms tras el ajuste de servicios NVIDIA."],
      [
        "BIOS",
        "90 ms tras activar A-XMP. Una barra más corta indica menos tiempo.",
      ],
    ],
  },
  {
    id: "webos",
    title: "Novelas de Mamá",
    medium: "Aplicación LG webOS",
    problem:
      "Llevar una aplicación personalizada para ver doramas al televisor familiar.",
    diagnosis:
      "La base de conocimiento identifica el LG 50UM7310PUA y su entorno webOS 4.10.0.",
    intervention:
      "El relato técnico describe el empaquetado de una aplicación y su instalación local mediante herramientas de desarrollo.",
    evolution:
      "De las pruebas de interfaz al paquete instalable en el televisor.",
    result:
      "Se reportó instalación del paquete .ipk. La base maestra registra pruebas locales de aplicaciones webOS.",
    limit:
      "La reproducción completa, la navegación con mando y el comportamiento tras reiniciar requieren evidencia adicional.",
    source:
      "Base de conocimiento maestra, 6 nov 2026, y resumen del handoff webOS.",
    steps: [
      [
        "Aplicación",
        "Novelas de Mamá es la aplicación personalizada del caso.",
      ],
      ["Paquete", "El formato .ipk reúne la aplicación para instalarla."],
      [
        "Televisor",
        "La instalación reportada en el LG es el alcance de esta evidencia.",
      ],
    ],
  },
];
