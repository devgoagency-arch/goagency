---
name: go-presentaciones
description: Genera presentaciones (propuestas, credenciales, informes, casos) de Go Estrategia Creativa / GO Agency con estructura fija: portada y cierre siempre iguales con identidad GO, pie de página fijo de GO, y láminas de contenido en la marca del cliente (existente o propuesta). Úsala cuando Néstor pida una presentación, propuesta, deck, láminas o slides para un cliente o proyecto de GO Agency.
---

# Presentaciones GO Agency

Estructura de toda presentación. Las tres partes fijas se repiten igual siempre; lo único que
cambia es el texto variable y la marca del cliente en el contenido.

| Parte | Marca | Qué cambia |
|---|---|---|
| Portada | GO (fija) | Propósito, título, subtítulo, fecha |
| Láminas de contenido | Cliente (existente o propuesta) | Todo |
| Cierre | GO (fija) | Nada, salvo una frase final opcional |
| Pie de página (todas las láminas) | GO (fija) | Solo el número de lámina |

Origen de este diseño: una propuesta real de GO Agency (nov 2026), usada solo como referencia de
estructura. **Nunca copiar de ahí datos del cliente, precios ni condiciones.**

## Ubicación y fuentes de marca

- Esta es una skill de proyecto: vive en `.claude/skills/go-presentaciones/` del repo `goagency`
  (la web de la agencia) y se activa al abrir la sesión en esa carpeta.
- Assets de marca del repo, para usar antes que cualquier copia: `public/logo.svg` (icono
  cuadrado 600x600), `public/fonts/Midnight.woff2` (fuente propia, sin confirmar si es de marca),
  `public/images/` y los colores y fuentes definidos en `src/` (ej. `src/components/global/Footer.astro`).
- El logo horizontal está en `assets/` (versión blanca y a color), sacado del sitio publicado.
- Este repo tiene remoto en GitHub y un `.env` (ignorado por git). No guardar aquí datos de
  clientes, precios ni credenciales: lo que se commitee queda en el historial.

## Identidad GO (tomada de goestrategiacreativa.com)

- **Fondo oscuro:** `#18181b` (zinc-900). Alternos: `#272521`, negro.
- **Acento principal (menta):** `#45ccaa`. Variantes: `#2ea888`, `#3ab899`.
- **Naranja de marca:** `#e25432` (también en el logo).
- **Texto:** blanco sobre fondo oscuro; gris `#a1a1aa` para texto secundario.
- **Tipografía:** Montserrat (títulos y cuerpo). JetBrains Mono para etiquetas técnicas. Hay una
  fuente propia "Midnight" en la web, sin confirmar si es marca: no usarla sin confirmar.
- **Logo:** `assets/logo-go-agency-blanco.svg` sobre fondos oscuros, `assets/logo-go-agency-color.svg`
  sobre fondos claros. No recolorear, deformar ni añadir sombras.
- **Tono:** directo, seguro, consultivo. Frases cortas y afirmativas. Idea central de marca:
  "We diagnose first. Then we build." (primero diagnosticamos, después construimos). La IA se
  menciona como herramienta, no como promesa principal.
- **Idioma:** español por defecto, aunque la web esté en inglés. Preguntar si se pide en inglés.

## Pie de página (todas las láminas, portada y cierre incluidos)

Barra baja de ancho completo, casi negra.
- Izquierda: texto "Presentado por" + logo GO Agency en versión blanca.
- Derecha: `goestrategiacreativa.com` en menta `#45ccaa`, en negrita.
- En láminas de contenido, a la derecha de la URL, el número: `NN / total` (ej. `04 / 16`).

## Portada (GO, fija)

Mismo diseño siempre, en identidad GO (fondo oscuro, acento menta, Montserrat).
- **Etiqueta/propósito** en cápsula: tipo de documento en mayúsculas
  (ej. "PROPUESTA DE ACOMPAÑAMIENTO MENSUAL", "CREDENCIALES", "INFORME DE RESULTADOS").
- **Título** grande: cliente o tema, con "+ GO Agency" cuando es una propuesta de trabajo conjunto.
- **Subtítulo:** servicio o alcance en una línea.
- **Fecha** en texto largo: "20 de noviembre de 2026".
- Logo del cliente: opcional y pequeño, nunca protagonista. La portada es de GO.

## Láminas de contenido (marca del cliente)

La parte superior de cada lámina cuenta lo que se presenta y usa la marca del cliente:
1. **Si el cliente tiene marca:** usar sus colores, tipografías y logo. Buscar su manual o su web
   (como se hizo con la skill de Winston & Harry). Si falta información, pedirla.
