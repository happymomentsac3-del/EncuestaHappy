'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';

const EMPTY = {
  nombre_empresa: 'Happy Moments',
  logo_url: '',
  color_primario: '#FF5470',
  color_secundario: '#7C5CFC',
  contacto_telefono: '',
  contacto_email: '',
  mensaje_bienvenida: '',
  mensaje_agradecimiento: '',
  requiere_confirmacion: false,
};

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-gray-500">{label}</span>
      {children}
    </label>
  );
}

const inputClass = 'w-full rounded-xl border-[1.5px] border-gray-200 px-3 py-2 text-sm';

export default function ConfiguracionTab({ initialConfig, demoMode, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialConfig) setForm({ ...EMPTY, ...initialConfig });
  }, [initialConfig]);

  const set = (key) => (e) => {
    const value = e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const result = await onSave(form);
    setSaving(false);
    if (result?.error) setError(result.error);
    else setSaved(true);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold">Configuración</h1>
        <p className="text-sm text-gray-500">Personaliza la app sin tocar el código</p>
      </div>

      {demoMode && (
        <p className="mb-5 rounded-xl bg-yellow/20 px-3 py-2 text-sm text-ink">
          Conecta Supabase (ver README) para poder guardar estos cambios de forma permanente.
        </p>
      )}

      <form onSubmit={handleSubmit} className="max-w-2xl rounded-2xl border border-gray-100 bg-white p-6">
        <p className="mb-3 text-sm font-semibold">Identidad</p>
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Nombre de la empresa">
            <input className={inputClass} value={form.nombre_empresa} onChange={set('nombre_empresa')} />
          </Field>
          <Field label="URL del logotipo">
            <input className={inputClass} value={form.logo_url || ''} onChange={set('logo_url')} placeholder="https://..." />
          </Field>
          <Field label="Color primario">
            <div className="flex items-center gap-2">
              <input type="color" value={form.color_primario} onChange={set('color_primario')} className="h-9 w-12 rounded-lg border-[1.5px] border-gray-200" />
              <input className={inputClass} value={form.color_primario} onChange={set('color_primario')} />
            </div>
          </Field>
          <Field label="Color secundario">
            <div className="flex items-center gap-2">
              <input type="color" value={form.color_secundario} onChange={set('color_secundario')} className="h-9 w-12 rounded-lg border-[1.5px] border-gray-200" />
              <input className={inputClass} value={form.color_secundario} onChange={set('color_secundario')} />
            </div>
          </Field>
        </div>

        <p className="mb-3 text-sm font-semibold">Contacto</p>
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Teléfono">
            <input className={inputClass} value={form.contacto_telefono || ''} onChange={set('contacto_telefono')} placeholder="33 2599 2152" />
          </Field>
          <Field label="Correo">
            <input className={inputClass} value={form.contacto_email || ''} onChange={set('contacto_email')} placeholder="contacto@happymoments.mx" />
          </Field>
        </div>

        <p className="mb-3 text-sm font-semibold">Mensajes de la encuesta</p>
        <div className="mb-6 flex flex-col gap-4">
          <Field label="Mensaje de bienvenida">
            <textarea className={inputClass} rows={2} value={form.mensaje_bienvenida} onChange={set('mensaje_bienvenida')} />
          </Field>
          <Field label="Mensaje de agradecimiento (al finalizar)">
            <textarea className={inputClass} rows={2} value={form.mensaje_agradecimiento} onChange={set('mensaje_agradecimiento')} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.requiere_confirmacion} onChange={set('requiere_confirmacion')} />
            Pedir confirmación antes de enviar la encuesta
          </label>
        </div>

        {error && <p className="mb-3 text-sm text-coral-dark">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-br from-coral to-violet px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saved && <Check size={15} />} {saving ? 'Guardando…' : saved ? 'Guardado' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  );
}
