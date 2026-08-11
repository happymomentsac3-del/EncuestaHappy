'use client';

import { useState } from 'react';

export default function LoginScreen({ onLogin, loading, error, config }) {
  const [password, setPassword] = useState('');
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4">
      <form
        onSubmit={(e) => { e.preventDefault(); onLogin(password); }}
        className="w-full max-w-sm rounded-[20px] bg-white p-8 text-center shadow-xl shadow-ink/10"
      >
        <img
          src={config?.logo_url || '/logo.png'}
          alt={config?.nombre_empresa || 'Happy Moments'}
          className="mx-auto mb-4 h-12 w-12 rounded-xl object-cover"
        />
        <h1 className="mb-1 font-display text-xl font-semibold">Panel de administración</h1>
        <p className="mb-5 text-sm text-gray-500">{config?.nombre_empresa || 'Happy Moments'} — Encuestas de satisfacción</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          className="mb-3 w-full rounded-xl border-[1.5px] border-gray-200 px-4 py-3 text-center"
        />
        {error && <p className="mb-3 text-sm text-coral-dark">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-br from-coral to-violet py-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
