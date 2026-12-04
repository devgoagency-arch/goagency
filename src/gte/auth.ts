// Acceso al tablero privado: contraseña compartida (GTE_ADMIN_PASSWORD) + cookie firmada con HMAC.
// Suficiente para un piloto; para producción se recomienda usuarios por rol (p. ej. Supabase Auth).
import { createHmac, timingSafeEqual } from "node:crypto";
import type { AstroCookies } from "astro";

const COOKIE = "gte_admin";
const MAX_AGE = 60 * 60 * 12; // 12 horas

const env = (k: string): string | undefined => (process.env[k] ?? (import.meta.env as any)[k]) || undefined;

function secret(): string | undefined {
	return env("GTE_SESSION_SECRET") ?? env("GTE_ADMIN_PASSWORD");
}

function sign(payload: string): string {
	return createHmac("sha256", secret()!).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
	const A = Buffer.from(a);
	const B = Buffer.from(b);
	return A.length === B.length && timingSafeEqual(A, B);
}

export function adminConfigured(): boolean {
	return Boolean(env("GTE_ADMIN_PASSWORD"));
}

export function checkPassword(pw: unknown): boolean {
	const real = env("GTE_ADMIN_PASSWORD");
	return Boolean(real) && typeof pw === "string" && safeEqual(pw, real!);
}

export function startSession(cookies: AstroCookies) {
	const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
	cookies.set(COOKIE, `${exp}.${sign(exp)}`, {
		httpOnly: true,
		secure: import.meta.env.PROD,
		sameSite: "strict",
		path: "/",
		maxAge: MAX_AGE,
	});
}

export function endSession(cookies: AstroCookies) {
	cookies.delete(COOKIE, { path: "/" });
}

export function isAdmin(cookies: AstroCookies): boolean {
	if (!secret()) return false;
	const v = cookies.get(COOKIE)?.value;
	if (!v) return false;
	const [exp, sig] = v.split(".");
	if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
	return Number(exp) > Date.now() / 1000;
}
