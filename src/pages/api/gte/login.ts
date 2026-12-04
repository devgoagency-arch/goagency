// POST /api/gte/login y /api/gte/login?logout=1
import type { APIRoute } from "astro";
import { checkPassword, endSession, startSession } from "../../../gte/auth";

const safeNext = (v: unknown) => (typeof v === "string" && /^\/gte\/[a-z0-9-]+\/resultados$/.test(v) ? v : "/");

let failures = 0;
let lockUntil = 0;

export const POST: APIRoute = async ({ request, cookies, redirect, url }) => {
	const form = await request.formData();
	const next = safeNext(form.get("next"));
	if (url.searchParams.get("logout") === "1") {
		endSession(cookies);
		return redirect(next, 303);
	}
	if (Date.now() < lockUntil) return redirect(`${next}?error=espera`, 303);
	if (!checkPassword(form.get("password"))) {
		if (++failures >= 8) {
			lockUntil = Date.now() + 5 * 60_000;
			failures = 0;
		}
		await new Promise((r) => setTimeout(r, 600));
		return redirect(`${next}?error=1`, 303);
	}
	failures = 0;
	startSession(cookies);
	return redirect(next, 303);
};
