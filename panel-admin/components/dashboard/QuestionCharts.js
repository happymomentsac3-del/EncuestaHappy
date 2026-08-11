'use client';

import { CATEGORIES } from '../dataUtils';

function QuestionCard({ title, total, children }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold">{title}</p>
        <span className="text-xs text-gray-400">{total} respuesta{total === 1 ? '' : 's'}</span>
      </div>
      {children}
    </div>
  );
}

function MiniBar({ label, count, pct, color = '#7C5CFC' }) {
  return (
    <div className="mb-1.5">
      <div className="mb-0.5 flex justify-between text-xs text-gray-500">
        <span>{label}</span>
        <span className="font-semibold text-ink">{count} · {pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function QuestionCharts({ stats, responses }) {
  const total = stats.total;

  const gustoResponses = responses.filter((r) => r.gusto && r.gusto.trim());
  const comentariosResponses = responses.filter((r) => r.comentarios && r.comentarios.trim());
  const recentQuotes = (arr, key) => [...arr]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3)
    .map((r) => r[key]);

  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Gráfica por cada pregunta</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CATEGORIES.map((c) => (
          <QuestionCard key={c.key} title={c.label} total={total}>
            <p className="mb-2 font-display text-2xl font-semibold">{stats.categoryAverages.find((x) => x.key === c.key)?.avg || 0}<span className="text-sm font-normal text-gray-400">/5</span></p>
            {[5, 4, 3, 2, 1].map((star) => {
              const count = (stats.categoryDistribution[c.key] || [])[star - 1] || 0;
              const pct = total ? Math.round((count / total) * 100) : 0;
              return <MiniBar key={star} label={`${star} ★`} count={count} pct={pct} />;
            })}
          </QuestionCard>
        ))}

        <QuestionCard title="¿Qué tipo de evento fue?" total={total}>
          {stats.tipoEventoRanking.length === 0 && <p className="text-xs text-gray-400">Sin datos.</p>}
          {stats.tipoEventoRanking.map((i) => <MiniBar key={i.name} label={i.name} count={i.count} pct={i.pct} color="#FF5470" />)}
        </QuestionCard>

        <QuestionCard title="¿Qué servicios utilizaste?" total={total}>
          {stats.serviciosRanking.length === 0 && <p className="text-xs text-gray-400">Sin datos.</p>}
          {stats.serviciosRanking.map((i) => <MiniBar key={i.name} label={i.name} count={i.count} pct={i.pct} color="#FFC93C" />)}
        </QuestionCard>

        <QuestionCard title="¿Cómo te enteraste de nosotros?" total={total}>
          {stats.fuenteRanking.length === 0 && <p className="text-xs text-gray-400">Sin datos.</p>}
          {stats.fuenteRanking.map((i) => <MiniBar key={i.name} label={i.name} count={i.count} pct={i.pct} color="#38BDF8" />)}
        </QuestionCard>

        <QuestionCard title="¿Nos recomendarías? (0-10)" total={total}>
          <div className="mb-3 flex justify-between text-xs">
            <span className="text-green-600 font-semibold">{stats.npsBreakdown.promoters} promotores</span>
            <span className="text-yellow-600 font-semibold">{stats.npsBreakdown.passives} pasivos</span>
            <span className="text-coral-dark font-semibold">{stats.npsBreakdown.detractors} detractores</span>
          </div>
          <div className="flex items-end gap-1" style={{ height: 60 }}>
            {stats.recomendacionDistribution.map((count, n) => {
              const max = Math.max(...stats.recomendacionDistribution, 1);
              return (
                <div key={n} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <div className="w-full rounded-t" style={{ height: `${(count / max) * 48}px`, background: n >= 9 ? '#22C55E' : n >= 7 ? '#FFC93C' : '#FF5470' }} />
                  <span className="text-[9px] text-gray-400">{n}</span>
                </div>
              );
            })}
          </div>
        </QuestionCard>

        <QuestionCard title="¿Volverías a contratar?" total={total}>
          <div className="flex gap-4">
            <div className="flex-1 rounded-xl bg-green-50 p-3 text-center">
              <p className="font-display text-xl font-semibold text-green-600">{stats.volveriaBreakdown.si}</p>
              <p className="text-xs text-gray-500">Sí ({total ? Math.round((stats.volveriaBreakdown.si / total) * 100) : 0}%)</p>
            </div>
            <div className="flex-1 rounded-xl bg-red-50 p-3 text-center">
              <p className="font-display text-xl font-semibold text-coral-dark">{stats.volveriaBreakdown.no}</p>
              <p className="text-xs text-gray-500">No ({total ? Math.round((stats.volveriaBreakdown.no / total) * 100) : 0}%)</p>
            </div>
          </div>
        </QuestionCard>

        <QuestionCard title="¿Qué fue lo que más te gustó?" total={gustoResponses.length}>
          {gustoResponses.length === 0 && <p className="text-xs text-gray-400">Sin respuestas todavía.</p>}
          <div className="flex flex-col gap-2">
            {recentQuotes(gustoResponses, 'gusto').map((text, i) => (
              <p key={i} className="rounded-lg bg-gray-50 p-2 text-xs text-gray-600">&ldquo;{text}&rdquo;</p>
            ))}
          </div>
        </QuestionCard>

        <QuestionCard title="Comentarios adicionales" total={comentariosResponses.length}>
          {comentariosResponses.length === 0 && <p className="text-xs text-gray-400">Sin comentarios todavía.</p>}
          <div className="flex flex-col gap-2">
            {recentQuotes(comentariosResponses, 'comentarios').map((text, i) => (
              <p key={i} className="rounded-lg bg-gray-50 p-2 text-xs text-gray-600">&ldquo;{text}&rdquo;</p>
            ))}
          </div>
        </QuestionCard>
      </div>
    </div>
  );
}
