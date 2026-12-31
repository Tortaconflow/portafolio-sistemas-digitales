# Portafolio · Reily Jesus Castro Vicuña

Web en español de México, con React, TypeScript y Vite. Sitio estático sin CMS ni credenciales en el navegador; el chat con IA usa un Worker de Cloudflare (`worker/`). Código en `Tortaconflow/portafolio-sistemas-digitales`, **público temporalmente por indicación del propietario**. El dominio final es `https://reilycastro.com`; el sitio publicado y su TLS se verificaron el 29 de septiembre de 2026.

## Navegación del portafolio

La home presenta problema, método, soluciones, demo ilustrativa, casos, educación, origen y contacto. La interfaz ofrece vistas compactas por hash: `#inicio`, `#casos`, `#paraiso-laguna`, `#altitud`, `#servicios`, `#proceso`, `#precios`, `#sobre-mi`, `#diagnostico` y `#contacto`. El índice abre Paraíso Laguna como caso de estudio y ALTITUD como caso conceptual editorial. Los demás proyectos se consultan en diálogos. Al usar hashes, el sitio estático no necesita reglas de fallback de servidor. Los enlaces directos y los botones atrás/adelante del navegador conservan la vista.

El área `/conocimiento/` y sus diez guías se generan como HTML en el build, con canonical, metadatos y datos estructurados propios. Funcionan sin React en el navegador; un módulo pequeño reutiliza la analítica existente. La home incluye contenido HTML previo a JavaScript. No hay CMS ni nuevas suscripciones.

Documentación de esta evolución: [auditoría y decisiones](docs/cidiks-evolution.md), [medición y backlog](docs/cidiks-learning.md), [verificación](docs/cidiks-validation.md).

## Uso local

Requiere Node.js 22.19 o posterior compatible y npm.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

`dist/` contiene el build estático genérico (compatible con Hostinger, Cloudflare Pages, Netlify, GitHub Pages o cualquier servidor HTTP estático). `vite preview` sirve únicamente para revisar localmente, no es un servidor de producción.

## CÍDIKS Origins V45 (`/origins/`)

La experiencia interactiva **CÍDIKS Origins V45** se compila en `dist/origins/` (`src/origins/`) con rutas relativas (`../assets/`, `./`) para funcionar tanto en la raíz del dominio (`https://reilycastro.com/origins/`) como bajo un subdirectorio estático:

- **Escenas 3D unificadas (`three@0.188.0`)**: la Aldea (`src/origins/aldea.ts`) y el Templo 3D (`src/origins/temple45.ts`, cargado bajo demanda) comparten una única instancia de `three` en el bundle.
- **V45 PBR Temple Material Pack (`public/origins/textures/` y `public/origins/showcase/`)**:
  - Texturas WebP `1024²` primarias (`v45_albedo_1024.webp`, `v45_normal_1024.webp`, `v45_roughness_1024.webp`, `v45_ao_1024.webp`).
  - Respaldo ligero/portátil `512²` WebP (`v45_*_512.webp`) seleccionado automáticamente en dispositivos o viewports compactos, ante error de carga de canal o con `?tex=512` (y `?tex=1024` para forzar alta resolución).
  - Panel de exhibición v2 dentro del diálogo del Templo (`cidiks_v45_pbr_showcase_v2.png`, `cidiks_v45_pbr_ocaso_v2.jpg` y `metrics_v45_pbr.json`).
- **Portafolio `archive33` y limpieza de memoria**: `public/origins/archive33.json` y `public/origins/origins-data.json` se cargan bajo demanda; al cerrar el modal o llamar `window.releasePortfolio()`, se cancela cualquier descarga activa y se limpia `iframe.srcdoc` reemplazando los nodos `<iframe>` para liberar memoria sin retener documentos desconectados.
- **CSP en Apache (`public/.htaccess`)**: conserva intacta la política estricta para las páginas principales e incluye un bloque condicional `<If "%{REQUEST_URI} =~ m#^/origins/#">` para autorizar `iframe.srcdoc` (`frame-src 'self' data: blob:`, `script-src`/`style-src 'self' 'unsafe-inline'`, `media-src 'self' data: blob:`).

## Editar el contenido

