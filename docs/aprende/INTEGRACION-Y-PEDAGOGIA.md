# CÍDIKS Aprende · Integración, continuidad y pedagogía

**Decisión de producto registrada el 13 de diciembre de 2026.** El fundador eligió inicialmente la segunda opción presentada: el hero editorial y los cuatro espacios **Explorar, Laboratorios, Academia IA y Mi espacio**. Pidió reunir lo ya construido, conservarlo y evolucionar desde esa experiencia hacia un aprendizaje práctico y jugable. Ese mismo día se recuperó la captura original de Cidi y Organic Aero: su identidad visual se incorpora sobre esos cuatro espacios, conservando el hero editorial como antecedente y las prácticas ya integradas.

Este documento identifica las fuentes, el alcance de la integración y los criterios para continuar. La versión pública debe comprobarse por su despliegue; un commit, un PR o una compilación no demuestran por sí solos qué está viendo el visitante.

## 1. Base elegida y fuentes conservadas

La integración usa el código actual y recupera componentes de las líneas anteriores de forma selectiva. No sustituye una rama completa por otra ni presenta todos los diseños históricos como una única versión que ya existía.

| Fuente fijada | Aporte a la integración | Precaución de continuidad |
| --- | --- | --- |
| [`75fe7ed0f7e62158ca269e357e06a1cef22012fe`](https://github.com/Tortaconflow/portafolio-sistemas-digitales/tree/75fe7ed0f7e62158ca269e357e06a1cef22012fe) | Base técnica sobre `main`, La Calle Viva, misiones, rutas, recursos y corrección de persistencia de los tres ejercicios. | Conservar el trabajo del Cuaderno de Taller y la continuidad de oferta, tiempo y canales. |
| [`df9db203f2ecfd3e8656b2a11a1b522f4f8606d1`](https://github.com/Tortaconflow/portafolio-sistemas-digitales/tree/df9db203f2ecfd3e8656b2a11a1b522f4f8606d1) · `feat/lab-abierto-v1` | Arquitectura de cuatro espacios, tablero de ideas, escenarios del fundador y branding, Empezar desde cero y antecedente de Academia IA. | Sus notas, favoritos, avances y respaldos pertenecen a un esquema anterior: deben recuperarse sin sobrescribir los actuales. |
| [`f984a291594918add94942467aa1b9fdb92eaa34`](https://github.com/Tortaconflow/portafolio-sistemas-digitales/tree/f984a291594918add94942467aa1b9fdb92eaa34) · `feat/aprende-2-lanzamiento` | Referencia del hero editorial y su ilustración optimizada. | Mantener el activo y su procedencia. Este hero educativo es distinto de la portada general RAÍZ. |
| [`b12c3833796ba0d5c986d5c1195f7d97ff52732b`](https://github.com/Tortaconflow/portafolio-sistemas-digitales/tree/b12c3833796ba0d5c986d5c1195f7d97ff52732b) · piloto original | Antecedentes de predicción, comparación, escritura, notas, guardados y reanudación. Sus formatos participan en la recuperación. | La referencia permite volver al original. La recuperación de datos no significa que todas sus pantallas se hayan trasladado literalmente. |

El `main` previo a la corrección es `fa97c0d46d514e6b9c40fd60187e58b71ec7943c`. Mantener estos identificadores completos en cualquier entrega posterior para evitar confundir un nombre de rama con una versión específica.

### Recuperación visual de Cidi y límites pendientes

El 13 de diciembre se recuperó una **captura original del 8 de diciembre de 2026**, de 1003 × 748 píxeles, aportada por el propietario y conservada en sus archivos privados. Muestra el prototipo local en `127.0.0.1:4173`, el titular «Las grandes ideas empiezan jugando» y a Cidi como gotita turquesa de dos hojas dentro del mundo Organic Aero. Los enlaces e identificadores privados de la captura no se publican en este repositorio.

A partir de esa referencia se generó una **ilustración nueva**, `public/aprende/cidi-aero-hero-v2.webp`; no es un activo original extraído. La paleta se contrasta con el inventario privado de Notion, sección 7. La procedencia, el hash de la captura, el encargo visual y las comprobaciones del activo se detallan en [`IDENTIDAD-AERO.md`](./IDENTIDAD-AERO.md).

**El ZIP de Astra y los archivos fuente del prototipo siguen pendientes de recuperación.** La incorporación visual conserva los cuatro espacios, los juegos, el almacenamiento, el antiguo hero editorial, la plaza y `RaizLandscape`. Cidi da la bienvenida; no se presenta como un chat operativo. La revisión visual continúa en la rama del PR #20: este documento no afirma que su CI o su despliegue público estén comprobados.

## 2. Una experiencia, cuatro entradas

| Espacio | Acción principal | Lo que la persona conserva |
| --- | --- | --- |
| **Explorar** | Descubrir una idea, filtrarla por tema y llevarla a una práctica. | Tarjetas guardadas y referencias de recursos anteriores. |
| **Laboratorios** | Tomar decisiones, observar consecuencias y comparar alternativas. | Estado de los ejercicios, intentos, reflexiones y planes guardados. |
| **Academia IA** | Recorrer una secuencia enfocada y aplicar un criterio a otro caso. | Predicción, razones, ayuda consultada, práctica nueva y ficha de verificación. |
| **Mi espacio** | Escribir, revisar, reunir productos y llevarse un respaldo. | Notas, trabajos, archivos de intentos y copias de estados históricos. |

El aprendizaje admite situaciones escolares, oficios, proyectos propios y casos ficticios. Tener un negocio, comprar una herramienta o contactar un prospecto no es requisito para completar la primera práctica.

La Calle Viva continúa como un laboratorio dentro de la arquitectura elegida. Las rutas y los recursos siguen accesibles; la Academia distingue la práctica disponible de los niveles que todavía son un mapa de desarrollo.

## 3. Cómo se conserva el trabajo

El módulo [`aprende-storage.ts`](../../src/aprende-storage.ts) mantiene una clave nueva, `cidiks_aprende_integrado_v1`. Lee las versiones conocidas sin borrar sus claves originales:

- `cidiks_cuaderno_taller_v2`
- `cidiks_mi_espacio_v1`
- `cidiks_aprende_progress_v1`
- `cidiks-aprende-v1`
- `cidiks-laboratorio-v1`

La recuperación separa los datos que puede interpretar de las copias originales que conserva para revisión. Las notas distintas no reemplazan silenciosamente una nota actual. Los estados de una actividad que entran en conflicto permanecen en el historial, mientras la sesión local conserva su versión activa. Los identificadores antiguos que no tengan tarjeta actual se muestran como referencias de una versión anterior.

### Respaldo e importación

El respaldo usa el formato versionado `cidiks-aprende-backup`. Reúne las notas, los trabajos, las prácticas y las copias históricas que pudieron recuperarse. La importación presenta una vista previa y requiere pulsar **Combinar con mi cuaderno** antes de aplicarse. Un archivo rechazado no debe cambiar el estado activo.

El límite actual de archivo es **2 MB**. Los formatos desconocidos, contenido inválido o límites excedidos deben producir un mensaje explícito; no se trata de convertir cualquier archivo personal en un respaldo de Aprende. Conservar las fuentes que no se pudieron interpretar es parte del trabajo de recuperación.

El almacenamiento es local al navegador. No hay sincronización automática entre dispositivos. Borrar los datos del navegador puede eliminar su copia; descargar un respaldo fuera de él sigue siendo necesario. Si el guardado falla, la interfaz debe distinguir una sesión que permanece en memoria de un trabajo que quedó persistido. Nunca anunciar éxito únicamente porque cambió el estado de React.

### Al repetir

Repetir una estrategia conserva el intento y sus textos antes de abrir otro. Reiniciar el Cuaderno de Taller archiva su versión previa. Las acciones de práctica y las de reinicio no deben eliminar notas o productos de otros espacios.

Estas reglas protegen los datos a los que la aplicación tiene acceso. No equivalen a haber recuperado archivos que solo existen en otra PC, otro navegador o un kit aún no recibido.

## 4. Primera unidad de IA: de un borrador a una decisión defendible

La unidad **Verificar antes de enviar** desarrolla el [guion completo](./UNIDAD-1-IA.md). El componente [`AprendeIALab.tsx`](../../src/AprendeIALab.tsx) recibe estado y callbacks del contenedor; no crea un almacenamiento paralelo. Las transiciones y el contenido de los casos están en [`aprende-ia.ts`](../../src/aprende-ia.ts).

**Objetivo observable:** ante un borrador y una ficha de información, escribir una respuesta revisada que conteste la pregunta, distinga lo sustentado de lo pendiente y justifique una corrección con un dato pertinente.

| Momento | Acción de aprendizaje |
| --- | --- |
| **Observa** | Predecir qué podría entender otra persona si recibe una promesa sin revisar. |
| **Conecta** | Relacionar el borrador con un letrero de «entrega hoy»: escribirlo no confirma existencias ni acuerdos. |
| **Decide** | Elegir entre matizar una promesa, aclarar el alcance o pedir una medición; escribir una razón y ver qué deja pendiente la elección. |
| **Recuerda** | Comparar una corrección razonada, ocultarla y formular preguntas para revisar otro borrador. La pista es voluntaria y queda registrada. |
| **Prueba** | Aplicar el criterio a un aviso escolar nuevo: horario propuesto, aula sin confirmar y actividad sin cobro. |
| **Llévatelo** | Editar una ficha de verificación, guardarla en Mi espacio y descargarla como texto. |

Las tres estrategias reciben explicaciones diferentes. La opción pertinente depende de la pregunta y de los datos del caso; la consecuencia no inventa respuestas reales de clientes. Probar otra estrategia conserva las razones anteriores.

La respuesta del caso escolar y la ficha final se revisan mediante criterios explícitos. El sistema no califica texto libre por coincidencias de palabras. La persona puede corregir, pedir ayuda y escribir una alternativa sustentada sin tener que copiar una frase modelo.

## 5. Criterios de jugabilidad

La jugabilidad se construye con decisiones que cambian algo comprensible y con posibilidades de volver a intentar. Los elementos de juego deben ayudar a pensar y actuar.

1. **Objetivo visible.** Antes de decidir, la persona entiende su situación y qué necesita resolver.
2. **Opciones plausibles.** Evitar una respuesta atractiva y dos caricaturas obvias. Cada alternativa debe tener un motivo y un límite que puedan discutirse.
3. **Consecuencias explicables.** Mostrar qué dato, restricción o costo produce la diferencia. Distinguir simulación de observación real.
4. **Recursos consistentes.** En la nueva historia de Empezar desde cero, las horas limitan las acciones disponibles. Se distinguen efectivo, impresiones cubiertas por trueque, horas usadas, horas reservadas y compromisos pendientes. Una propuesta no produce un cobro. La partida anterior conserva sus reglas originales; su indicador de confianza no se utiliza en la historia nueva.
5. **Reintentos con memoria.** Comparar decisiones conserva el razonamiento previo. Equivocarse no borra la práctica ni obliga a empezar de cero.
6. **Una acción principal por momento.** El contenido ampliable sigue disponible, pero el recorrido debe permitir entender qué hacer ahora.
7. **Un producto propio.** El cierre deja una oferta, una reflexión, un acuerdo o una ficha que pueda revisarse y usarse después.
8. **Acceso sin destreza motriz especial.** Resolver no depende de arrastrar, reaccionar rápido, distinguir colores o mantener sonido encendido. Debe poder usarse con teclado y en móvil.
9. **Ritmo voluntario.** Las duraciones son orientativas. No añadir cuenta regresiva, pérdida de rachas, monedas o recompensas que distraigan del criterio trabajado.

Los laboratorios del fundador y de branding recuperan escenarios anteriores. Sus alternativas y retroalimentación deben seguir afinándose: reunirlos en una interfaz común no convierte automáticamente cada decisión histórica en una actividad pedagógica definitiva.

### Empezar desde cero: consecuencias que recuerdan el recorrido

La [historia de tres turnos](./EMPEZAR-DESDE-CERO.md) usa escenas diferentes según la evidencia, el intercambio o la conversación que produjo la elección anterior. No presupone que una consulta sea un contrato. Permite cerrar la semana sin acuerdo, acotar o rechazar una oferta, entregar un trabajo y distinguir un anticipo de una entrega terminada. Los resultados son reglas ficticias y no predicciones comerciales.

El cierre reúne el recorrido, sus recursos y un **acuerdo de prueba escrito por la persona**, que se guarda en Mi espacio o se descarga. Repetir conserva la reflexión y las decisiones para comparar. Las partidas históricas permanecen en `activities["empezar-cero"]`, bajo «Tu partida anterior»; la historia nueva utiliza `activities["empezar-cero-v2"]` dentro del mismo cuaderno y su respaldo. No se convierten ni recalculan los resultados históricos con reglas nuevas.

## 6. Completar, revisar y aprender no son el mismo estado

| Estado | Qué permite afirmar | Qué no demuestra por sí solo |
| --- | --- | --- |
| **Recorrido terminado** | La persona llegó al cierre y conserva su práctica. | Dominio del criterio, transferencia o aplicación real. |
| **Producto guardado** | Existe un texto, plan o ficha recuperable. | Que todas sus afirmaciones sean correctas. |
| **Revisión propia registrada** | La persona contrastó su producto con criterios y declaró su valoración. | Una evaluación independiente o una certificación. |
| **Aplicación documentada** | La persona aporta qué hizo, con qué datos y qué observó. | Resultados comerciales generales ni eficacia educativa de toda la plataforma. |
| **Aprendizaje observado** | Un facilitador o una actividad de transferencia recoge evidencia concreta y sus condiciones. | Un resultado universal a partir de un caso aislado. |

La Calle Viva mantiene su criterio técnico histórico de `solved`; no se debe reinterpretar ese campo como acreditación de dominio. Las pantallas y los informes deben decir qué se completó y qué queda por revisar.

## 7. Próximas unidades: desarrollar una a la vez

Estas unidades son propuestas de continuidad, no cursos ya terminados:

| Unidad propuesta | Decisión práctica | Producto que permitiría revisarla |
| --- | --- | --- |
| **De una necesidad a una instrucción útil** | Qué contexto dar y qué criterio usar para revisar la respuesta. | Encargo breve con objetivo, datos disponibles y criterio de aceptación. |
| **¿Hace falta automatizar?** | Comparar una rutina manual, una plantilla y una automatización según frecuencia, error y tiempo. | Mapa de una tarea y registro de una medición propia. |
| **Una marca que cumple lo que promete** | Relacionar mensaje, forma y evidencia sin prometer resultados no observados. | Promesa revisada con un ejemplo que la sostenga. |
| **Diseñar un agente con límites** | Qué herramienta permitir, cuándo detenerse y qué decisión debe revisar una persona. | Flujo pequeño con entradas, permisos y punto de revisión. |
| **Enseñar lo que aprendiste** | Preparar un ejemplo, una práctica nueva y una explicación del error. | Microactividad revisable por otra persona. |

Cada unidad debe pasar por el mismo recorrido: objetivo observable, caso, decisiones, consecuencias, práctica nueva, producto y revisión. Antes de añadir otra pantalla o una dependencia de pago, comprobar si mejora esa experiencia.

## 8. Piloto futuro y evidencia necesaria

Preparar un ensayo voluntario con personas que no hayan escrito la lección. Ofrecer un caso en papel cuando la conectividad o el dispositivo lo requieran. Acordar qué se registrará y evitar recopilar contactos o datos privados innecesarios.

Observar si la persona puede comenzar, tomar una decisión, explicar qué dato usó, cambiar de estrategia sin perder su trabajo y aplicar el criterio al caso nuevo. Registrar por separado la ayuda solicitada, las dificultades de interfaz y las dudas sobre la consigna.

Revisar el producto con los criterios de **respaldo, pertinencia y justificación** del guion. Conservar respuestas alternativas bien sustentadas. Si la persona acierta una opción pero no puede explicar su decisión, registrar esa diferencia y ajustar la actividad.

Todavía no se han obtenido resultados de ese piloto. No atribuir mejoras de aprendizaje, ingresos, confianza comercial o retención a esta implementación sin observaciones concretas. Las comprobaciones técnicas se registran en el PR y en su ejecución correspondiente; este documento no convierte esas comprobaciones en evidencia de eficacia pedagógica.

## 9. Antes de continuar el desarrollo

- Identificar el commit de trabajo y comparar con la versión publicada.
- Consultar este mapa de fuentes antes de recuperar otra rama.
- Revisar los esquemas de datos; conservar copias y conflictos antes de cualquier migración.
- Mantener el objetivo de la actividad y el producto del estudiante como criterio para decidir cambios.
- Verificar navegación, guardado, restauración, teclado y móvil sobre el mismo cambio.
- Registrar qué quedó implementado, qué se observó y qué sigue propuesto.

**Regla de continuidad:** evolucionar una experiencia identificable y conservar el trabajo del estudiante junto con la procedencia del código y del contenido.
