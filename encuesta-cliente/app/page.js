'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2,
  Star, ThumbsDown, ThumbsUp, Ticket,
} from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabaseClient';

/* ============================================================
   Configuración por defecto (se usa mientras carga o si la
   tabla "configuracion" todavía no existe / no está conectada)
   ============================================================ */

const DEFAULT_CONFIG = {
  nombre_empresa: 'Happy Moments',
  logo_url: '/logo.png',
  color_primario: '#FF5470',
  color_secundario: '#7C5CFC',
  mensaje_bienvenida: 'Tu opinión nos ayuda a mejorar cada fiesta. Son solo 2 minutos.',
  mensaje_agradecimiento: 'Tu opinión nos ayuda a hacer que cada evento sea un Happy Moment.',
  requiere_confirmacion: false,
};

/* ============================================================
   Preguntas de la encuesta
   ============================================================ */

const QUESTIONS = [
  { id: 'atencion', type: 'star', prompt: 'Atención recibida', required: true },
  { id: 'puntualidad', type: 'star', prompt: 'Puntualidad', required: true },
  { id: 'calidad', type: 'star', prompt: 'Calidad del servicio', required: true },
  { id: 'presentacion', type: 'faces', prompt: 'Presentación del personal', required: true },
  {
    id: 'fuente', type: 'multiple', prompt: '¿Cómo te enteraste de nosotros?', required: true,
    options: ['Facebook', 'Instagram', 'WhatsApp', 'Recomendación', 'Página web', 'Google', 'Ya soy cliente', 'Otro'],
  },
  {
    id: 'tipoEvento', type: 'multiple', prompt: '¿Qué tipo de evento fue?', required: true,
    options: ['Cumpleaños', 'Boda', 'XV años', 'Baby Shower', 'Evento empresarial', 'Otro'],
    hasOtro: true,
  },
  {
    id: 'servicios', type: 'checkbox', prompt: '¿Qué servicios utilizaste?', required: true,
    options: ['Brincolines', 'Candy bar', 'Decoración con globos', 'Snack'],
  },
  { id: 'recomendacion', type: 'scale10', prompt: '¿Qué tan probable es que nos recomiendes?', required: true },
  { id: 'volveria', type: 'yesno', prompt: '¿Volverías a contratar nuestros servicios?', required: true },
  { id: 'gusto', type: 'text', prompt: '¿Qué fue lo que más te gustó?', required: true },
  { id: 'comentarios', type: 'textarea', prompt: 'Comentarios adicionales', required: false },
];

const FACES = ['😖', '😕', '😐', '🙂', '😄'];

// Contratos de ejemplo usados solo cuando Supabase no está configurado (modo demo local)
const DEMO_CONTRACTS = {
  'HM-2026-000123': { cliente: 'Familia Ramírez', respondido: false, esPrueba: false },
  'HM-2026-000124': { cliente: 'Familia Gómez', respondido: true, esPrueba: false },
  PRUEBA01: { cliente: 'Contrato de pruebas', respondido: false, esPrueba: true },
};

/* ============================================================
   Controles de pregunta
   ============================================================ */

