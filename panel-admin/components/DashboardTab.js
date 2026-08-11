'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckSquare, Clock, Users } from 'lucide-react';
import FilterBar from './dashboard/FilterBar';
import KpiSection from './dashboard/KpiSection';
import CategoryBreakdown from './dashboard/CategoryBreakdown';
import QuestionCharts from './dashboard/QuestionCharts';
import SatisfactionSection from './dashboard/SatisfactionSection';
import { computeStats, computeClientesRecurrentes } from './dashboard/stats';
import { getPeriodRange, getPreviousRange, inRange, bucketKey, bucketSortKey } from './dashboard/periodUtils';
import { TIPOS_EVENTO, SERVICIOS_DEMO, FUENTES } from './dataUtils';
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

const DEFAULT_FILTERS = {
  preset: 'todo',
  customStart: '',
  customEnd: '',
  granularity: 'mes',
  tipoEvento: 'todos',
  servicio: 'todos',
  fuente: 'todos',
  clienteQuery: '',
};

function matchesTipoEvento(r, filter) {
  if (filter === 'todos') return true;
  if (filter === 'Otro') return (r.tipoEvento || '').startsWith('Otro');
  return r.tipoEvento === filter;
}

function matchesCliente(r, query, contratoMap) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if ((r.contrato || '').toLowerCase().includes(q)) return true;
  const info = contratoMap.get(r.contrato);
  if (!info) return false;
  if ((info.cliente || '').toLowerCase().includes(q)) return true;
  if ((info.telefono || '').toLowerCase().includes(q)) return true;
  return false;
}

