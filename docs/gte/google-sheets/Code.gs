/**
 * Piloto GTE · Almacenamiento de demostración en Google Sheets.
 *
 * Instalación (una vez):
 * 1. Abrir la hoja «GTE · Respuestas encuesta (demo)» → Extensiones → Apps Script. Pegar este archivo completo.
 * 2. Configuración del proyecto (engranaje) → Propiedades de la secuencia de comandos → agregar
 *    SECRET = (la misma cadena que GTE_SHEETS_SECRET en Vercel).
 * 3. Implementar → Nueva implementación → Tipo: Aplicación web.
 *    Ejecutar como: «Yo». Quién tiene acceso: «Cualquier persona». Autorizar.
 * 4. Copiar la URL que termina en /exec → GTE_SHEETS_URL en Vercel. Volver a desplegar el sitio.
 *
 * Seguridad: la URL es pública, pero sin la clave SECRET no escribe ni lee nada.
 * Solo el servidor del sitio conoce la clave; el navegador de quien responde nunca habla con esta hoja.
 */

const SHEET = "respuestas";
const COLS = [
  "idempotency_key", "program_id", "survey_version", "consent_version", "event_id", "other_community",
  "other_municipio", "respondent_name", "age_band", "satisfaction", "activities", "recall", "recall_none",
  "closeness", "channel_awareness", "suggestions", "saw_intro", "submitted_at", "is_test", "received_at",
];
const BOOL = ["recall_none", "saw_intro", "is_test"];

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return out({ ok: false, error: "json" });
  }
  const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
  if (!secret || req.secret !== secret) return out({ ok: false, error: "unauthorized" });
  if (req.action === "insert") return out(insert(req.record));
  if (req.action === "list") return out({ ok: true, rows: list(String(req.program_id || "")) });
  return out({ ok: false, error: "action" });
}

function doGet() {
  return out({ ok: true, service: "gte-demo" });
}

function sheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) sh = ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function insert(r) {
  if (!r || typeof r.idempotency_key !== "string") return { ok: false, error: "record" };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet();
    const found = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).createTextFinder(r.idempotency_key).matchEntireCell(true).findNext();
    if (found) return { ok: true, duplicate: true };
    const row = COLS.map(function (c) {
      if (c === "received_at") return new Date().toISOString();
      const v = r[c];
      if (c === "activities") return (v || []).join("|");
      if (v === null || v === undefined) return "";
      // Evita que Sheets interprete textos como fórmulas.
      if (typeof v === "string" && /^[=+\-@]/.test(v)) return "'" + v;
      return v;
    });
    sh.appendRow(row);
    return { ok: true, duplicate: false };
  } finally {
    lock.releaseLock();
  }
}

function list(programId) {
  const sh = sheet();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const values = sh.getRange(2, 1, n, COLS.length).getValues();
  const rows = [];
  values.forEach(function (v) {
    const o = {};
    COLS.forEach(function (c, i) {
      let x = v[i];
      if (x instanceof Date) x = x.toISOString();
      if (typeof x === "string" && x.charAt(0) === "'") x = x.slice(1);
      if (BOOL.indexOf(c) >= 0) x = x === true || x === "TRUE" || x === "true";
      else if (c === "activities") x = x ? String(x).split("|") : [];
      else if (c === "satisfaction") x = x === "" ? null : Number(x);
      else if (x === "") x = null;
      else x = String(x);
      o[c] = x;
    });
    if (o.program_id === programId) rows.push(o);
  });
  return rows;
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
