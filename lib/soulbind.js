'use strict';
/**
 * Tabla de escalado de soulbind (líneas de vinculación / alma).
 *
 * Fuente: hoja «Soulbind Stat Scaling» (pestaña Combined) del vídeo
 * «Why You are Missing 100k+ Combat Power - Hidden Boosts & Soulbind Stat Scaling!» (Aion 2).
 * La hoja mide, para cada ranura y estadística, el CP (CP GAIN) que da una línea con la
 * tirada máxima en cada etapa de engranaje:
 *   86 IL Gear · 86 IL Gear Enhanced · 98 IL Gear Enhanced · 110 IL Gear Enhanced · 126 IL Gear Enhanced
 * y la probabilidad (Chance %) de que salga cada estadística en esa ranura.
 *
 * data/soulbind-stats.json guarda, por ranura y estadística:
 *   cp[i]    – CP GAIN de la hoja en la columna i (tirada máxima)
 *   ref[i]   – tirada máxima de referencia del catálogo (unidades del juego: % ×100, planos tal cual)
 *   rate[i]  – cp[i] / ref[i] → CP por unidad de estadística en esa columna
 *   chance   – Chance % de la hoja
 * Así el CP de una línea es rate(tier) × valor de la tirada, y la columna (tier) se elige por
 * pieza: IL 86 sin mejorar → «86 IL Gear»; IL 86 mejorada (+15 o ampliada) → «86 Enhanced»;
 * IL 98/110/126 → su columna Enhanced; IL intermedias (94, 102, 118, 125…) → interpoladas.
 */
const path = require('path');
const { DATA_DIR, readJson } = require('./util');
const qlStats = require('./qlStats');
const cp = require('./cp');
const guide = require('./guide');

const DATA = readJson(path.join(DATA_DIR, 'soulbind-stats.json'));
const TIERS = DATA.tiers || [];
const SLOTS = DATA.slots || {};

// ---------------------------------------------------------------- normalización de ranuras y stats
const ARMOR_SC = { helmet: 'helm', shoulder: 'pauldrons', torso: 'chest', pants: 'legs', gloves: 'gloves', boots: 'feet', cape: 'cloak' };
// Respaldo por número de ranura si la pieza no trae categoría de catálogo.
const SLOT_POS_FALLBACK = { 1: 'weapon', 2: 'guard', 3: 'helm', 4: 'pauldrons', 5: 'chest', 6: 'legs', 7: 'gloves', 8: 'feet', 10: 'necklace', 11: 'earring1', 12: 'earring2', 13: 'ring1', 14: 'ring2', 19: 'cloak' };

/** Ranura de la tabla (weapon, guard, helm, pauldrons, chest, legs, gloves, cloak, feet, earring1/2, necklace, ring1/2) o null. */
function slotKeyForGear(gear, catItem) {
  const g = gear || {}, cat = catItem || {};
  const mc = cat.mc || '';
  const sc = cat.sc || '';
  if (mc === 'weapon') return sc === 'guarder' ? 'guard' : 'weapon';
  if (mc === 'armor') return ARMOR_SC[sc] || null;
  if (mc === 'accessory') {
    const slot = Number(g.slot) || 0;
    if (sc === 'necklace') return 'necklace';
    if (sc === 'earring') return slot === 12 ? 'earring2' : 'earring1';
    if (sc === 'ring') return slot === 14 ? 'ring2' : 'ring1';
    return null;
  }
  // Sin categoría de catálogo: respaldo por posición (solo armas/armadura/accesorios de la tabla).
  if (!mc && !sc) {
    const slot = Number(g.slot) || 0;
    return SLOT_POS_FALLBACK[slot] || null;
  }
  return null;
}

let _alias = null;
/** Mapa id/token/nombre normalizado (minúsculas, sin espacios) → id de estadística del catálogo (gameStats). */
function aliasMap() {
  if (_alias) return _alias;
  const m = {};
  const gs = qlStats.gsById();
  for (const [qid, g] of Object.entries(gs)) {
    const lower = String(qid).toLowerCase();
    if (!(lower in m)) m[lower] = qid;
    const tok = qlStats.tokenForQlId(qid);
    if (tok && !(String(tok).toLowerCase() in m)) m[String(tok).toLowerCase()] = qid;
    if (g && g.id && !(String(g.id).toLowerCase() in m)) m[String(g.id).toLowerCase()] = qid;
    if (g && g.n) {
      const en = String(g.n).toLowerCase().replace(/\s+/g, '');
      if (en && !(en in m)) m[en] = qid;
    }
  }
  for (const s of Object.values(SLOTS)) {
    for (const [statId, row] of Object.entries(s.stats || {})) {
      const name = String(row.sheet || '').toLowerCase().replace(/\s+/g, '');
      if (name && !(name in m)) m[name] = statId;
    }
  }
  _alias = m;
  return m;
}

