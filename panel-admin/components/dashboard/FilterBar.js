'use client';

import { Search, X } from 'lucide-react';
import { PERIOD_PRESETS } from './periodUtils';

const selectClass = 'rounded-xl border-[1.5px] border-gray-200 bg-white px-3 py-2 text-sm';

export default function FilterBar({ filters, onChange, tipoEventoOptions, servicioOptions, fuenteOptions }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  const hasExtraFilters = filters.tipoEvento !== 'todos' || filters.servicio !== 'todos' ||
    filters.fuente !== 'todos' || filters.clienteQuery;

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <select className={selectClass} value={filters.preset} onChange={(e) => set({ preset: e.target.value })}>
          {PERIOD_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>

        {filters.preset === 'personalizado' && (
          <>
            <input
              type="date"
              className={selectClass}
              value={filters.customStart || ''}
              onChange={(e) => set({ customStart: e.target.value })}
            />
            <span className="text-sm text-gray-400">a</span>
            <input
              type="date"
              className={selectClass}
              value={filters.customEnd || ''}
              onChange={(e) => set({ customEnd: e.target.value })}
            />
          </>
        )}

        <select className={selectClass} value={filters.granularity} onChange={(e) => set({ granularity: e.target.value })}>
          <option value="dia">Por día</option>
          <option value="semana">Por semana</option>
          <option value="mes">Por mes</option>
        </select>

        <select className={selectClass} value={filters.tipoEvento} onChange={(e) => set({ tipoEvento: e.target.value })}>
          <option value="todos">Todos los eventos</option>
          {tipoEventoOptions.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>

        <select className={selectClass} value={filters.servicio} onChange={(e) => set({ servicio: e.target.value })}>
          <option value="todos">Todos los servicios</option>
          {servicioOptions.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>

        <select className={selectClass} value={filters.fuente} onChange={(e) => set({ fuente: e.target.value })}>
          <option value="todos">Todas las fuentes</option>
          {fuenteOptions.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border-[1.5px] border-gray-200 px-3 py-2 sm:max-w-sm">
          <Search size={15} color="#9B96B8" />
          <input
            value={filters.clienteQuery}
            onChange={(e) => set({ clienteQuery: e.target.value })}
            placeholder="Buscar cliente (nombre, contrato o teléfono)..."
            className="w-full text-sm outline-none"
          />
        </div>
        {hasExtraFilters && (
          <button
            onClick={() => set({ tipoEvento: 'todos', servicio: 'todos', fuente: 'todos', clienteQuery: '' })}
            className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-coral-dark"
          >
            <X size={13} /> Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
