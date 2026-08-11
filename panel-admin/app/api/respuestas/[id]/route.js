import { NextResponse } from 'next/server';
import { isValidSession } from '../../../../lib/auth';
import { getSupabaseAdmin } from '../../../../lib/supabaseAdmin';

export async function DELETE(request, { params }) {
  const token = request.cookies.get('hm_admin_session')?.value;
  if (!isValidSession(token)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'Supabase no está configurado.' }, { status: 400 });

  const id = decodeURIComponent(params.id);

  const { data: respuesta, error: fetchError } = await admin
    .from('respuestas')
    .select('contrato')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) return NextResponse.json({ error: fetchError.message }, { status: 500 });

  const { error: deleteError } = await admin.from('respuestas').delete().eq('id', id);
  if (deleteError) return NextResponse.json({ error: deleteError.message }, { status: 500 });

  // El contrato vuelve a estar disponible para responder de nuevo.
  if (respuesta && respuesta.contrato) {
    await admin
      .from('contratos')
      .update({ respondido: false, respondido_en: null })
      .eq('codigo', respuesta.contrato);
  }

  return NextResponse.json({ ok: true });
}