function StarInput({ value, onChange }) {
  return (
    <div className="flex justify-center gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} onClick={() => onChange(n)} aria-label={`${n} estrellas`} className="p-1">
          <Star
            size={40}
            fill={value >= n ? '#FFC93C' : 'none'}
            color={value >= n ? '#FFC93C' : '#DDD7EE'}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}

function FacesInput({ value, onChange }) {
  return (
    <div className="flex justify-center gap-3">
      {FACES.map((f, i) => {
        const n = i + 1;
        const selected = value === n;
        return (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border-[1.5px] text-2xl transition ${
              selected ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary-tint)] scale-105' : 'border-gray-200'
            }`}
          >
            {f}
          </button>
        );
      })}
    </div>
  );
}

function ScaleTenInput({ value, onChange }) {
  return (
    <div className="grid grid-cols-6 justify-center gap-2 sm:grid-cols-11">
      {Array.from({ length: 11 }).map((_, n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`rounded-lg border-[1.5px] py-2 font-semibold transition ${
            value === n ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white' : 'border-gray-200'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

function YesNoInput({ value, onChange }) {
  return (
    <div className="flex justify-center gap-4">
      <button
        onClick={() => onChange('si')}
        className={`flex items-center gap-2 rounded-2xl border-[1.5px] px-6 py-3 transition ${
          value === 'si' ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white' : 'border-gray-200'
        }`}
      >
        <ThumbsUp size={18} /> Sí
      </button>
      <button
        onClick={() => onChange('no')}
        className={`flex items-center gap-2 rounded-2xl border-[1.5px] px-6 py-3 transition ${
          value === 'no' ? 'border-ink bg-ink text-white' : 'border-gray-200'
        }`}
      >
        <ThumbsDown size={18} /> No
      </button>
    </div>
  );
}

function MultipleInput({ options, value, onChange, hasOtro, otroValue, onOtroChange }) {
  return (
    <div className="flex flex-col gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`rounded-2xl border-[1.5px] px-4 py-3 text-left transition ${
            value === opt ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary-tint)]' : 'border-gray-200'
          }`}
        >
          {opt}
        </button>
      ))}
      {hasOtro && value === 'Otro' && (
        <input
          autoFocus
          value={otroValue || ''}
          onChange={(e) => onOtroChange(e.target.value)}
          placeholder="Especifica el tipo de evento..."
          className="mt-1 w-full rounded-xl border-[1.5px] border-gray-200 px-4 py-3"
        />
      )}
    </div>
  );
}

function CheckboxInput({ options, value = [], onChange }) {
  const toggle = (opt) => onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  return (
    <div className="flex flex-col gap-2">
      {options.map((opt) => {
        const selected = value.includes(opt);
        return (
          <button
            key={opt}
            onClick={() => toggle(opt)}
            className={`flex items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-left transition ${
              selected ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary-tint)]' : 'border-gray-200'
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-md border-[1.5px] ${
                selected ? 'border-[var(--brand-secondary)] bg-[var(--brand-secondary)]' : 'border-gray-200'
              }`}
            >
              {selected && <Check size={14} color="white" />}
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   Página principal
   ============================================================ */

export default function EncuestaClientePage() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [step, setStep] = useState('welcome'); // welcome | contract | survey | thanks
  const [contractInput, setContractInput] = useState('');
  const [contractMsg, setContractMsg] = useState(null);
  const [contractInfo, setContractInfo] = useState(null); // { code, cliente, esPrueba }
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured) return;
    supabase.from('configuracion').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) setConfig((c) => ({ ...c, ...data, logo_url: data.logo_url || c.logo_url }));
    });
  }, []);

  const total = QUESTIONS.length;
  const q = QUESTIONS[qIndex];

  const setAnswer = (val) => setAnswers((a) => ({ ...a, [q.id]: val }));

  const isAnswered = (question) => {
    const v = answers[question.id];
    if (question.hasOtro && v === 'Otro') {
      const otro = answers[`${question.id}_otro`];
      if (!otro || !otro.trim()) return false;
    }
    if (!question.required) return true;
    if (question.type === 'checkbox') return Array.isArray(v) && v.length > 0;
    return v !== undefined && v !== null && v !== '';
  };

  const submitContract = async () => {
    const code = contractInput.trim().toUpperCase();
    if (!code) return;
    setChecking(true);
    setContractMsg(null);

    if (!supabaseConfigured) {
      const info = DEMO_CONTRACTS[code];
      setChecking(false);
      if (!info) return setContractMsg({ type: 'error', text: 'Ese número de contrato no existe. Verifica e inténtalo de nuevo.' });
      if (info.respondido && !info.esPrueba) return setContractMsg({ type: 'done', text: 'Esta encuesta ya fue respondida anteriormente. ¡Gracias!' });
      setContractInfo({ code, cliente: info.cliente, esPrueba: info.esPrueba });
      setStep('survey');
      return;
    }

    const { data, error } = await supabase.from('contratos').select('*').eq('codigo', code).maybeSingle();
    setChecking(false);
    if (error) return setContractMsg({ type: 'error', text: 'No pudimos validar tu contrato. Intenta de nuevo en unos segundos.' });
    if (!data) return setContractMsg({ type: 'error', text: 'Ese número de contrato no existe. Verifica e inténtalo de nuevo.' });
    if (data.respondido && !data.es_prueba) return setContractMsg({ type: 'done', text: 'Esta encuesta ya fue respondida anteriormente. ¡Gracias!' });
    setContractInfo({ code, cliente: data.cliente, esPrueba: data.es_prueba });
    setStep('survey');
  };

  const finishSurvey = async () => {
    setSubmitting(true);
    setConfirming(false);
    const row = {
      contrato: contractInfo.code,
      anonimo: false,
      atencion: answers.atencion,
      puntualidad: answers.puntualidad,
      calidad: answers.calidad,
      presentacion: answers.presentacion,
      tipo_evento: answers.tipoEvento,
      evento_otro: answers.tipoEvento === 'Otro' ? (answers.tipoEvento_otro || null) : null,
      servicios: answers.servicios || [],
      fuente: answers.fuente || null,
      recomendacion: answers.recomendacion,
      volveria: answers.volveria === 'si',
      gusto: answers.gusto,
      comentarios: answers.comentarios || null,
    };

    if (supabaseConfigured) {
      await supabase.from('respuestas').insert(row);
      if (!contractInfo.esPrueba) {
        await supabase.from('contratos')
          .update({ respondido: true, respondido_en: new Date().toISOString() })
          .eq('codigo', contractInfo.code);
      }
    } else {
      // eslint-disable-next-line no-console
      console.log('Modo demo (Supabase no configurado) — respuesta simulada:', row);
    }
    setSubmitting(false);
    setStep('thanks');
  };

  const goNext = async () => {
    if (qIndex < total - 1) {
      setQIndex((i) => i + 1);
    } else if (config.requiere_confirmacion) {
      setConfirming(true);
    } else {
      await finishSurvey();
    }
  };

  const goBack = () => {
    if (confirming) return setConfirming(false);
    if (qIndex > 0) setQIndex((i) => i - 1);
    else setStep('contract');
  };

  const restart = () => {
    setStep('welcome');
    setContractInput('');
    setContractMsg(null);
    setContractInfo(null);
    setQIndex(0);
    setAnswers({});
    setConfirming(false);
  };

  const confetti = useMemo(() => {
    const colors = [config.color_primario, config.color_secundario, '#FFC93C'];
    return Array.from({ length: 26 }).map((_, i) => ({
      left: Math.round(Math.random() * 100),
      delay: (Math.random() * 0.6).toFixed(2),
      duration: (1.4 + Math.random() * 0.8).toFixed(2),
      color: colors[i % colors.length],
      size: 6 + Math.round(Math.random() * 6),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.color_primario, config.color_secundario]);

  const brandVars = {
    '--brand-primary': config.color_primario,
    '--brand-secondary': config.color_secundario,
    '--brand-secondary-tint': `color-mix(in srgb, ${config.color_secundario} 10%, white)`,
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4 sm:p-8" style={brandVars}>
      <div className="w-full" style={{ maxWidth: 480 }}>
        <div className="mb-3 flex items-center justify-center gap-2">
          <img src={config.logo_url} alt={config.nombre_empresa} className="h-10 w-10 rounded-xl object-cover" />
          <span className="font-display text-lg font-semibold">{config.nombre_empresa}</span>
        </div>

        {!supabaseConfigured && (
          <p className="mb-4 rounded-xl bg-yellow/20 px-3 py-2 text-center text-xs text-ink">
            Modo demo: conecta Supabase (ver README) para guardar respuestas reales.
          </p>
        )}

        {step === 'welcome' && (
          <div className="animate-fade-in rounded-[20px] bg-white p-8 text-center shadow-xl shadow-ink/10">
            <h1 className="mb-2 font-display text-2xl font-semibold">¿Cómo estuvo tu evento?</h1>
            <p className="mb-6 text-sm text-gray-500">{config.mensaje_bienvenida}</p>
            <button
              onClick={() => setStep('contract')}
              className="w-full rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] py-3 font-semibold text-white"
            >
              Comenzar
            </button>
          </div>
        )}

        {step === 'contract' && (
          <div className="animate-fade-in rounded-[20px] bg-white p-8 text-center shadow-xl shadow-ink/10">
            <Ticket size={28} color={config.color_secundario} className="mx-auto mb-2" />
            <h2 className="mb-1 font-display text-xl font-semibold">Ingresa tu contrato</h2>
            <p className="mb-5 text-sm text-gray-500">Formato: HM-2026-000123</p>
            <input
              value={contractInput}
              onChange={(e) => { setContractInput(e.target.value); setContractMsg(null); }}
              placeholder="HM-2026-000123"
              className="mb-3 w-full rounded-xl border-[1.5px] border-gray-200 py-3 text-center text-base"
            />
            {contractMsg && (
              <p className={`mb-3 text-sm ${contractMsg.type === 'error' ? 'text-coral-dark' : 'text-gray-500'}`}>
                {contractMsg.text}
              </p>
            )}
            <button
              onClick={submitContract}
              disabled={checking}
              className="mb-2 w-full rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] py-3 font-semibold text-white disabled:opacity-50"
            >
              {checking ? 'Validando…' : 'Continuar'}
            </button>
            <button onClick={() => setStep('welcome')} className="text-sm text-gray-500">Volver</button>
          </div>
        )}

        {step === 'survey' && (
          <div className="animate-fade-in rounded-[20px] bg-white shadow-xl shadow-ink/10">
            <div className="p-6 pb-0">
              <div className="mb-1 flex items-center gap-1.5">
                {QUESTIONS.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full transition-all ${
                      i < qIndex ? 'w-2 bg-[var(--brand-primary)]' : i === qIndex ? 'w-6 bg-[var(--brand-secondary)]' : 'w-2 bg-gray-200'
                    }`}
                  />
                ))}
              </div>
              <p className="mb-5 text-xs text-gray-400">
                Pregunta {qIndex + 1} de {total} · se guarda automáticamente
              </p>
            </div>
            <div className="ticket-divider" />

            {!confirming ? (
              <>
                <div key={q.id} className="animate-fade-in p-6" style={{ minHeight: 220 }}>
                  <h2 className="mb-6 text-center font-display text-lg font-semibold">{q.prompt}</h2>
                  {q.type === 'star' && <StarInput value={answers[q.id]} onChange={setAnswer} />}
                  {q.type === 'faces' && <FacesInput value={answers[q.id]} onChange={setAnswer} />}
                  {q.type === 'scale10' && <ScaleTenInput value={answers[q.id]} onChange={setAnswer} />}
                  {q.type === 'yesno' && <YesNoInput value={answers[q.id]} onChange={setAnswer} />}
                  {q.type === 'multiple' && (
                    <MultipleInput
                      options={q.options}
                      value={answers[q.id]}
                      onChange={setAnswer}
                      hasOtro={q.hasOtro}
                      otroValue={answers[`${q.id}_otro`]}
                      onOtroChange={(val) => setAnswers((a) => ({ ...a, [`${q.id}_otro`]: val }))}
                    />
                  )}
                  {q.type === 'checkbox' && <CheckboxInput options={q.options} value={answers[q.id]} onChange={setAnswer} />}
                  {q.type === 'text' && (
                    <input
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswer(e.target.value)}
                      className="w-full rounded-xl border-[1.5px] border-gray-200 px-4 py-3"
                      placeholder="Escribe tu respuesta..."
                    />
                  )}
                  {q.type === 'textarea' && (
                    <textarea
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswer(e.target.value)}
                      rows={3}
                      className="w-full rounded-xl border-[1.5px] border-gray-200 px-4 py-3"
                      placeholder="Opcional..."
                    />
                  )}
                </div>
                <div className="flex gap-3 px-6 pb-6">
                  <button
                    onClick={goBack}
                    className="flex items-center justify-center rounded-xl border-[1.5px] border-gray-200 px-4 py-3"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    onClick={goNext}
                    disabled={!isAnswered(q) || submitting}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] py-3 font-semibold text-white disabled:opacity-40"
                  >
                    {qIndex === total - 1 ? 'Enviar' : 'Siguiente'} <ArrowRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div className="animate-fade-in p-6 text-center" style={{ minHeight: 220 }}>
                <h2 className="mb-3 font-display text-lg font-semibold">¿Confirmas enviar tu encuesta?</h2>
                <p className="mb-6 text-sm text-gray-500">Ya no podrás editar tus respuestas después de enviarla.</p>
                <button
                  onClick={finishSurvey}
                  disabled={submitting}
                  className="mb-2 w-full rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] py-3 font-semibold text-white disabled:opacity-50"
                >
                  {submitting ? 'Enviando…' : 'Sí, enviar'}
                </button>
                <button onClick={() => setConfirming(false)} className="text-sm text-gray-500">
                  Revisar mis respuestas
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'thanks' && (
          <div className="animate-fade-in relative overflow-hidden rounded-[20px] bg-white p-10 text-center shadow-xl shadow-ink/10">
            {confetti.map((c, i) => (
              <span
                key={i}
                className="confetti-piece"
                style={{
                  left: `${c.left}%`,
                  width: c.size,
                  height: c.size * 1.6,
                  background: c.color,
                  animationDelay: `${c.delay}s`,
                  animationDuration: `${c.duration}s`,
                }}
              />
            ))}
            <CheckCircle2 size={48} color={config.color_secundario} className="mx-auto mb-3" />
            <h2 className="mb-2 font-display text-2xl font-semibold">¡Gracias por tu tiempo!</h2>
            <p className="mb-6 text-sm text-gray-500">{config.mensaje_agradecimiento}</p>
            <button onClick={restart} className="text-sm font-semibold" style={{ color: config.color_secundario }}>
              Responder otra encuesta
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
