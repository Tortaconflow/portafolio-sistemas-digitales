# CÍDIKS Aprende · Recuperación de identidad Organic Aero

**Registro del 13 de diciembre de 2026.** Se recuperó una captura original del prototipo que permite identificar el mundo visual de Cidi y el encabezado «Las grandes ideas empiezan jugando». A partir de esa referencia se incorporó una ilustración nueva sobre la arquitectura de cuatro espacios de la integración del PR #20. Esta recuperación amplía la decisión inicial de conservar la experiencia editorial; no elimina sus antecedentes ni reinicia el desarrollo pedagógico.

## 1. Qué se recuperó exactamente

La fuente es una **captura original del 8 de diciembre de 2026**, aportada por el propietario y conservada en sus archivos privados, de **1003 × 748 píxeles**. Los identificadores y enlaces privados de acceso se conservan fuera del repositorio. Su SHA256 permite cotejar la referencia:

```text
a84b4d6714b6c8b6e6756a7a590aaeaaa69c510e97950ef038f26d472c6897bb
```

La barra del navegador muestra `127.0.0.1:4173`: documenta una vista local del prototipo, no un despliegue público comprobado. La captura aporta evidencia visual del titular, de Cidi como gotita turquesa con dos hojas verdes y de un entorno de agua, cielo, lago y vidrio.

**Todavía no se han recuperado el ZIP de Astra ni los archivos fuente del prototipo.** La imagen permite reconstruir su dirección artística, pero no equivale a disponer de sus componentes originales, sus interacciones o los activos separados que produjeron aquella pantalla.

## 2. Referencia cromática y reconstrucción

El inventario privado de activos del propietario en Notion, sección 7, registra la paleta Organic Aero. Se conserva como referencia cromática:

| Color | Código |
| --- | --- |
| Azul | `#1D8FE1` |
| Cian | `#48C6EF` |
| Verde | `#56AB2F` |
| Verde profundo | `#254C40` |
| Blanco frío | `#F4FAFD` |
| Arena | `#C6AF91` |
| Gris oscuro | `#1F2937` |

La ilustración incorporada se generó con la herramienta integrada de imágenes, usando la captura recuperada como referencia. Es una **reconstrucción nueva**, no un archivo original extraído de aquella captura o del ZIP pendiente. El activo final es [`public/aprende/cidi-aero-hero-v2.webp`](../../public/aprende/cidi-aero-hero-v2.webp), de **1672 × 941 píxeles** y **231402 bytes**. Su SHA256 es:

```text
b66dbd1d2a9579d816f992363c1cdb947f8f6cfc54f5b03a6370bce6aece6975
```

### Resumen del encargo visual

Reconstruir un mundo Organic Aero luminoso, con Cidi como gotita de agua turquesa y dos hojas verdes, junto a un lago, cielo abierto, colinas y un taller de cristal. Dar espacio al contenido de bienvenida y mantener la identidad reconocible de la captura. Los textos, botones y destinos deben construirse como HTML utilizable, separados de la ilustración. Este párrafo resume el encargo; no es una transcripción literal del prompt de generación.

## 3. Cómo se integra con lo construido

El componente [`AprendeAeroHero.tsx`](../../src/AprendeAeroHero.tsx) presenta el titular en HTML y ofrece accesos reales a **Empezar desde cero**, **Academia IA** y **Mi espacio**. La bienvenida de Cidi es un elemento de identidad; no promete conversación con un agente, respuestas en tiempo real ni funciones que todavía no existen.

El encabezado compacto conserva cinco destinos institucionales: Comunidad, Conocimiento, Diagnóstico, Proyectos y el acceso de contacto «Quiero un diagnóstico». El menú se cierra con Escape y devuelve el foco a su botón. La arquitectura mantiene **Explorar, Laboratorios, Academia IA y Mi espacio**, con los juegos, el cuaderno, la recuperación de datos históricos y los respaldos integrados en el PR #20.