2. **Si no tiene marca definida:** proponer una paleta y tipografía coherentes con su producto y
   decirlo explícitamente en la entrega ("marca propuesta, a validar").
3. El pie de página GO se mantiene igual, ocupe lo que ocupe el diseño del cliente.

Patrón de lámina (de la referencia):
- **Etiqueta de sección:** `NN · SECCIÓN` en mayúsculas (ej. "02 · ALCANCE DEL SERVICIO").
- **Titular en forma de afirmación**, no de rótulo: "Cada equipo, en lo que mejor hace", no "Reparto".
- **Cuerpo:** tarjetas numeradas, listas cortas con viñetas o cifras grandes (stat callouts).
  Máximo ~6 bloques por lámina.
- **Orden típico de una propuesta:** objetivo, alcance, diagnóstico y transición, cumplimiento
  si aplica, indicadores, plan de trabajo, entregables, inversión, condiciones, opcionales.
  Adaptar a cada caso; no forzar secciones que no apliquen.

## Cierre (GO, fijo)

Mismo diseño siempre, identidad GO, con información de nosotros:
- Logo GO Agency centrado.
- **Frase de cierre.** Opcional: una línea sobre el cliente o el propósito de la presentación.
- Línea separadora corta en menta.
- **GO Agency**, "Estrategia, creatividad y tecnología".
- **Go Marketing y Eventos S.A.S. · www.goestrategiacreativa.com**
- Contacto: hello@goestrategiacreativa.com · WhatsApp +57 316 451 5556 ·
  linkedin.com/company/go-estrategia-creativa (de la web; confirmar antes de usar).

## Reglas

- Portada, cierre y pie son idénticos entre presentaciones. No rediseñarlos "para esta ocasión".
- No publicar ni compartir la presentación de un cliente sin que Néstor lo pida.
- No inventar cifras, casos ni resultados. Los casos reales de GO vienen de la web
  (Boston Scientific Colombia, Aris Mining, Optimus Bikes, Fiore Foods Canada, Yo Puedo Ser,
  Frontera Energy, Häagen-Dazs) y se citan solo con su resultado publicado.
- Precios, fees y condiciones los da Néstor en cada caso; nunca reutilizar los de otro cliente.

## Cómo se genera (formato: Google Slides)

Decidido por Néstor: la salida es Google Slides.
- Cargar antes la skill `anthropic-skills:google-workspace` (y su `references/slides.md`) y la skill `pptx`.
- Plantilla lista: `plantilla/plantilla-go.pptx` (portada, 2 láminas de contenido de ejemplo y
  cierre, con el pie GO). Generador: `scripts/build-plantilla.cjs` (pptxgenjs; en Windows hay que
  instalarlo aparte, p. ej. `npm install pptxgenjs sharp` en una carpeta temporal y correr con
  `NODE_PATH` apuntando a ella; es `.cjs` porque el repo usa módulos ES).
- Ruta para cada presentación nueva: copiar la lógica del generador (mismos layouts GO_PORTADA,
  GO_CONTENIDO y GO_CIERRE), cambiar solo textos y la marca del cliente en las láminas de contenido,
  y generar el `.pptx`.
- Subida a Google Slides: **hecha a mano por Néstor** (arrastrar el `.pptx` a Drive, abrirlo con
  Presentaciones de Google y usar Archivo > Guardar como Presentaciones de Google). Intentado sin
  éxito desde Claude: Drive `create_file` exige mandar el archivo entero en base64 dentro de la
  llamada (inviable con ~200 KB), y el navegador no puede usar el selector de archivos de Drive
  (el arrastre simulado no inicia la subida). Si hay una conexión de Slides con edición, usarla.
- Limitación: sin conexión de edición de Slides no se puede modificar un deck ya subido; se
  regenera y se sube de nuevo (cambia el enlace). Avisar a Néstor antes de crear un segundo archivo.
- El validador de la skill pptx falló en este equipo por esquemas XML (no por el archivo); la
  revisión visual se hace abriendo el deck ya convertido en Google Slides.
- Usar Montserrat, que es fuente de Google y sobrevive a la conversión.
- Pie, portada y cierre salen de la plantilla maestra de GO (ver abajo), no se redibujan.

## Pendiente por confirmar con Néstor

- Colores exactos del pie de página (se estimaron a ojo desde una captura; aquí van los de la web).
- Si la portada lleva el logo del cliente y de qué tamaño.
- Plantilla maestra limpia (sin datos de cliente) para copiar, en vez de usar una propuesta real.
- Si el cierre incluye WhatsApp y correo de contacto.
