import { CATEGORIES } from '../dataUtils';

function ranking(items, allValues) {
  const counts = {};
  allValues.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
  const total = items.length || 1;
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
    .sort((a, b) => b.count - a.count);
}

// Umbrales de satisfacción sobre el promedio de las 4 preguntas de calificación (escala 1-5).
const UMBRAL_SATISFECHO = 4;
const UMBRAL_INSATISFECHO = 3;

export function computeStats(responses) {
  const total = responses.length;

  if (total === 0) {
    return {
      total: 0, avg: 0, pctSatisfechos: 0, pctInsatisfechos: 0, pctNeutrales: 0,
      nps: 0, volveriaPct: 0, servicioTop: null, tipoEventoTop: null, fuenteTop: null,
      categoryAverages: CATEGORIES.map((c) => ({ ...c, avg: 0 })),
      categoryDistribution: {},
      recomendacionDistribution: Array(11).fill(0),
      npsBreakdown: { promoters: 0, passives: 0, detractors: 0 },
      serviciosRanking: [], tipoEventoRanking: [], fuenteRanking: [],
      volveriaBreakdown: { si: 0, no: 0 },
    };
  }

  const avg = responses.reduce((s, r) => s + r.avg, 0) / total;
  const satisfechos = responses.filter((r) => r.avg >= UMBRAL_SATISFECHO).length;
  const insatisfechos = responses.filter((r) => r.avg < UMBRAL_INSATISFECHO).length;
  const neutrales = total - satisfechos - insatisfechos;

  const promoters = responses.filter((r) => r.recomendacion >= 9).length;
  const detractors = responses.filter((r) => r.recomendacion <= 6).length;
  const passives = total - promoters - detractors;
  const nps = Math.round(((promoters - detractors) / total) * 100);

  const volveriaSi = responses.filter((r) => r.volveria).length;

  const categoryAverages = CATEGORIES.map((c) => ({
    ...c,
    avg: +(responses.reduce((s, r) => s + (r.ratings[c.key] || 0), 0) / total).toFixed(2),
  }));

  const categoryDistribution = {};
  CATEGORIES.forEach((c) => {
    const dist = [0, 0, 0, 0, 0];
    responses.forEach((r) => {
      const v = r.ratings[c.key];
      if (v >= 1 && v <= 5) dist[v - 1] += 1;
    });
    categoryDistribution[c.key] = dist;
  });

  const recomendacionDistribution = Array(11).fill(0);
  responses.forEach((r) => {
    if (typeof r.recomendacion === 'number' && r.recomendacion >= 0 && r.recomendacion <= 10) {
      recomendacionDistribution[r.recomendacion] += 1;
    }
  });

  const serviciosFlat = responses.flatMap((r) => r.servicios || []);
  const serviciosRanking = ranking(responses, serviciosFlat);

  const tipoEventoValues = responses.map((r) => r.tipoEvento).filter(Boolean);
  const tipoEventoRanking = ranking(responses, tipoEventoValues);

  const fuenteValues = responses.map((r) => r.fuente || 'No especificado');
  const fuenteRanking = ranking(responses, fuenteValues);

  return {
    total,
    avg,
    pctSatisfechos: Math.round((satisfechos / total) * 100),
    pctInsatisfechos: Math.round((insatisfechos / total) * 100),
    pctNeutrales: Math.round((neutrales / total) * 100),
    nps,
    volveriaPct: Math.round((volveriaSi / total) * 100),
    servicioTop: serviciosRanking[0] || null,
    tipoEventoTop: tipoEventoRanking[0] || null,
    fuenteTop: fuenteRanking[0] && fuenteRanking[0].name !== 'No especificado' ? fuenteRanking[0] : null,
    categoryAverages,
    categoryDistribution,
    recomendacionDistribution,
    npsBreakdown: { promoters, passives, detractors },
    serviciosRanking,
    tipoEventoRanking,
    fuenteRanking,
    volveriaBreakdown: { si: volveriaSi, no: total - volveriaSi },
  };
}

// Aproximado: agrupa contratos por el texto del nombre de cliente (no hay un
// ID de cliente estable en el sistema todavía, ver nota en el README).
export function computeClientesRecurrentes(contratos) {
  const counts = {};
  contratos.forEach((c) => {
    const nombre = (c.cliente || '').trim().toLowerCase();
    if (!nombre) return;
    counts[nombre] = (counts[nombre] || 0) + 1;
  });
  return Object.values(counts).filter((n) => n > 1).length;
}