El recorrido vive en `src/HomeHero.tsx` y `src/HomeJourney.tsx`; el contacto en `src/Contact.tsx`, los registros de casos en `src/CaseEvidence.tsx`, y las guías en `src/education.ts` y `src/KnowledgePage.tsx`. La vista previa de Comunidad en la home (`src/home-community.ts`) se comprueba en `check:evolution` contra las guías, rutas y recursos completos. Los datos generales están en `src/content.ts`: identidad, textos, precios, proyectos, estados, imágenes y enlaces. Los casos editoriales están en `src/ParaisoCaseStudy.tsx` y `src/AltitudCaseStudy.tsx`. Los metadatos del dominio se generan durante el build, para que los lean los buscadores y las vistas previas sin ejecutar JavaScript.

- `owner`: nombre público y nombre corto.
- `links`: correo, Messenger, WhatsApp opcional, dominio y redes. Usa URLs HTTPS completas. Los marcadores no generan enlaces rotos.
- `projects`: fichas de los casos, estado, componentes, URL pública opcional, captura y texto alternativo.
- `pricing`: los tres planes; la cotización a medida aparece por separado.
- `release.approved`: cambia a `true` después de validar contenido, estados y permisos.

El pie de página enlaza al perfil público `Tortaconflow` en GitHub. LinkedIn se omite hasta contar con una URL de perfil verificada.

## Capturas auténticas

Paraíso Laguna incluye 16 piezas maestras del caso. ALTITUD usa siete originales aportados para este proyecto conceptual, conservados en JPEG y acompañados por derivados WebP responsivos con respaldo JPEG. Los demás casos mantienen fichas tipográficas explícitamente marcadas como pendientes, sin simular interfaces ni resultados. El diagrama del hero explica el flujo comercial y tampoco se presenta como captura de un proyecto.

Guarda imágenes autorizadas, preferentemente WebP o AVIF, en `public/projects/`. Se recomienda 1200 × 750 px y menos de 200 KB cuando sea posible, preservando la legibilidad. Configura `image: '/projects/nombre.webp'` e `imageAlt` descriptivo. La galería usa carga diferida y dimensiones reservadas. Cuando los tres primeros casos tengan imágenes configuradas, el hero mostrará automáticamente su composición de capturas reales en lugar del diagrama.

## Contacto y privacidad

El formulario requiere nombre, negocio y problema, ofrece contexto adicional opcional y valida los campos, prepara un texto, permite revisarlo y copiarlo, y abre un `mailto:` con asunto y cuerpo codificados. El usuario debe completar el envío en su aplicación de correo. Messenger abre la URL configurada; se copia y pega el mensaje manualmente porque no todos los enlaces de Messenger aceptan texto precargado. No hay envíos automáticos ni base de datos. Los datos se mantienen en memoria hasta recargar o cerrar la página.

WhatsApp tiene una URL configurada en `src/content.ts`; su recepción real debe probarse con el propietario. La home y las guías usan Google Analytics; `/comunidad/`, `/asesor-ia/` y `/privacidad/` no. El aviso vive en `src/PrivacyPage.tsx`: actualízalo si cambian la analítica, el chat o el formulario.

## Antes del lanzamiento

Consulta `PENDIENTES.md` y ejecuta:

```sh
npm run build
npm run check:release
npm run check:evolution
npm run check:advisor
npm run check:hybrid
npm run check:origins
npm run test:browser
```

- `check:release`, `check:evolution`, `check:advisor` y `check:hybrid` validan metadatos, enlaces, privacidad de analítica, `.htaccess` y pruebas unitarias.
- `check:origins` verifica los hashes SHA-256 de las 8 texturas WebP (`1024²` y `512²`), los activos de exhibición v2, `archive33.json`, `origins-data.json` y la portabilidad de rutas relativas en `dist/origins/`.
- `test:browser` ejecuta la suite Playwright completa (incluyendo WebGL PBR, fallback `512²`, CSP y liberación de memoria de `releasePortfolio()` en `tests/origins.spec.ts`).

Este control comprueba los campos que implementan los scripts en `scripts/` y `tests/`; pasó con el dominio final y los datos configurados. No sustituye la verificación externa de permisos, enlaces ni recepción de canales de contacto. `content.seo.allowIndexing` está activo para el dominio final; el build emite `index, follow`, `robots.txt` permite rastreo y se genera `sitemap.xml` con el dominio, las rutas editoriales y `/origins/`. La versión publicada se verificó contra los hashes del build el 29 de septiembre de 2026. La indexación efectiva en buscadores requiere seguimiento por separado.

## Publicación en Hostinger