/** Id de estadística del catálogo (p. ej. 'CombatSpeed'/'combatspeed' → 'combatspeed', 'AGI' → 'agi'). */
function normalizeStatKey(id) {
  const s = String(id ?? '').trim();
  if (!s) return null;
  const map = aliasMap();
  return map[s.toLowerCase().replace(/\s+/g, '')] || map[s.toLowerCase()] || null;
}

// ---------------------------------------------------------------- tier (columna de la tabla) por pieza
function tierLabelAt(i0, i1, il) {
  if (i0 === i1) return TIERS[i0] ? TIERS[i0].label : '';
  return `IL ${il} · interpolado`;
}

/**
 * Columna de la tabla que corresponde a la pieza (por su nivel de objeto y si está mejorada).
 * Devuelve { index (0..4, puede ser fraccionario), il, enhanced, key, label, detail, sheet } o null
 * si la pieza queda fuera de la tabla (IL < 86 o sin nivel).
 */
function tierForGear(gear, catItem) {
  const g = gear || {}, cat = catItem || {};
  const il = Number(cat.ei && cat.ei.il) || 0;
  if (!il || il < 86) return null;
  const param = Number(g.currentParam ?? g.param ?? g.enchant ?? 0) || 0;
  const exceed = Number(g.exceed) || 0;
  const enhanced = exceed > 0 || param >= 15;
  let idx;
  if (il < 98) {
    if (il <= 86) idx = enhanced ? 1 : 0;
    else idx = 1 + (il - 86) / 12; // 87..97: de «86 mejorado» a «98 mejorado»
  } else if (il < 110) idx = 2 + (il - 98) / 12; // 98..109
  else if (il < 126) idx = 3 + (il - 110) / 16; // 110..125
  else idx = 4;
  idx = Math.max(0, Math.min(4, idx));
  const i0 = Math.floor(idx), i1 = Math.min(TIERS.length - 1, Math.ceil(idx));
  const exact = i0 === i1;
  const label = exact ? TIERS[i0].label : `IL ${il} · interpolado`;
  let detail;
  if (exact) {
    detail = `IL ${il}${il === 86 ? (enhanced ? ' · pieza mejorada (+15 o ampliada)' : ' · pieza sin mejorar') : ''} → ${TIERS[i0].sheet}`;
  } else {
    const pct = Math.round((idx - i0) * 100);
    detail = `IL ${il} → interpolado un ${pct} % entre «${TIERS[i0].sheet}» y «${TIERS[i1].sheet}»`;
  }
  return {
    index: idx, il, enhanced, exact,
    key: exact ? TIERS[i0].id : `${TIERS[i0].id}~${TIERS[i1].id}`,
    label, detail, sheet: exact ? TIERS[i0].sheet : null,
  };
}

/** Datos del tier para la ficha (sin campos internos sobrantes). */
function tierInfo(tier) {
  if (!tier) return null;
  return { key: tier.key, index: Math.round(tier.index * 1000) / 1000, il: tier.il, enhanced: !!tier.enhanced, exact: !!tier.exact, label: tier.label, detail: tier.detail, sheet: tier.sheet || null };
}

// ---------------------------------------------------------------- consulta de la tabla
function slotData(slotKey) { return (slotKey && SLOTS[slotKey]) || null; }
function rowFor(slotKey, statKey) {
  const s = slotData(slotKey);
  if (!s || !s.stats) return null;
  return s.stats[statKey] || null;
}
function skillFor(slotKey) {
  const s = slotData(slotKey);
  return (s && s.skill) || null;
}

/** CP por unidad de estadística en el tier (interpolado si el índice es fraccionario). */
function rateAt(row, index) {
  if (!row || !Array.isArray(row.rate) || !row.rate.length) return 0;
  const idx = Math.max(0, Math.min(row.rate.length - 1, Number(index) || 0));
  const i0 = Math.floor(idx), i1 = Math.min(row.rate.length - 1, Math.ceil(idx));
  const r0 = Number(row.rate[i0]) || 0, r1 = Number(row.rate[i1]) || 0;
  if (i0 === i1) return r0;
  return r0 + (r1 - r0) * (idx - i0);
}

