# Piloto de escucha comunitaria GTE · Gran Tierra en Mi Comunidad – Modo Navidad 2026 (VMM)

Propuesta de piloto de GO Agency, sujeta a aprobación de Gran Tierra Energy. **No es un sitio oficial publicado.**

## URLs

| Qué | Ruta en goestrategiacreativa.com |
|---|---|
| Encuesta pública (para el QR) | `/gte/navidad-vmm-2026` |
| QR por jornada (preselecciona la comunidad, visible y editable) | `/gte/navidad-vmm-2026?c=vmm-11` (ID del catálogo) |
| Tablero privado del cliente (con clave) | `/gte/navidad-vmm-2026/resultados` |
| Tablero de demostración (datos simulados, rotulados) | `/gte/navidad-vmm-2026/resultados?demo=1` |

Todas las páginas llevan `noindex` y no entran en el sitemap.

## Cómo está armado

```
src/gte/config.ts        programas, catálogo, textos, actividades y opciones (punto único de configuración)
src/gte/data/            catálogo de localidades VMM (copia de datos/localidades.json)
src/gte/validate.ts      validación en servidor de cada envío
src/gte/store.ts         almacenamiento: Supabase (producción) o archivo local .data/ (solo desarrollo)
src/gte/stats.ts         indicadores del brief, datos simulados y exportación CSV
src/gte/auth.ts          clave del tablero + cookie firmada (HMAC)
src/pages/gte/[program]/index.astro       micrositio público (bienvenida, intro, encuesta, cierre)
src/pages/gte/[program]/resultados.astro  tablero privado
src/pages/api/gte/[program]/responses.ts  POST público de escritura (sin lectura pública)
src/pages/api/gte/[program]/stats.ts      agregados (reales con sesión; ?demo=1 simulados)
src/pages/api/gte/[program]/export.ts     CSV de agregados o de respuestas sin nombres (respeta filtros)
src/pages/api/gte/login.ts                inicio / cierre de sesión
supabase/gte_schema.sql                   tabla, restricciones y RLS
public/gte/navidad-vmm-2026/              logos, íconos y decoraciones de campaña
```

**Otro programa (p. ej. Encuentros con Propósito):** agregar una entrada en `PROGRAMS` (`src/gte/config.ts`) con su `slug`, su
catálogo de localidades, sus actividades y textos aprobados. Queda disponible en `/gte/<slug>` y `/gte/<slug>/resultados` sin
tocar las páginas. Cada respuesta se guarda con `program_id`, así que los resultados nunca se mezclan.

## Puesta en marcha (producción en Vercel)

1. **Supabase:** crear un proyecto (o usar la integración de Supabase del Marketplace de Vercel, que crea las variables sola).
   Abrir *SQL Editor* y ejecutar `supabase/gte_schema.sql`.
2. **Variables de entorno en Vercel** (Project → Settings → Environment Variables):
   - `SUPABASE_URL`: URL del proyecto
   - `SUPABASE_SERVICE_ROLE_KEY`: clave de servicio. **Solo servidor; nunca en el frontend**
   - `GTE_ADMIN_PASSWORD`: clave que se le entrega a GTE para el tablero
   - `GTE_SESSION_SECRET`: cadena aleatoria larga (firma de la cookie)
3. Desplegar. Sin `SUPABASE_*`, la encuesta en producción responde con error recuperable (nunca muestra «enviado» si no se guardó).

Desarrollo local: `npm run dev`. Sin Supabase, las respuestas van a `.data/gte-responses.json` (ignorado por git). La clave local
del tablero está en `.env.development.local` (también ignorado).

## Decisiones importantes

- **Primera pregunta: comunidad.** Muestra las 17 jornadas habilitadas agrupadas por municipio, con buscador. **Los Tendidos
  (vmm-09, sin fecha) no aparece** hasta confirmar su estado (cambiar `estado_programacion` en el catálogo). El municipio se deriva
  del catálogo; «Otra comunidad» guarda texto aparte sin asignarlo automáticamente.
- **Elegibilidad:** si la persona responde «No», se muestra un agradecimiento y **no se envía nada**.
- **Nombre (q02):** desactivado (`askName: false`). Activarlo solo con aprobación de GTE y definiendo finalidad, acceso y retención.
- **Sin selección por defecto**, sin colores valorativos, todas las preguntas de evaluación son voluntarias.
- **Recordación (q06) abierta**, sin ejemplos, para reducir la inducción. Se guarda `saw_intro` (si la persona abrió el video)
  porque el video muestra los valores y puede influir: el tablero lo reporta junto al indicador.
- **Envío:** clave de idempotencia por encuesta (doble clic o reintento no duplican), *timeout* de 20 s, error recuperable que
  conserva las respuestas, confirmación solo tras guardado efectivo. Las respuestas viven en memoria; no se guardan en el navegador.
- **Privacidad:** no se piden datos de menores, GPS, cédula, teléfono ni correo. No se almacena la IP (el límite de frecuencia es en memoria).
- **Tablero:** grupos con n < 5 se ocultan (tabla por comunidad, filtros que dejan menos de 5 y exportación individual).
  Comentarios abiertos solo para revisión humana, sin comunidad ni edad. CSV con `;` y BOM (abre bien en Excel en Colombia)
  y protección contra inyección de fórmulas. Se actualiza solo cada 30 s.

