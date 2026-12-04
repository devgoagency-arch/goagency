// POST /api/gte/<programa>/responses — escritura pública limitada, sin lectura pública.
import type { APIRoute } from "astro";
import { getProgram } from "../../../../gte/config";
import { StoreUnavailable, insertResponse } from "../../../../gte/store";
import { validateSubmission } from "../../../../gte/validate";

const json = (status: number, body: unknown) =>
	new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

// Límite de frecuencia en memoria (por instancia). No se guarda la IP en ningún sitio.
// Es generoso porque en zonas rurales muchas personas comparten la misma IP de datos móviles.
const hits = new Map<string, { count: number; reset: number }>();
function limited(ip: string): boolean {
	const now = Date.now();
	const h = hits.get(ip);
	if (!h || h.reset < now) {
		hits.set(ip, { count: 1, reset: now + 10 * 60_000 });
		if (hits.size > 5000) hits.clear();
		return false;
	}
	return ++h.count > 60;
}

export const POST: APIRoute = async ({ params, request, clientAddress }) => {
	const program = getProgram(params.program);
	if (!program) return json(404, { error: "Programa no encontrado" });

	let ip = "?";
	try {
		ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || clientAddress;
	} catch {}
	if (limited(ip)) return json(429, { error: "Demasiados envíos seguidos. Intenta de nuevo en unos minutos." });

	if (Number(request.headers.get("content-length") ?? 0) > 8_000) return json(413, { error: "Solicitud demasiado grande" });

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json(400, { error: "Formato inválido" });
	}

	let record;
	try {
		record = validateSubmission(program, body);
	} catch (e) {
		return json(422, { error: (e as Error).message });
	}

	try {
		const result = await insertResponse(record);
		return json(result === "created" ? 201 : 200, { ok: true, duplicate: result === "duplicate" });
	} catch (e) {
		console.error("[gte] error guardando respuesta", e instanceof StoreUnavailable ? e.message : e);
		return json(503, { error: "No pudimos guardar tu respuesta. Revisa tu conexión e intenta de nuevo." });
	}
};