/** Tirada máxima de referencia (unidades del juego) en el tier; interpolada si hace falta. */
function refAt(row, index) {
  if (!row || !Array.isArray(row.ref) || !row.ref.length) return 0;
  const idx = Math.max(0, Math.min(row.ref.length - 1, Number(index) || 0));
  const i0 = Math.floor(idx), i1 = Math.min(row.ref.length - 1, Math.ceil(idx));
  const r0 = Number(row.ref[i0]) || 0, r1 = Number(row.ref[i1]) || 0;
  if (i0 === i1) return r0;
  return r0 + (r1 - r0) * (idx - i0);
}

/**
 * CP de una línea concreta según la tabla. `value` va en unidades del juego
 * (porcentajes ×100: 13 % → 1300; planos tal cual: Might 32 → 32).
 * Devuelve null si la pieza no está cubierta por la tabla o la estadística no da CP en ella.
 */
function lineCp(gear, catItem, statKey, value) {
  const slotKey = slotKeyForGear(gear, catItem);
  const tier = tierForGear(gear, catItem);
  if (!slotKey || !tier) return null;
  const row = rowFor(slotKey, statKey);
  if (!row) return null;
  const rate = rateAt(row, tier.index);
  const cp = Math.max(0, Math.round(rate * (Number(value) || 0)));
  return { cp, rate, chance: row.chance, sheet: row.sheet, slot: slotKey, tier: tierInfo(tier) };
}

const SKILL_LABELS = {
  active: 'Habilidad activa +1',
  passive: 'Habilidad pasiva +1',
};

/**
 * Opciones de la línea de alma adicional (Soul Add) valoradas con la tabla.
 * Devuelve el mismo formato que builder.soulAddOptions (options, avg, withCpCount, avgIfCp…)
 * más `source: 'tabla'`, `tier` y `best` (las mejores líneas con CP). La media es simple
 * (no ponderada por probabilidad); `chance` es el % de cada línea en la tabla.
 * Devuelve null si la pieza no está cubierta por la tabla o no tiene líneas posibles.
 */
