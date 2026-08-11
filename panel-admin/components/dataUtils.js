export const CATEGORIES = [
  { key: 'atencion', label: 'Atención' },
  { key: 'puntualidad', label: 'Puntualidad' },
  { key: 'calidad', label: 'Calidad del servicio' },
  { key: 'presentacion', label: 'Presentación del personal' },
];

export const PIE_COLORS = ['#7C5CFC', '#FFC93C', '#FF5470', '#22C55E', '#38BDF8', '#F97316'];

export const FUENTES = ['Facebook', 'Instagram', 'WhatsApp', 'Recomendación', 'Página web', 'Google', 'Ya soy cliente', 'Otro'];
export const TIPOS_EVENTO = ['Cumpleaños', 'Boda', 'XV años', 'Baby Shower', 'Evento empresarial', 'Otro'];
export const SERVICIOS_DEMO = ['Brincolines', 'Candy bar', 'Decoración con globos', 'Snack'];

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateMockResponses() {
  const rand = mulberry32(42);
  const now = new Date();
  const responses = [];
  for (let i = 0; i < 60; i++) {
    // Sesgado hacia fechas recientes, para que los filtros de periodo tengan datos que mostrar.
    const daysAgo = Math.floor(rand() * rand() * 220);
    const createdAt = new Date(now.getTime() - daysAgo * 86400000 - Math.floor(rand() * 86400000));
    const isLowSat = rand() < 0.12;
    const ratings = {};
    CATEGORIES.forEach((c) => {
      const base = isLowSat ? 1 + rand() * 2 : 3.3 + rand() * 1.7;
      ratings[c.key] = Math.min(5, Math.max(1, Math.round(base)));
    });
    const avg = CATEGORIES.reduce((s, c) => s + ratings[c.key], 0) / CATEGORIES.length;
    const recomendacion = isLowSat ? Math.floor(rand() * 5) : 7 + Math.floor(rand() * 4);
    const volveria = isLowSat ? rand() < 0.2 : rand() < 0.9;
    const nServicios = 1 + Math.floor(rand() * 3);
    const servicios = [...SERVICIOS_DEMO].sort(() => rand() - 0.5).slice(0, nServicios);
    const fuente = rand() < 0.1 ? null : FUENTES[Math.floor(rand() * FUENTES.length)];
    responses.push({
      id: `demo-${i}`,
      createdAt,
      month: createdAt.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' }),
      monthSort: createdAt.getFullYear() * 12 + createdAt.getMonth(),
      contrato: `HM-2026-${String(100 + i).padStart(6, '0')}`,
      ratings,
      avg,
      tipoEvento: TIPOS_EVENTO[Math.floor(rand() * (TIPOS_EVENTO.length - 1))],
      servicios,
      fuente,
      recomendacion,
      volveria,
      gusto: isLowSat ? 'Nada en particular.' : 'El trato del personal y la puntualidad.',
      comentarios: isLowSat
        ? 'El personal llegó tarde y faltó parte de la decoración acordada.'
        : 'Todo excelente, muy puntuales y el equipo en perfecto estado.',
      comentario: isLowSat
        ? 'El personal llegó tarde y faltó parte de la decoración acordada.'
        : 'Todo excelente, muy puntuales y el equipo en perfecto estado.',
    });
  }
  return responses;
}

export function normalizeRow(row) {
  const date = row.creado_en ? new Date(row.creado_en) : new Date();
  const month = date.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
  const monthSort = date.getFullYear() * 12 + date.getMonth();
  const ratings = {
    atencion: row.atencion,
    puntualidad: row.puntualidad,
    calidad: row.calidad,
    presentacion: row.presentacion,
  };
  const avg = (ratings.atencion + ratings.puntualidad + ratings.calidad + ratings.presentacion) / 4;
  return {
    id: row.id,
    month,
    monthSort,
    createdAt: date,
    contrato: row.contrato,
    ratings,
    avg,
    tipoEvento: row.evento_otro ? `${row.tipo_evento} (${row.evento_otro})` : row.tipo_evento,
    servicios: row.servicios || [],
    fuente: row.fuente || null,
    recomendacion: row.recomendacion,
    volveria: row.volveria,
    gusto: row.gusto,
    comentarios: row.comentarios,
    comentario: row.comentarios || row.gusto || '',
  };
}

export function toCSV(rows) {
  const headers = [
    'Contrato', 'Fecha', 'Atencion', 'Puntualidad', 'Calidad', 'Presentacion',
    'Promedio', 'Tipo de evento', 'Servicios', 'Fuente', 'Recomendacion (0-10)', 'Volveria',
    'Que le gusto', 'Comentarios',
  ];
  const escape = (val) => {
    const s = val === null || val === undefined ? '' : String(val);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [headers.join(',')];
  rows.forEach((r) => {
    lines.push([
      r.contrato || '',
      r.createdAt ? r.createdAt.toLocaleString('es-MX') : '',
      r.ratings.atencion, r.ratings.puntualidad, r.ratings.calidad, r.ratings.presentacion,
      r.avg.toFixed(2),
      r.tipoEvento || '',
      (r.servicios || []).join(' / '),
      r.fuente || '',
      r.recomendacion,
      r.volveria ? 'Si' : 'No',
      r.gusto || '',
      r.comentarios || '',
    ].map(escape).join(','));
  });
  return lines.join('\n');
}

export function downloadCSV(filename, csv) {
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
