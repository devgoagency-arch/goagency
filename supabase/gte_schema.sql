-- Plataforma de escucha comunitaria GTE — esquema para Supabase (PostgreSQL)
-- Ejecutar una vez en Supabase → SQL Editor. Idempotente: se puede volver a correr.
--
-- Seguridad: RLS activado y SIN políticas → ni la clave pública (anon) ni usuarios
-- pueden leer ni escribir. Solo el servidor (Vercel) con la clave de servicio accede.

create table if not exists public.gte_responses (
  id                uuid primary key default gen_random_uuid(),
  idempotency_key   text not null unique,              -- evita duplicados por doble clic / reintento
  program_id        text not null,                     -- p. ej. navidad-vmm-2026 (nunca mezclar programas)
  survey_version    text not null,
  consent_version   text not null,
  event_id          text,                              -- id del catálogo (vmm-01…); null si "otra comunidad"
  other_community   text check (char_length(other_community) <= 80),
  other_municipio   text check (char_length(other_municipio) <= 60),
  respondent_name   text check (char_length(respondent_name) <= 80), -- desactivado por defecto (modo anónimo)
  age_band          text check (age_band in ('18-28','29-44','45-59','60+','na')),
  satisfaction      smallint check (satisfaction between 1 and 5),
  activities        text[] not null default '{}',
  recall            text check (char_length(recall) <= 300),
  recall_none       boolean not null default false,
  closeness         text check (closeness in ('mucho_mas','poco_mas','igual','menos','no_se')),
  channel_awareness text check (channel_awareness in ('si','no','no_seguro')),
  suggestions       text check (char_length(suggestions) <= 500),
  saw_intro         boolean not null default false,
  submitted_at      timestamptz not null default now(),  -- UTC; el tablero muestra America/Bogota
  is_test           boolean not null default false,
  constraint community_present check (event_id is not null or other_community is not null)
);

create index if not exists gte_responses_program_idx on public.gte_responses (program_id, is_test, submitted_at);

alter table public.gte_responses enable row level security;
-- (sin políticas a propósito)

-- Retención: ejemplo para borrar respuestas de un programa cuando GTE lo defina.
-- delete from public.gte_responses where program_id = 'navidad-vmm-2026' and submitted_at < now() - interval '24 months';
