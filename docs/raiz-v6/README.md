# Portada comercial Raíz v6

## Revisión aprobada · paisaje en el rótulo

El paisaje de Oaxaca y Tabasco se representa con trazos vectoriales dentro de las letras de CÍDIKS. Las fotos de referencia siguen disponibles para Origen. En la portada, el botón de WhatsApp y los tres montos quedan antes de Paraíso Laguna y del proceso breve. El acceso a Comunidad se conserva entre las acciones del hero.

- «Ver precios» del hero lleva a `#precios-inicio`. En el cierre, «Ver servicios y precios» abre `#precios`, la vista completa de Servicios.
- El catálogo breve muestra los montos directamente. El desplegable conserva las inclusiones, las condiciones y los mensajes de WhatsApp por plan.
- La ficha oscura de Paraíso Laguna muestra el recorrido entre la web de experiencias y WhatsApp. Su enlace abre el caso existente. El rollo de proyectos conserva los casos aprobados.
- Origen atribuye el nombre al vocabulario ayapaneco de Antonio García de León, página 222. [Artículo publicado por el INAH](https://revistas.inah.gob.mx/index.php/anales/article/download/7285/8128#page=14).

**Capturas de la revisión aprobada.** [Escritorio, 1440 px](portada-aprobada-1440.png) · [Móvil, 390 px](portada-aprobada-390.png).

Las capturas y los detalles de la sección siguiente documentan la primera versión de Raíz v6.

## Primera versión

Rama local `feat/raiz-ventas-v6`, creada desde `main` en `43ee763`. El ZIP se descomprimió en `raiz-v6/` y esa carpeta se excluyó en `.git/info/exclude`.

## Qué cambió

| Archivos | Motivo |
| --- | --- |
| `src/RaizHome.tsx`, `src/RaizPhoto.tsx`, `src/raiz.css` | Portada comercial, fotos responsivas, planes, servicios, rollo de casos, proceso y cierre. Los tokens y estilos de Raíz se aplican dentro de la portada. |
| `src/App.tsx`, `src/KnowledgePage.tsx` | La vista de inicio activa y el HTML prerenderizado comparten la misma composición. |
| `src/HomeJourney.tsx` | La versión breve de `OriginSection` usa el texto y la foto de Raíz. La vista detallada de perfil conserva su contenido. |
| `src/content.ts` | Bloque `raiz` con textos, créditos y alternativas de imagen. Se reutilizan el catálogo de precios, los servicios, los proyectos aprobados y el proceso. |
| `src/fonts.css`, `src/site-styles.ts`, `package.json`, `package-lock.json` | Space Grotesk 500 y 700 con subset latino, servida localmente. |
| `public/brand/raiz/` | Sierra, Monte Albán y llanura, cada una en original y versión de 480 px. |
| `tests/home.spec.ts`, `tests/advisor.spec.ts`, `scripts/check-evolution.ts` | Pruebas de la nueva composición y del HTML prerenderizado. |
| `docs/raiz-v6/` | Reporte y cuatro capturas. |

## Decisiones

- La portada muestra las tres tarjetas en `#precios-inicio`. «Ver servicios y precios» conserva el destino solicitado `#precios`, que abre la vista de Servicios existente.
- Las tarjetas de precio se apilan en móvil y comparten una sola foto de Monte Albán. Las dos franjas de mampostería repiten un mosaico de 240 × 60 sin estirarlo.
- Paraíso Laguna y ALTITUD llevan a sus casos internos. Gubidxa y El Consejo enlazan sus URL aprobadas. JL Tours carece de URL en el catálogo y usa «Cotiza por WhatsApp».
- El recorrido conserva los eventos de los accesos a Comunidad y Servicios, y `methodology_view` ahora se dispara al ver el proceso. WhatsApp en el hero se registra como contacto. La demo salió del recorrido y el botón de chat salió del hero. Sus componentes y eventos siguen en el código. El asistente flotante sigue disponible.
- La afirmación sobre la palabra ayapaneca conserva el TODO de verificación de fuente antes de un despliegue.

## Pruebas ajustadas

- `tests/home.spec.ts` sustituye las expectativas sobre el hero anterior, el selector de cuatro accesos, la vista previa de rutas y el cierre por intención. Ahora comprueba el H1 único, el orden y destinos de las acciones, las tres tarjetas con montos y mensajes, los seis servicios, Aprende compacto, el desplazamiento del rollo con teclado y botones, el cierre comercial, axe y los objetivos táctiles. También verifica la portada y sus precios con JavaScript desactivado.
- `scripts/check-evolution.ts` comprueba el titular, el orden comercial, los seis enlaces de servicios y las seis variantes de fotos en el HTML estático. La cantidad de accesos a Comunidad refleja su presencia en el encabezado, el hero y Aprende.

- `tests/advisor.spec.ts` entra al diagnóstico desde el enlace «Diagnóstico» del encabezado. El cierre comercial reemplaza el antiguo acceso «Crear un brief con el Asesor CÍDIKS». Se conservan las comprobaciones del diagnóstico sin JavaScript y del recorrido editorial.

## Resultados

| Comando | Resultado |
| --- | --- |
| `npm run build` | Compilación de TypeScript y Vite aprobada. |
| `npm run check:release` | Contenido aprobado. |
| `npm run check:evolution` | HTML estático, rutas editoriales y semántica de analítica aprobados. |
| `npm run check:hybrid` | 73 de 73 pruebas aprobadas. |
| `npm run test:browser` | 102 de 102 pruebas aprobadas en Chromium, incluidas las de axe de 390 y 1440 px. Se usó una configuración temporal en el puerto 43294. |

## Capturas

| Ancho | Página completa | Hero |
| --- | --- | --- |
| 1440 px | [Portada](home-1440.png) | [Hero](hero-1440.png) |
| 390 px | [Portada](home-390.png) | [Hero](hero-390.png) |
