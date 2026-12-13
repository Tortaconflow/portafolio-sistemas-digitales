# Empezar desde cero · Una semana, tres decisiones

**Revisión del 13 de diciembre de 2026.** Esta historia añade recorridos dependientes de decisiones anteriores, conserva a Cidi y utiliza el mismo cuaderno. Cantidades, acuerdos y respuestas son ficticios; no representan tarifas recomendadas, resultados comerciales observados ni probabilidades de contratación.

## Objetivo y caso

La persona empieza con **$0, diez horas disponibles y una necesidad: imprimir materiales para un proyecto**. Elige practicar diseño, redacción u organización. Esa elección modifica el producto ofrecido: una pieza con precios, un aviso claro o un registro de pedidos.

El objetivo observable es **explicar qué puede aportar, qué necesita recibir y qué condiciones hacen viable un acuerdo**, distinguiendo una conversación, un compromiso y una entrega terminada. Obtener el mayor saldo no define el mejor recorrido. Cubrir una necesidad, preservar tiempo o rechazar condiciones también permite una reflexión útil.

## Tres turnos que conservan su historia

| Momento | Decisión y consecuencia sobre el recorrido |
| --- | --- |
| **Explora** | Completar un intercambio por impresiones usa cuatro horas y deja una entrega; preparar una muestra usa dos y deja material propio; rechazar ocho horas por difusión incierta usa una y conserva la libertad de buscar otra opción. |
| **Abre una posibilidad** | La escena reconoce si existe una entrega, una muestra o un límite previo. Mostrar trabajo requiere permiso; escuchar puede producir una consulta o una petición de propuesta. Publicar en un grupo permitido puede terminar sin respuestas. Ninguna de estas acciones genera efectivo. |
| **Decide cómo cerrar** | Las conversaciones concretas permiten negociar entregas; una consulta permite una prueba pequeña o condiciones pendientes; una propuesta de trueque permite aceptarla o rechazarla. Sin conversación confirmada, se puede mejorar la muestra, intentar un intercambio delimitado o cerrar la semana. |

Cada elección muestra su costo de tiempo antes de confirmarse y después presenta una consecuencia explicada. La pregunta de Cidi dirige la atención a lo acordado, lo que falta comprobar o el límite que importa.

## Reglas de recursos

El motor deriva los recursos de decisiones válidas, sin confiar en saldos recibidos dentro de un respaldo.

- **Efectivo:** las entregas inicial, completa y de prueba pueden producir respectivamente $250, $400 y $180 en el caso. El acuerdo, la producción y la revisión ocurren antes del cobro. Enviar mensajes o recibir interés no añade dinero.
- **Necesidad cubierta:** las impresiones se registran por separado. Un trueque puede cubrirlas manteniendo el efectivo en $0; un cobro no supone que ya se usó ese dinero para imprimir.
- **Tiempo:** `horas usadas + horas reservadas + horas disponibles = 10`. Las opciones que no caben quedan bloqueadas y el motor también las rechaza. Siempre existe una salida sin asumir más trabajo.
- **Anticipo:** una opción usa una hora para acordar y reserva tres para entregar más adelante esa semana. Recibe $100 de un total de $250. Quedan $150 por cobrar al cumplir; las tres horas reservadas ya no están disponibles. El efectivo recibido no es ganancia ni trabajo terminado.

El cierre conserva tanto las necesidades cubiertas como las condiciones pendientes. No representa la falta de venta como falta de capacidad y no obliga a aceptar un trueque por tener una necesidad.

## Producto, comparación y transferencia

Al terminar, la persona escribe un **acuerdo de prueba real o imaginado**: qué aporta, qué necesita, cuántas horas acepta, qué queda fuera y cómo lo revisaría. Puede guardarlo en Mi espacio o descargarlo junto con el recorrido y los recursos del caso. Guardarlo no contacta a nadie ni crea un contrato.

Repetir archiva decisiones y reflexión. La comparación reúne efectivo, tiempo, impresiones y compromisos; pregunta qué cambió y qué conservaría la persona en su situación. El texto libre no se califica por palabras clave ni se convierte en certificación. El producto permite conversar sobre el criterio utilizado, no demostrar por sí solo aprendizaje.

## Continuidad técnica y límites

El motor está en [`aprende-zero-journey.ts`](../../src/aprende-zero-journey.ts); la interfaz, en [`AprendeZeroJourney.tsx`](../../src/AprendeZeroJourney.tsx). El estado lleva `version: 2` y se guarda en `activities["empezar-cero-v2"]` dentro del almacenamiento integrado. La partida anterior permanece en `activities["empezar-cero"]`, accesible en **Tu partida anterior** con sus reglas y notas originales. No se recalculan sus saldos con las reglas nuevas. Los trabajos de ambas experiencias conservan el origen `empezar-cero`.

La normalización admite solo prefijos jugables, conserva el texto y recupera un cierre visible tras tres decisiones. Los respaldos incluyen ambas actividades; el almacenamiento sigue siendo local al navegador. Las pruebas del motor comprueban recursos, secuencias y reintentos. Los resultados técnicos vigentes deben consultarse en el CI del commit correspondiente.

El piloto con participantes sigue pendiente: observar si distinguen anticipo y cobro, explican un límite y redactan un acuerdo para otro contexto. Este episodio no simula mercados completos, costos de insumos ni negociaciones abiertas; tres turnos permiten revisar un criterio acotado.
