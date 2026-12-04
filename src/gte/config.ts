// Plataforma de escucha comunitaria GTE — configuración por programa.
// Para añadir otro programa (p. ej. Encuentros con Propósito) basta con agregar
// una entrada a PROGRAMS con su propio catálogo, actividades y textos aprobados.
// Los resultados se guardan con program_id, así que nunca se mezclan entre programas.

import catalogoVMM from "./data/localidades-vmm.json";

export type Localidad = {
	id: string;
	municipio: string;
	comunidad: string;
	fecha: string | null;
	lugar: string;
	estado_programacion: "programada" | "sin_fecha" | string;
	campo?: string;
	proyecto?: string;
};

export type Option = { value: string; label: string; icon?: string; exclusive?: boolean };

export type Program = {
	id: string; // se guarda en cada respuesta
	slug: string; // ruta pública: /gte/<slug>
	name: string;
	region: string;
	concept: string;
	surveyVersion: string;
	consentVersion: string;
	assetsBase: string;
	localidades: Localidad[];
	/** Solo se muestran las jornadas habilitadas (Los Tendidos queda fuera hasta confirmar fecha). */
	isEnabled: (l: Localidad) => boolean;
	activities: Option[];
	/** Pregunta de nombre (q02): desactivada en modo anónimo hasta que GTE la apruebe. */
	askName: boolean;
	/** URL del aviso de tratamiento de datos aprobada por GTE. null = pendiente (no publicar en producción). */
	privacyUrl: string | null;
	satisfactionTarget: number; // meta de referencia, pendiente de confirmación
	minCellSize: number; // umbral para ocultar desgloses identificables
	texts: {
		heroTitle: string;
		heroLead: string;
		intro: string;
		closing: string;
		closingTagline: string;
	};
};

export const AGE_BANDS: Option[] = [
	{ value: "18-28", label: "18 – 28 años" },
	{ value: "29-44", label: "29 – 44 años" },
	{ value: "45-59", label: "45 – 59 años" },
	{ value: "60+", label: "60 años o más" },
	{ value: "na", label: "Prefiero no responder" },
];

export const SATISFACTION: Option[] = [
	{ value: "1", label: "Muy mala" },
	{ value: "2", label: "Mala" },
	{ value: "3", label: "Regular" },
	{ value: "4", label: "Buena" },
	{ value: "5", label: "Excelente" },
];

export const CLOSENESS: Option[] = [
	{ value: "mucho_mas", label: "Mucho más cercana" },
	{ value: "poco_mas", label: "Un poco más cercana" },
	{ value: "igual", label: "Igual que antes" },
	{ value: "menos", label: "Menos cercana" },
	{ value: "no_se", label: "No sé" },
];

export const CHANNEL: Option[] = [
	{ value: "si", label: "Sí" },
	{ value: "no", label: "No" },
	{ value: "no_seguro", label: "No estoy seguro(a)" },
];

export const NAVIDAD_VMM_2026: Program = {
	id: "navidad-vmm-2026",
	slug: "navidad-vmm-2026",
	name: "Gran Tierra en Mi Comunidad – Modo Navidad 2026",
	region: "Valle Medio del Magdalena",
	concept: "La magia de lo que construimos juntos",
	surveyVersion: "navidad-vmm-2026.v1",
	consentVersion: "borrador-2026-12-03",
	assetsBase: "/gte/navidad-vmm-2026",
	localidades: catalogoVMM as Localidad[],
	isEnabled: (l) => l.estado_programacion === "programada",
	activities: [
		{ value: "feria_infantil", label: "Feria infantil", icon: "feria.svg" },
		{ value: "juegos_tradicionales", label: "Juegos tradicionales", icon: "juegos.svg" },
		{ value: "manualidades", label: "Manualidades creativas", icon: "manualidades.svg" },
		{ value: "obra_teatro", label: "Obra de teatro", icon: "teatro.svg" },
		{ value: "bingo_familiar", label: "Bingo familiar", icon: "bingo.svg" },
		{ value: "olla_comunitaria", label: "Olla comunitaria", icon: "olla.svg" },
		{ value: "ninguna", label: "Ninguna", exclusive: true },
		{ value: "no_participe", label: "No participé en estas actividades", exclusive: true },
	],
	askName: false,
	privacyUrl: null,
	satisfactionTarget: 85,
	minCellSize: 5,
	texts: {
		heroTitle: "¡Gracias por compartir con nosotros!",
		heroLead: "Gran Tierra en Mi Comunidad · Modo Navidad 2026",
		intro:
			"Queremos conocer cómo viviste esta jornada de Navidad. Tus respuestas nos ayudan a mejorar los espacios que compartimos contigo y tu comunidad. Responder te tomará aproximadamente 2 minutos.",
		closing:
			"¡Gracias por compartir tu opinión! Escucharte nos permite seguir aprendiendo y mejorando los espacios de encuentro con tu comunidad.",
		closingTagline: "La magia de lo que construimos juntos.",
	},
};

export const PROGRAMS: Record<string, Program> = {
	[NAVIDAD_VMM_2026.slug]: NAVIDAD_VMM_2026,
};

export function getProgram(slug: string | undefined): Program | undefined {
	return slug ? PROGRAMS[slug] : undefined;
}

export function enabledLocalidades(p: Program): Localidad[] {
	return p.localidades.filter(p.isEnabled);
}

export function findLocalidad(p: Program, id: string | null | undefined): Localidad | undefined {
	return id ? p.localidades.find((l) => l.id === id) : undefined;
}
