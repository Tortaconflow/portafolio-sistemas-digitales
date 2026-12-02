# CÍDIKS Aprende 2.0 · Laboratorio de aprendizaje empresarial (piloto)

Rama experimental `claude/aprende-2-laboratorio`, creada desde `f72f4c1` (Aprende v1, que sigue intacta en `claude/focused-dijkstra-ntm4pb`). Nada se publicó ni se fusionó. Fecha: 2 de diciembre de 2026.

**Resumen:** la misión «Descubre qué necesita alguien para comprarte» tiene ahora una **versión B** en `/comunidad/laboratorio/likes-no-son-ventas/`, construida con un sistema de bloques reutilizable. La **versión A** (actual) sigue en `/comunidad/misiones/likes-no-son-ventas/` como control. La B no se indexa ni se enlaza desde el sitio público mientras dure el experimento. No hay resultados con personas todavía; este documento no los inventa.

---

## 1. Diagnóstico del estado actual (versión A)

Las observaciones salen de las capturas en `a-control/` y del código de `ComunidadPaginas.tsx`:

| Problema señalado | Lo que se observa en A | Causa en el código |
| --- | --- | --- |
| Misiones que parecen diapositivas | Una tarjeta blanca por paso con un párrafo, sin imagen ni dato | `MissionPage` renderiza 5 secciones de texto idénticas |
| Grandes espacios vacíos | Tarjetas con mucho blanco bajo el texto ([captura](a-control/2-idea-1440.png)) | `.ap-mission.is-enhanced .ap-step { min-height: 46vh }` |
| Explicación antes de decidir | El paso 2, «La idea», da la respuesta antes del paso 3, «Tu decisión» | Orden fijo: pregunta → idea → decisión |
| Pregunta de examen | Tres opciones A/B/C con una «mejor» y dos «con riesgo» | `quality: "mejor" \| "parcial" \| "riesgo"` |
| Escasa narrativa visual | No hay escena, personaje, datos ni diagrama | El modelo de datos solo admite texto |
| Fotos sin relación pedagógica | Las rutas usan paisajes (llanura, sierra, Monte Albán) que no representan vender ni organizar | `cover` por ruta, decorativa |
| Poca diferenciación entre misiones | Las 10 misiones tienen la misma forma | Una sola plantilla |
| No se distingue completar de dominar | «Misión completada. Practicaste: …» | Un solo estado `done` |

Lo que funciona y se conserva: el rigor editorial, el avance local sin cuentas, el funcionamiento sin JavaScript, el modo sin conexión, la accesibilidad probada y el contenido de las 10 guías.

## 2. Investigación pedagógica y visual

### Evidencia científica (revisada por pares)