function tableOptions(gear, catItem) {
  const slotKey = slotKeyForGear(gear, catItem);
  const tier = tierForGear(gear, catItem);
  if (!slotKey || !tier) return null;
  const ss = (catItem && catItem.ss) || [];
  if (!ss.length) return null;
  const guideIdeal = guide.soulIdeal(slotKey);
  const guideNoteOf = (statId) => {
    if (!guideIdeal) return null;
    const hit = guideIdeal.list.find((x) => x.id === statId);
    return hit && hit.note ? hit.note : null;
  };
  const options = ss.map(([id, mn, mx]) => {
    const statId = normalizeStatKey(id) || String(id || '').toLowerCase();
    const lo = Number(mn) || 0, hi = Number(mx) || 0;
    const avg = (lo + hi) / 2;
    const token = qlStats.tokenForQlId(statId);
    const pct = (!!token && cp.isPercentToken(token)) || qlStats.isPercentQlId(statId);
    const fmtV = (v) => (pct ? (Math.round((v / 100) * 100) / 100).toLocaleString('es-ES') + '%' : Math.round(v).toLocaleString('es-ES'));
    const row = rowFor(slotKey, statId);
    const gRank = guide.soulRank(slotKey, statId);
    const gNote = guideNoteOf(statId);
    if (row) {
      const rate = rateAt(row, tier.index);
      const cpAvg = Math.max(0, Math.round(rate * avg));
      const cpMax = Math.max(0, Math.round(rate * hi));
      return {
        id, stat: statId, token: token || null, label: qlStats.statName(statId), percent: pct,
        min: lo, max: hi, avg, minText: fmtV(lo), maxText: fmtV(hi),
        cpAvg, cpMax, givesCp: cpAvg > 0,
        chance: row.chance != null ? Number(row.chance) : null, sheet: row.sheet || null,
        source: 'tabla', estimated: false, confidence: null,
        guideRank: gRank >= 0 ? gRank : null, ideal: gRank >= 0, idealNote: gNote,
      };
    }
    // Estadística que no está en la tabla: no da CP (PV, MP, bloqueo, ataque trasero/frontal, evasión…).
    return {
      id, stat: statId, token: token || null, label: qlStats.statName(statId), percent: pct,
      min: lo, max: hi, avg, minText: fmtV(lo), maxText: fmtV(hi),
      cpAvg: 0, cpMax: 0, givesCp: false, chance: null, sheet: null,
      source: 'sin-cp', estimated: false, confidence: null,
      guideRank: gRank >= 0 ? gRank : null, ideal: gRank >= 0, idealNote: gNote,
    };
  });
  // Línea de habilidad (activa +200 CP en armas/guardia/anillos; pasiva +100 CP en armaduras/accesorios).
  const sk = skillFor(slotKey);
  if (sk) {
    const skillFiller = guide.soulSkillFiller(slotKey, sk.type);
    options.push({
      id: sk.type === 'active' ? 'skill_active' : 'skill_passive', stat: null, token: null, skill: true, skillType: sk.type,
      label: SKILL_LABELS[sk.type] || 'Habilidad +1', percent: false, min: 1, max: 1, avg: 1, minText: '+1', maxText: '+1',
      cpAvg: Number(sk.cp) || 0, cpMax: Number(sk.cp) || 0, givesCp: (Number(sk.cp) || 0) > 0,
      chance: sk.chance != null ? Number(sk.chance) : null, sheet: sk.type === 'active' ? 'Active Skills' : 'Passive Skills',
      source: 'tabla', estimated: false, confidence: null,
      guideRank: skillFiller ? (guideIdeal ? guideIdeal.list.length : 99) : null, ideal: !!skillFiller,
      idealNote: skillFiller ? 'Relleno recomendado por la guía («el resto, habilidades»)' : null,
    });
  }
  // Orden: primero las que dan CP (de mayor a menor CP) y después las que no dan CP.
  options.sort((a, b) => (Number(b.givesCp) - Number(a.givesCp)) || (b.cpAvg - a.cpAvg) || ((b.chance || 0) - (a.chance || 0)) || String(a.label).localeCompare(String(b.label), 'es'));
  const withCp = options.filter((o) => o.givesCp);
  const total = options.reduce((n, o) => n + (o.cpAvg || 0), 0);
  const avg = options.length ? Math.round(total / options.length) : 0;
  const avgIfCp = withCp.length ? Math.round(withCp.reduce((n, o) => n + o.cpAvg, 0) / withCp.length) : 0;
  const best = withCp.slice(0, 3).map((o) => ({ id: o.id, label: o.label, cpAvg: o.cpAvg, cpMax: o.cpMax, chance: o.chance }));
  return {
    options,
    avg, avgIfCp,
    withCpCount: withCp.length, withoutCpCount: options.length - withCp.length, totalOptions: options.length,
    minCp: options.length ? Math.min(...options.map((o) => o.cpAvg)) : 0,
    maxCp: options.length ? Math.max(...options.map((o) => o.cpAvg)) : 0,
    best,
    source: 'tabla', tier: tierInfo(tier),
  };
}

/** Resumen de la tabla para depuración/pruebas. */
function tableInfo() {
  return { tiers: TIERS.map((t) => ({ ...t })), slots: Object.keys(SLOTS), sourceUrl: DATA.sourceUrl || null };
}

// ---------------------------------------------------------------- qué rolear (Sync/Reset)
/**
 * Recomendación de roleo para una pieza concreta: qué líneas no son ideales (guía PvE) y qué
 * líneas ideales conviene buscar, con el CP medio/máximo de la tabla de soulbind y su % de salida.
 * Solo sugiere cambios que den más CP que la línea actual (las tiradas son aleatorias).
 * Devuelve null si la pieza no está cubierta por tabla + guía.
 */
