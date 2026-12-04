// Almacenamiento de respuestas.
// Producción: Supabase (PostgreSQL) vía su API REST con la clave de servicio, SOLO en servidor.
// Desarrollo local sin credenciales: archivo .data/gte-responses.json (nunca en producción).
import type { ResponseRecord } from "./validate";

export class StoreUnavailable extends Error {}

const env = (k: string): string | undefined => (process.env[k] ?? (import.meta.env as any)[k]) || undefined;

function supabase() {
	const url = env("SUPABASE_URL");
	const key = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("SUPABASE_SECRET_KEY");
	return url && key ? { url: url.replace(/\/$/, ""), key } : null;
}

const TABLE = "gte_responses";
const DEV_FILE = ".data/gte-responses.json";

export function storeMode(): "supabase" | "local" | "none" {
	if (supabase()) return "supabase";
	return import.meta.env.DEV ? "local" : "none";
}

async function readLocal(): Promise<ResponseRecord[]> {
	const fs = await import("node:fs/promises");
	try {
		return JSON.parse(await fs.readFile(DEV_FILE, "utf8"));
	} catch {
		return [];
	}
}

/** Guarda una respuesta. Idempotente: el mismo idempotency_key no crea un segundo registro. */
export async function insertResponse(r: ResponseRecord): Promise<"created" | "duplicate"> {
	const sb = supabase();
	if (sb) {
		const res = await fetch(`${sb.url}/rest/v1/${TABLE}?on_conflict=idempotency_key`, {
			method: "POST",
			headers: {
				apikey: sb.key,
				Authorization: `Bearer ${sb.key}`,
				"Content-Type": "application/json",
				Prefer: "resolution=ignore-duplicates,return=representation",
			},
			body: JSON.stringify(r),
		});
		if (!res.ok) throw new StoreUnavailable(`Supabase ${res.status}: ${(await res.text()).slice(0, 200)}`);
		const rows = (await res.json()) as unknown[];
		return rows.length ? "created" : "duplicate";
	}
	if (storeMode() === "local") {
		const fs = await import("node:fs/promises");
		const all = await readLocal();
		if (all.some((x) => x.idempotency_key === r.idempotency_key)) return "duplicate";
		all.push(r);
		await fs.mkdir(".data", { recursive: true });
		await fs.writeFile(DEV_FILE, JSON.stringify(all, null, 1));
		return "created";
	}
	throw new StoreUnavailable("No hay almacenamiento configurado (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)");
}

/** Lee todas las respuestas válidas (no de prueba) de un programa. */
export async function listResponses(programId: string): Promise<ResponseRecord[]> {
	const sb = supabase();
	if (sb) {
		const out: ResponseRecord[] = [];
		const page = 1000;
		for (let from = 0; ; from += page) {
			const q = `program_id=eq.${encodeURIComponent(programId)}&is_test=eq.false&select=*&order=submitted_at.asc`;
			const res = await fetch(`${sb.url}/rest/v1/${TABLE}?${q}`, {
				headers: { apikey: sb.key, Authorization: `Bearer ${sb.key}`, Range: `${from}-${from + page - 1}`, "Range-Unit": "items" },
			});
			if (!res.ok) throw new StoreUnavailable(`Supabase ${res.status}`);
			const rows = (await res.json()) as ResponseRecord[];
			out.push(...rows);
			if (rows.length < page) break;
		}
		return out;
	}
	if (storeMode() === "local") return (await readLocal()).filter((r) => r.program_id === programId && !r.is_test);
	throw new StoreUnavailable("No hay almacenamiento configurado");
}
