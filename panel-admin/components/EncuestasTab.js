'use client';

import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Download, Search, Trash2 } from 'lucide-react';
import { downloadCSV, toCSV } from './dataUtils';

export default function EncuestasTab({ responses, loading, onDelete }) {
  const [search, setSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState('todos');
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const months = useMemo(
    () => Array.from(new Set(responses.map((r) => r.month)))
      .sort((a, b) => {
        const ra = responses.find((r) => r.month === a).monthSort;
        const rb = responses.find((r) => r.month === b).monthSort;
        return ra - rb;
      }),
    [responses]
  );

  const filtered = useMemo(() => {
    return responses
      .filter((r) => !search || (r.contrato || '').toLowerCase().includes(search.trim().toLowerCase()))
      .filter((r) => monthFilter === 'todos' || r.month === monthFilter)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [responses, search, monthFilter]);

  const handleDelete = async (r) => {
    if (!window.confirm(`¿Eliminar la encuesta del contrato ${r.contrato || 'sin contrato'}? El contrato volverá a estado Pendiente.`)) return;
    setDeletingId(r.id);
    await onDelete(r.id);
    setDeletingId(null);
  };

  const handleExport = () => {
    downloadCSV(`encuestas-happy-moments-${Date.now()}.csv`, toCSV(filtered));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold">Encuestas</h1>
          <p className="text-sm text-gray-500">Consulta, revisa y exporta las respuestas</p>
        </div>
        <button
          onClick={handleExport}
          disabled={filtered.length === 0}
          className="flex items-center gap-1.5 rounded-xl border-[1.5px] border-gray-200 px-3 py-2 text-sm font-semibold disabled:opacity-40"
        >
          <Download size={15} /> Exportar CSV
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border-[1.5px] border-gray-200 bg-white px-3 py-2">
          <Search size={15} color="#9B96B8" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por número de contrato..."
            className="w-full text-sm outline-none"
          />
        </div>
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="rounded-xl border-[1.5px] border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="todos">Todos los meses</option>
          {months.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-400">
              <th className="px-4 py-3 font-medium">Contrato</th>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Promedio</th>
              <th className="px-4 py-3 font-medium">Tipo de evento</th>
              <th className="px-4 py-3 font-medium">Recomendación</th>
              <th className="px-4 py-3 font-medium">Volvería</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-400">Cargando…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-400">No hay encuestas que coincidan.</td></tr>
            )}
            {filtered.map((r) => {
              const expanded = expandedId === r.id;
              return (
                <Fragment key={r.id}>
                  <tr
                    onClick={() => setExpandedId(expanded ? null : r.id)}
                    className="cursor-pointer border-b border-gray-50 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium">{r.contrato || '—'}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">{r.createdAt.toLocaleString('es-MX')}</td>
                    <td className="px-4 py-3">{r.avg.toFixed(1)}/5</td>
                    <td className="px-4 py-3">{r.tipoEvento || '—'}</td>
                    <td className="px-4 py-3">{r.recomendacion}/10</td>
                    <td className="px-4 py-3">{r.volveria ? 'Sí' : 'No'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button onClick={(e) => { e.stopPropagation(); setExpandedId(expanded ? null : r.id); }} className="text-gray-400">
                          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(r); }}
                          disabled={deletingId === r.id}
                          className="text-gray-400 hover:text-coral-dark"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expanded && (
                    <tr className="border-b border-gray-50 bg-gray-50/60 last:border-0">
                      <td colSpan={7} className="px-4 py-4 text-xs text-gray-600">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <p><span className="font-semibold">Atención:</span> {r.ratings.atencion}/5</p>
                          <p><span className="font-semibold">Puntualidad:</span> {r.ratings.puntualidad}/5</p>
                          <p><span className="font-semibold">Calidad:</span> {r.ratings.calidad}/5</p>
                          <p><span className="font-semibold">Presentación:</span> {r.ratings.presentacion}/5</p>
                        </div>
                        <p className="mt-2"><span className="font-semibold">Servicios:</span> {(r.servicios || []).join(', ') || '—'}</p>
                        <p className="mt-2"><span className="font-semibold">Qué le gustó:</span> {r.gusto || '—'}</p>
                        <p className="mt-2"><span className="font-semibold">Comentarios:</span> {r.comentarios || '—'}</p>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
