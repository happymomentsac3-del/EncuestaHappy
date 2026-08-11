'use client';

import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

export default function CategoryBreakdown({ title, totalLabel, items, evolution, color = '#7C5CFC', note }) {
  const chartData = items.slice(0, 8).map((i) => ({ name: i.name, cantidad: i.count, pct: i.pct }));

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4">
      <div className="mb-1 flex items-center justify-between">
        <p className="text-sm font-semibold">{title}</p>
        {totalLabel && <span className="text-xs text-gray-400">{totalLabel}</span>}
      </div>
      {note && <p className="mb-2 text-xs text-gray-400">{note}</p>}

      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-gray-400">Sin datos en este periodo.</p>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={Math.max(140, chartData.length * 34)}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1EEFA" />
              <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value, name, props) => [`${value} (${props.payload.pct}%)`, 'Respuestas']} />
              <Bar dataKey="cantidad" fill={color} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-3 flex flex-col gap-1">
            {items.slice(0, 5).map((i) => (
              <div key={i.name} className="flex items-center justify-between text-xs text-gray-500">
                <span>{i.name}</span>
                <span className="font-semibold text-ink">{i.count} · {i.pct}%</span>
              </div>
            ))}
          </div>

          {evolution && evolution.length > 1 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-gray-400">Evolución en el periodo</p>
              <ResponsiveContainer width="100%" height={120}>
                <LineChart data={evolution}>
                  <XAxis dataKey="bucket" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke={color} strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
