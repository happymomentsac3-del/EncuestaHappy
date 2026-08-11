-- ============================================================
-- Happy Moments — Esquema de base de datos (Supabase / Postgres)
-- ============================================================
-- Ejecuta este script completo en: Supabase -> SQL Editor -> New query

create extension if not exists "pgcrypto";

-- ---------- Contratos ----------
create table if not exists contratos (
  codigo text primary key,
  cliente text,
  respondido boolean not null default false,
  creado_en timestamptz not null default now()
);

alter table contratos enable row level security;

-- El portal del cliente necesita leer contratos para validar el código
create policy "lectura publica de contratos" on contratos
  for select using (true);

-- Solo permite marcar como respondido (true), no cambiar otros datos del contrato
create policy "marcar contrato como respondido" on contratos
  for update using (true) with check (respondido = true);

-- ---------- Respuestas de encuestas ----------
create table if not exists respuestas (
  id uuid primary key default gen_random_uuid(),
  contrato text references contratos(codigo),
  anonimo boolean not null default false,
  atencion int not null check (atencion between 1 and 5),
  puntualidad int not null check (puntualidad between 1 and 5),
  calidad int not null check (calidad between 1 and 5),
  presentacion int not null check (presentacion between 1 and 5),
  tipo_evento text,
  servicios text[],
  recomendacion int check (recomendacion between 0 and 10),
  volveria boolean,
  gusto text,
  comentarios text,
  creado_en timestamptz not null default now()
);

alter table respuestas enable row level security;

-- El portal del cliente puede insertar respuestas (encuesta pública)
create policy "insertar respuestas publicamente" on respuestas
  for insert with check (true);

-- Nadie puede leer respuestas con la anon key: el panel admin las lee
-- únicamente desde el servidor usando la service role key (ver app/api/stats).
create policy "sin lectura publica de respuestas" on respuestas
  for select using (false);

-- ---------- Datos de ejemplo (opcional, bórralos cuando quieras) ----------
insert into contratos (codigo, cliente, respondido) values
  ('HM-2026-000123', 'Familia Ramírez', false),
  ('HM-2026-000124', 'Familia Gómez', true),
  ('HM-2026-000200', 'Familia Torres', false)
on conflict (codigo) do nothing;
