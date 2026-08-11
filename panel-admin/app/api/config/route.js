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
  if (!admin) return NextResponse.json({ configured: false, configuracion: null });

  const { data, error } = await admin.from('configuracion').select('*').eq('id', 1).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ configured: true, configuracion: data });
}

export async function PUT(request) {
  const token = request.cookies.get('hm_admin_session')?.value;
  if (!isValidSession(token)) return unauthorized();

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 400 });

  const body = await request.json().catch(() => ({}));
  const updates = {
    nombre_empresa: body.nombre_empresa || 'Happy Moments',
    logo_url: body.logo_url || null,
    color_primario: body.color_primario || '#FF5470',
    color_secundario: body.color_secundario || '#7C5CFC',
    contacto_telefono: body.contacto_telefono || null,
    contacto_email: body.contacto_email || null,
    mensaje_bienvenida: body.mensaje_bienvenida || '',
    mensaje_agradecimiento: body.mensaje_agradecimiento || '',
    requiere_confirmacion: Boolean(body.requiere_confirmacion),
  };

  const { data, error } = await admin
    .from('configuracion')
    .update(updates)
    .eq('id', 1)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ configuracion: data });
}
