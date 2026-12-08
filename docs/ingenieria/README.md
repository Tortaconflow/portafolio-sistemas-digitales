# Ingeniería aplicada de CÍDIKS

## Diagnóstico inicial

Auditoría del 6 de diciembre de 2026 sobre `Tortaconflow/portafolio-sistemas-digitales`, commit base `3ed3bcdc2dd39a4f47768e822fa8cd8745e56d6f`. La instalación con el lockfile y la compilación de la base funcionaron antes de editar.

La portada Raíz, el índice de proyectos y los estudios de Paraíso Laguna y ALTITUD comparten React, TypeScript, Vite, fuentes locales y navegación por fragmentos. App coordina el historial, los títulos y las vistas. Los casos extensos usan importación diferida. El asesor y Comunidad tienen entradas propias. La galería existente está orientada a fotografías y entregables. Para estos seis casos se necesitaba mostrar procesos, estados y el alcance de la evidencia.

## Propuesta e implementación

La portada y el índice de proyectos enlazan a `/#ingenieria`. La nueva vista conserva el encabezado, la navegación, los colores y la tipografía del sitio. Un índice lateral en escritorio se convierte en un selector nativo en móviles. Cada ficha empieza con el problema, presenta un esquema de tres etapas y permite leer el diagnóstico, la intervención, la evolución, el resultado, los límites y la procedencia. El visitante elige cada etapa. No hay reproducción automática.

Se evaluaron Three.js y React Three Fiber para representar geometría real y CSS 3D para una vista por capas. Ningún caso aportó CAD ni medidas físicas que justificaran modelar su interior. Se eligió SVG para dibujar las capas lógicas, la cadena de audio, los puntos de la red, las mediciones de copia y la secuencia de instalación. El gráfico de infraestructura usa una escala lineal común en milisegundos. Las demás figuras son ilustraciones conceptuales.

| Archivo | Responsabilidad |
| --- | --- |
| src/App.tsx | Ruta, título, regreso al índice y carga diferida |
| src/RaizHome.tsx | Acceso desde los proyectos de Inicio |
| src/engineering-records.ts | Textos, estados, fuentes y etapas de cada ficha |
| src/EngineeringLab.tsx | Selección del caso, dibujos y controles de etapa |
| src/engineering-lab.css | Composición responsive, foco visible y movimiento reducido |
| tests/engineering.spec.ts | Recorrido desde Inicio y Proyectos, teclado, seis casos, etapas, axe, carga y ancho de 320 px |

## Trazabilidad editorial

Los enlaces siguientes conducen al material de trabajo y pueden requerir acceso a Notion. Las fichas públicas identifican cada fuente por título. Se omitieron identificadores de red, direcciones internas y detalles personales ajenos a los casos.

| Caso | Base para el relato | Alcance pendiente |
| --- | --- | --- |
| Escudo Táctil | Resumen recuperado de la conversación del handoff MatePad del 6 de diciembre. Describe telemetría, servicio de accesibilidad y versiones 3 y 4. | Incorporar handoff íntegro, capturas autorizadas y protocolo comparativo para v4. |
| Pulso Audio PC | [Rescate acústico y Bass Studio](https://app.notion.com/p/42e2323028778151944ffa3ed814c55b). | Vincular código y añadir medición acústica reproducible. |
| Pulso Audio MatePad | Mismo resumen del handoff MatePad. Registra Kotlin, ocho perfiles, YouTube Music y APK v1.0. | Revisar APK, código y compatibilidad con otras fuentes de audio. |
| SalonNet | [Handoff SalonNet](https://app.notion.com/p/42e23230287781008eecd1cfa30cee65) y [síntesis transversal](https://app.notion.com/p/42e23230287781129080ecd40d25ad89). La síntesis aclara el carácter hipotético de la causa DHCP. | Corroborar causa con registros del administrador y realizar seguimiento de estabilidad. |
| Infraestructura PC | [Registro hardware y BIOS](https://app.notion.com/p/41a23230287781bfa1d5e8c82dbb1cbc). Las tres barras transcriben una única secuencia registrada. | Repetir la prueba con carga y condiciones controladas. |
| LG webOS | [Base de conocimiento](https://app.notion.com/p/41023230287781069acae01fc4d59c29) y resumen recuperado de la instalación del .ipk. | Adjuntar evidencia primaria de instalación, reproducción y navegación con mando. |

Reily aportó los problemas de uso, su contexto y los resultados reportados. Las bitácoras documentan trabajo asistido por IA. Codex preparó esta integración, los esquemas y las verificaciones del portafolio. Las pruebas web ejercitan la presentación interactiva. Las aplicaciones, los dispositivos físicos y los diagnósticos originales requieren sus propias pruebas.

## Continuidad

Desde esta rama, ejecutar `npm ci`, `npm run build` y `npm run preview`. Abrir la dirección local indicada por Vite y añadir `/#ingenieria`. Para repetir las verificaciones, ejecutar los cuatro scripts `check:release`, `check:evolution`, `check:advisor` y `check:hybrid`, instalar Chromium con `npx playwright install chromium` y ejecutar `npm run test:browser`.

El siguiente cambio editorial prioritario es cotejar las dos fichas MatePad con el handoff íntegro y adjuntar evidencia primaria autorizada. Para incorporar nuevas pruebas, actualizar el campo correspondiente en el registro y conservar las condiciones, versión y procedencia. La rama permite revisar y decidir por separado cuándo publicar.

## Verificación del incremento

- Compilación de producción y comprobación TypeScript correctas. El lockfile de la aplicación se conserva.
- Pasaron las verificaciones de release, evolución y asesor. La suite unitaria contabilizó 73 pruebas aprobadas.
- En Chromium se recorrieron los seis casos y sus dieciocho etapas con controles de teclado. Axe no devolvió infracciones en el alcance de la nueva sección para las configuraciones móvil y escritorio ensayadas. El resultado automático tiene el alcance de esos estados y ese navegador.
- Se verificaron los anchos 320, 390, 768 y 1440 px. El ancho total del documento coincidió con el viewport. En la prueba aislada de recursos de primera parte no se observaron respuestas HTTP de error ni excepciones de página. El detalle está en recursos.json.
- Vite informó 5.49 kB de JavaScript y 1.66 kB de CSS con gzip para los dos archivos diferidos de ingeniería. Se comprobó que la portada no solicitara el módulo antes de abrir el archivo. Estos tamaños excluyen React, los estilos compartidos y otros recursos del sitio.
- Entorno de revisión: Node 24.22.3 y Chromium 158 headless en Linux. Se usó un binario de Chromium alternativo porque la descarga de la revisión propia de Playwright respondió HTTP 403. Las dimensiones móviles se emularon. Quedan por verificar Safari/iOS, la tablet física y métricas de usuarios reales.
- Las capturas escritorio.png y movil.png corresponden al acceso directo. Las capturas esquema-escritorio.png y esquema-movil.png muestran la etapa Registro de Escudo Táctil.

## Revisión visual 2

La comparación con las capturas de la primera versión mostró que el título y la descripción desplazaban el esquema hacia abajo. En escritorio ahora comparten una cabecera en dos columnas. Cada caso reúne el problema, el dibujo y el control de etapa en una sola superficie. El índice persistente usa símbolos y nombres. En móvil se conserva el selector nativo. Escudo muestra sus capas en perspectiva, PC usa un osciloscopio esquemático y MatePad presenta los controles de audio en una tablet ilustrativa. Las formas de onda, posiciones de controles y pantalla de webOS son esquemas explicativos.