| Hallazgo | Fuente | Cómo se aplica en B |
| --- | --- | --- |
| Intentar responder **antes** de estudiar mejora el aprendizaje posterior, aunque la respuesta sea incorrecta (efecto de la preprueba) | Richland, Kornell y Kao (2009), *J. Exp. Psychol.: Applied* 15(3), 243–257. [PubMed](https://pubmed.ncbi.nlm.nih.gov/19751074/) | La decisión va **antes** de la explicación. El validador lo exige |
| Resolver primero y recibir la instrucción después supera a la secuencia inversa en comprensión conceptual (fracaso productivo); requiere algo de conocimiento previo | Sinha y Kapur (2021), *Review of Educational Research*, DOI 10.3102/00346543211019105. [Resumen](https://phys.org/news/2021-09-productively-wiser.html) | Se predice dónde se pierde la venta **antes** de ver el recorrido revelado. La escena da el contexto previo necesario |
| El conocimiento es situado: se aprende mejor dentro de la actividad y la cultura donde se usa | Brown, Collins y Duguid (1989), *Educational Researcher* 18, 32–42. [Reporte](https://ideals.illinois.edu/items/18064/bitstreams/64664/data.pdf) | Un taller textil en Oaxaca, una publicación con comentarios reales en forma y una hora limitada como restricción |
| Lo que ayuda a novatos puede estorbar a quien ya sabe (inversión por pericia) | Kalyuga, Ayres, Chandler y Sweller (2003), *Educational Psychologist* 38(1), 23–31. [Registro](https://ro.uow.edu.au/edupapers/136) | Atajo «¿Ya dominas el tema? Ve directo al reto» |
| Práctica de recuperación y práctica espaciada | Roediger y Karpicke (2006); Dunlosky et al. (2013), ya citados en [v1](../aprende-v1/README.md) | Se conserva el repaso al día siguiente de v1 |
| La retroalimentación sobre la tarea es la más eficaz | Hattie y Timperley (2007), ya citado en v1 | Cada estrategia explica beneficio, límite y efecto en el escenario; no hay «correcto/incorrecto» |
| Las recompensas condicionadas a la tarea minan la motivación intrínseca | Deci, Koestner y Ryan (1999), ya citado en v1 | Sin rachas, puntos ni insignias; niveles descriptivos de habilidad |
| Aprendizaje multimedia: segmentación, señalización, coherencia | Mayer, *Multimedia Learning* (3.ª ed., 2020). Referencia clásica, no reconsultada | Una pantalla por idea, etiqueta de momento en cada pantalla, sin decoración |

### Productos de referencia (decisiones de diseño, no evidencia)

Los patrones de producto se describen con conocimiento previo; no se navegaron las aplicaciones durante esta sesión.

- **The New York Times, «You Draw It» (The Upshot, 2015):** la persona dibuja su predicción y luego ve los datos. [FlowingData](https://flowingdata.com/2015/05/28/compare-your-curve-to-reality-for-income-percentile-versus-college-attendance/). *Adaptado:* tocar la etapa donde crees que se pierde la venta y después ver las señales.
- **Brilliant:** se interactúa antes de leer la teoría. *Adaptado:* decidir y predecir antes de explicar.
- **Duolingo y Mimo:** una acción por pantalla y retroalimentación inmediata. *Adaptado:* pantallas con un solo botón principal. *Rechazado:* rachas, vidas y ligas.
- **Khan Academy:** progreso por habilidad. *Adaptado:* niveles Explorada → Practicada → Aplicada.
- **Headspace:** tono calmado. *Adaptado:* mensajes sin culpa («Equivocarte aquí es parte del ejercicio»).

### Hipótesis que requieren validación con personas

- **H1.** Una escena con personaje y cifras despierta más curiosidad que una pregunta de texto.
- **H2.** Explicar la consecuencia de cada estrategia produce mejores decisiones que marcar la correcta.
- **H3.** Predecir en el recorrido ayuda a recordar el concepto de «etapas» al día siguiente.
- **H4.** El constructor de publicación hace que más personas produzcan algo aplicable a su negocio.
- **H5.** B tarda más (unos 6 minutos frente a 4) sin que baje la tasa de finalización.

No hay una atención uniforme por edad. La misión admite un recorrido rápido (atajo al reto) y uno profundo (explorar las tres estrategias y las cinco preguntas).

## 3. Arquitectura de aprendizaje

Cinco momentos, siempre en este orden (`MOMENTS` en `src/laboratorio/bloques.ts`):

1. **Engancha:** escena con publicación simulada (86 me gusta, 12 comentarios, 0 pedidos) y descubrimiento al leer los comentarios.
2. **Decide:** tres estrategias con una restricción real (una hora). Cada una muestra «Puede ayudar», «Su límite», «En este escenario» y una simulación cualitativa por etapa. Después aparece *por qué una tiene prioridad aquí*, con sus condiciones y cuándo ganaría otra.
3. **Comprende:**
   - Recorrido Atención → Interés → Confianza → Información → Contacto → Pedido, con predicción, revelado de señales y fugas.
   - Comparador de dos publicaciones guiado por las preguntas de quien compra.
4. **Aplica:** con negocio o con una idea.
   - Lista de seis puntos con resultado inmediato («Incluye 2 de 6. Para completarla: …»).
   - Constructor de publicación con vista previa y botón de copiar.
5. **Crece:** habilidad, niveles (que no certifican dominio), lo que te llevas, cómo usarlo, siguiente misión, guía y curso externo.

## 4. Sistema de componentes reutilizables

| Bloque (`kind`) | Momento | Componente | Interacción |
| --- | --- | --- | --- |
| `escena` | Engancha | `Scene` | Revelar las preguntas sin respuesta |
| `decision` | Decide | `Decision` + `EffectStrip` | Estrategias como botones, consecuencia contextual, prioridad condicionada |
| `embudo` | Comprende | `Funnel` | Predicción, señales y fugas |
| `comparador` | Comprende | `Compare` | Preguntas que revelan respuestas en ambas publicaciones |
| `reto` | Aplica | `Challenge` | Modo, lista con resultado, constructor y copiar |
| `medio` | Cualquiera | `Media` | Video bajo demanda con subtítulos y transcripción |
| `crece` | Crece | `Grow` | Niveles de habilidad y siguiente paso |

**Separación de contenido y presentación:**

- `mision-likes.ts` contiene solo datos.
- `LabMission.tsx` genera el HTML para cualquier misión.
- `laboratorio-app.ts` añade la interacción por atributos `data-lab-*`.
- `labMissionIssues()` hace fallar el build si una misión no cumple el contrato. Por ejemplo, exige:
  - los cinco momentos, con la decisión antes de la explicación;
  - consecuencias completas en cada estrategia;
  - condiciones de prioridad;
  - una publicación A que deje preguntas sin responder;
  - subtítulos, transcripción, peso, 15 a 40 s y consentimiento en los medios.

Crear la siguiente misión significa escribir un archivo de datos y añadirlo a `LAB_MISSIONS`.

### Integración futura con CÍDIKS Studio y ALMA

`MediaBlock` ya define el contrato:

- formatos: microvideo, historia, explicación, animación, documental y simulación;
- `purpose` pedagógico obligatorio;
- `durationSec` entre 15 y 40;
- transcripción obligatoria;
- subtítulos WebVTT y peso obligatorios para publicar;
- `consent`;
- `narration.provider` con los valores `ninguna`, `voz-humana` o `elevenlabs`.

La misión piloto incluye un bloque **planeado** («Itzel cuenta su semana», 30 s), con guion y narración marcada como `elevenlabs / guion`. Un bloque planeado no se muestra. **No se hizo ninguna llamada a ElevenLabs ni a otro servicio.**

Cuando un medio esté disponible:

- se muestra una imagen de póster y un botón con su duración y peso;
- el video solo se descarga al pulsar (`preload` no se activa antes);
- incluye subtítulos;
- la transcripción y la descarga directa están siempre disponibles;
- sin JavaScript, la misión sigue completa.

## 5. Misión experimental

`/comunidad/laboratorio/likes-no-son-ventas/` cubre todo lo pedido:

- Escena declarada como simulación, con personaje, negocio, precios y cifras ficticios, y aviso visible.
- Tres estrategias sin juicio universal.
- Recorrido de seis etapas.
- Comparación de dos publicaciones.
- Reto con los seis puntos (descripción, precio, características, entrega, contacto y proceso).
- Crece con la habilidad y una recomendación.

La imagen es una **ilustración propia** (SVG de 4,7 KB, `public/brand/laboratorio/huipil.svg`), no una foto de una persona real. Esto evita usar paisajes sin relación con el tema.

**Progreso:**

- Se guarda en `localStorage` (`cidiks-laboratorio-v1`): pantalla, elección, estrategias exploradas, predicción, preguntas vistas, modo, lista y borrador.
- Al reabrir, la misión vuelve a la misma pantalla.
- Al terminar, el registro de Aprende (`cidiks-aprende-v1`) se actualiza con el nivel. Así «Mi avance» muestra «Practicada» y la ruta marca la misión como completada (A y B comparten el registro).
- «Aplicada» es **autodeclarada**, solo se ofrece en el modo «Tengo un negocio» y se puede retirar.

**Biblioteca y cursos (aplican a todo el sitio):**

- Cada guía tiene un resumen «En 30 segundos», un índice y un enlace «Practícalo antes de leer» a su misión (versión A).
- Las etiquetas de certificado ahora son «Certificado gratuito confirmado», «Certificado de pago», «Sin certificado» y «Certificado pendiente de verificar».
- Cada tarjeta muestra siempre «Requisito de inscripción».
- Los cuatro cursos siguen «pendientes de verificar»; no se inventó ninguna certificación.

## 6 y 7. Comparación visual y capturas

| Momento | A · control | B · laboratorio |
| --- | --- | --- |
| Entrada | [390](a-control/1-engancha-390.png) · [1440](a-control/1-engancha-1440.png) | [390](b-laboratorio/1-engancha-390.png) · [1440](b-laboratorio/1-engancha-1440.png) · [descubrimiento](b-laboratorio/1b-descubre-390.png) |
| Explicación y decisión | [idea, 1440](a-control/2-idea-1440.png) · [decisión, 390](a-control/3-decision-390.png) | [decisión, 390](b-laboratorio/2b-consecuencia-390.png) · [1440](b-laboratorio/2b-consecuencia-1440.png) |
| Comprende | (párrafo) | [recorrido, 390](b-laboratorio/3b-prediccion-390.png) · [1440](b-laboratorio/3b-prediccion-1440.png) · [comparador](b-laboratorio/4b-comparado-390.png) |
| Aplica | (instrucción de texto y nota) | [lista](b-laboratorio/5b-reto-resultado-390.png) · [constructor](b-laboratorio/5c-constructor-390.png) |
| Crece | (frase de cierre) | [390](b-laboratorio/6-crece-390.png) · [1440](b-laboratorio/6-crece-1440.png) |
| Índice A/B | — | [390](b-laboratorio/0-indice-ab-390.png) · [1440](b-laboratorio/0-indice-ab-1440.png) |
| Biblioteca | — | [guía, 390](biblioteca/guia-resumen-390.png) · [cursos, 390](biblioteca/cursos-390.png) |

**Peso medido** (primera carga en frío, móvil, `vite preview`, comprimido):

| | Peso | Peticiones |
| --- | --- | --- |
| A | unos 101 KB | 10 |
| B | unos 106 KB | 11 |

El LCP local fue de unos 100 ms en ambas. No representa un teléfono real con 3G.

## 8. Resultados de pruebas

Son pruebas automatizadas; no hubo validación humana.

| Comando | Resultado |
| --- | --- |
| `npm run build` (`tsc` + Vite) | Correcto |
| `check:release`, `check:evolution`, `check:advisor` | Correctos |
| `check:hybrid` (unitarias) | 91 de 91 (10 nuevas del laboratorio) |
| `test:browser` (suite completa, móvil 390 px y escritorio 1440 px) | **140 de 140** |
| `tests/laboratorio.spec.ts` repetido tres veces | 66 de 66 |

Las pruebas nuevas del laboratorio cubren:

- Aislamiento: `noindex`, fuera del sitemap y sin enlaces públicos.
- El recorrido completo de los cinco momentos.
- «Aplicada» autodeclarada y reversible.
- Abandonar y continuar en la misma pantalla.
- El atajo al reto.
- El funcionamiento sin JavaScript.
- axe WCAG 2.2 AA en **cada pantalla**, de 320 a 1440 px.
- Objetivos táctiles de 44 px o más.
- Uso solo con teclado.
- La CSP real, sin terceros y con movimiento reducido.
- El almacenamiento corrupto.
- El resumen e índice de las guías.

**Hallazgo corregido durante las pruebas:** el desplazamiento suave al cambiar de pantalla movía los botones mientras se tocaban; ahora el salto es instantáneo.

**Cambio intencional en una prueba existente:** el requisito de inscripción del catálogo ahora siempre está visible.

## 9. Protocolo de evaluación con universitarios

**Diseño:** intrasujeto contrabalanceado.

- Muestra: de 8 a 12 universitarios (por ejemplo, de Oaxaca), con su propio teléfono y datos móviles.
- La mitad hace A y luego B; la otra mitad, B y luego A. Así se compensa el efecto de aprendizaje.
- La segunda misión usa otro producto mental; si más adelante existe una misión B distinta, conviene un diseño entre sujetos.
- Sesión de 35 min, presencial, voluntaria y con consentimiento verbal grabado en la hoja del observador.
- El sitio no registra nada; quien observa anota.

**Pasos:**

1. **Antes (2 min):** «En una frase: ¿por qué una publicación con muchos me gusta podría no vender?». Esta respuesta sirve de línea base.
2. **Primera versión (pensar en voz alta).** Anotar:
   - tiempo hasta la primera interacción;
   - dónde se detiene;
   - si explora otras estrategias;
   - si llega a «Crece».
3. **Tras cada versión** (escala del 1 al 7):
   - claridad del objetivo («Sabía qué tenía que hacer»);
   - curiosidad («Quería ver qué pasaba después»);
   - facilidad de navegación (SEQ);
   - utilidad percibida.
4. **Transferencia** con un escenario nuevo: «Una tienda de café tiene muchas visitas y pocas ventas: ¿qué revisarías primero y por qué?». Se puntúa de 0 a 3 con una rúbrica:
   - nombra una etapa;
   - justifica con una señal;
   - condiciona su recomendación.
5. **Preferencia y porqué.** No se usa como métrica principal.
6. **Retención (al día siguiente, por mensaje, opcional):** las mismas preguntas de transferencia, más «¿volviste a abrir Aprende? ¿Para qué?».

**Métricas por versión:**

- Tasa de finalización.
- Tiempo.
- Calidad de la decisión: la justificación, no la opción elegida.
- Puntuación de transferencia inmediata y diferida.
- Producción de una evidencia (lista o borrador).
- Errores de navegación.
- Problemas de accesibilidad observados.
- Rendimiento percibido en el teléfono.
- Intención voluntaria de continuar.

**Reglas de decisión** (acordarlas antes de ver datos):

- Extender B a otras misiones si mejora la transferencia o la producción de evidencia sin bajar la finalización ni la navegación.
- Si B gana en curiosidad pero no en transferencia, revisar el momento «Comprende».

Con menos de 12 personas los resultados son cualitativos; no se reportan porcentajes como prueba.

## 10. Registro de decisiones y limitaciones

**Decisiones:**

1. **B no es pública:** `noindex`, sin enlaces desde el sitio y fuera del sitemap, para que el control A no se contamine y para poder revertir.
2. **Sin asignación aleatoria en el sitio:** no hay rastreo y la asignación la hace quien conduce la sesión.
3. **Ilustración en lugar de fotografía:** no hay fotos documentales de un taller textil con permisos. Una ilustración propia evita fingir un caso real.
4. **Simulación cualitativa** (↑ = ?) **en lugar de números:** mostrar un número de pedidos sería inventar.
5. **El pedido siempre es «?»:** ninguna estrategia promete ventas.
6. **A y B comparten el registro de avance:** una persona no repite la misma habilidad dos veces.

**Limitaciones:**

- **Safari en iPhone no se probó:** este entorno solo tiene Chromium. Se evitó lo que suele fallar, pero `:has()` requiere Safari 15.4 o posterior; en versiones anteriores solo se pierde el resaltado de la opción marcada. Hay que probarlo en un iPhone real.
- **Contenido de B sin revisión humana:** los textos los redactó este trabajo a partir de la guía y la misión A.
- **CSS:** el CSS de Comunidad creció de 21 a 38 KB sin comprimir, porque el del laboratorio se carga en todas las páginas de `/comunidad/`. Si B se extiende, conviene separarlo.
- **JS:** el módulo de Comunidad pasó de unos 10 a unos 22 KB sin comprimir (unos 7,5 KB comprimidos).
- **Medios:** no hay medios reales todavía. El bloque de video tiene contrato y validación, pero no se ha probado con un archivo.
- **Escala:** el diagrama de recorrido y el comparador están pensados para esta misión. Otras misiones pueden necesitar bloques nuevos (por ejemplo, una línea de tiempo para «Que ninguna conversación se enfríe»).
- **Certificados:** siguen pendientes de verificar (el entorno no puede abrir los sitios oficiales). La verificación de cursos vence el 2027-02-21.

**Reversión:**

- Borrar `src/laboratorio/`, `public/brand/laboratorio/` y `tests/laboratorio.spec.ts`, y quitar las entradas de laboratorio de `vite.config.ts` y `comunidad-entry.ts`.
- O no fusionar esta rama: la v1 está intacta en su propia rama.

## 11. Propuesta para las siguientes misiones (solo si B se valida)

| Misión | Escena | Decisión | Comprende | Bloque nuevo |
| --- | --- | --- | --- | --- |
| 02 Seguimiento | Bandeja con 15 chats y una cotización enterrada | Esperar, escribir o hacer difusión | Línea de tiempo de una conversación que se enfría | `linea-tiempo` |
| 03 Medir | Panel con «500 visitas» | Qué dato mirar | Métricas de vanidad frente a métricas de operación, en un comparador | Reutiliza `comparador` |
| 05 Automatizar o IA | Pedidos anotados en tres lugares | IA, ordenar o suscripción | Proceso de 5 pasos que se reordena | `ordenar-pasos` |
| 08 Google Maps | Turista frente a «Cerrado» | Ficha nueva, actualizar o reseñas | Ficha con datos que no coinciden | Reutiliza `comparador` |
| 10 Colores | Menú en verde claro sobre blanco | Revisar, cambiar a rojo o nada | Medidor de contraste interactivo | `contraste` |

Orden sugerido: validar B, revisar los textos con el propietario y producir con CÍDIKS Studio un microvideo y fotografía documental con consentimiento para la misión 01. Después, convertir una misión por ruta.

## Cómo revisarlo

```sh
npm ci
npm run build
npm run preview
```

- Índice A/B: `http://127.0.0.1:4173/comunidad/laboratorio/`
- Versión B: `/comunidad/laboratorio/likes-no-son-ventas/`
- Versión A: `/comunidad/misiones/likes-no-son-ventas/`

Para empezar de cero, borra los datos del sitio en el navegador.
