# Prompt para Grok: conectar Supabase y Vercel al piloto GTE

> Copia todo lo que está debajo de la línea y pégalo en Grok. No contiene claves: Grok te guiará para que tú las copies
> directamente de Supabase a Vercel. **No pegues claves secretas en el chat con ninguna IA.**

---

Actúa como ingeniero DevOps senior. Guíame paso a paso, con clics concretos y en español, para dejar funcionando en producción el
almacenamiento de un micrositio que ya está programado y desplegado. No reescribas el código: solo configuración de Supabase y
Vercel, y verificación al final. Si un paso depende de lo que yo vea en pantalla, pregúntame antes de seguir.

## Contexto

- Sitio: Astro 7 con el adaptador `@astrojs/vercel` (`output: "server"`), desplegado en Vercel desde el repositorio de GitHub
  `devgoagency-arch/goagency`, rama `main`, dominio `goestrategiacreativa.com`.
- Micrositio de encuesta (piloto para Gran Tierra Energy):
  - Encuesta pública: `https://goestrategiacreativa.com/gte/navidad-vmm-2026`
  - Tablero privado: `https://goestrategiacreativa.com/gte/navidad-vmm-2026/resultados`
  - Demo con datos simulados: `https://goestrategiacreativa.com/gte/navidad-vmm-2026/resultados?demo=1`
- El servidor guarda las respuestas en Supabase llamando a su API REST (PostgREST) con `fetch`, **solo desde el servidor**,
  con la clave de servicio. No hay SDK de Supabase ni clave en el navegador.
- Archivos relevantes del repo: `supabase/gte_schema.sql` (tabla `public.gte_responses` con RLS activado y sin políticas),
  `src/gte/store.ts` (lee las variables de entorno), `src/gte/auth.ts` (clave del tablero), `docs/gte/README.md`.
- Variables de entorno que el código espera:
  - `SUPABASE_URL`: URL del proyecto, por ejemplo `https://xxxx.supabase.co`, sin barra final
  - `SUPABASE_SERVICE_ROLE_KEY` (también acepta `SUPABASE_SECRET_KEY`): clave de servicio o clave secreta (`sb_secret_…`)
  - `GTE_ADMIN_PASSWORD`: clave que usará el cliente para entrar al tablero
  - `GTE_SESSION_SECRET`: cadena aleatoria larga para firmar la cookie de sesión
- Mientras no existan estas variables, la encuesta muestra un error recuperable al enviar (nunca muestra éxito falso) y el
  tablero real no deja entrar. La demo funciona sin nada.

## Lo que necesito que me guíes a hacer

1. **Crear el proyecto en Supabase.** Puede ser directamente en supabase.com o con la integración de Supabase del Marketplace
   de Vercel; dime cuál conviene y por qué. Región recomendada para usuarios en Colombia, plan gratuito y una contraseña de
   base de datos fuerte que guardo yo.
2. **Crear la tabla.** Abrir *SQL Editor*, pegar el contenido completo de `supabase/gte_schema.sql` y ejecutarlo. Después,
   verificar en *Table Editor* que existe `gte_responses` con RLS activado y **sin políticas**. Explícame por qué no se deben
   crear políticas (solo el servidor accede, con la clave de servicio).
3. **Obtener las credenciales.** Indícame dónde están la URL del proyecto y la clave de servicio o secreta (nunca la `anon`
   ni la `publishable`). Recuérdame que la clave de servicio salta RLS y no debe ir al frontend ni a ningún chat.
4. **Generar las dos claves propias.** Dame un comando para generar `GTE_SESSION_SECRET` (por ejemplo, 48 bytes aleatorios en
   hex) en PowerShell o en Node. Recomiéndame una contraseña para `GTE_ADMIN_PASSWORD` que sea fácil de dictar pero segura.
5. **Cargar las variables en Vercel.** Project → Settings → Environment Variables, en el entorno **Production** (y en Preview
   si conviene). Si usé la integración del Marketplace, revisa qué nombres de variables creó y dime si coinciden con
   `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`; si no coinciden, cómo agregar las que faltan. Alternativa por CLI:
   `vercel env add NOMBRE production`.
6. **Volver a desplegar** (Deployments → último deployment de producción → Redeploy), porque las variables nuevas solo se
   aplican en un despliegue nuevo.
7. **Verificar.**
   - Enviar una respuesta de prueba que no cuente en los resultados (`is_test: true`) desde PowerShell. Debe responder `201`
     con `{"ok":true}`, y repetida con la misma clave `200` con `"duplicate":true`:
     ```powershell
     $k = [guid]::NewGuid().ToString()
     $body = @{ idempotency_key=$k; community="vmm-01"; eligibility="si"; consent=$true; satisfaction="5"; is_test=$true } | ConvertTo-Json
     Invoke-RestMethod -Method Post -Uri "https://goestrategiacreativa.com/api/gte/navidad-vmm-2026/responses" -ContentType "application/json" -Body $body
     ```
   - Confirmar en Supabase (*Table Editor*) que llegó la fila con `is_test = true`.
   - Entrar a `/gte/navidad-vmm-2026/resultados` con `GTE_ADMIN_PASSWORD` y comprobar que la prueba **no** aparece en los
     conteos, porque se excluye `is_test`.
   - Responder la encuesta completa desde un celular con datos móviles y verla aparecer en el tablero en menos de 30 s.
   - Descargar los dos CSV del tablero y abrirlos en Excel.
8. **Diagnóstico si algo falla.** Dime cómo leer los logs de la función en Vercel (buscar `[gte]`) y qué significa cada caso:
   `503 No pudimos guardar` (faltan variables, la URL está mal o la tabla no existe), `401` en el tablero (falta
   `GTE_ADMIN_PASSWORD` o la sesión venció), `422` (validación del servidor, es lo esperado con datos inválidos).
9. **Antes de mostrar resultados reales,** dame el SQL para borrar las filas de prueba:
   `delete from public.gte_responses where is_test = true;`. Recomiéndame además respaldos y una política de retención.

## Reglas

- No inventes pantallas: si la interfaz de Supabase o de Vercel cambió, dímelo y pídeme una captura.
- No me pidas que pegue claves en el chat.
- No propongas cambiar el código, el esquema ni el proveedor salvo que algo sea imposible; en ese caso, explícame la razón primero.
- Al final, dame una lista de verificación corta con todo lo que quedó configurado.
