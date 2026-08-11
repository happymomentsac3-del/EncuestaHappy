import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { isValidSession } from '../../../lib/auth';

export async function GET(request) {
  const token = request.cookies.get('hm_admin_session')?.value;
  if (!isValidSession(token)) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    // Aún no se conectó Supabase: el dashboard usará datos de demostración.
    return NextResponse.json({ configured: false, respuestas: [] });
  }

  const supabase = createClient(url, serviceKey);
  const { data, error } = await supabase
    .from('respuestas')
    .select('*')
    .order('creado_en', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ configured: true, respuestas: data });
}