export default function DashboardTab({ responses, contratos, demoMode }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const contratoMap = useMemo(() => {
    const map = new Map();
    contratos.forEach((c) => map.set(c.codigo, { cliente: c.cliente, telefono: c.telefono }));
    return map;
  }, [contratos]);

  const range = useMemo(
    () => getPeriodRange(filters.preset, { start: filters.customStart, end: filters.customEnd }),
    [filters.preset, filters.customStart, filters.customEnd]
  );
  const previousRange = useMemo(() => getPreviousRange(range), [range]);
  const comparisonAvailable = Boolean(range.start && range.end);

  const applyNonPeriodFilters = (list) => list
    .filter((r) => matchesTipoEvento(r, filters.tipoEvento))
    .filter((r) => filters.servicio === 'todos' || (r.servicios || []).includes(filters.servicio))
    .filter((r) => filters.fuente === 'todos' || (r.fuente || 'No especificado') === filters.fuente)
    .filter((r) => matchesCliente(r, filters.clienteQuery, contratoMap));

  const filteredResponses = useMemo(
    () => applyNonPeriodFilters(responses.filter((r) => inRange(r.createdAt, range))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [responses, range, filters.tipoEvento, filters.servicio, filters.fuente, filters.clienteQuery, contratoMap]
  );

  const previousFilteredResponses = useMemo(
    () => (comparisonAvailable ? applyNonPeriodFilters(responses.filter((r) => inRange(r.createdAt, previousRange))) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [responses, previousRange, comparisonAvailable, filters.tipoEvento, filters.servicio, filters.fuente, filters.clienteQuery, contratoMap]
  );

  const stats = useMemo(() => computeStats(filteredResponses), [filteredResponses]);
  const previousStats = useMemo(() => (comparisonAvailable ? computeStats(previousFilteredResponses) : null), [previousFilteredResponses, comparisonAvailable]);
  const clientesRecurrentes = useMemo(() => computeClientesRecurrentes(contratos), [contratos]);

  const contractStats = useMemo(() => {
    const total = contratos.length;
    const respondidos = contratos.filter((c) => c.respondido).length;
    const pendientes = total - respondidos;
    const pct = total ? Math.round((respondidos / total) * 100) : 0;
    return { total, respondidos, pendientes, pct };
  }, [contratos]);

  // Volumen de encuestas por periodo (para las gráficas de evolución y tendencia)
  const evolutionData = useMemo(() => {
    const buckets = {};
    filteredResponses.forEach((r) => {
      const key = bucketKey(r.createdAt, filters.granularity);
      const sortKey = bucketSortKey(r.createdAt, filters.granularity);
      if (!buckets[key]) buckets[key] = { bucket: key, sortKey, count: 0, sumAvg: 0 };
      buckets[key].count += 1;
      buckets[key].sumAvg += r.avg;
    });
    return Object.values(buckets)
      .sort((a, b) => a.sortKey - b.sortKey)
      .map((b) => ({ bucket: b.bucket, count: b.count, promedio: +(b.sumAvg / b.count).toFixed(2) }));
  }, [filteredResponses, filters.granularity]);

  const tipoEventoOptions = TIPOS_EVENTO;
  const servicioOptions = SERVICIOS_DEMO;
  const fuenteOptions = FUENTES;

  const clienteMatches = filters.clienteQuery
    ? contratos.filter((c) => {
        const q = filters.clienteQuery.trim().toLowerCase();
        return c.codigo.toLowerCase().includes(q) ||
          (c.cliente || '').toLowerCase().includes(q) ||
          (c.telefono || '').toLowerCase().includes(q);
      })
    : [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-gray-500">Panel de análisis de encuestas y contratos</p>
        </div>
      </div>

      {demoMode && (
        <p className="mb-4 rounded-xl bg-yellow/20 px-3 py-2 text-sm text-ink">
          Estás viendo datos de demostración. Conecta Supabase (ver README) para ver tus datos reales.
        </p>
      )}

      <FilterBar
        filters={filters}
        onChange={setFilters}
        tipoEventoOptions={tipoEventoOptions}
        servicioOptions={servicioOptions}
        fuenteOptions={fuenteOptions}
      />

      {filters.clienteQuery && (
        <div className="mb-6 rounded-2xl border border-violet/30 bg-violet/5 p-4">
          <p className="mb-2 text-sm font-semibold">Contratos que coinciden con &ldquo;{filters.clienteQuery}&rdquo;</p>
          {clienteMatches.length === 0 ? (
            <p className="text-xs text-gray-500">Ningún contrato coincide con esa búsqueda (las gráficas de abajo tampoco mostrarán resultados).</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {clienteMatches.map((c) => (
                <span key={c.codigo} className="rounded-full bg-white px-3 py-1 text-xs font-medium shadow-sm">
                  {c.codigo} — {c.cliente || 'sin nombre'} {c.telefono ? `· ${c.telefono}` : ''} · {c.respondido ? 'Contestada' : 'Pendiente'}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <KpiSection
        stats={stats}
        previousStats={previousStats}
        totalGlobal={responses.length}
        contractStats={contractStats}
        clientesRecurrentes={clientesRecurrentes}
        comparisonAvailable={comparisonAvailable}
      />

      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-4 text-center">
          <Clock size={16} color="#7C5CFC" className="mx-auto mb-1" />
          <p className="font-display text-xl font-semibold">{contractStats.pendientes}</p>
          <p className="text-xs text-gray-400">Contratos pendientes</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-4 text-center">
          <CheckSquare size={16} color="#7C5CFC" className="mx-auto mb-1" />
          <p className="font-display text-xl font-semibold">{contractStats.respondidos}</p>
          <p className="text-xs text-gray-400">Encuesta contestada</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-4 text-center">
          <Users size={16} color="#7C5CFC" className="mx-auto mb-1" />
          <p className="font-display text-xl font-semibold">{contractStats.total}</p>
          <p className="text-xs text-gray-400">Contratos registrados</p>
        </div>
      </div>

      <div className="mb-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Tendencia en el periodo</p>
        <div className="rounded-2xl border border-gray-100 bg-white p-4">
          {evolutionData.length === 0 ? (
            <p className="py-10 text-center text-xs text-gray-400">Sin datos en este periodo.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold text-gray-400">Encuestas recibidas</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={evolutionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1EEFA" />
                    <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#7C5CFC" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-gray-400">Promedio de satisfacción</p>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={evolutionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1EEFA" />
                    <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="promedio" stroke="#FF5470" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CategoryBreakdown title="Servicios contratados" totalLabel={`${stats.total} encuestas`} items={stats.serviciosRanking} evolution={evolutionData} color="#FFC93C" />
        <CategoryBreakdown title="Tipos de evento" totalLabel={`${stats.total} encuestas`} items={stats.tipoEventoRanking} evolution={evolutionData} color="#FF5470" />
        <CategoryBreakdown
          title="Fuentes de clientes"
          totalLabel={`${stats.total} encuestas`}
          items={stats.fuenteRanking}
          evolution={evolutionData}
          color="#38BDF8"
          note="Solo disponible en encuestas respondidas después de agregar esta pregunta."
        />
      </div>

      <div className="mb-6">
        <SatisfactionSection responses={filteredResponses} stats={stats} />
      </div>

      <div className="mb-6">
        <QuestionCharts stats={stats} responses={filteredResponses} />
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle size={16} color="#E63950" />
          <p className="text-sm font-semibold">Clientes insatisfechos en este periodo</p>
        </div>
        <div className="flex flex-col gap-2" style={{ maxHeight: 240, overflowY: 'auto' }}>
          {filteredResponses.filter((r) => r.avg < 3 || r.recomendacion <= 3).length === 0 && (
            <p className="text-xs text-gray-400">Sin alertas en este periodo 🎉</p>
          )}
          {filteredResponses.filter((r) => r.avg < 3 || r.recomendacion <= 3).slice(0, 8).map((r) => (
            <div key={r.id} className="rounded-lg bg-coral/5 p-2.5 text-xs">
              <div className="mb-0.5 flex justify-between font-semibold">
                <span>{r.contrato || 'Sin contrato'}</span>
                <span className="text-coral-dark">{r.avg.toFixed(1)}/5</span>
              </div>
              <p className="text-gray-500">{r.comentario}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
