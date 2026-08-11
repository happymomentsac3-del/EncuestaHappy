import { NextResponse } from 'next/server';
import { signSession } from '../../../lib/auth';

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const { password } = body;

  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false, error: 'Contraseña incorrecta' }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set('hm_admin_session', signSession(), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 horas
  });
  return response;
}