El hero editorial anterior, [`hero-editorial.jpg`](../../public/aprende/hero-editorial.jpg), permanece como antecedente conservado. También se mantienen los activos de la plaza y `RaizLandscape`; recuperar Cidi no requiere borrar esas capas de la historia del producto. La portada general RAÍZ y la bienvenida de Aprende cumplen funciones distintas dentro del mismo sitio.

## 4. Límite de esta entrega y continuidad

Esta documentación registra la incorporación visual en la rama de trabajo del PR #20. El build y el control de release se ejecutaron correctamente; se inspeccionaron en navegador el hero, los enlaces al juego y la continuidad de la práctica de IA. **El CI y el despliegue se consultan por commit en el PR #20 y en la versión guardada de la vista privada.** No reutilizar resultados de una versión anterior como validación de cambios posteriores. La publicación en el dominio de producción requiere una decisión distinta de actualizar la vista privada existente.

La evolución pedagógica continúa sobre las prácticas existentes: decidir, entender una consecuencia, probar otra estrategia y guardar un producto propio. El mundo visual acompaña esas acciones sin inventar monedas, actividad social o resultados comerciales. Las fuentes, los límites de recuperación y los activos conservados quedan inventariados en [`RECUPERACION.json`](./RECUPERACION.json); el marco pedagógico continúa en [`INTEGRACION-Y-PEDAGOGIA.md`](./INTEGRACION-Y-PEDAGOGIA.md).

## 5. Prompt de generación conservado

Herramienta integrada `imagegen`, con la captura como `referenced_image_paths` y fondo opaco. Se optimizó el resultado a WebP (calidad 88) sin recortar ni cambiar dimensiones.

```text
Use case: stylized-concept.
Asset type: high quality wide 16:9 website hero background, preferably 2048 x 1152 pixels.

Input image 1 is a REFERENCE ONLY: a screenshot of the user's original CÍDIKS website. Create a NEW clean artwork faithfully reconstructing only the illustrated blue world and its Cidi character from that screenshot. This is not a screenshot, website mockup, browser window, poster, or collage.

Scene: luminous daytime Frutiger Aero / Organic Aero landscape. Crystal-clear turquoise lake in the foreground, bright soft-blue sky and natural white clouds, fresh green rolling shore and trees on the right, a softly curved transparent glass pavilion in the distance at the right, a large elegant transparent arch of flowing water/glass overhead on the right. A few delicate translucent soap bubbles. Beautiful natural sunlight, clear water reflections, iridescent highlights, inviting optimistic atmosphere.

Character identity: preserve Cidi's distinctive appearance from the reference: a round transparent turquoise water-drop creature, plump pearlike watery body, two glossy black oval eyes with small white highlights, a small happy open smile, tiny rounded watery arms and little feet, exactly two fresh green leaves on a short sprout atop its head. Cidi is friendly and facing the viewer, waving gently. Preserve its cute simple silhouette and glossy watery material, do not turn it into a robot, human, slime monster, frog, or unrelated mascot.

Composition: landscape 16:9. Keep the entire Cidi figure including both leaves and feet fully visible in the right third, centered around 77% of image width and 58% of image height, approximately 28–30% of the total image width. Leave breathing room around the figure. Left 55% must be a calm, pale airy expanse of water and sky with very low detail and soft highlights for separate HTML typography. Place the most vivid greens, pavilion, large bubbles, and water arch in the right half. No intrusive foreground object on the left.

Palette: atmospheric sky blue #1D8FE1, living water turquoise #48C6EF, botanical green #56AB2F, pearl white #F4FAFD. Faithful to the original reference's bright blue/green combination, polished dimensional illustration.

Absolutely no text, letters, words, logo, watermark, cards, panels, buttons, navigation, browser chrome, interfaces, coins, counters, or borders. No dark/night palette, no beige studio, no excessive neon, no cropped character. Opaque full background.
```
