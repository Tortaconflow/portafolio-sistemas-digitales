# CÍDIKS Aprende v1 · Transformación de la experiencia educativa

Rama `claude/focused-dijkstra-ntm4pb`, creada desde `main` en `611e78b`. Nada se publicó ni se fusionó. Fecha de trabajo: 2 de diciembre de 2026.

Este documento reúne los once entregables pedidos: diagnóstico, investigación, decisiones, arquitectura, implementación, inventario, pruebas, capturas, riesgos, instrucciones y propuesta de validación.

---

## 1. Diagnóstico del estado anterior

**Arquitectura** (sin cambios de fondo): React 19 + Vite 8 + TypeScript. La home es una SPA. `/conocimiento/`, `/asesor-ia/` y `/comunidad/` son HTML estático que se genera en el build (`vite.config.ts`) con `renderToStaticMarkup`. No hay backend ni base de datos. La CSP de `public/.htaccess` solo admite scripts y estilos propios (`'self'`). El despliegue en Hostinger probablemente se dispara con el push a `main`, así que no se tocó `main`.

**Sección educativa:**

- `src/education.ts` tiene diez guías editoriales rigurosas, con fuentes oficiales y ejemplos marcados como hipotéticos.
- `src/comunidad.ts` tiene tres rutas que ordenan las guías, cada una con su actividad y su criterio de aprendizaje.
- `src/comunidad-recursos.ts` tiene cinco recursos externos con un contrato estricto: cuatro verificados y Santander pendiente y oculto.
- `src/ComunidadPage.tsx` renderiza `/comunidad/` como **una sola página sin JavaScript**.

**Problemas detectados:**

| Área | Problema | Evidencia |
| --- | --- | --- |
| Carga cognitiva | Las tres rutas completas, con sus guías, actividades y cursos, están en una sola página | 16 270 px de alto en móvil (unas 19 pantallas); 8 965 px en escritorio |
| Arranque | La primera acción posible es leer una guía de 3 a 4 minutos. No hay una tarea de entrada de baja fricción | Captura `antes/comunidad-390.png` |
| Aprendizaje activo | Todo es lectura. No hay decisiones, práctica de recuperación ni retroalimentación | Código de `ComunidadPage.tsx` anterior |
| Cursos | Las fichas son tablas de 7 u 8 campos visibles a la vez. No distinguen la gratuidad del curso de la del certificado | Tarjeta `community-resource` anterior |
| Continuidad | No se registra lo hecho. No hay «continuar» ni guardados | Sin JavaScript en la página |
| Conectividad | Sin soporte sin conexión | No había service worker |
| Móvil | El encabezado editorial apila cinco enlaces (unos 250 px antes del contenido) | Problema preexistente, ya documentado en `ESTADO_CIDIKS.md` |

**Lo que valía la pena conservar:** el rigor editorial (nada inventado, procedencia de la evidencia, fecha de verificación), el contrato de datos de los recursos, los tokens visuales de la marca, las fotografías propias del archivo Raíz («FOTO: REILY CASTRO») y las URLs públicas `/comunidad/` y `/conocimiento/…`.

## 2. Investigación y fuentes

### Evidencia científica (revisada por pares)