**Flujo vigente:** un push a `main` ejecuta el workflow completo. Solo si todo pasa, el job `publicar` avanza la rama `produccion`, que es la que Hostinger compila. No subas cambios directamente a `produccion`. Lo que sigue es el registro de etapas anteriores.

La compilación de GitHub Actions de `2f0a07e` terminó correctamente. Después del push a `origin/main`, `https://reilycastro.com` sirvió los mismos hashes CSS/JS, canonical, `robots.txt` y sitemap del build; la ruta `/#altitud` y sus imágenes se verificaron en producción. El workflow de GitHub Actions compila y crea el artefacto; Hostinger sirve la versión estática.

El dominio se conecta en Hostinger y su DNS; la existencia de una rama de GitHub por sí sola no asigna un dominio. Hay dos rutas posibles según el plan y el tipo de sitio configurado:

### Integración que compila Vite desde GitHub

Si el panel ofrece importación de aplicaciones desde GitHub y compilación:

1. Conecta el repositorio privado y autoriza a Hostinger el acceso a ese repositorio.
2. Elige la rama `main`, directorio raíz `/`, Node.js 22 compatible, instalación `npm ci`, compilación `npm run build` y salida `dist` si esos campos están disponibles.
3. Comprueba que el tipo de despliegue sirva la salida estática. No uses `npm run dev` ni `vite preview` como servidor público.
4. Asigna el dominio real, configura el DNS indicado por Hostinger y comprueba HTTPS.

### Hosting web con Git o Administrador de archivos

La herramienta Git clásica puede clonar archivos sin compilar TypeScript. En ese caso necesita los **archivos compilados**, no `src/`.

- Si usas despliegue Git sin compilador, usa una rama `hostinger` que contenga únicamente el contenido de `dist/` en su raíz. El paquete de esta entrega incluye también un ZIP con esos archivos. No publiques `node_modules`, `.git`, el código fuente ni credenciales en `public_html`.
- Para subida manual: abre el Administrador de archivos del dominio, respalda cualquier sitio existente y extrae el contenido del ZIP de producción en `public_html`. `index.html` debe quedar directamente dentro de `public_html`, junto con `assets`, `.htaccess`, el favicon y los metadatos.
- Configura el dominio y HTTPS desde el panel. Comprueba navegación, correo y el sitio en un teléfono real.

No hay rutas de servidor ni navegación que requiera reglas SPA: las secciones usan anclas y los casos, diálogos accesibles. No cambies archivos de otro sitio existente sin revisar el destino.

Referencias: [despliegue estático de Vite](https://vite.dev/guide/static-deploy.html), [Administrador de archivos de Hostinger](https://www.hostinger.com/support/4548688-basic-actions-in-the-file-manager-in-hostinger/).

## Commits y respaldo

`main` conserva el código fuente y cada mejora debe tener un commit. `.github/workflows/build.yml` compila cada push a `main` y adjunta `hostinger-dist` como artefacto temporal; el historial de Git es el respaldo duradero del código.

```sh
git status
git add src public README.md
git commit -m "Describe la mejora concreta"
git push origin main
```

Comprueba el diff antes del commit. `git commit` conserva una versión local; `git push` la respalda en GitHub. No hay un servicio permanente guardando cambios sin ejecutar esos pasos.

Para el despliegue Git clásico, después de compilar puedes crear una carpeta temporal independiente, inicializar un repositorio en la rama `hostinger` y copiar **solo** el contenido de `dist`. Si la rama remota ya existe, clónala y actualiza sus archivos conservando el historial; no uses push forzado. Haz un commit de despliegue y súbelo. Conserva la versión anterior para volver atrás con un nuevo commit si hace falta.

## Portafolio técnico público

El propietario autorizó mantener este repositorio público temporalmente. Si posteriormente se vuelve privado, se pueden mostrar proyectos seleccionados mediante repositorios públicos separados con código propio autorizado, documentación y datos de demostración. Revisa también el historial antes de publicar. La web pública necesariamente entrega HTML, CSS y JavaScript compilados al navegador; un repositorio privado protege el acceso al código fuente y al historial en GitHub, no hace secreto el JavaScript servido al visitante.

## Verificación

`VERIFICACION.md` registra la revisión de 390 × 844, 768 × 1024 y 1440 × 900, el formulario, precios y diálogos. Las capturas de esta web son evidencias de su diseño; no son capturas de los proyectos descritos en el portafolio.
