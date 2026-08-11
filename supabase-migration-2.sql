-- ============================================================
-- Happy Moments — Migración 2
-- ============================================================
-- Ejecuta este script completo en: Supabase -> SQL Editor -> New query
-- (Es seguro correrlo aunque ya tengas datos: no borra nada existente)

-- ---------- Contratos: fecha de respuesta + contrato de pruebas ----------
alter table contratos add column if not exists respondido_en timestamptz;
alter table contratos add column if not exists es_prueba boolean not null default false;

-- ---------- Respuestas: texto libre cuando el tipo de evento es "Otro" ----------
alter table respuestas add column if not exists evento_otro text;

-- Permite renombrar el código de un contrato sin romper sus respuestas ya guardadas,
-- y si se borra un contrato, sus respuestas anteriores se conservan (solo se desvinculan).
alter table respuestas drop constraint if exists respuestas_contrato_fkey;
alter table respuestas
  add constraint respuestas_contrato_fkey
  foreign key (contrato) references contratos(codigo)
  on update cascade on delete set null;

-- ---------- Configuración general del sitio (una sola fila) ----------
create table if not exists configuracion (
  id int primary key default 1,
  nombre_empresa text not null default 'Happy Moments',
  logo_url text,
  color_primario text not null default '#FF5470',
  color_secundario text not null default '#7C5CFC',
  contacto_telefono text,
  contacto_email text,
  mensaje_bienvenida text not null default 'Tu opinión nos ayuda a mejorar cada fiesta. Son solo 2 minutos.',
  mensaje_agradecimiento text not null default 'Tu opinión nos ayuda a hacer que cada evento sea un Happy Moment.',
  requiere_confirmacion boolean not null default false,
  constraint solo_una_fila check (id = 1)
);

alter table configuracion enable row level security;

drop policy if exists "lectura publica de configuracion" on configuracion;
create policy "lectura publica de configuracion" on configuracion
  for select using (true);

insert into configuracion (id) values (1) on conflict (id) do nothing;

-- ---------- Permisos explícitos para el rol "anon" ----------
-- Supabase generalmente ya expone las tablas automáticamente, pero en
-- proyectos nuevos esa opción puede venir desactivada por defecto. Estos
-- GRANT aseguran que el portal del cliente funcione de cualquier forma,
-- y limitan qué columnas puede tocar (defensa adicional junto con RLS).
-- Van después de crear "configuracion" porque necesitan que la tabla ya exista.
grant usage on schema public to anon;
grant select on contratos to anon;
grant update (respondido, respondido_en) on contratos to anon;
grant insert on respuestas to anon;
grant select on configuracion to anon;

-- ---------- Contrato especial de pruebas ----------
-- Siempre válido, nunca se marca como respondido, se puede usar ilimitadamente.
-- Se guarda en mayúsculas porque la app convierte automáticamente a mayúsculas
-- cualquier código que se escriba (igual que con los contratos HM-2026-...);
-- por eso "prueba01" escrito así también funcionará sin problema.
-- Puedes renombrarlo desde el módulo de Contratos si lo deseas (el flag es_prueba
-- es lo que le da su comportamiento especial, no el texto en sí).
insert into contratos (codigo, cliente, respondido, es_prueba)
values ('PRUEBA01', 'Contrato de pruebas', false, true)
on conflict (codigo) do update set es_prueba = true;
