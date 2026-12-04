// Indicadores del tablero, datos simulados y exportación CSV.
// Las fórmulas siguen la sección 7 del brief. Nada aquí inventa resultados reales:
// los datos simulados solo se generan cuando se pide explícitamente el modo demo.
import { AGE_BANDS, CHANNEL, CLOSENESS, SATISFACTION, enabledLocalidades, findLocalidad, type Program } from "./config";
import type { ResponseRecord } from "./validate";

export type Filters = { municipio?: string; community?: string; age?: string };

export function readFilters(url: URL): Filters {
	const g = (k: string) => url.searchParams.get(k)?.slice(0, 80) || undefined;
	return { municipio: g("municipio"), community: g("community"), age: g("age") };
}

const TZ = "America/Bogota";
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null);

export function municipioOf(p: Program, r: ResponseRecord): string {
	if (r.event_id) return findLocalidad(p, r.event_id)?.municipio ?? "—";
	return r.other_municipio || "Sin municipio";
}

export function communityLabel(p: Program, r: ResponseRecord): string {
	if (r.event_id) return findLocalidad(p, r.event_id)?.comunidad ?? r.event_id;
	return `Otra: ${r.other_community ?? ""}`;
}

export function applyFilters(p: Program, rows: ResponseRecord[], f: Filters): ResponseRecord[] {
	return rows.filter((r) => {
		if (f.municipio && municipioOf(p, r) !== f.municipio) return false;
		if (f.community) {
			if (f.community === "otra" ? r.event_id !== null : r.event_id !== f.community) return false;
		}
		if (f.age && r.age_band !== f.age) return false;
		return true;
	});
}

function dist(rows: ResponseRecord[], key: keyof ResponseRecord, options: { value: string; label: string }[]) {
	const answered = rows.filter((r) => r[key] !== null && r[key] !== undefined);
	return {
		answered: answered.length,
		items: options.map((o) => {
			const count = answered.filter((r) => String(r[key]) === o.value).length;
			return { value: o.value, label: o.label, count, pct: pct(count, answered.length) };
		}),
	};
}

const bogotaDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

export function computeStats(p: Program, all: ResponseRecord[], f: Filters) {
	const rows = applyFilters(p, all, f);
	const n = rows.length;
	const enabled = enabledLocalidades(p);
	const min = p.minCellSize;
	const filtered = Boolean(f.community || f.age || f.municipio);
	// Si el filtro deja un grupo pequeño, ocultamos desgloses para no exponer personas identificables.
	const suppressed = filtered && n > 0 && n < min;

	// Cobertura: siempre sobre el total (no depende de filtros de edad)
	const covered = new Set(all.filter((r) => r.event_id).map((r) => r.event_id));

	const sat = dist(rows, "satisfaction", SATISFACTION);
	const positive = rows.filter((r) => r.satisfaction !== null && r.satisfaction >= 4).length;

	const actAnswered = rows.filter((r) => r.activities && r.activities.length > 0);
	const activities = p.activities.map((a) => {
		const count = actAnswered.filter((r) => r.activities.includes(a.value)).length;
		return { value: a.value, label: a.label, icon: a.icon ? `${p.assetsBase}/iconos/${a.icon}` : null, count, pct: pct(count, actAnswered.length) };
	});

	const recallText = rows.filter((r) => r.recall).length;
	const recallNone = rows.filter((r) => r.recall_none).length;
	const sawIntro = rows.filter((r) => r.saw_intro).length;

	const clo = dist(rows, "closeness", CLOSENESS);
	const closer = rows.filter((r) => r.closeness === "mucho_mas" || r.closeness === "poco_mas").length;
	const noSe = rows.filter((r) => r.closeness === "no_se").length;

	const ch = dist(rows, "channel_awareness", CHANNEL);
	const chYes = rows.filter((r) => r.channel_awareness === "si").length;

	const byCommunity = [
		...enabled.map((l) => {
			const g = rows.filter((r) => r.event_id === l.id);
			const gSat = g.filter((r) => r.satisfaction !== null);
			const hidden = g.length > 0 && g.length < min;
			return {
				id: l.id,
				comunidad: l.comunidad,
				municipio: l.municipio,
				fecha: l.fecha,
				n: g.length,
				hidden,
				satisfactionPct: hidden ? null : pct(gSat.filter((r) => r.satisfaction! >= 4).length, gSat.length),
			};
		}),
	];
	const others = rows.filter((r) => !r.event_id);
	if (others.length) {
		const oSat = others.filter((r) => r.satisfaction !== null);
		const hidden = others.length < min;
		byCommunity.push({
			id: "otra",
			comunidad: "Otra comunidad",
			municipio: "—",
			fecha: null,
			n: others.length,
			hidden,
			satisfactionPct: hidden ? null : pct(oSat.filter((r) => r.satisfaction! >= 4).length, oSat.length),
		});
	}

	const muniNames = [...new Set(enabled.map((l) => l.municipio))];
	const byMunicipio = muniNames.map((m) => ({ municipio: m, n: rows.filter((r) => municipioOf(p, r) === m).length }));

	const days = new Map<string, number>();
	for (const r of rows) days.set(bogotaDay(r.submitted_at), (days.get(bogotaDay(r.submitted_at)) ?? 0) + 1);
	const timeline = [...days.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, count]) => ({ day, count }));

	// Comentarios abiertos para revisión humana: sin comunidad ni edad, y solo si el grupo no es pequeño.
	const comments =
		n >= min
			? rows
					.filter((r) => r.recall || r.suggestions)
					.slice(-40)
					.reverse()
					.map((r) => ({ recall: r.recall, suggestion: r.suggestions }))
			: [];

	const sorted = [...rows].sort((a, b) => a.submitted_at.localeCompare(b.submitted_at));

	return {
		program: { id: p.id, name: p.name, region: p.region },
		filters: f,
		n,
		suppressed,
		minCellSize: min,
		period: n ? { from: sorted[0].submitted_at, to: sorted[n - 1].submitted_at } : null,
		coverage: { withResponses: covered.size, enabled: enabled.length },
		satisfaction: { ...sat, positive, pct: pct(positive, sat.answered), target: p.satisfactionTarget },
		activities: { answered: actAnswered.length, items: activities },
		recall: { withText: recallText, none: recallNone, noAnswer: n - recallText - recallNone, sawIntro },
		closeness: { ...clo, closer, noSe, pct: pct(closer, clo.answered) },
		channel: { ...ch, yes: chYes, pct: pct(chYes, ch.answered) },
		age: dist(rows, "age_band", AGE_BANDS),
		byCommunity,
		byMunicipio,
		timeline,
		comments: suppressed ? [] : comments,
	};
}

