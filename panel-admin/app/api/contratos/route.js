import { NextResponse } from 'next/server';
import { isValidSession } from '../../../lib/auth';
import { getSupabaseAdmin } from '../../../lib/supabaseAdmin';

function unauthorized() {
  return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
}

export async function GET(request) {
  const token = request.cookies.get('hm_admin_session')?.value;
  if (!isValidSession(token)) return unauthorized();

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ configured: false, contratos: [] });

  const { data, error } = await admin
    .from('contratos')
    .select('*')
    .order('creado_en', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ configured: true, contratos: data });
}

export async function POST(request) {
  const token = request.cookies.get('hm_admin_session')?.value;
  if (!isValidSession(token)) return unauthorized();

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const codigo = (body.codigo || '').trim().toUpperCase();
  if (!codigo) {
    return NextResponse.json({ error: 'El código de contrato es obligatorio.' }, { status: 400 });
  }

  const { data, error } = await admin
    .from('contratos')
    .insert({ codigo, cliente: body.cliente || null, telefono: body.telefono || null, es_prueba: Boolean(body.es_prueba) })
    .select()
    .single();

  if (error) {
    const message = error.code === '23505' ? 'Ya existe un contrato con ese código.' : error.message;
    return NextResponse.json({ error: message }, { status: 400 });
  }
  return NextResponse.json({ contrato: data });
}
