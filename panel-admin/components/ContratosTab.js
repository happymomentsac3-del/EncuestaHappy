'use client';

import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

function EstadoBadge({ contrato }) {
  if (contrato.respondido) {
    return <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">Contestada</span>;
  }
  return <span className="rounded-full bg-yellow/30 px-2 py-0.5 text-xs font-semibold text-ink">Pendiente</span>;
}

export default function ContratosTab({ contratos, loading, onCreate, onUpdate, onDelete }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [newCodigo, setNewCodigo] = useState('');
  const [newCliente, setNewCliente] = useState('');
  const [newTelefono, setNewTelefono] = useState('');
  const [newEsPrueba, setNewEsPrueba] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);
  const [editingCodigo, setEditingCodigo] = useState(null);
  const [editCodigo, setEditCodigo] = useState('');
  const [editCliente, setEditCliente] = useState('');
  const [editTelefono, setEditTelefono] = useState('');
  const [editEsPrueba, setEditEsPrueba] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const filtered = useMemo(() => {
    return contratos.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchesSearch = !q ||
        c.codigo.toLowerCase().includes(q) ||
        (c.cliente || '').toLowerCase().includes(q) ||
        (c.telefono || '').toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'todos' ||
        (statusFilter === 'pendiente' && !c.respondido) ||
        (statusFilter === 'respondido' && c.respondido);
      return matchesSearch && matchesStatus;
    });
  }, [contratos, search, statusFilter]);

  const handleCreate = async () => {
    if (!newCodigo.trim()) return;
    setCreating(true);
    setFormError(null);
    const result = await onCreate({ codigo: newCodigo, cliente: newCliente, telefono: newTelefono, es_prueba: newEsPrueba });
    setCreating(false);
    if (result?.error) {
      setFormError(result.error);
    } else {
      setNewCodigo('');
      setNewCliente('');
      setNewTelefono('');
      setNewEsPrueba(false);
    }
  };

  const startEdit = (c) => {
    setEditingCodigo(c.codigo);
    setEditCodigo(c.codigo);
    setEditCliente(c.cliente || '');
    setEditTelefono(c.telefono || '');
    setEditEsPrueba(Boolean(c.es_prueba));
  };

  const cancelEdit = () => {
    setEditingCodigo(null);
    setEditCodigo('');
    setEditCliente('');
    setEditTelefono('');
    setEditEsPrueba(false);
  };

  const saveEdit = async (codigoActual) => {
    setSavingEdit(true);
    const result = await onUpdate(codigoActual, { codigo: editCodigo, cliente: editCliente, telefono: editTelefono, es_prueba: editEsPrueba });
    setSavingEdit(false);
    if (!result?.error) cancelEdit();
  };

  const handleDelete = async (codigo) => {
    if (!window.confirm(`¿Eliminar el contrato ${codigo}? Sus respuestas anteriores se conservarán, pero sin contrato asociado.`)) return;
    await onDelete(codigo);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-xl font-semibold">Contratos</h1>
        <p className="text-sm text-gray-500">Registra, edita y da seguimiento a los contratos</p>
      </div>

      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4">
        <p className="mb-3 text-sm font-semibold">Nuevo contrato</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={newCodigo}
            onChange={(e) => setNewCodigo(e.target.value)}
            placeholder="HM-2026-000201"
            className="flex-1 rounded-xl border-[1.5px] border-gray-200 px-3 py-2 text-sm"
          />
          <input
            value={newCliente}
            onChange={(e) => setNewCliente(e.target.value)}
            placeholder="Nombre del cliente (opcional)"
            className="flex-1 rounded-xl border-[1.5px] border-gray-200 px-3 py-2 text-sm"
          />
          <input
            value={newTelefono}
            onChange={(e) => setNewTelefono(e.target.value)}
            placeholder="Teléfono (opcional)"
            className="flex-1 rounded-xl border-[1.5px] border-gray-200 px-3 py-2 text-sm"
          />
          <button
            onClick={handleCreate}
            disabled={creating || !newCodigo.trim()}
            className="flex items-center justify-center gap-1 rounded-xl bg-gradient-to-br from-coral to-violet px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            <Plus size={16} /> Agregar
          </button>
        </div>
        <label className="mt-2 flex items-center gap-2 text-xs text-gray-500">
          <input type="checkbox" checked={newEsPrueba} onChange={(e) => setNewEsPrueba(e.target.checked)} />
          Es contrato de pruebas (siempre válido, nunca se marca como respondida, uso ilimitado)
        </label>
        {formError && <p className="mt-2 text-xs text-coral-dark">{formError}</p>}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-xl border-[1.5px] border-gray-200 bg-white px-3 py-2">
          <Search size={15} color="#9B96B8" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, cliente o teléfono..."
            className="w-full text-sm outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border-[1.5px] border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="todos">Todos los estados</option>
          <option value="pendiente">Pendientes</option>
          <option value="respondido">Contestadas</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-400">
              <th className="px-4 py-3 font-medium">Código</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Teléfono</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Creado</th>
              <th className="px-4 py-3 font-medium">Respondido</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-400">Cargando…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-400">No hay contratos que coincidan.</td></tr>
            )}
            {filtered.map((c) => {
              const isEditing = editingCodigo === c.codigo;
              return (
                <tr key={c.codigo} className="border-b border-gray-50 last:border-0">
                  <td className="px-4 py-3 font-medium">
                    {isEditing ? (
                      <input
                        value={editCodigo}
                        onChange={(e) => setEditCodigo(e.target.value)}
                        className="w-full rounded-lg border-[1.5px] border-gray-200 px-2 py-1 text-sm"
                      />
                    ) : (
                      <span className="flex items-center gap-1.5">
                        {c.codigo}
                        {c.es_prueba && (
                          <span className="rounded-full bg-violet/10 px-1.5 py-0.5 text-[10px] font-semibold text-violet">Prueba</span>
                        )}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {isEditing ? (
                      <input
                        value={editCliente}
                        onChange={(e) => setEditCliente(e.target.value)}
                        className="w-full rounded-lg border-[1.5px] border-gray-200 px-2 py-1 text-sm"
                      />
                    ) : (c.cliente || '—')}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {isEditing ? (
                      <input
                        value={editTelefono}
                        onChange={(e) => setEditTelefono(e.target.value)}
                        className="w-full rounded-lg border-[1.5px] border-gray-200 px-2 py-1 text-sm"
                      />
                    ) : (c.telefono || '—')}
                  </td>
                  <td className="px-4 py-3"><EstadoBadge contrato={c} /></td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {c.creado_en ? new Date(c.creado_en).toLocaleDateString('es-MX') : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {c.respondido_en ? new Date(c.respondido_en).toLocaleString('es-MX') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {isEditing ? (
                      <div className="flex gap-2">
                        <button onClick={() => saveEdit(c.codigo)} disabled={savingEdit} className="text-green-600">
                          <Check size={16} />
                        </button>
                        <button onClick={cancelEdit} className="text-gray-400">
                          <X size={16} />
                        </button>
                        <label className="ml-1 flex items-center gap-1 text-[10px] text-gray-400">
                          <input type="checkbox" checked={editEsPrueba} onChange={(e) => setEditEsPrueba(e.target.checked)} />
                          Prueba
                        </label>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <button onClick={() => startEdit(c)} className="text-gray-400 hover:text-violet">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleDelete(c.codigo)} className="text-gray-400 hover:text-coral-dark">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