## Indicadores (sección 7 del brief)

| Indicador | Cálculo implementado |
|---|---|
| Encuestas válidas | Envíos completos con `is_test = false` |
| Cobertura | Comunidades con ≥ 1 encuesta ÷ comunidades habilitadas (se muestran ambos números) |
| Satisfacción | (Buena + Excelente) ÷ respuestas a q04 × 100. Meta de referencia 85%, pendiente de confirmación |
| Actividades | Personas que eligieron cada una ÷ personas que respondieron q05 × 100 (no suma 100%) |
| Recordación | Con texto / «No recuerdo» / sin respuesta. Clasificar por mensaje con rúbrica y revisión humana |
| Mayor cercanía | (Mucho + Un poco más) ÷ respuestas a q07 × 100. Denominador incluye «No sé», que se muestra aparte |
| Conocimiento de canales | Sí ÷ respuestas a q08 × 100 (autodeclarado) |
| Tasa de respuesta | No se calcula: no hay denominador verificado de asistentes por jornada |

## Video de bienvenida: storyboard y audio

Es una secuencia animada en la propia página, en formato 9:16 y de 35 s. Tiene locución y música; el audio solo carga y suena
cuando la persona abre el video (no hay reproducción automática), lleva botón para silenciar, subtítulos en pantalla siempre
visibles (y `bienvenida.vtt`), y se puede omitir. La encuesta nunca depende de verlo. No simula testimonios ni muestra personas.

**Audio** (`public/gte/navidad-vmm-2026/audio/bienvenida.mp3`, 411 KB):
- **Locución:** voz generada con IA (Gemini TTS, voz «Gacrux»). Locutora colombiana de unos 45 años con tono neutro,
  corporativo y cercano. Lee el texto del brief en 30,6 s.
- **Música:** instrumental generada con IA (Google Lyria 3.5). Navidad colombiana acústica con guitarra, tiple, piano y
  campanitas. La música baja de volumen automáticamente bajo la voz y se desvanece al final.
- **Pistas separadas** para editar: `docs/gte/audio/` (mezcla, solo voz, solo música).
- **Pendiente:** confirmar con GTE que acepta voz y música generadas por IA. La alternativa es una locutora real y música licenciada.

| Tiempo | Visual actual (sin fotos) | Texto en pantalla | Locución |
|---|---|---|---|
| 0–8 s | Fondo azul, lockup de campaña, estrellas de ocho puntas | La magia de lo que construimos juntos | Esta Navidad nos encontramos… |
| 8–10 s | Estrella y texto | Gracias por recibirnos | Gracias por recibirnos, |
| 10–15 s | Íconos de las 6 actividades | Gracias por compartir sus talentos y su alegría | por compartir sus talentos… |
| 15–21 s | Los cinco valores, uno a uno | Solidaridad · Respeto · Amistad · Amor por el territorio · Esperanza | Cada encuentro nos recuerda… |
| 21–26,5 s | Estrellas y texto | Sigamos construyendo juntos | En nombre de Gran Tierra Energy… |
| 26,5–35 s | Logo Gran Tierra Energy | Queremos conocer tu experiencia | Ahora queremos conocer tu experiencia… |

El botón «Responder encuesta» es un elemento web fuera del video. Con fotos o clips autorizados, se cambian los fondos de las
escenas 2 a 5 o se reemplaza todo por un `<video>` MP4 H.264 + VTT reutilizando este audio.

## Checklist de lanzamiento

- [ ] GTE aprueba cuestionario, textos y uso de marca (logos extraídos de la invitación: pedir originales en alta).
- [ ] Revisión legal del aviso de privacidad y **URL oficial del aviso de tratamiento de datos** → `privacyUrl` en `config.ts`
      (hoy no se muestra ningún enlace provisional).
- [ ] Confirmar colores (vienen de la plantilla de enero de 2025, no de un manual vigente). El oro y el azul pálido son acentos de trabajo.
- [ ] Confirmar el estado real de cada jornada; decidir si se habilita Los Tendidos.
- [ ] Confirmar meta de satisfacción (85%) y umbral de ocultamiento (n < 5).
- [ ] Supabase creado, SQL ejecutado, variables en Vercel, clave del tablero entregada por un canal seguro.
- [ ] Prueba completa en celular de gama baja y con datos móviles (incluido un error de red simulado).
- [ ] Generar los QR por jornada con `?c=<id>` y probar cada uno.
- [ ] Definir retención y quién accede al tablero. Si se activa el nombre, definir finalidad, autorización y derechos.
- [ ] Si se agrega CTA a GTE Te Escucha, confirmar URL y redacción oficial. Este formulario no es un canal de PQR.
- [ ] No enviar texto libre a servicios de IA externos sin aprobación y anonimización.
- [ ] Antes de mostrar resultados reales: borrar las respuestas de prueba o marcarlas `is_test = true`.