| Hallazgo | Fuente | Decisión de diseño |
| --- | --- | --- |
| Hacer una prueba mejora la retención a largo plazo más que volver a estudiar, aunque el restudio da más confianza a corto plazo | Roediger y Karpicke (2006), *Psychological Science* 17(3), 249–255. [PubMed](https://pubmed.ncbi.nlm.nih.gov/16507066/) | Cada misión obliga a **decidir** antes de mostrar la explicación de cada opción. El inicio ofrece un **repaso** con la misma pregunta |
| La práctica con pruebas y la práctica espaciada son las dos técnicas con mayor utilidad; releer y subrayar, baja | Dunlosky et al. (2013), *Psychological Science in the Public Interest* 14(1), 4–58. [Resumen AFT](https://www.aft.org/ae/fall2013/dunlosky) | El repaso aparece **al día siguiente** (más de 20 h), no en la misma sesión. No se usan resúmenes para releer |
| El aprendizaje activo supera a la exposición tradicional (0,47 DE; el fracaso aumenta un 55 % con la clase expositiva) | Freeman et al. (2014), *PNAS* 111(23). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4060654/) | Escenario, decisión y aplicación al negocio propio en todas las misiones. El contexto era STEM universitario: se adopta el principio, no la magnitud |
| La retroalimentación sobre la tarea es de las más eficaces; el elogio a la persona, de las menos | Hattie y Timperley (2007), *Review of Educational Research* 77(1), 81–112. [UCR](https://assess.ucr.edu/media/746/download) | La retroalimentación explica **consecuencias** («qué pasaría») y no califica a la persona. No hay «¡Excelente!» ni puntos |
| Las recompensas condicionadas a la tarea minan la motivación intrínseca (d entre −0,28 y −0,40) | Deci, Koestner y Ryan (1999), *Psychological Bulletin* 125(6), 627–668. [PubMed](https://pubmed.ncbi.nlm.nih.gov/10589297/) | **Sin rachas, puntos, insignias ni rankings.** El avance muestra *habilidades practicadas*, que es información, no premio |
| Un hábito tarda en promedio 66 días (de 18 a 254) y fallar un día no rompe el proceso | Lally et al. (2010), *European Journal of Social Psychology* 40(6), 998–1009. [UCL](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit) | No hay rachas que castiguen un día perdido. «Continúa donde te quedaste» reduce la fricción de volver |
| El microaprendizaje muestra efectos positivos, pero la evidencia es heterogénea y la definición, difusa | Revisión sistemática en *Heliyon* (2024/2025). [PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11774797/) | La misión es una **puerta de entrada**: cada una enlaza su guía completa y un reto semanal. No se fragmenta el contenido profundo |
| Teoría de la carga cognitiva y principios multimedia: segmentación, señalización, eliminación de lo superfluo | Sweller (1988); Mayer, *Multimedia Learning* (3.ª ed., 2020). Referencias clásicas, no reconsultadas en esta sesión | Un paso visible a la vez (segmentación), etiquetas por paso (señalización) y divulgación progresiva de los detalles |
| Autodeterminación: autonomía, competencia y relación | Ryan y Deci (2000), *American Psychologist* 55(1). Referencia clásica, no reconsultada | Se elige la meta. No se exige terminar en orden. La conversación con una persona es opcional |

### Tendencias comerciales (no son evidencia científica)

Para revisar los patrones de producto se usó conocimiento previo; no se navegaron las plataformas durante esta sesión.

- **Duolingo:** sesiones cortas, una decisión por pantalla y retroalimentación inmediata. *Adoptado:* un paso por pantalla. *Rechazado:* rachas, vidas y ligas, por el punto anterior sobre motivación.
- **Brilliant:** aprender resolviendo antes de leer la teoría. *Adoptado:* la pregunta va antes de la idea.
- **Khan Academy:** dominio y avance por habilidades. *Adoptado:* «habilidades que practicaste» en lugar de puntuaciones.
- **Coursera y Google Skillshop:** catálogos con metadatos de decisión (duración, nivel, certificado). *Adoptado:* tarjeta mínima con certificado explícito.
- **Headspace:** tono calmado, sin presión. *Adoptado:* textos que no culpan («Equivocarte aquí es parte de aprender»).
- **Netflix** (solo descubrimiento): tarjetas visuales por intención. *Adoptado:* metas con fotografía y beneficio. *Rechazado:* reproducción automática y bucles de consumo.

### Verificación de cursos y certificados

El entorno no puede abrir los sitios de las instituciones (el proxy responde 403 o tiempo agotado; se comprobó con `curl` el 2026-12-02). En consecuencia:

- Se conservan la verificación de los cursos del **2026-11-23** (revisión externa aportada por el propietario) y sus enlaces.
- Las condiciones de **certificado** de los cuatro cursos quedan **«por verificar»**. Las búsquedas web del 2026-12-02 dieron solo evidencia indirecta: el título indexado de HubSpot dice «gratis con certificado»; las demás son fuentes secundarias. Esa evidencia se registró como nota **interna** (`certificate.pendingNote`) que no se publica. El contrato impide declarar un certificado confirmado sin detalle y fecha de la página oficial.
- Fuentes consultadas: [HubSpot Academy, curso en español](https://academy.hubspot.com/es/courses/digital-marketing) (solo título indexado), [preguntas frecuentes de Microsoft Learn](https://learn.microsoft.com/training/support/faq) (solo fragmento indexado), [ayuda de Skillshop](https://support.google.com/skillshop/answer/14744470?hl=en), y blogs sobre el costo de Meta Blueprint ([markampus](https://markampus.com/blog/meta-blueprint-certification-cost-2026/)). Los blogs no cuentan como verificación.

## 3. Decisiones de diseño

### Tres direcciones conceptuales

| Dirección | Fortalezas | Limitaciones |
| --- | --- | --- |
| A. Academia editorial contemporánea | Encaja con la identidad editorial y el rigor de CÍDIKS. Buena lectura y buen SEO | Sigue siendo lectura pasiva. No resuelve el arranque ni la continuidad |
| B. Microaprendizaje interactivo | Arranque en segundos, práctica de recuperación y retroalimentación (evidencia fuerte) | Riesgo de trivializar y de caer en gamificación manipuladora. Exige JavaScript |
| C. Centro de descubrimiento de habilidades y certificaciones | Responde a «¿qué me sirve?» y «¿da certificado?» | Depende de terceros. Hoy no hay certificados confirmados. Por sí sola es otra biblioteca |

**Criterios** (por orden de peso): (1) reducir el tiempo hasta la primera acción; (2) aprendizaje activo con evidencia; (3) honestidad sobre los datos; (4) peso ligero y tolerancia a la mala conexión; (5) coherencia con la identidad; (6) sin dependencias ni costos nuevos.

**Elección: combinación B + A + C.** Las misiones (B) son la puerta de entrada. Cada una desemboca en la guía editorial completa (A). El catálogo (C) es el siguiente paso, con certificados explícitos. La dirección B se usa sin gamificación y con HTML legible sin JavaScript, que neutraliza sus dos riesgos.

### Principios aplicados

1. **Intención antes que estructura:** las rutas se presentan como «Quiero empezar a vender» y el beneficio va antes del temario.
2. **Una cosa a la vez:** cada página es una ruta, una misión o el catálogo. La misión muestra un paso por pantalla.
3. **Decidir antes de leer la respuesta.**
4. **Divulgación progresiva:** pasos del reto, «Más detalles» de los cursos, público de la ruta y alcance en `<details>`.
5. **Honestidad visible:** «Certificado por verificar»; «CÍDIKS facilita, no certifica»; ejemplos etiquetados como hipotéticos.
6. **Privacidad por defecto:** avance y notas en `localStorage`, con un botón para borrarlos. Sin cuentas, sin analítica en `/comunidad/` y sin datos enviados.
7. **Robustez:** todo el contenido funciona sin JavaScript, con almacenamiento bloqueado o corrupto, y sin conexión en lo ya visitado.

### Sistema visual

- **Paleta institucional:** papel `#F4F1E8`, verde acción `#244C3B`, terracota `#994A33` y verde suave `#DCE5DA`. Acentos de la paleta Raíz: oro `#E6C18A` y azul sierra `#375889`.
- **Tipografía:** Space Grotesk (títulos, ya presente en la portada Raíz), Manrope (texto) e IBM Plex Mono (etiquetas). No se añadió ninguna fuente.
- **Imagen:** fotografías propias de Tabasco y Oaxaca (llanura, sierra y Monte Albán), en WebP de 480 px y carga diferida, con el crédito visible en las portadas de ruta. Se reutilizan sin generar imágenes nuevas.
- **Color con significado y siempre con texto:** verde para «La mejor opción», oro para «Ayuda, pero no basta» y terracota para «Con riesgo». En los certificados, cada estado tiene su color y su etiqueta (punto discontinuo para «por verificar»).
- **Microinteracciones:** elevación de tarjetas, pulsación de botones, la retroalimentación sube 6 px (sin opacidad, para no bajar el contraste) y barra de avance. Todo se desactiva con `prefers-reduced-motion`.
- **Lo que se evitó:** degradados (solo un círculo plano decorativo en el hero), insignias, estadísticas y animaciones de entrada.

## 4. Nueva arquitectura educativa

```
/comunidad/                      Inicio: propuesta de valor, CTA a la misión 01, «Continúa…»,
│                                metas (3), método, 2 cursos destacados, Mi avance, guías, alcance
├── empezar-a-vender/            Ruta: beneficio, nivel, misiones, reto semanal (plegado), cursos
├── organizar-mi-negocio/
├── mejorar-mi-presencia-digital/
├── misiones/<id>/  (×10)        Pregunta → Idea + ejemplo → Decisión → Aplica → Profundiza
├── cursos/                      Catálogo: filtros, guardar, certificado explícito, leyenda
└── sw.js                        Lectura sin conexión, solo con alcance /comunidad/
```

- **Datos separados de la presentación:** `comunidad.ts` (rutas), `comunidad-misiones.ts` (misiones), `comunidad-recursos.ts` (cursos y certificados). Cada módulo tiene un validador que hace fallar el build si algo no cumple.
- **Una misión por guía:** las diez guías tienen una misión, cada una en su ruta y en el orden de lectura. Las ideas y los ejemplos resumen la guía sin agregar datos; los escenarios de decisión son editoriales y así lo declara «Alcance y transparencia».
- **Metas «IA» y «Habilidades profesionales»:** no se crearon porque no hay contenido verificado suficiente. Una nota honesta dirige a la misión sobre automatización e IA y al curso de Microsoft Learn.
- **Progreso local (versión 1 del esquema `cidiks-aprende-v1`):** misiones completadas con elección y fecha, notas, cursos guardados y última página. El repaso espaciado se basa en la fecha de cada misión.

## 5. Implementación

- **HTML estático completo** para las 15 páginas, con canonical, Open Graph y JSON-LD (`CollectionPage`, `Course`, `LearningResource` con `timeRequired`, `BreadcrumbList`). Todas están en el sitemap (28 URL).
- **Un solo módulo propio** (`comunidad-app.ts`, unos 10 KB, unos 3,9 KB comprimidos), sin dependencias y compatible con la CSP vigente.
- **Peso medido en la primera visita a `/comunidad/`** (móvil, vite preview, comprimido): unos 209 KB en total, de los cuales 114 KB son las tres fotos de 480 px. Las páginas siguientes cargan 4–8 KB gracias a la caché.
- **Alto de página en móvil:** el inicio pasa de 16 270 px a 5 844 px; ruta, 3 473 px; catálogo, 3 527 px. La misión cabe en pantalla paso a paso.

## 6. Inventario de archivos

| Archivo | Cambio |
| --- | --- |
| `src/comunidad-misiones.ts` | **Nuevo.** Diez misiones, rutas de URL, numeración y validador |
| `src/comunidad-ui.tsx` | **Nuevo.** Portada, migas de pan, subnavegación, tarjeta de curso, sello de certificado y nota de alcance |
| `src/ComunidadPaginas.tsx` | **Nuevo.** Páginas de ruta, misión y catálogo |
| `src/comunidad-app.ts` | **Nuevo.** Paso a paso, retroalimentación, notas, avance, repaso, guardados, filtros y registro del service worker |
| `public/comunidad/sw.js` | **Nuevo.** Service worker con alcance `/comunidad/` |
| `src/ComunidadPage.tsx` | Reescrito como inicio de Aprende |
| `src/comunidad.css` | Reescrito (prefijo `ap-`, mobile-first) |
| `src/comunidad.ts` | Campos `intent`, `benefit`, `cover` e `icon`; `lastmod` |
| `src/comunidad-recursos.ts` | Campos `skill` y `certificate` con cuatro estados, validación, orden por certificado y `verifiedResources()` |
| `src/comunidad-entry.ts` | Ahora también carga el módulo |
| `vite.config.ts` | Genera las 15 páginas, JSON-LD y sitemap. El chunk de Comunidad ya no se descarta |
| `public/.htaccess` | `Cache-Control: no-cache` para `sw.js` (la CSP no cambia) |
| `tests/comunidad.spec.ts` | Reescrito: 19 pruebas × 2 proyectos |
| `tests/unit/comunidad-misiones.test.ts` | **Nuevo** |
| `tests/unit/comunidad-recursos.test.ts` | Muestra con los campos nuevos y pruebas de certificados |
| `scripts/check-evolution.ts` | Valida las 15 páginas (scripts, CSP y canonical) y aplica al catálogo las reglas de enlaces externos |
| `docs/aprende-v1/` | Este informe y las capturas |

No se tocaron `worker/`, `shared/`, `package*.json`, la home, `/conocimiento/` ni el asesor.

**Reversión:** `git revert` de los commits de esta rama, o restaurar `/comunidad/` desde `611e78b`. Para retirar solo el modo sin conexión de un sitio ya publicado, hay que sustituir `public/comunidad/sw.js` por uno que llame a `self.registration.unregister()`. Basta con borrar el archivo solo si nunca se publicó.

## 7. Resultados de pruebas (automatizadas; no hubo validación humana)

| Comando | Resultado |
| --- | --- |
| `npm run build` (`tsc` + Vite) | Correcto |
| `npm run check:release` | Correcto |
| `npm run check:evolution` | Correcto: 26 páginas editoriales |
| `npm run check:advisor` | Correcto |
| `npm run check:hybrid` | 81 de 81 |
| `npm run test:browser` (suite completa, móvil 390 px y escritorio 1440 px) | **118 de 118** |

Las pruebas nuevas de Comunidad cubren:

- La primera pantalla y su CTA.
- El HTML sin JavaScript.
- Cada ruta como página propia.
- Una misión completa: paso a paso, foco, retroalimentación, nota, terminar, persistencia y borrado.
- Las misiones sin JavaScript.
- El repaso espaciado.
- El almacenamiento corrupto.
- El catálogo: datos mínimos, orden por certificado, «Más detalles», enlaces seguros y notas internas que no se publican.
- Filtros y guardados.
- Las 15 páginas: un solo h1, canonical, enlaces internos con respuesta 200, sitemap, ni terceros ni errores de consola.
- La CSP real.
- axe WCAG 2.2 AA en las cuatro plantillas y en el estado de decisión.
- Ausencia de desbordes de 320 a 1440 px, objetivos táctiles de 44 px o más, uso solo con teclado, movimiento reducido y modo sin conexión.

*Nota del entorno:* Playwright 1.64 espera `chromium-1248` y aquí solo existe otra versión. Se usó una configuración local no versionada con `executablePath: /opt/pw-browsers/chromium`. En CI no hace falta.

## 8. Capturas comparativas

| Vista | Antes | Después |
| --- | --- | --- |
| Inicio, móvil | [antes/comunidad-390.png](antes/comunidad-390.png) | [despues/comunidad-390.png](despues/comunidad-390.png) |
| Inicio, escritorio | [antes/comunidad-1440.png](antes/comunidad-1440.png) | [despues/comunidad-1440.png](despues/comunidad-1440.png) |
| Ruta | (no existía) | [móvil](despues/comunidad-empezar-a-vender-390.png) · [escritorio](despues/comunidad-empezar-a-vender-1440.png) |
| Misión, decisión con retroalimentación | (no existía) | [móvil](despues/mision-decision-390.png) · [escritorio](despues/mision-decision-1440.png) |
| Catálogo | (dentro de la página única) | [móvil](despues/comunidad-cursos-390.png) · [escritorio](despues/comunidad-cursos-1440.png) |

## 9. Limitaciones y riesgos pendientes

1. **Certificados sin confirmar:** los cuatro están «por verificar». Hay que leer cada página oficial y registrar `certificate.detail` y `checkedOn`. La verificación de los cursos vence el **2027-02-21**.
2. **Contenido editorial nuevo sin revisión humana:** los escenarios y la retroalimentación de las diez misiones los redactó este trabajo a partir de las guías. Conviene que el propietario los revise antes de publicar.
3. **Service worker:** solo cubre `/comunidad/` (las guías de `/conocimiento/` no quedan disponibles sin conexión). Un service worker publicado persiste en los navegadores; la vía de retiro está documentada. Se probó en Chromium, no en Safari iOS.
4. **Progreso local:** se pierde al borrar datos del navegador o al cambiar de dispositivo. Esto es intencional (sin cuentas) y la nota de alcance lo dice.
5. **CSS global heredado:** las páginas editoriales cargan unos 126 KB sin comprimir de CSS de la home. Es preexistente y es una oportunidad de rendimiento.
6. **Encabezado del sitio:** en móvil se compactó solo en `/comunidad/`; el resto del sitio conserva el apilado previo.
7. **Lighthouse no se ejecutó:** se midió el peso con Resource Timing. Falta medir LCP e INP en un dispositivo real.
8. **Sin analítica** en `/comunidad/`, por decisión previa vigente. Para las métricas de la sección 11 hace falta decidir cómo medir, con consentimiento.

## 10. Cómo ejecutarlo y revisarlo

```sh
npm ci
npm run build
npm run preview        # http://127.0.0.1:4173/comunidad/
```

`npm run dev` no sirve las páginas estáticas. Para probar en un teléfono por Wi-Fi: `npm run preview -- --host 0.0.0.0`. Por HTTP con IP local, el service worker no se registra (requiere contexto seguro), pero el resto funciona.

**Recorrido sugerido:**

1. Abre `/comunidad/` en el teléfono y pulsa «Empieza tu primera misión».
2. Elige primero una opción incorrecta y después la mejor.
3. Escribe una nota y termina la misión.
4. Vuelve al inicio («Continúa donde te quedaste» y «Mi avance»).
5. Abre «Cursos», filtra y guarda uno.
6. Activa el modo avión y recarga la misión.

## 11. Propuesta de validación con personas reales

**Participantes:** de 5 a 8 por grupo, en dos grupos: universitarios (UABJO, ITO u otra institución de Oaxaca) y emprendedores o pequeños comercios. Se usará su propio teléfono y sus datos móviles. Es el piloto previsto en `PLAN_CIDIKS.md` §8.

**Protocolo** (25 min por persona, con la técnica de pensar en voz alta):

1. Abrir el enlace sin explicación previa: «¿Qué crees que puedes hacer aquí?».
2. Tarea libre: «Aprende algo útil para tu negocio».
3. Tarea dirigida: «Encuentra un curso gratuito y dime si da certificado».
4. Al día siguiente, un mensaje: «¿Volviste? ¿Por qué?» (voluntario).

**Métricas** (aún no hay resultados; no se inventan):

| Métrica | Cómo medirla |
| --- | --- |
| Tiempo hasta iniciar la primera actividad | Cronómetro desde que abre el enlace hasta el primer toque en una opción |
| Tasa de finalización de la primera unidad | Participantes que pulsan «Terminar misión» ÷ participantes |
| Comprensión | Dos preguntas de transferencia, con un escenario nuevo, al final y al día siguiente |
| Descubrimiento de cursos | Si encuentra el catálogo sin ayuda y qué tan correcta es su respuesta sobre el certificado |
| Intención voluntaria de regresar | Respuesta abierta y regreso real al día siguiente (autoinformado) |
| Utilidad percibida | Escala de 1 a 7 y «¿qué harás distinto en tu negocio?» |
| Facilidad de navegación | SEQ (Single Ease Question) por tarea y observación de dónde se atoran |

**Criterios para iterar:** si más de dos personas no entienden «Certificado por verificar», cambiar la redacción. Si el tiempo hasta la primera acción supera 60 s, revisar el hero. Si nadie abre la nota privada, evaluar si sobra.
