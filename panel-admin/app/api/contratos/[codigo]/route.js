import { NextResponse } from 'next/server';
import { isValidSession } from '../../../../lib/auth';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';

function unauthorized() {
  return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
}

export async function PATCH(request, { params }) {
  const token = request.cookies.get('hm_admin_session')?.value;
  if (!isValidSession(token)) return unauthorized();

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const updates = {};
  if (typeof body.codigo === 'string' && body.codigo.trim()) {
    updates.codigo = body.codigo.trim().toUpperCase();
  }
  if ('cliente' in body) updates.cliente = body.cliente || null;
  if ('telefono' in body) updates.telefono = body.telefono || null;
  if ('respondido' in body) updates.respondido = Boolean(body.respondido);
  if ('es_prueba' in body) updates.es_prueba = Boolean(body.es_prueba);

  const codigoActual = decodeURIComponent(params.codigo);

  const { data, error } = await admin
    .from('contratos')
    .update(updates)
    .eq('codigo', codigoActual)
    .select()
    .single();

  if (error) {
    const message = error.code === '23505' ? 'Ya existe un contrato con ese código.' : error.message;
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ contrato: data });
}

export async function DELETE(request, { params }) {
  const token = request.cookies.get('hm_admin_session')?.value;
  if (!isValidSession(token)) return unauthorized();

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 400 });

  const codigoActual = decodeURIComponent(params.codigo);
  const { error } = await admin.from('contratos').delete().eq('codigo', codigoActual);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
