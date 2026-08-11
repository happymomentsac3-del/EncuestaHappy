export const PERIOD_PRESETS = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'ayer', label: 'Ayer' },
  { id: '7dias', label: 'Últimos 7 días' },
  { id: '30dias', label: 'Últimos 30 días' },
  { id: 'esta_semana', label: 'Esta semana' },
  { id: 'semana_anterior', label: 'Semana anterior' },
  { id: 'este_mes', label: 'Este mes' },
  { id: 'mes_anterior', label: 'Mes anterior' },
  { id: 'este_anio', label: 'Este año' },
  { id: 'todo', label: 'Todo el historial' },
  { id: 'personalizado', label: 'Rango personalizado' },
];

function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function startOfWeek(d) { // semana inicia lunes
  const x = startOfDay(d);
  const day = (x.getDay() + 6) % 7; // 0 = lunes
  return addDays(x, -day);
}
function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function startOfYear(d) { return new Date(d.getFullYear(), 0, 1); }

// Rango con fin EXCLUSIVO (start <= fecha < end)
export function getPeriodRange(preset, custom) {
  const now = new Date();
  const today0 = startOfDay(now);
  switch (preset) {
    case 'hoy':
      return { start: today0, end: addDays(today0, 1) };
    case 'ayer': {
      const y = addDays(today0, -1);
      return { start: y, end: today0 };
    }
    case '7dias':
      return { start: addDays(today0, -6), end: addDays(today0, 1) };
    case '30dias':
      return { start: addDays(today0, -29), end: addDays(today0, 1) };
    case 'esta_semana':
      return { start: startOfWeek(today0), end: addDays(today0, 1) };
    case 'semana_anterior': {
      const inicioEstaSemana = startOfWeek(today0);
      return { start: addDays(inicioEstaSemana, -7), end: inicioEstaSemana };
    }
    case 'este_mes':
      return { start: startOfMonth(today0), end: addDays(today0, 1) };
    case 'mes_anterior': {
      const inicioEsteMes = startOfMonth(today0);
      const inicioMesAnterior = new Date(inicioEsteMes.getFullYear(), inicioEsteMes.getMonth() - 1, 1);
      return { start: inicioMesAnterior, end: inicioEsteMes };
    }
    case 'este_anio':
      return { start: startOfYear(today0), end: addDays(today0, 1) };
    case 'personalizado':
      if (custom && custom.start && custom.end) {
        return { start: startOfDay(new Date(custom.start)), end: addDays(startOfDay(new Date(custom.end)), 1) };
      }
      return { start: null, end: null };
    case 'todo':
    default:
      return { start: null, end: null };
  }
}

// Rango inmediatamente anterior, de la misma duración (para comparar).
export function getPreviousRange({ start, end }) {
  if (!start || !end) return { start: null, end: null };
  const lengthMs = end.getTime() - start.getTime();
  return { start: new Date(start.getTime() - lengthMs), end: new Date(start.getTime()) };
}

export function inRange(date, { start, end }) {
  if (!start || !end) return true;
  return date >= start && date < end;
}

export function bucketKey(date, granularity) {
  if (granularity === 'dia') return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
  if (granularity === 'semana') {
    const s = startOfWeek(date);
    return `Sem ${s.toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })}`;
  }
  return date.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
}

export function bucketSortKey(date, granularity) {
  if (granularity === 'dia') return startOfDay(date).getTime();
  if (granularity === 'semana') return startOfWeek(date).getTime();
  return startOfMonth(date).getTime();
}

export function pctChange(current, previous) {
  if (previous === 0 || previous === null || previous === undefined) return null;
  return ((current - previous) / previous) * 100;
}
