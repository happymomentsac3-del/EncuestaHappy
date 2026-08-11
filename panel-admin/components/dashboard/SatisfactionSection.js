'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

function avgOf(responses) {
  if (responses.length === 0) return 0;
  return +(responses.reduce((s, r) => s + r.avg, 0) / responses.length).toFixed(2);
}

export default function SatisfactionSection({ responses, stats }) {
  const total = responses.length;

  const distBuckets = [
    { label: '1.0 - 1.9', min: 1, max: 2 },
    { label: '2.0 - 2.9', min: 2, max: 3 },
    { label: '3.0 - 3.9', min: 3, max: 4 },
    { label: '4.0 - 5.0', min: 4, max: 5.01 },
  ];
  const distribution = distBuckets.map((b) => ({
    name: b.label,
    cantidad: responses.filter((r) => r.avg >= b.min && r.avg < b.max).length,
  }));

  const serviciosComparacion = stats.serviciosRanking.slice(0, 6).map((s) => ({
    name: s.name,
    promedio: avgOf(responses.filter((r) => (r.servicios || []).includes(s.name))),
  }));

  const eventosComparacion = stats.tipoEventoRanking.slice(0, 6).map((e) => ({
    name: e.name,
    promedio: avgOf(responses.filter((r) => r.tipoEvento === e.name)),
  }));

  return (
    <div>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">Análisis de satisfacción</p>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-4">
          <p className="mb-3 text-sm font-semibold">Distribución de calificaciones</p>
          {total === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">Sin datos en este periodo.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1EEFA" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="cantidad" fill="#7C5CFC" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
          <p className="mt-2 text-center text-xs text-gray-400">
            Satisfechos {stats.pctSatisfechos}% · Neutrales {stats.pctNeutrales}% · Insatisfechos {stats.pctInsatisfechos}%
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-4">
          <p className="mb-3 text-sm font-semibold">Promedio por servicio</p>
          {serviciosComparacion.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">Sin datos en este periodo.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={serviciosComparacion} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1EEFA" />
                <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="promedio" fill="#FFC93C" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-4">
          <p className="mb-3 text-sm font-semibold">Promedio por tipo de evento</p>
          {eventosComparacion.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-400">Sin datos en este periodo.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={eventosComparacion} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1EEFA" />
                <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="promedio" fill="#FF5470" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
