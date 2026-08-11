'use client';

import {
  ArrowDown, ArrowUp, CheckSquare, Frown, HandCoins, Heart, PartyPopper, Radio, Smile, Star, Ticket, TrendingUp,
} from 'lucide-react';
import { pctChange } from './periodUtils';

function Delta({ current, previous }) {
  const change = pctChange(current, previous);
  if (change === null || Number.isNaN(change) || !Number.isFinite(change)) return null;
  const up = change >= 0;
  const color = up ? '#16A34A' : '#E63950';
  return (
    <span className="flex items-center gap-0.5 text-xs font-semibold" style={{ color }}>
      {up ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
      {Math.abs(change).toFixed(0)}%
    </span>
  );
}

function KpiCard({ label, value, sub, icon: Icon, current, previous, showDelta }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500">{label}</span>
        <Icon size={16} color="#7C5CFC" />
      </div>
      <div className="flex items-end justify-between">
        <p className="font-display text-2xl font-semibold">{value}</p>
        {showDelta && <Delta current={current} previous={previous} />}
      </div>
      {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
    </div>
  );
}

export default function KpiSection({ stats, previousStats, totalGlobal, contractStats, clientesRecurrentes, comparisonAvailable }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <KpiCard label="Encuestas totales (histórico)" value={totalGlobal} icon={CheckSquare} />
      <KpiCard
        label="Encuestas del periodo"
        value={stats.total}
        icon={Ticket}
        current={stats.total}
        previous={previousStats?.total}
        showDelta={comparisonAvailable}
      />
      <KpiCard
        label="Promedio de satisfacción"
        value={stats.total ? stats.avg.toFixed(1) : '—'}
        sub="sobre 5"
        icon={Star}
        current={stats.avg}
        previous={previousStats?.avg}
        showDelta={comparisonAvailable}
      />
      <KpiCard
        label="Clientes satisfechos"
        value={`${stats.pctSatisfechos}%`}
        sub="promedio ≥ 4/5"
        icon={Smile}
        current={stats.pctSatisfechos}
        previous={previousStats?.pctSatisfechos}
        showDelta={comparisonAvailable}
      />
      <KpiCard
        label="Clientes insatisfechos"
        value={`${stats.pctInsatisfechos}%`}
        sub="promedio < 3/5"
        icon={Frown}
        current={stats.pctInsatisfechos}
        previous={previousStats?.pctInsatisfechos}
        showDelta={comparisonAvailable}
      />
      <KpiCard label="NPS" value={stats.nps} icon={TrendingUp} current={stats.nps} previous={previousStats?.nps} showDelta={comparisonAvailable} />
      <KpiCard label="Volverían a contratar" value={`${stats.volveriaPct}%`} icon={Heart} current={stats.volveriaPct} previous={previousStats?.volveriaPct} showDelta={comparisonAvailable} />
      <KpiCard label="Servicio más contratado" value={stats.servicioTop ? stats.servicioTop.name : '—'} sub={stats.servicioTop ? `${stats.servicioTop.pct}% de las encuestas` : undefined} icon={PartyPopper} />
      <KpiCard label="Evento más frecuente" value={stats.tipoEventoTop ? stats.tipoEventoTop.name : '—'} sub={stats.tipoEventoTop ? `${stats.tipoEventoTop.pct}% de las encuestas` : undefined} icon={PartyPopper} />
      <KpiCard label="Fuente más efectiva" value={stats.fuenteTop ? stats.fuenteTop.name : 'Sin datos suficientes'} sub={stats.fuenteTop ? `${stats.fuenteTop.pct}% de las encuestas` : undefined} icon={Radio} />
      <KpiCard label="Clientes recurrentes" value={clientesRecurrentes} sub="por nombre, aproximado" icon={HandCoins} />
      <KpiCard label="Contratos: % de respuesta" value={`${contractStats.pct}%`} sub={`${contractStats.respondidos} de ${contractStats.total}`} icon={CheckSquare} />
    </div>
  );
}
