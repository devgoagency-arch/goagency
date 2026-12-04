// Validación en servidor de un envío de la encuesta. Nunca confiar en el navegador.
import { AGE_BANDS, CHANNEL, CLOSENESS, SATISFACTION, findLocalidad, type Program } from "./config";

export type ResponseRecord = {
	idempotency_key: string;
	program_id: string;
	survey_version: string;
	consent_version: string;
	event_id: string | null;
	other_community: string | null;
	other_municipio: string | null;
	respondent_name: string | null;
	age_band: string | null;
	satisfaction: number | null;
	activities: string[];
	recall: string | null;
	recall_none: boolean;
	closeness: string | null;
	channel_awareness: string | null;
	suggestions: string | null;
	/** Si la persona abrió el video de bienvenida (puede influir en la recordación). */
	saw_intro: boolean;
	submitted_at: string; // UTC ISO
	is_test: boolean;
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function cleanText(v: unknown, max: number): string | null {
	if (typeof v !== "string") return null;
	// quita caracteres de control y espacios repetidos
	const s = v.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim();
	if (!s) return null;
	return s.slice(0, max);
}

function pick(v: unknown, allowed: { value: string }[]): string | null {
	if (v === null || v === undefined || v === "") return null;
	if (typeof v !== "string") throw new Error("valor inválido");
	if (!allowed.some((o) => o.value === v)) throw new Error("opción no permitida");
	return v;
}

export function validateSubmission(program: Program, body: any): ResponseRecord {
	if (!body || typeof body !== "object") throw new Error("Solicitud vacía");

	if (typeof body.idempotency_key !== "string" || !UUID_RE.test(body.idempotency_key)) throw new Error("Identificador de envío inválido");

	// Filtro previo: mayoría de edad + participación, y aceptación del aviso.
	if (body.eligibility !== "si") throw new Error("Solo se guardan respuestas de personas adultas que participaron");
	if (body.consent !== true) throw new Error("Falta la aceptación del aviso de privacidad");

	// q01 — comunidad (obligatoria)
	let event_id: string | null = null;
	let other_community: string | null = null;
	let other_municipio: string | null = null;
	if (body.community === "otra") {
		other_community = cleanText(body.other_community, 80);
		other_municipio = cleanText(body.other_municipio, 60);
		if (!other_community) throw new Error("Escribe el nombre de tu comunidad");
	} else {
		const loc = findLocalidad(program, body.community);
		if (!loc || !program.isEnabled(loc)) throw new Error("Comunidad no válida");
		event_id = loc.id;
	}

	// q05 — actividades (múltiple; "ninguna" y "no participé" son exclusivas)
	let activities: string[] = [];
	if (body.activities !== undefined && body.activities !== null) {
		if (!Array.isArray(body.activities)) throw new Error("Actividades inválidas");
		const allowed = new Map(program.activities.map((a) => [a.value, a]));
		activities = [...new Set(body.activities as unknown[])].map((a) => {
			if (typeof a !== "string" || !allowed.has(a)) throw new Error("Actividad no permitida");
			return a;
		});
		const exclusives = activities.filter((a) => allowed.get(a)!.exclusive);
		if (exclusives.length && activities.length > 1) throw new Error("Selección de actividades inconsistente");
	}

	const satisfaction = pick(body.satisfaction, SATISFACTION);
	const recall_none = body.recall_none === true;

	return {
		idempotency_key: body.idempotency_key.toLowerCase(),
		program_id: program.id,
		survey_version: program.surveyVersion,
		consent_version: program.consentVersion,
		event_id,
		other_community,
		other_municipio,
		respondent_name: program.askName ? cleanText(body.name, 80) : null,
		age_band: pick(body.age_band, AGE_BANDS),
		satisfaction: satisfaction ? Number(satisfaction) : null,
		activities,
		recall: recall_none ? null : cleanText(body.recall, 300),
		recall_none,
		closeness: pick(body.closeness, CLOSENESS),
		channel_awareness: pick(body.channel_awareness, CHANNEL),
		suggestions: cleanText(body.suggestions, 500),
		saw_intro: body.saw_intro === true,
		submitted_at: new Date().toISOString(),
		is_test: body.is_test === true,
	};
}