export type Stats = ReturnType<typeof computeStats>;

/* ---------------- Datos simulados (modo demo) ---------------- */

function mulberry32(seed: number) {
	return () => {
		seed |= 0;
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function weighted<T>(rnd: () => number, items: [T, number][]): T {
	const total = items.reduce((s, [, w]) => s + w, 0);
	let x = rnd() * total;
	for (const [v, w] of items) if ((x -= w) < 0) return v;
	return items[items.length - 1][0];
}

/** Datos ficticios, deterministas y claramente separados. No corresponden a resultados reales. */
export function demoResponses(p: Program): ResponseRecord[] {
	const rnd = mulberry32(20261214);
	const out: ResponseRecord[] = [];
	const locs = enabledLocalidades(p).filter((l) => l.fecha && l.fecha <= "2026-11-29");
	const recallSamples = [
		"Que lo nuevo se construye entre todos",
		"La solidaridad entre vecinos",
		"Compartir en familia",
		"El respeto y la amistad",
		"Cuidar el territorio",
		"La obra de la casa comunitaria",
	];
	const suggestionSamples = [
		"Más juegos para los niños pequeños",
		"Que se repita el próximo año",
		"Más sombra y puntos de agua",
		"Incluir actividades para los adultos mayores",
		"Empezar un poco más temprano",
	];
	let k = 0;
	for (const l of locs) {
		const count = 6 + Math.floor(rnd() * 34);
		for (let i = 0; i < count; i++) {
			k++;
			const acts = p.activities.filter((a) => !a.exclusive && rnd() < 0.42).map((a) => a.value);
			const recallNone = rnd() < 0.22;
			const hour = 14 + Math.floor(rnd() * 8);
			out.push({
				idempotency_key: `demo-${k}`,
				program_id: p.id,
				survey_version: p.surveyVersion,
				consent_version: "demo",
				event_id: l.id,
				other_community: null,
				other_municipio: null,
				respondent_name: null,
				age_band: weighted(rnd, [["18-28", 3], ["29-44", 4], ["45-59", 3], ["60+", 2], ["na", 0.5]]),
				satisfaction: rnd() < 0.05 ? null : weighted(rnd, [[1, 0.3], [2, 0.6], [3, 1.6], [4, 4], [5, 5]]),
				activities: acts.length ? acts : [weighted(rnd, [["ninguna", 1], ["no_participe", 1]])],
				recall: recallNone || rnd() < 0.15 ? null : recallSamples[Math.floor(rnd() * recallSamples.length)],
				recall_none: recallNone,
				closeness: weighted(rnd, [["mucho_mas", 4], ["poco_mas", 3.5], ["igual", 2], ["menos", 0.4], ["no_se", 0.8]]),
				channel_awareness: weighted(rnd, [["si", 5], ["no", 2.5], ["no_seguro", 2]]),
				saw_intro: rnd() < 0.3,
				suggestions: rnd() < 0.35 ? suggestionSamples[Math.floor(rnd() * suggestionSamples.length)] : null,
				submitted_at: new Date(`${l.fecha}T${String(hour).padStart(2, "0")}:${String(Math.floor(rnd() * 60)).padStart(2, "0")}:00-05:00`).toISOString(),
				is_test: false,
			});
		}
	}
	return out;
}

/* ---------------- CSV ---------------- */

function cell(v: unknown): string {
	// Decimales con coma (Excel en configuración regional de Colombia)
	let s = v === null || v === undefined ? "" : Array.isArray(v) ? v.join("|") : typeof v === "number" ? String(v).replace(".", ",") : String(v);
	// Protección contra inyección de fórmulas en Excel / Sheets
	if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
	return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: unknown[][]): string {
	// Punto y coma + BOM: abre bien en Excel con configuración regional de Colombia.
	return "﻿" + rows.map((r) => r.map(cell).join(";")).join("\r\n") + "\r\n";
}

export function aggregateCsv(s: Stats, demo: boolean): string {
	const rows: unknown[][] = [];
	if (demo) rows.push(["DATOS SIMULADOS – NO CORRESPONDEN A RESULTADOS REALES"]);
	rows.push(["Programa", s.program.name], ["Región", s.program.region], ["Encuestas válidas", s.n]);
	rows.push(["Cobertura", `${s.coverage.withResponses} de ${s.coverage.enabled} comunidades habilitadas`]);
	const f = s.filters;
	rows.push(["Filtros", [f.municipio && `municipio=${f.municipio}`, f.community && `comunidad=${f.community}`, f.age && `edad=${f.age}`].filter(Boolean).join(", ") || "ninguno"]);
	rows.push([]);
	if (s.suppressed) {
		rows.push([`Desglose oculto: el filtro deja menos de ${s.minCellSize} respuestas.`]);
		return toCsv(rows);
	}
	rows.push(["Indicador", "Numerador", "Denominador", "%"]);
	rows.push(["Satisfacción (Buena + Excelente)", s.satisfaction.positive, s.satisfaction.answered, s.satisfaction.pct]);
	rows.push(["Mayor cercanía (Mucho + Un poco más)", s.closeness.closer, s.closeness.answered, s.closeness.pct]);
	rows.push(["  de ellos «No sé»", s.closeness.noSe, s.closeness.answered, ""]);
	rows.push(["Conocimiento de canales (Sí, autodeclarado)", s.channel.yes, s.channel.answered, s.channel.pct]);
	rows.push(["Recordación: con texto / No recuerdo / sin respuesta", s.recall.withText, s.recall.none, s.recall.noAnswer]);
	rows.push([]);
	rows.push(["Actividad (selección múltiple, no suma 100%)", "Personas", "Respondieron q05", "%"]);
	for (const a of s.activities.items) rows.push([a.label, a.count, s.activities.answered, a.pct]);
	rows.push([]);
	rows.push(["Comunidad", "Municipio", "n", "% satisfacción"]);
	for (const c of s.byCommunity) rows.push([c.comunidad, c.municipio, c.n, c.hidden ? `oculto (n<${s.minCellSize})` : c.satisfactionPct]);
	return toCsv(rows);
}

export function responsesCsv(p: Program, rows: ResponseRecord[], demo: boolean): string {
	const out: unknown[][] = [];
	if (demo) out.push(["DATOS SIMULADOS – NO CORRESPONDEN A RESULTADOS REALES"]);
	out.push([
		"fecha_bogota",
		"municipio",
		"comunidad",
		"rango_edad",
		"calificacion_1a5",
		"actividades",
		"recordacion",
		"no_recuerdo",
		"cercania",
		"conoce_canales",
		"sugerencias",
		"vio_intro",
		"version_encuesta",
	]);
	const fmt = new Intl.DateTimeFormat("es-CO", { timeZone: TZ, dateStyle: "short", timeStyle: "short" });
	for (const r of rows) {
		out.push([
			fmt.format(new Date(r.submitted_at)),
			municipioOf(p, r),
			communityLabel(p, r),
			r.age_band,
			r.satisfaction,
			r.activities,
			r.recall,
			r.recall_none ? "sí" : "",
			r.closeness,
			r.channel_awareness,
			r.suggestions,
			r.saw_intro ? "sí" : "no",
			r.survey_version,
		]);
	}
	return toCsv(out);
}
