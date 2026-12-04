// GET /api/gte/<programa>/stats — agregados para el tablero.
// ?demo=1 devuelve datos simulados (públicos, rotulados). Los datos reales exigen sesión.
import type { APIRoute } from "astro";
import { isAdmin } from "../../../../gte/auth";
import { getProgram } from "../../../../gte/config";
import { computeStats, demoResponses, readFilters } from "../../../../gte/stats";
import { listResponses } from "../../../../gte/store";

const json = (status: number, body: unknown) =>
	new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export const GET: APIRoute = async ({ params, url, cookies }) => {
	const program = getProgram(params.program);
	if (!program) return json(404, { error: "Programa no encontrado" });
	const demo = url.searchParams.get("demo") === "1";
	if (!demo && !isAdmin(cookies)) return json(401, { error: "Sesión requerida" });
	try {
		const rows = demo ? demoResponses(program) : await listResponses(program.id);
		return json(200, { demo, generatedAt: new Date().toISOString(), ...computeStats(program, rows, readFilters(url)) });
	} catch (e) {
		console.error("[gte] error leyendo respuestas", e);
		return json(503, { error: "No se pudo leer la base de datos" });
	}
};