function rerollAdvice(slotKey, tier, catItem, lines, opts = {}) {
  if (!slotKey || !tier || !catItem) return null;
  const gIdeal = guide.soulIdeal(slotKey);
  if (!gIdeal) return null;
  const ss = catItem.ss || [];
  // Pool real de la pieza: estadísticas que puede tirar, con su rango y el CP/medio/máx de la tabla.
  const pool = new Map();
  for (const [rawId, mn, mx] of ss) {
    const statId = normalizeStatKey(rawId) || String(rawId || '').toLowerCase();
    const row = rowFor(slotKey, statId);
    if (!row) continue;
    const lo = Number(mn) || 0, hi = Number(mx) || 0, avg = (lo + hi) / 2;
    const rate = rateAt(row, tier.index);
    pool.set(statId, {
      statId, label: qlStats.statName(statId), min: lo, max: hi, avg,
      cpAvg: Math.max(0, Math.round(rate * avg)), cpMax: Math.max(0, Math.round(rate * hi)),
      chance: row.chance != null ? Number(row.chance) : null,
      guideRank: guide.soulRank(slotKey, statId),
    });
  }
  const curStatIds = new Set();
  const bad = [];
  let skillLines = 0;
  for (const l of lines || []) {
    if (l.isSkill) { skillLines++; continue; }
    if (l.statId) curStatIds.add(l.statId);
    if (!l.ideal) bad.push({ statId: l.statId || null, label: l.label, valueText: l.valueText || l.value || '', cp: Number(l.cp) || 0, added: !!l.added });
  }
  bad.sort((a, b) => a.cp - b.cp || String(a.label).localeCompare(String(b.label), 'es'));

  const targets = [];
  for (const id of gIdeal.ids) {
    if (curStatIds.has(id)) continue;
    const p = pool.get(id);
    if (!p) continue;
    const def = gIdeal.list.find((x) => x.id === id) || {};
    targets.push({ ...p, kind: 'stat', note: def.note || null });
  }
  // El «resto» de la guía: línea de habilidad (activa o pasiva según la ranura), si la guía la admite.
  const sk = skillFor(slotKey);
  if (gIdeal.filler && sk && !targets.some((t) => t.kind === 'skill')) {
    targets.push({
      statId: `skill_${sk.type}`, label: SKILL_LABELS[sk.type] || 'Habilidad +1', kind: 'skill',
      cpAvg: Number(sk.cp) || 0, cpMax: Number(sk.cp) || 0,
      chance: sk.chance != null ? Number(sk.chance) : null, guideRank: gIdeal.ids.length,
      note: 'Relleno recomendado por la guía («el resto, habilidades»)',
    });
  }
  // Objetivo: el que más CP medio da (desempate: antes en la lista ideal de la guía).
  const ranked = [...targets].sort((a, b) => (b.cpAvg - a.cpAvg) || ((a.guideRank ?? 99) - (b.guideRank ?? 99)));
  const used = new Set();
  const suggestions = [];
  for (const b of bad) {
    const t = ranked.find((x) => !used.has(x.statId) && x.cpAvg - b.cp > 0);
    if (!t) continue;
    used.add(t.statId);
    suggestions.push({
      from: b, target: t,
      gainAvg: t.cpAvg - b.cp, gainMax: t.cpMax - b.cp, chance: t.chance,
    });
  }
  const alternatives = ranked.slice(0, 4).map((t) => ({ statId: t.statId, label: t.label, kind: t.kind, cpAvg: t.cpAvg, cpMax: t.cpMax, chance: t.chance, guideRank: t.guideRank, note: t.note || null }));
  const margin = suggestions.reduce((n, s) => n + Math.max(0, s.gainAvg), 0);
  const pctTxt = (v) => (v != null ? (Math.round(v * 10) / 10).toLocaleString('es-ES') + ' %' : '—');
  let verdict, text, note = null;
  if (suggestions.length) {
    verdict = 'reroll';
    const s = suggestions[0];
    const more = suggestions.length > 1
      ? ' También: ' + suggestions.slice(1, 3).map((x) => `${x.from.label} → ${x.target.label} (${x.target.chance != null ? pctTxt(x.target.chance) + ' de salida; ' : ''}+${x.gainAvg} CP med.)`).join(' · ') + '.'
      : '';
    text = `${bad.length} línea(s) no ideal(es) según la guía. Mejor cambio: ${s.from.label} ${s.from.valueText} (${s.from.cp} CP) → ${s.target.label} (media +${s.target.cpAvg} CP, máx +${s.target.cpMax} CP; ${pctTxt(s.target.chance)} de salida).${more}`;
  } else if (!bad.length) {
    verdict = 'ok';
    text = `Todas las líneas actuales son ideales (o de habilidad, que son aceptables) según la guía PvE: no hace falta rolear.`;
  } else {
    verdict = 'keep';
    const t = ranked[0];
    note = t ? `Tus líneas no ideales dan más CP que las ideales que faltan (${t.label}: media +${t.cpAvg} CP), así que en CP no ganas al cambiarlas; la guía PvE prefiere ${t.label} por daño.` : 'No hay líneas ideales disponibles en el pool de esta pieza para cambiar las no ideales.';
    text = note;
  }
  return {
    verdict, text, note,
    lines: lines || [],
    bad, suggestions, targets: alternatives,
    best: suggestions[0] || null,
    margin,
    skillLines,
    bindRate: opts.soulBindRate != null ? Number(opts.soulBindRate) : null,
    guideLabel: gIdeal.label,
  };
}

module.exports = {
  DATA, TIERS, SLOTS, tableInfo,
  slotKeyForGear, normalizeStatKey, tierForGear, tierInfo,
  rowFor, skillFor, rateAt, refAt, lineCp, tableOptions, rerollAdvice,
};
