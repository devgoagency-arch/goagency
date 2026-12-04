// GET /api/gte/<programa>/export?type=aggregate|responses — CSV que respeta los filtros activos.
// Sin nombres por defecto. Las respuestas individuales reales solo con sesión.
import type { APIRoute } from "astro";
import { isAdmin } from "../../../../gte/auth";
import { getProgram } from "../../../../gte/config";
import { aggregateCsv, applyFilters, computeStats, demoResponses, readFilters, responsesCsv } from "../../../../gte/stats";
import { listResponses } from "../../../../gte/store";

export const GET: APIRoute = async ({ params, url, cookies }) => {
	const program = getProgram(params.program);
	if (!program) return new Response("Programa no encontrado", { status: 404 });
	const demo = url.searchParams.get("demo") === "1";
	if (!demo && !isAdmin(cookies)) return new Response("Sesión requerida", { status: 401 });

	const type = url.searchParams.get("type") === "responses" ? "responses" : "aggregate";
	const filters = readFilters(url);
	const rows = demo ? demoResponses(program) : await listResponses(program.id);
	const stats = computeStats(program, rows, filters);

	if (type === "responses" && stats.suppressed) {
		return new Response(`El filtro deja menos de ${program.minCellSize} respuestas; no se exportan registros individuales.`, { status: 403 });
	}

	const csv = type === "responses" ? responsesCsv(program, applyFilters(program, rows, filters), demo) : aggregateCsv(stats, demo);
	const stamp = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
	const name = `${program.slug}_${type === "responses" ? "respuestas" : "agregados"}${demo ? "_DEMO" : ""}_${stamp}.csv`;
	return new Response(csv, {
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="${name}"`,
			"Cache-Control": "no-store",
			"X-Robots-Tag": "noindex",
		},
	});
};
