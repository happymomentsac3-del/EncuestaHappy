'use client';

import { ClipboardList, FileText, LayoutDashboard, LogOut, Settings2 } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'encuestas', icon: ClipboardList, label: 'Encuestas' },
  { id: 'contratos', icon: FileText, label: 'Contratos' },
  { id: 'configuracion', icon: Settings2, label: 'Configuración' },
];

export default function Sidebar({ active, onChange, onLogout, config }) {
  return (
    <aside className="hidden w-52 flex-col gap-1 border-r border-gray-100 p-4 sm:flex">
      <div className="mb-6 flex items-center gap-2 px-2">
        <img
          src={config?.logo_url || '/logo.png'}
          alt={config?.nombre_empresa || 'Happy Moments'}
          className="h-8 w-8 rounded-lg object-cover"
        />
        <span className="font-display text-sm font-semibold">{config?.nombre_empresa || 'Happy Moments'}</span>
      </div>
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
            active === item.id ? 'bg-gray-100 text-ink' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <item.icon size={16} />{item.label}
        </button>
      ))}
      <button
        onClick={onLogout}
        className="mt-auto flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100"
      >
        <LogOut size={16} /> Salir
      </button>
    </aside>
  );
}
