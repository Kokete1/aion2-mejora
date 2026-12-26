'use strict';
const { fetchJson, rateLimited, cacheGet, cacheSet, round, sleep } = require('./util');
const { canCostEnhance, canCostBreakthrough } = require('./nc');

const HOST = 'aion2tool.com';
const BASE = 'https://aion2tool.com';

const memory = (() => {
  let loaded = false;
  let map = null;
  let dirty = false;
  let lastSave = 0;
  function load() {
    if (loaded) return;
    map = cacheGet('costs') || {};
    loaded = true;
  }
  return {
    get(key) { load(); return map[key]; },
    set(key, val) {
      load(); map[key] = val; dirty = true;
      if (Date.now() - lastSave > 5000) { cacheSet('costs', map, 1000 * 60 * 60 * 24 * 30); lastSave = Date.now(); dirty = false; }
    },
    save() { load(); if (dirty) { cacheSet('costs', map, 1000 * 60 * 60 * 24 * 30); dirty = false; } },
    all() { load(); return map; },
  };
})();

async function postJson(path, body) {
  return rateLimited(HOST, 260, async () => {
    const res = await fetchJson(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Referer': BASE + '/enhancement' },
      body: JSON.stringify(body),
    }, 15000);
    return res.json || { success: false, error: 'invalid response', status: res.status };
  });
}

async function getJson(path) {
  return rateLimited(HOST, 260, async () => {
    const res = await fetchJson(BASE + path, { headers: { 'Referer': BASE + '/enhancement' } }, 15000);
    return res.json || { success: false, error: 'invalid response', status: res.status };
  });
}

/** Coste esperado de un paso de mejora normal (+N -> +N+1, con N < 15). */
async function enhanceStepCost({ categoryKo, gradeKo, equipmentLevel, from, to, equipmentLevelName }) {
  if (!canCostEnhance(categoryKo, gradeKo)) {
    return { supported: false, reason: 'La calculadora pública no cubre este tipo/calidad de objeto.' };
  }
  if (from >= 15 || to > 15) {
    return { supported: false, reason: 'La mejora normal solo llega hasta +15.' };
  }
  const key = `enh:${categoryKo}:${gradeKo}:${equipmentLevel}:${from}:${to}`;
  const hit = memory.get(key);
  if (hit) return hit;

  try {
    // Comprobar niveles disponibles y usar el más cercano si hiciera falta.
    const levelsRes = await getJson(`/api/enhancement/levels?category=${encodeURIComponent(categoryKo)}&grade=${encodeURIComponent(gradeKo)}`);
    let level = equipmentLevel;
    let levelNote = null;
    if (levelsRes.success && Array.isArray(levelsRes.levels) && levelsRes.levels.length) {
      if (!levelsRes.levels.includes(equipmentLevel)) {
        level = levelsRes.levels.reduce((best, x) => Math.abs(x - equipmentLevel) < Math.abs(best - equipmentLevel) ? x : best, levelsRes.levels[0]);
        if (Math.abs(level - equipmentLevel) > 5) {
          return { supported: false, reason: `La tabla pública no cubre el nivel de objeto ${equipmentLevel} para ${categoryKo}/${gradeKo}.` };
        }
        levelNote = `La tabla usa nivel ${level} en lugar de ${equipmentLevel}.`;
      }
    }
    const data = await postJson('/api/enhancement/calculate', {
      category: categoryKo, grade: gradeKo, equipment_level: level, start_level: from, target_level: to,
    });
    if (!data || !data.success || !data.summary) {
      return { supported: false, reason: (data && data.error) || 'Sin datos de coste' };
    }
    const st = (data.stages || [])[0] || {};
    const out = {
      supported: true,
      kind: 'enhance',
      kinah: Math.round(data.summary.total_expected_kinah || 0),
      kinahPerTry: Math.round(st.per_try_kinah || 0),
      material: Math.round(data.summary.total_expected_material1 || 0),
      materialName: st.material1_name || data.summary.material1_name || '강화석',
      materialPerTry: st.per_try_material1 || null,
      tries: round(data.summary.total_expected_tries, 2),
      baseRate: st.base_rate ?? null,
      correctionRate: st.correction_rate ?? null,
      tableLevel: level,
      note: levelNote,
      source: 'aion2tool.com/api/enhancement',
      fetchedAt: Date.now(),
    };
    memory.set(key, out);
    return out;
  } catch (e) {
    return { supported: false, reason: 'Error consultando la tabla de costes: ' + e.message };
  }
}

/** Coste esperado de un paso de ampliación/ruptura (exceder +1). */
async function breakthroughStepCost({ categoryKo, gradeKo, fromExceed, toExceed }) {
  if (!canCostBreakthrough(categoryKo, gradeKo)) {
    return { supported: false, reason: 'La calculadora pública no cubre este tipo/calidad de objeto.' };
  }
  const key = `bt:${categoryKo}:${gradeKo}:${fromExceed}:${toExceed}`;
  const hit = memory.get(key);
  if (hit) return hit;
  try {
    const data = await postJson('/api/breakthrough/calculate', {
      category: categoryKo, grade: gradeKo, start_level: fromExceed, target_level: toExceed,
    });
    if (!data || !data.success || !Array.isArray(data.stages) || !data.stages.length) {
      return { supported: false, reason: (data && data.error) || 'Sin datos de coste' };
    }
    const st = data.stages.find(s => Number(s.enhancement_level) === Number(toExceed)) || data.stages[0];
    const out = {
      supported: true,
      kind: 'amplify',
      kinah: Math.round(st.expected_kinah || 0),
      kinahPerTry: Math.round(st.per_try_kinah || 0),
      material: Math.round(st.expected_material1 || 0),
      materialName: st.material1_name || '돌파석',
      materialPerTry: st.per_try_material1 || null,
      tries: round(st.expected_tries, 2),
      baseRate: st.base_rate ?? null,
      correctionRate: st.correction_rate ?? null,
      source: 'aion2tool.com/api/breakthrough',
      fetchedAt: Date.now(),
    };
    memory.set(key, out);
    return out;
  } catch (e) {
    return { supported: false, reason: 'Error consultando la tabla de costes: ' + e.message };
  }
}

function flush() { memory.save(); }

module.exports = { enhanceStepCost, breakthroughStepCost, flush, allCosts: () => memory.all() };
