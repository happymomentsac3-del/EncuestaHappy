-- ============================================================
-- Happy Moments — Migración 3 (Dashboard avanzado)
-- ============================================================
-- Ejecuta este script completo en: Supabase -> SQL Editor -> New query
-- (Seguro de correr aunque ya tengas datos: no borra nada existente)

-- ---------- Respuestas: de dónde llegó el cliente ----------
alter table respuestas add column if not exists fuente text;

-- ---------- Contratos: teléfono de contacto (opcional) ----------
alter table contratos add column if not exists telefono text;

-- No se requieren permisos nuevos para "anon": ya tiene INSERT sobre toda la
-- tabla "respuestas" (incluye la columna nueva "fuente"), y "telefono" en
-- contratos solo se edita desde el panel admin (con la service role key).
