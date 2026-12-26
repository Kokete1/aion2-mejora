'use strict';
/**
 * Farmeo y contenido eficiente:
 *  - catálogo de mazmorras con recompensas y probabilidades (dungeonsDb)
 *  - fuentes de obtención de cada material (sources: cofres, jefes, mazmorras, misiones, logros, recolección)
 *  - valor de mercado por run/hora + avance hacia las mejoras reales del personaje
 *  - diarias y contenido de despertar con recompensas garantizadas
 *  - mascotas, almas y apariencias observadas en los runs de Questlog
 */
const catalogs = require('./catalogs');
const ql = require('./questlog');
const content = require('./content');
const gatesV2 = require('./gates');
const { round } = require('./util');

// Energía Odyle (Global, Temporada 2 · 16 dic 2026):
//  - Cada cubo de recompensa de nivel 45 cuesta 40 de energía (Exploración temprana 20/30).
//  - Regeneración: +15 cada 3 h = 120/día = 840/semana; tope 560 (840 con membresía).
//  - Referencia de coste de oportunidad: 40 de energía = 100.000 Kinah en el Mercader
//    de la Brisa (4 compras/semana por personaje) → 2.500 Kinah por punto de energía.
const ODYLE = {
  costDefault: 40,
  regenPer3h: 15, regenPerDay: 120, regenPerWeek: 840,
  capBase: 560, capMembership: 840,
  kinahPerEnergy: 2500, shopKinahPer40: 100000,
  weeklyFullKinah: { exploration: 40, conquest: 83, transcendence: 55 },
  unclaimedCubeLimit: 20,
  currentItemId: 512000014,
};

const DIFF_EN = { easy: 'Easy', normal: 'Normal', advanced: 'Hard', hard: 'Hard' };
const DIFF_ES = { easy: 'Fácil', normal: 'Normal', advanced: 'Hard', hard: 'Hard' };
const DIFF_ES_TO_EN = { 'Fácil': 'Easy', 'Normal': 'Normal', 'Hard': 'Hard', 'Difícil': 'Hard', 'Extremo': 'Extreme' };
const CAT_ES = { party: 'Mazmorra en grupo', raid: 'Raid', growth: 'Crecimiento', daily: 'Diaria', seal: 'Sello', awaken: 'Despertar' };

const ES_TO_EN_AREA = {
  'Cueva de Krao': 'Krao Cave', 'Cañón de Urugugu': 'Urugugu Canyon', 'Templo de Fuego': 'Fire Temple', 'Draupnir': 'Draupnir',
  'Nido del Dramata Muerto': "Dying Dramata's Nest", 'Base de Investigación Deus': 'Deus Research Base', 'Arkanis Fragmentado': 'Shattered Arkanis',
  'Isla Aérea de Vakron': 'Vakron Sky Island', 'Caverna del Cuerno Feroz': 'Ferocious Horn Den', 'Cuna de la Nada': 'Cradle of Nihility',
  'Corredor de la Ilusión': 'Corredor de la Ilusión', 'Isla del Aliento Azul': 'Azure Breath Island', 'Ciudadela del Daeva Corrupto': 'Ciudadela del Daeva Corrupto',
  'Forja Abismal: Ludra': 'Abyssal Forge: Ludra', 'Templo Divino de Vida Hundido': 'Submerged Life Temple', 'Espejo de Deseo Rojo': 'Mirror of Scarlet Desire',
  'Purificatorio de Erosión': 'Corroded Decontamination Facility', 'Cáliz de Muspel': 'Chalice of Muspel',
};
const EN_AREA_ES = {
  'Krao Cave': 'Cueva de Krao', 'Urugugu Canyon': 'Cañón de Urugugu', 'Fire Temple': 'Templo de Fuego', 'Draupnir': 'Draupnir',
  "Dying Dramata's Nest": 'Nido del Dramata Muerto', 'Deus Research Base': 'Base de Investigación Deus', 'Shattered Arkanis': 'Arkanis Fragmentado',
  'Vakron Sky Island': 'Isla Aérea de Vakron', 'Ferocious Horn Den': 'Caverna del Cuerno Feroz', 'Cradle of Nihility': 'Cuna de la Nada',
  'Azure Breath Island': 'Isla del Aliento Azul', 'Abyssal Forge: Ludra': 'Forja Abismal: Ludra', 'Submerged Life Temple': 'Templo Divino de Vida Hundido',
  'Mirror of Scarlet Desire': 'Espejo de Deseo Rojo', 'Corroded Decontamination Facility': 'Purificatorio de Erosión', 'Chalice of Muspel': 'Cáliz de Muspel',
};

const SHARD_IDS = new Set([631800004, 631800002, 611800002, 661800004, 661800002]);
const ODYLE_IDS = new Set([610610013, 610610014, 610610015, 610610016]);
const KINAH_IDS = new Set([930100031, 930100001]);
// Material -> fragmento del que se obtiene por Conversión (el catálogo no publica el ratio).
const CONVERSION = { 516530001: { shardId: 631800004 } };
const REVERSE_CONVERSION = { 631800004: 516530001 };

/**
 * Disponibilidad real en Aion 2 Global (revisado el 16 dic 2026, inicio de la Temporada 2).
 * El catálogo público de Questlog incluye contenido del cliente/coreano que aún no ha salido en Global;
 * aquí se excluye de tablas, guías y recomendaciones para no pedir que se haga algo que no existe todavía.
 * Fuentes: calendario de la Temporada 2 de NC (11 dic 2026) y notas del evento de Erosión.
 *  - Disponibles desde el 16 dic 2026: Cuna de la Nada y Templo Divino de Vida Hundido Fases 1-2.
 *  - Disponible desde el 23 dic 2026: Nido del Dramata Muerto (Normal 180k / Hard 220k CP).
 *  - Corredor de la Ilusión: 13 ene 2027 · Isla del Aliento Azul: 20 ene 2027.
 *  - Cáliz de Muspel: 27 ene 2027 · Espejo de Deseo Rojo Fases 1-2: 3 feb 2027 (Fase 3 más adelante).
 *  - Templo Divino de Vida Hundido Fase 3: más adelante · Caverna del Cuerno Abismal y Ciudadela del Daeva Corrupto: sin fecha.
 *  - Purificatorio de Erosión: raid de evento del 25 nov al 15 dic 2026, ya finalizada.
 */
const GLOBAL_RELEASE = {
  // 23 dic 2026: Nido del Dramata Muerto ya disponible en Global (Normal 180k / Hard 220k CP).
  600131: { name: 'Corredor de la Ilusión', kind: 'dungeon', status: 'future', date: '13 ene 2027' },
  600132: { name: 'Corredor de la Ilusión', kind: 'dungeon', status: 'future', date: '13 ene 2027' },
  600133: { name: 'Corredor de la Ilusión', kind: 'dungeon', status: 'future', date: '13 ene 2027' },
  600141: { name: 'Isla del Aliento Azul', kind: 'dungeon', status: 'future', date: '20 ene 2027' },
  600142: { name: 'Isla del Aliento Azul', kind: 'dungeon', status: 'future', date: '20 ene 2027' },
  600143: { name: 'Isla del Aliento Azul', kind: 'dungeon', status: 'future', date: '20 ene 2027' },
  620021: { name: 'Cáliz de Muspel', kind: 'raid', status: 'future', date: '27 ene 2027' },
  620022: { name: 'Cáliz de Muspel', kind: 'raid', status: 'future', date: '27 ene 2027' },
  610021: { name: 'Espejo de Deseo Rojo', kind: 'dungeon', status: 'future', date: '3 feb 2027 (fases 1-2)' },
  610022: { name: 'Espejo de Deseo Rojo', kind: 'dungeon', status: 'future', date: '3 feb 2027 (fases 1-2)' },
  610023: { name: 'Espejo de Deseo Rojo · Fase 3', kind: 'dungeon', status: 'future', date: 'más adelante' },
  610013: { name: 'Templo Divino de Vida Hundido · Fase 3', kind: 'dungeon', status: 'future', date: 'más adelante' },
  610070: { name: 'Caverna del Cuerno Abismal', kind: 'dungeon', status: 'future', date: 'sin fecha anunciada' },
  610071: { name: 'Caverna del Cuerno Abismal', kind: 'dungeon', status: 'future', date: 'sin fecha anunciada' },
  610072: { name: 'Caverna del Cuerno Abismal', kind: 'dungeon', status: 'future', date: 'sin fecha anunciada' },
  610073: { name: 'Caverna del Cuerno Abismal', kind: 'dungeon', status: 'future', date: 'sin fecha anunciada' },
  600151: { name: 'Ciudadela del Daeva Corrupto', kind: 'dungeon', status: 'future', date: 'sin fecha anunciada' },
  600152: { name: 'Ciudadela del Daeva Corrupto', kind: 'dungeon', status: 'future', date: 'sin fecha anunciada' },
  600153: { name: 'Ciudadela del Daeva Corrupto', kind: 'dungeon', status: 'future', date: 'sin fecha anunciada' },
  620011: { name: 'Purificatorio de Erosión', kind: 'raid', status: 'ended', date: '25 nov – 15 dic 2026' },
  // La Temporada 2 añadió Cuna de la Nada y Nido del Dramata Muerto solo en Normal y Hard;
  // sus entradas de Exploración del cliente coreano no están disponibles en Global.
  600121: { name: 'Cuna de la Nada · Exploración', kind: 'dungeon', status: 'mode', date: 'solo Normal y Hard en Global' },
  600041: { name: 'Nido del Dramata Muerto · Exploración', kind: 'dungeon', status: 'mode', date: 'solo Normal y Hard en Global' },
};
const GLOBAL_RELEASE_AS_OF = '2026-12-16';
function globalReleaseOf(id) { return GLOBAL_RELEASE[String(id)] || null; }
function unavailableGlobalList() {
  const seen = new Map();
  for (const info of Object.values(GLOBAL_RELEASE)) {
    if (seen.has(info.name)) continue;
    seen.set(info.name, { name: info.name, kind: info.kind, status: info.status, date: info.date || null });
  }
  return [...seen.values()];
}

function stripDiff(name) {
  return String(name || '').replace(/\s*\((?:fácil|normal|difícil|extremo|desesperación|infierno|desafío|locura|perdición)\)\s*$/i, '').trim();
}
function nameDiffLabel(name, diff) {
  const m = String(name || '').match(/\(([^()]+)\)\s*$/);
  if (m && /fácil|normal|difícil|extremo|desesperación|infierno|desafío|locura|perdición/i.test(m[1])) {
    return m[1].charAt(0).toUpperCase() + m[1].slice(1);
  }
  return diff ? (DIFF_ES[diff] || diff) : null;
}
function gateForDbName(name, diffEs) {
  const en = ES_TO_EN_AREA[name];
  if (!en) return null;
  return content.gateFor(en, DIFF_ES_TO_EN[diffEs] || diffEs);
}
function defaultClearMin(d) {
  const c = d.cat || '';
  if (c === 'raid') return d.diff === 'easy' ? 20 : d.diff === 'normal' ? 25 : 30;
  if (c === 'party') return d.diff === 'easy' ? 5 : d.diff === 'normal' ? 7 : 9;
  if (c === 'growth' || c === 'daily') return 3;
  if (c === 'seal') return 4;
  return 6;
}

function aggregateDungeon(d) {
  const agg = new Map();
  for (const r of d.rewards || []) {
    if (r.chance == null || r.chance <= 0) continue;
    const qty = ((Number(r.min) || 1) + (Number(r.max) || 1)) / 2;
    const exp = r.chance * qty;
    if (exp <= 0) continue;
    const cur = agg.get(r.id) || { id: r.id, name: r.name, cat: r.cat, sub: r.sub, grade: r.grade, expected: 0, chance: 0, min: r.min, max: r.max };
    cur.expected += exp; cur.chance = Math.max(cur.chance, r.chance); cur.min = Math.min(cur.min, r.min); cur.max = Math.max(cur.max, r.max);
    agg.set(r.id, cur);
  }
  return agg;
}

function petNameFromItem(src) {
  if (!src) return null;
  const nm = src.name || '';
  if (/^Alma:/i.test(nm)) return nm.replace(/^Alma:\s*/i, '').replace(/\s*\(vinculado\)/i, '').trim();
  if (/^Mascota:/i.test(nm)) return nm.replace(/^Mascota:\s*/i, '').replace(/\s*\(vinculado\)/i, '').trim();
  const m = (src.description || '').match(/Alma obtenida:\s*([^\n]+)/i) || (src.description || '').match(/Obtienes la mascota\s+([^\.\n]+)/i);
  return m ? m[1].replace(/\s*\(vinculado\)/i, '').trim() : nm.replace(/\s*\(vinculado\)/i, '').trim();
}

/** Construye todo el plan de farmeo/contenido para un personaje. */
function buildFarm(char, opts = {}) {
  const priceMap = opts.priceMap || null;
  const inventory = opts.inventory || new Map();
  const inventoryKnown = !!opts.inventoryKnown;
  const upgrades = opts.upgrades || {};
  const systemsData = opts.systems || null;
  const eqCat = catalogs.equipment();
  const sources = catalogs.sources();
  const db = catalogs.dungeonsDb();
  const petsCat = catalogs.pets();
  const priceOf = (id) => { const p = priceMap ? priceMap.get(Number(id)) : null; return p ? Number(p.price) : null; };
  const haveOf = (id) => (inventoryKnown ? (inventory.get(Number(id)) || 0) : null);

  // ---------- energía Odyle disponible ----------
  let energyNow = null;
  try {
    const cur = (char.currencies || []).find(c => Number(c.item) === ODYLE.currentItemId);
    if (cur && cur.count != null && Number.isFinite(Number(cur.count))) energyNow = Number(cur.count);
  } catch {}
  if (energyNow == null && char.source !== 'custom' && !String(char.key || '').startsWith('nc:')) {
    try { const c = ql.currencyCount(char.key, ODYLE.currentItemId); if (c != null) energyNow = Number(c); } catch {}
  }
  const energyKnown = energyNow != null;
  const energyBudgetNow = energyKnown ? Math.max(0, energyNow) : 0;

  // ---------- runs locales ----------
  let localStats = [];
  try { localStats = ql.getRunStats(char.name); } catch {}
  // Desde el 16-dic-2026 el acceso a Expediciones/Trascendencia se mide por Poder de Combate (CP).
  const charCp = Number(char.combatPower || 0);
  const isUnlocked = (gateCp) => gateCp == null || gateCp <= 0 || charCp >= gateCp;
  const statByKey = new Map(); const statById = new Map();
  for (const s of localStats) {
    statByKey.set(`${s.dungeon}:${s.difficulty}`, s);
    if (!statById.has(s.dungeon)) statById.set(s.dungeon, []);
    statById.get(s.dungeon).push(s);
  }
  // Algunas zonas (Base de Investigación Deus, Arkanis Fragmentado, Templo Divino de Vida Hundido,
  // Espejo de Deseo Rojo, Caverna del Cuerno Abismal) no tienen dificultad Fácil/Normal/Hard: son fases
  // (el catálogo las marca con `stage` y a veces `stageItemLevel`; su `difficulty: hard` no es una dificultad real).
  const isStageDungeon = (d) => d && d.stage != null && Number.isFinite(Number(d.stage)) && Number(d.stage) > 0;
  // Algunas entradas de fase no traen su propio stageItemLevel (p. ej. las fases 1-3 de Templo Divino de Vida Hundido
  // o Espejo de Deseo Rojo): se hereda el requisito de la entrada final de esa misma zona (stage 17/24).
  const stageGateByName = new Map();
  for (const d of Object.values(db)) {
    if (d.stage == null || !(Number(d.stageItemLevel) > 0)) continue;
    stageGateByName.set(d.name, Math.max(stageGateByName.get(d.name) || 0, Number(d.stageItemLevel)));
  }
  const localBestFor = (d) => {
    if (isStageDungeon(d)) return (statById.get(Number(d.id)) || [])[0] || null;
    const de = DIFF_EN[d.diff] || 'Normal';
    return statByKey.get(`${d.id}:${de}`) || (statById.get(Number(d.id)) || [])[0] || null;
  };
  const titleForDb = (d) => `${d.name}${isStageDungeon(d) ? ' · Fase ' + Number(d.stage) : (d.diff && d.diff !== 'normal' ? ' · ' + (DIFF_ES[d.diff] || d.diff) : '')}`;
  const titleForRun = (s) => {
    const d = db[String(s.dungeon)];
    if (d) return titleForDb(d);
    const name = content.areaForDungeon(s.dungeon)?.area || `Mazmorra ${s.dungeon}`;
    return `${name}${s.difficulty && s.difficulty !== 'Normal' ? ' · ' + s.difficulty : ''}`;
  };
  const gateInfoOf = (d) => {
    const stage = isStageDungeon(d) ? Number(d.stage) : null;
    const gate = gatesV2.cpGateFor({ name: d.name, diff: d.diff, stage, cat: d.cat });
    // Referencia antigua de IL (solo informativa para contenido sin CP publicado, p. ej. Ludra).
    const oldGate = gateForDbName(d.name, DIFF_ES[d.diff] || d.diff || null);
    return {
      stage,
      diffLabel: stage != null ? `Fase ${stage}` : (DIFF_ES[d.diff] || d.diff || null),
      gateCombatPower: gate ? gate.combatPower : null,
      gateEstimated: !!(gate && gate.estimated),
      gateNote: gate?.note || null,
      gateIL: oldGate?.itemLevel ?? null,
    };
  };

  // ---------- necesidades reales del personaje (próximas mejoras + sistemas) ----------
  const needed = new Map();
  const addNeed = (id, name, qty, why, extra = {}) => {
    id = Number(id); if (!id) return;
    const cur = needed.get(id) || { id, name: name || sources[String(id)]?.name || eqCat[String(id)]?.n || `#${id}`, need: 0, why: [], extra };
    cur.need += qty || 0; if (why && !cur.why.includes(why)) cur.why.push(why);
    needed.set(id, cur);
  };
  const nextOptions = upgrades.next || [];
  for (const o of nextOptions.slice(0, 12)) {
    for (const m of o.materials || []) addNeed(m.id, m.name, Math.max(1, Math.ceil((m.expected || 0) - 1e-6)), `${o.itemName} → ${o.toLabel}`);
    if (o.destructive && o.runeRisk && o.runeRisk.expectedRunesConsumed > 0) {
      addNeed(310900001, 'Runa de enfrentamiento', Math.ceil(o.runeRisk.expectedRunesConsumed), `Reponer runas destruidas al fallar (${o.itemName} → ${o.toLabel})`, { destructive: true });
    }
  }
  const sysList = systemsData?.systems || [];
  const soulSys = sysList.find(s => s.id === 'souladd');
  if (soulSys && soulSys.meta && soulSys.meta.count > 0) {
    addNeed(536900001, 'Piedra filosofal: Revelación (vinculado)', 2 * soulSys.meta.count, `Líneas de alma adicionales (${soulSys.meta.count} piezas)`);
  }
  const pvpSys = sysList.find(s => s.id === 'pvp');
  if (pvpSys && pvpSys.meta && Array.isArray(pvpSys.meta.perGear)) {
    const needStones = pvpSys.meta.perGear.reduce((n, g) => n + (g.stoneNeed || 0), 0);
    if (needStones > 0) addNeed(537030001, 'Piedra de amplificación de potencial: Abismo (único) (vinculado)', needStones, 'Potencial de Abismo (PvP)');
  }
  // guías informativas de sistemas (sin cantidad exacta en el catálogo)
  const infoGuideIds = [];
  if (sysList.some(s => s.id === 'arcanas' && s.potentialCp > 0)) infoGuideIds.push({ id: 631700001, why: 'Subir Arcanas (Cristal misterioso)' });
  if (sysList.some(s => s.id === 'daevanion' && s.potentialCp > 0)) infoGuideIds.push({ id: 531900003, why: 'Nodos Daevanion (Cristal de Daevanion)' });
  if (sysList.some(s => s.id === 'skills' && s.status === 'ok')) infoGuideIds.push({ id: 531900010, why: 'Habilidades/estigmas (Fragmento de estigma)' });

  for (const n of needed.values()) {
    n.have = haveOf(n.id);
    n.shortfall = n.have != null ? Math.max(0, n.need - n.have) : n.need;
    n.marketPrice = priceOf(n.id);
  }

  // ---------- índices del catálogo de mazmorras ----------
  const aggCache = new Map();
  const rewardIndex = new Map(); // itemId -> [{d, r}] (recompensas con probabilidad)
  const guaranteedIndex = new Map(); // itemId -> Map(baseName -> { base, cat, min, max, diffs:Set })
  const specialRowsByCat = { daily: [], awaken: [] };
  const awakenOrder = [];
  for (const d of Object.values(db)) {
    if (globalReleaseOf(d.id)) continue; // aún no disponible (o evento finalizado) en Global: fuera de tablas, guías y recomendaciones
    const cat = d.cat;
    if (['party', 'raid', 'growth', 'daily'].includes(cat)) {
      const agg = aggregateDungeon(d);
      aggCache.set(d.id, agg);
      for (const r of agg.values()) {
        const k = String(r.id);
        if (!rewardIndex.has(k)) rewardIndex.set(k, []);
        rewardIndex.get(k).push({ d, r });
      }
    }
    if (cat === 'daily' || cat === 'awaken') {
      const rewards = (d.rewards || []).filter(r => r.rt === 'reward_dungeon');
      if (!rewards.length) continue;
      const base = cat === 'awaken' ? stripDiff(d.name) : d.name;
      const diffLabel = cat === 'awaken' ? nameDiffLabel(d.name, d.diff) : null;
      if (cat === 'awaken' && !awakenOrder.includes(base)) awakenOrder.push(base);
      const items = []; let kinah = 0, stones = 0, shards = 0, tradeable = 0;
      const counts = {};
      for (const r of rewards) {
        const id = Number(r.id); const min = Number(r.min) || 1; const max = Number(r.max) || min; const qty = (min + max) / 2;
        const eqi = eqCat[String(id)];
        let kind = 'other';
        if (id === 930100023) { kind = 'stone'; stones += qty; }
        else if (SHARD_IDS.has(id)) { kind = 'shard'; shards += qty; }
        else if (KINAH_IDS.has(id)) { kind = 'kinah'; kinah += qty; }
        else if (id === 536900001) kind = 'soul';
        else if (id === 537030001) kind = 'potential';
        else if (eqi?.mg) kind = 'magicstone';
        else if (eqi && ['weapon', 'armor', 'accessory', 'equip'].includes(eqi.mc)) kind = 'gear';
        else if (/cofre|paquete|lote|caja/i.test(r.name || '')) kind = 'chest';
        if (kind !== 'kinah' && kind !== 'stone' && kind !== 'shard') { const pr = priceOf(id); if (pr != null) tradeable += qty * pr; }
        items.push({ id, name: r.name, min, max, kind });
        counts[kind] = (counts[kind] || 0) + qty;
        const gi = guaranteedIndex.get(String(id)) || new Map();
        const cur = gi.get(base) || { base, cat, min: Infinity, max: 0, diffs: [] };
        cur.min = Math.min(cur.min, min); cur.max = Math.max(cur.max, max);
        if (diffLabel && !cur.diffs.includes(diffLabel)) cur.diffs.push(diffLabel);
        gi.set(base, cur); guaranteedIndex.set(String(id), gi);
      }
      specialRowsByCat[cat].push({
        id: d.id, name: d.name, baseName: base, diffLabel, cat, catEs: CAT_ES[cat] || cat, level: d.level ?? null,
        rewards: items, kinds: counts, stonesPerRun: stones, shardsPerRun: shards, kinahPerRun: kinah,
        valuePerRun: Math.round(kinah + tradeable), guaranteed: true,
        note: 'Recompensa garantizada (el catálogo no registra probabilidad)',
      });
    }
  }
  const diffOrder = ['Fácil', 'Normal', 'Difícil', 'Hard', 'Extremo', 'Desafío', 'Desesperación', 'Locura', 'Infierno', 'Perdición'];
  const awakenRows = specialRowsByCat.awaken.sort((a, b) => awakenOrder.indexOf(a.baseName) - awakenOrder.indexOf(b.baseName) || (diffOrder.indexOf(a.diffLabel) + 1 || 99) - (diffOrder.indexOf(b.diffLabel) + 1 || 99) || a.name.localeCompare(b.name));
  const dailyRows = specialRowsByCat.daily.sort((a, b) => b.valuePerRun - a.valuePerRun);

  // ---------- fuentes de un material ----------
  function containerInfo(c) {
    const s = sources[String(c.id)];
    const npcs = s?.npcs || [];
    return {
      id: String(c.id), name: String(c.name || '').replace(/\s*\(vinculado\)/i, ''),
      quests: s?.quests || 0, achievements: s?.ach || 0, pass: s?.pass || 0, supply: s?.supply || 0,
      npcs: npcs.length, maxNpcChancePct: npcs.length ? Math.round(Math.max(...npcs.map(n => Number(n.chance) || 0)) * 10000) / 100 : null,
      dungeons: (s?.dungeons || []).length, gather: (s?.gather || []).length,
    };
  }
  function mergeContainerSources(list) {
    const byName = new Map();
    for (const c of list || []) {
      const info = containerInfo(c);
      const cur = byName.get(info.name);
      if (!cur) { byName.set(info.name, info); continue; }
      cur.quests = Math.max(cur.quests, info.quests); cur.achievements = Math.max(cur.achievements, info.achievements);
      cur.pass = Math.max(cur.pass, info.pass); cur.supply = Math.max(cur.supply, info.supply);
      cur.npcs = Math.max(cur.npcs, info.npcs); cur.dungeons = Math.max(cur.dungeons, info.dungeons); cur.gather = Math.max(cur.gather, info.gather);
      if (info.maxNpcChancePct != null) cur.maxNpcChancePct = Math.max(cur.maxNpcChancePct || 0, info.maxNpcChancePct);
    }
    return [...byName.values()].sort((a, b) => (b.quests + b.pass + b.supply + b.dungeons + b.achievements + b.npcs) - (a.quests + a.pass + a.supply + a.dungeons + a.achievements + a.npcs));
  }

  function sourceGuide(id, needOverride = null) {
    const sid = String(id);
    const conv = CONVERSION[id] || null;
    const visitId = conv ? String(conv.shardId) : sid;
    const src = sources[visitId] || sources[sid] || null;
    const ownSrc = sources[sid] || null;
    const eqi = eqCat[sid] || null;
    const nd = needOverride || (needed.has(Number(id)) ? needed.get(Number(id)) : null);
    const shortfall = nd ? Math.max(0, nd.shortfall || 0) : 0;
    const dungeonHits = [];
    for (const { d, r } of rewardIndex.get(visitId) || []) {
      const gi = gateInfoOf(d);
      const diffEs = gi.diffLabel;
      const ls = localBestFor(d);
      const clearMin = ls?.medianClearMin || defaultClearMin(d);
      const cadence = d.cat === 'raid' ? 'weekly' : 'repeatable';
      const energyPerRun = Number(d.odyleCost) > 0 ? Number(d.odyleCost) : ODYLE.costDefault;
      dungeonHits.push({
        id: d.id, name: d.name, title: titleForDb(d), cat: d.cat, catEs: CAT_ES[d.cat] || d.cat, diff: diffEs, stage: gi.stage, members: d.members,
        gateItemLevel: null, gateCombatPower: gi.gateCombatPower, gateEstimated: gi.gateEstimated, gateNote: gi.gateNote,
        unlocked: isUnlocked(gi.gateCombatPower), cadence, cadenceEs: cadence === 'weekly' ? 'Raid semanal' : 'Mazmorra repetible',
        energyPerRun, energyValuePerRun: energyPerRun * ODYLE.kinahPerEnergy, claimsPerDay: round(ODYLE.regenPerDay / energyPerRun, 2),
        chancePct: Math.min(100, Math.round(r.chance * 10000) / 100), expectedPerRun: Math.round(r.expected * 100) / 100,
        perHour: clearMin > 0 ? Math.round((r.expected * 60 / clearMin) * 100) / 100 : 0,
        min: r.min, max: r.max, clearMin, clearEstimated: !ls?.medianClearMin, runsObserved: ls?.runs || 0,
        viaConversion: !!conv,
      });
    }
    // fuentes de mazmorra del catálogo de items que no estén en dungeonsDb
    const extraDungeonNames = [];
    for (const x of ownSrc?.dungeons || src?.dungeons || []) {
      if (!db[String(x.id)] && x.name && !extraDungeonNames.some(e => e.name === x.name)) extraDungeonNames.push({ id: x.id, name: x.name, cat: x.cat, chancePct: typeof x.chance === 'number' ? Math.round(x.chance * 10000) / 100 : null });
    }
    // Mazmorras repetibles primero (por rendimiento/hora); las raids semanales después (por rendimiento/clear).
    dungeonHits.sort((a, b) => Number(b.unlocked) - Number(a.unlocked)
      || (a.cadence === 'weekly' ? 1 : 0) - (b.cadence === 'weekly' ? 1 : 0)
      || b.perHour - a.perHour || b.expectedPerRun - a.expectedPerRun || b.chancePct - a.chancePct);
    // Varias entradas del catálogo comparten nombre y dificultad (variantes de una misma zona): mostrar solo la mejor.
    const seenTitles = new Map();
    for (const h of dungeonHits) {
      if (seenTitles.has(h.title)) { seenTitles.get(h.title).variants = (seenTitles.get(h.title).variants || 1) + 1; continue; }
      h.variants = 1; seenTitles.set(h.title, h);
    }
    const uniqueHits = [...seenTitles.values()];
    for (const h of uniqueHits) {
      if (shortfall > 0 && h.expectedPerRun > 0) {
        h.runsForNeed = Math.ceil(shortfall / h.expectedPerRun);
        h.coveragePerRunPct = Math.min(100, Math.round((h.expectedPerRun / shortfall) * 1000) / 10);
        if (h.cadence === 'weekly') h.weeksForNeed = h.runsForNeed;
        else if (h.clearMin > 0) h.hoursForNeed = Math.round((h.runsForNeed * h.clearMin / 60) * 10) / 10;
      }
    }
    const repeatHits = uniqueHits.filter(h => h.cadence !== 'weekly');
    const weeklyHits = uniqueHits.filter(h => h.cadence === 'weekly');
    const guaranteed = [];
    for (const g of (guaranteedIndex.get(visitId) || new Map()).values()) {
      guaranteed.push({ base: g.base, cat: g.cat, catEs: CAT_ES[g.cat] || g.cat, min: g.min === Infinity ? null : g.min, max: g.max || null, diffs: g.diffs, count: g.diffs.length || 1 });
    }
    guaranteed.sort((a, b) => (a.cat === 'awaken' ? 0 : 1) - (b.cat === 'awaken' ? 0 : 1) || (b.max || 0) - (a.max || 0));
    const npcs = src?.npcs || [];
    const maxNpcChance = npcs.length ? Math.max(...npcs.map(n => Number(n.chance) || 0)) : 0;
    const npcChanceVals = [...new Set(npcs.map(n => Number(n.chance) || 0))].sort((a, b) => b - a).slice(0, 80);
    const containers = [...new Set((ownSrc?.containers || src?.containers || []).map(c => c.name))];
    return {
      id: Number(id), name: ownSrc?.name || src?.name || eqi?.n || `#${id}`, icon: ownSrc?.icon || src?.icon || null,
      description: (ownSrc?.description || src?.description || '').slice(0, 260) || null,
      category: ownSrc ? `${ownSrc.mainCategory || ''}${ownSrc.subCategory ? '/' + ownSrc.subCategory : ''}` : (eqi ? `${eqi.mc}/${eqi.sc}` : null),
      marketPrice: priceOf(id), have: haveOf(id),
      dungeons: [...repeatHits.slice(0, 4), ...weeklyHits.slice(0, 2)], dungeonCount: uniqueHits.length,
      repeatableCount: repeatHits.length, weeklyCount: weeklyHits.length, extraDungeonNames: extraDungeonNames.slice(0, 6),
      guaranteed: guaranteed.slice(0, 8),
      conversion: conv ? {
        shardId: conv.shardId, shardName: sources[String(conv.shardId)]?.name || `#${conv.shardId}`,
        note: 'Se obtiene convirtiendo el fragmento mediante Conversión. El catálogo no publica el ratio de conversión: las cifras de mazmorra son referencia 1:1.',
      } : null,
      npcs: npcs.length ? { count: npcs.length, maxChancePct: Math.round(maxNpcChance * 10000) / 100, top: npcs.slice(0, 4).map(n => ({ name: n.name, level: n.level, chancePct: Math.round((Number(n.chance) || 0) * 10000) / 100 })), chanceValsPct: npcChanceVals.map(v => Math.round(v * 10000) / 100) } : null,
      gather: src?.gather?.length ? { count: src.gather.length, names: [...new Set(src.gather.map(g => g.name))].slice(0, 5) } : null,
      quests: ownSrc?.quests || src?.quests || 0, achievements: ownSrc?.ach || src?.ach || 0, pass: ownSrc?.pass || src?.pass || 0, supply: ownSrc?.supply || src?.supply || 0,
      containers: containers.slice(0, 6), containerCount: containers.length,
      containerSources: mergeContainerSources((ownSrc?.containers || src?.containers || [])).slice(0, 6),
      recipeOut: ownSrc?.recipeOut || src?.recipeOut || 0,
    };
  }

  // ---------- filas de contenido jugable (mazmorras y raids) ----------
  const contentRows = [];
  for (const d of Object.values(db)) {
    if (!['party', 'raid'].includes(d.cat)) continue;
    if (globalReleaseOf(d.id)) continue;
    const agg = aggCache.get(d.id);
    if (!agg || !agg.size) continue;
    const gi = gateInfoOf(d);
    const diffEs = gi.diffLabel;
    const unlocked = isUnlocked(gi.gateCombatPower);
    const ls = localBestFor(d);
    const clearMin = ls?.medianClearMin || defaultClearMin(d);
    const clearObserved = !!ls?.medianClearMin;
    const minPerHour = 60 / clearMin;
    const energyPerRun = Number(d.odyleCost) > 0 ? Number(d.odyleCost) : ODYLE.costDefault;
    const energyValuePerRun = energyPerRun * ODYLE.kinahPerEnergy;
    const claimsPerDay = round(ODYLE.regenPerDay / energyPerRun, 2);
    const energyPerHour = round(energyPerRun * minPerHour, 1);
    let odyleExpected = 0, odyleValue = 0, kinah = 0, enhanceStones = 0, shards = 0, soulStones = 0, potentialStones = 0, magicStones = 0, gearExpected = 0, tradeableValue = 0;
    const gearDrops = [], useful = [], chunks = [];
    for (const r of agg.values()) {
      const id = Number(r.id);
      let priced = false;
      if (ODYLE_IDS.has(id)) { const pr = priceOf(id) || 0; odyleExpected += r.expected; odyleValue += r.expected * pr; priced = true; chunks.push({ id, name: r.name, expected: round(r.expected, 1), chancePct: Math.round(r.chance * 10000) / 100, value: Math.round(r.expected * pr), kind: 'odyle' }); }
      if (KINAH_IDS.has(id)) { kinah += r.expected; priced = true; chunks.push({ id, name: r.name, expected: round(r.expected, 0), chancePct: Math.round(r.chance * 10000) / 100, value: Math.round(r.expected), kind: 'kinah' }); }
      if (id === 930100023) { enhanceStones += r.expected; chunks.push({ id, name: r.name, expected: round(r.expected, 0), chancePct: Math.round(r.chance * 10000) / 100, kind: 'stone' }); }
      if (SHARD_IDS.has(id)) { shards += r.expected; chunks.push({ id, name: r.name, expected: round(r.expected, 2), chancePct: Math.round(r.chance * 10000) / 100, kind: 'shard' }); }
      if (id === 536900001) { soulStones += r.expected; chunks.push({ id, name: r.name, expected: round(r.expected, 2), chancePct: Math.round(r.chance * 10000) / 100, kind: 'soul' }); }
      if (id === 537030001) { potentialStones += r.expected; chunks.push({ id, name: r.name, expected: round(r.expected, 2), chancePct: Math.round(r.chance * 10000) / 100, kind: 'potential' }); }
      const eqi = eqCat[String(id)];
      if (eqi?.mg) { magicStones += r.expected; chunks.push({ id, name: r.name, expected: round(r.expected, 2), chancePct: Math.round(r.chance * 10000) / 100, kind: 'magicstone' }); }
      if (eqi && ['weapon', 'armor', 'accessory', 'equip'].includes(eqi.mc)) {
        gearExpected += r.expected;
        if (gearDrops.length < 8) gearDrops.push({ id, name: r.name, slot: eqi.sc, grade: r.grade, chancePct: Math.min(100, Math.round(r.chance * 10000) / 100), expected: round(r.expected, 3) });
      }
      if (!priced) { const pr = priceOf(id); if (pr != null) { tradeableValue += r.expected * pr; priced = true; } }
      // material necesario para las mejoras del personaje (incluye fragmentos convertibles)
      const needId = REVERSE_CONVERSION[id] || id;
      const nd = needed.get(needId);
      if (nd && nd.need > 0) {
        useful.push({
          id: needId, dropId: id, name: r.name, expected: round(r.expected, 2), perHour: round(r.expected * minPerHour, 2),
          chancePct: Math.min(100, Math.round(r.chance * 10000) / 100), min: r.min, max: r.max,
          need: nd.need, have: nd.have, shortfall: nd.shortfall, why: nd.why.slice(0, 2), viaConversion: needId !== id,
          coveragePerHourPct: nd.shortfall > 0 ? round((r.expected * minPerHour) / nd.shortfall * 100, 1) : 0,
          coveragePerRunPct: nd.shortfall > 0 ? round((r.expected / nd.shortfall) * 100, 1) : 0,
          runsForNeed: nd.shortfall > 0 && r.expected > 0 ? Math.ceil(nd.shortfall / r.expected) : null,
        });
      }
    }
    // Odyles observados en tus runs (el catálogo de recompensas no siempre los incluye)
    let observedOdyleValue = 0; let observedOdyle = null;
    if (ls) {
      for (const [id, count] of Object.entries(ls.odylePerRun || {})) { const pr = priceOf(id) || 0; observedOdyleValue += count * pr; }
      if (observedOdyleValue > 0) { observedOdyle = { valuePerRun: Math.round(observedOdyleValue), perRun: ls.odylePerRun }; odyleValue = observedOdyleValue; }
    }
    // drops observados en tus runs (mascotas, almas, apariencias)
    const observedDrops = [];
    if (ls?.itemStats) for (const [id, st] of Object.entries(ls.itemStats)) {
      if (ODYLE_IDS.has(Number(id))) continue;
      const src = sources[id]; const nm = src?.name || `#${id}`;
      const isSoul = /^Alma:/i.test(nm) || src?.subCategory === 'vehiclesoul' || /^Mascota:/i.test(nm);
      const isSkin = /Apariencia/i.test(nm) || src?.subCategory === 'skinshop';
      if (!isSoul && !isSkin) continue;
      observedDrops.push({
        id: Number(id), name: nm, kind: isSkin ? 'Apariencia' : (/^Alma:/i.test(nm) ? 'Alma de mascota' : 'Mascota'),
        petName: isSoul ? petNameFromItem(src) : null,
        observedPct: Math.min(100, Math.round(st.runsWith / ls.runs * 1000) / 10), avgPerRun: Math.round(st.totalCount / ls.runs * 100) / 100,
      });
    }
    observedDrops.sort((a, b) => b.avgPerRun - a.avgPerRun);
    const marketValuePerRun = Math.round(odyleValue + kinah + tradeableValue);
    const marketValuePerHour = Math.round(marketValuePerRun * minPerHour);
    // Valor neto tras el coste de oportunidad de la energía Odyle del cubo:
    // el cubo cuesta 40 E (o 20/30 en Exploración temprana) y 40 E equivalen a
    // 100.000 Kinah en el Mercader de la Brisa → 2.500 Kinah por punto de energía.
    const marketValueNetPerRun = Math.round(marketValuePerRun - energyValuePerRun);
    const marketValueNetPerHour = Math.round(marketValueNetPerRun * minPerHour);
    const marketValueNetPerDay = Math.round(marketValueNetPerRun * claimsPerDay);
    const kinahNetPerRun = Math.round(kinah - energyValuePerRun);
    const kinahNetPerHour = Math.round(kinahNetPerRun * minPerHour);
    const kinahNetPerDay = Math.round(kinahNetPerRun * claimsPerDay);
    const progressPerHour = Math.round(useful.reduce((n, u) => n + (u.coveragePerHourPct || 0), 0) * 10) / 10;
    const progressPerRun = Math.round(useful.reduce((n, u) => n + (u.coveragePerRunPct || 0), 0) * 10) / 10;
    const progressPerDay = Math.round(progressPerRun * claimsPerDay * 10) / 10;
    const progressPerEnergy = energyPerRun > 0 ? Math.round((progressPerRun / energyPerRun) * 100) / 100 : 0;
    const cadence = d.cat === 'raid' ? 'weekly' : 'repeatable';
    const membersTxt = d.members && d.members[0] != null ? `${d.members[0]}${d.members[1] && d.members[1] !== d.members[0] ? '-' + d.members[1] : ''}` : null;
    contentRows.push({
      id: d.id, name: d.name, title: titleForDb(d), cat: d.cat, catEs: CAT_ES[d.cat] || d.cat, diff: diffEs, stage: gi.stage, unlocked,
      gateItemLevel: null, gateCombatPower: gi.gateCombatPower, gateEstimated: gi.gateEstimated, gateNote: gi.gateNote,
      cadence, cadenceEs: cadence === 'weekly' ? 'Raid semanal' : 'Mazmorra repetible',
      members: d.members, membersTxt, odyleCost: d.odyleCost,
      energyPerRun, energyValuePerRun, energyPerHour, claimsPerDay, energyPerDayIfSpammed: energyPerHour != null ? Math.round(energyPerHour * 24) : null,
      energyAvailableNow: energyKnown ? Math.floor(Math.max(0, energyNow) / energyPerRun) : null,
      bosses: (d.bosses || []).map(b => b.name),
      clearMin: round(clearMin, 1), clearObserved, defaultClearMin: defaultClearMin(d), runsObserved: ls?.runs || 0,
      odyleExpected: round(odyleExpected, 2), observedOdyle, odyleValue: Math.round(odyleValue), kinah: Math.round(kinah),
      kinahPerHour: Math.round(kinah * minPerHour), kinahNetPerRun, kinahNetPerHour, kinahNetPerDay,
      marketValuePerRun, marketValuePerHour, marketValueNetPerRun, marketValueNetPerHour, marketValueNetPerDay, tradeableValue: Math.round(tradeableValue),
      progressPerDay, progressPerEnergy,
      enhanceStones: Math.round(enhanceStones), enhanceStonesPerHour: Math.round(enhanceStones * minPerHour),
      shards: round(shards, 2), shardsPerHour: round(shards * minPerHour, 2),
      soulStones: round(soulStones, 3), soulStoneChancePct: soulStones > 0 ? Math.round(soulStones * 1000) / 10 : 0,
      potentialStones: round(potentialStones, 3), magicStones: round(magicStones, 1), magicStonesPerHour: round(magicStones * minPerHour, 1),
      gearExpected: round(gearExpected, 2), gearDrops,
      chunks: chunks.filter(c => ['stone', 'shard', 'soul', 'potential', 'magicstone'].includes(c.kind)).slice(0, 10),
      usefulDrops: useful.sort((a, b) => (cadence === 'weekly' ? (b.coveragePerRunPct - a.coveragePerRunPct) : (b.coveragePerHourPct - a.coveragePerHourPct)) || b.perHour - a.perHour).slice(0, 6),
      progressPerHour, progressPerRun, observedDrops: observedDrops.slice(0, 6),
    });
  }
  // Mazmorras repetibles primero (por avance/hora y valor/hora); raids semanales después (por avance/clear y valor/clear).
  contentRows.sort((a, b) => Number(b.unlocked) - Number(a.unlocked)
    || (a.cadence === 'weekly' ? 1 : 0) - (b.cadence === 'weekly' ? 1 : 0)
    || (a.cadence === 'weekly'
      ? (b.progressPerRun - a.progressPerRun || b.marketValueNetPerRun - a.marketValueNetPerRun)
      : (b.progressPerHour - a.progressPerHour || b.marketValueNetPerHour - a.marketValueNetPerHour)));
  // El catálogo tiene varias entradas con el mismo nombre y dificultad (variantes de una zona): dejar la mejor y anotar cuántas hay.
  const byTitle = new Map();
  for (const r of contentRows) {
    const k = `${r.name}|${r.diff || ''}`;
    const cur = byTitle.get(k);
    if (!cur) { r.variants = 1; r.variantIds = [r.id]; byTitle.set(k, r); }
    else { cur.variants++; cur.variantIds.push(r.id); }
  }
  const uniqueRows = [...byTitle.values()];
  const unlockedRows = uniqueRows.filter(r => r.unlocked);
  // Las mazmorras repetibles (party) se miden por hora; las raids (10 pers.) son semanales: se miden por clear.
  const partyRows = unlockedRows.filter(r => r.cadence !== 'weekly');
  const raidRows = unlockedRows.filter(r => r.cadence === 'weekly');
  const pick = (rows, fn, positive = true) => {
    const r = [...rows].sort((a, b) => fn(b) - fn(a))[0] || null;
    return r && (!positive || fn(r) > 0) ? r : null;
  };
  // Ranking con la energía Odyle en cuenta: la energía regenera 120/día (3 cubos de 40 E),
  // así que el valor neto por cubo y el avance por día mandan sobre el ritmo bruto por hora.
  const bestValue = pick(partyRows, r => r.marketValueNetPerDay * 1000 + r.marketValueNetPerHour / 1000);
  const bestProgress = pick(partyRows, r => r.progressPerDay * 1000000 + (r.progressPerDay > 0 ? r.marketValueNetPerDay / 1000 : -1));
  const bestKinah = pick(partyRows, r => r.kinahNetPerDay * 1000 + r.kinahNetPerHour / 1000);
  const bestStones = pick(partyRows, r => r.enhanceStonesPerHour);
  const bestShards = pick(partyRows, r => r.shardsPerHour);
  const bestRaid = pick(raidRows, r => r.progressPerRun * 1000000 + r.marketValueNetPerRun / 1000);
  const tiesFor = (rows, best, same) => best ? rows.filter(r => r !== best && same(r, best)) : [];
  const valueTies = tiesFor(partyRows, bestValue, (r, b) => r.marketValueNetPerRun === b.marketValueNetPerRun && r.energyPerRun === b.energyPerRun);
  const progressTies = tiesFor(partyRows, bestProgress, (r, b) => Math.abs(r.progressPerDay - b.progressPerDay) < 0.05 && Math.abs(r.marketValueNetPerDay - b.marketValueNetPerDay) <= Math.max(1, b.marketValueNetPerDay * 0.02));
  const raidTies = tiesFor(raidRows, bestRaid, (r, b) => Math.abs(r.progressPerRun - b.progressPerRun) < 0.05 && Math.abs(r.marketValueNetPerRun - b.marketValueNetPerRun) <= Math.max(1, b.marketValueNetPerRun * 0.02));

  // ---------- guías de materiales ----------
  const materialGuides = [];
  const guidesById = new Map();
  const neededSorted = [...needed.values()].sort((a, b) => (Number(b.shortfall > 0) - Number(a.shortfall > 0)) || (b.shortfall || 0) - (a.shortfall || 0) || b.need - a.need);
  for (const nd of neededSorted) {
    const g = sourceGuide(nd.id, nd);
    g.need = nd.need; g.have = nd.have; g.shortfall = nd.shortfall; g.why = nd.why; g.extra = nd.extra || null; g.infoOnly = false;
    materialGuides.push(g); guidesById.set(nd.id, g);
  }
  for (const info of infoGuideIds) {
    if (guidesById.has(info.id)) continue;
    const g = sourceGuide(info.id, null);
    g.need = null; g.have = haveOf(info.id); g.shortfall = null; g.why = [info.why]; g.infoOnly = true;
    materialGuides.push(g); guidesById.set(info.id, g);
  }

  // ---------- plan de farmeo para las próximas mejoras ----------
  const bestKinahNetPerHour = bestKinah?.kinahNetPerHour || 0;
  const bestKinahNetPerDay = bestKinah?.kinahNetPerDay || 0;
  const targets = nextOptions.slice(0, 4).map(o => {
    const kinahHave = haveOf(930100031);
    const kinahNeed = Math.max(0, (o.netKinahCost ?? o.kinah ?? 0));
    const kinahShortfall = kinahHave != null ? Math.max(0, kinahNeed - kinahHave) : kinahNeed;
    const mats = (o.materials || []).map(m => {
      const id = Number(m.id); const need = Math.max(1, Math.ceil((m.expected || 0) - 1e-6));
      const have = haveOf(id); const shortfall = have != null ? Math.max(0, need - have) : need;
      const g = guidesById.get(id) || sourceGuide(id, null);
      const bestDungeons = [], weeklySources = [];
      for (const d of g.dungeons || []) {
        if (!d.unlocked || !(d.expectedPerRun > 0)) continue;
        if (d.cadence === 'weekly') {
          if (weeklySources.length < 2) {
            const clears = shortfall > 0 ? Math.ceil(shortfall / d.expectedPerRun) : 0;
            weeklySources.push({ ...d, clearsForNeed: clears, weeksForNeed: clears, energyForNeed: clears * (d.energyPerRun || ODYLE.costDefault), coveragePerRunPct: shortfall > 0 ? round(d.expectedPerRun / shortfall * 100, 1) : 0 });
          }
          continue;
        }
        if (bestDungeons.length < 2) {
          const runs = shortfall > 0 ? Math.ceil(shortfall / d.expectedPerRun) : 0;
          const eCost = d.energyPerRun || ODYLE.costDefault;
          bestDungeons.push({
            ...d, runsForNeed: runs, hoursForNeed: shortfall > 0 ? round(runs * d.clearMin / 60, 1) : 0,
            energyForNeed: runs * eCost, coveragePerRunPct: shortfall > 0 ? round(d.expectedPerRun / shortfall * 100, 1) : 0,
          });
        }
      }
      return { id, name: m.name, need, have, shortfall, marketPrice: priceOf(id), marketValue: m.marketValue ?? null, guideId: id, bestDungeons, weeklySources, guaranteed: (g.guaranteed || []).slice(0, 3) };
    });
    const matHours = [];
    const matEnergy = [];
    const shortMats = mats.filter(m => m.shortfall > 0);
    let missingSource = false, weeklyOnly = false;
    const raidProgressByTitle = new Map();
    for (const m of shortMats) {
      if (m.bestDungeons.length) {
        const bd = m.bestDungeons[0];
        matHours.push(bd.hoursForNeed);
        matEnergy.push(bd.energyForNeed || 0);
      } else if (m.weeklySources.length) weeklyOnly = true;
      else if (!(m.guaranteed || []).length) missingSource = true;
      for (const w of m.weeklySources) raidProgressByTitle.set(w.title, (raidProgressByTitle.get(w.title) || 0) + (w.coveragePerRunPct || 0));
    }
    const weeklyRaidProgress = Math.round(Math.max(0, ...raidProgressByTitle.values()) * 10) / 10;
    // Horas de farmeo de materiales: máximo de las horas de sus mejores mazmorras repetibles (se pueden solapar).
    // Si algún material solo sale de raids semanales o no tiene fuente medida (p. ej. cofres de runa), queda sin estimar en horas.
    let gatherHours = 0;
    if (shortMats.length) gatherHours = (missingSource || weeklyOnly) ? null : Math.max(...matHours);
    // Energía Odyle necesaria para esas runs y días que tarda la energía en regenerarse
    // (120 E/día). Se descuenta la energía que ya tienes si el personaje es local.
    const gatherEnergyForNeed = matEnergy.length ? Math.max(...matEnergy) : 0;
    const gatherEnergyDays = (shortMats.length && !(missingSource || weeklyOnly))
      ? Math.ceil(Math.max(0, gatherEnergyForNeed - energyBudgetNow) / ODYLE.regenPerDay) : 0;
    let gatherDays = null;
    if (shortMats.length) gatherDays = (missingSource || weeklyOnly) ? null : gatherEnergyDays;
    const kinahHours = kinahShortfall > 0 && bestKinahNetPerHour > 0 ? round(kinahShortfall / bestKinahNetPerHour, 1) : 0;
    const kinahDays = kinahShortfall > 0 ? (bestKinahNetPerDay > 0 ? Math.ceil(kinahShortfall / bestKinahNetPerDay) : null) : 0;
    const estHours = gatherHours != null ? round(Math.max(gatherHours, kinahHours), 1) : null;
    const estDays = gatherDays != null ? (kinahDays != null ? Math.max(gatherDays, kinahDays) : null) : null;
    return {
      id: o.id, itemName: o.itemName, slotLabel: o.slotLabel, icon: o.icon, grade: o.grade, gradeEs: o.gradeEs,
      fromLabel: o.fromLabel, toLabel: o.toLabel, cpDelta: o.cpDelta, kind: o.kind, destructive: !!o.destructive, runeRisk: o.runeRisk || null,
      kinahDirect: o.kinah, kinahNet: o.netKinahCost ?? o.kinah, totalCost: o.totalCost ?? o.kinah, materials: mats,
      kinahHave, kinahNeed, kinahShortfall,
      bestKinahContent: bestKinah ? {
        id: bestKinah.id, title: bestKinah.title, kinahPerHour: bestKinah.kinahNetPerHour, grossKinahPerHour: bestKinah.kinahPerHour,
        kinahNetPerDay: bestKinah.kinahNetPerDay, energyPerRun: bestKinah.energyPerRun, claimsPerDay: bestKinah.claimsPerDay, clearMin: bestKinah.clearMin,
      } : null,
      bestProgressContent: bestProgress ? {
        id: bestProgress.id, title: bestProgress.title, progressPerHour: bestProgress.progressPerHour,
        progressPerDay: bestProgress.progressPerDay, energyPerRun: bestProgress.energyPerRun, claimsPerDay: bestProgress.claimsPerDay,
      } : null,
      gatherHours, kinahHours, estHours,
      energyKnown, energyNow: energyKnown ? energyNow : null,
      energyForNeed: gatherEnergyForNeed, energyDaysForNeed: gatherDays, kinahDays, estDays,
      weeklyRaidProgress, weeklyRaidTitles: [...new Set([...raidProgressByTitle.keys()])].slice(0, 2),
      materialsCovered: mats.every(m => m.shortfall === 0),
    };
  });

  // ---------- mascotas, almas y apariencias (runs de toda la cuenta) ----------
  let globalStats = [];
  try { globalStats = ql.getRunStats(null); } catch {}
  // Las mascotas son de cuenta. En personajes importados solo con la API oficial no hay lista de mascotas propia:
  // se usa la colección de la cuenta local de Questlog como referencia (si existe) en vez de mostrar 0/216.
  const localPetList = (() => {
    try { return ql.loadCharacters().map(c => c.raw?.pets || []).sort((a, b) => b.length - a.length)[0] || []; } catch { return []; }
  })();
  const useLocalAccountPets = char.source === 'custom' && !(char.petsOwned || []).length && localPetList.length > 0;
  const petsOwnedSrc = useLocalAccountPets ? localPetList : (char.petsOwned || []);
  const ownedPets = new Map(petsOwnedSrc.map(p => [String(p.pet), p.level]));
  const petSourceIndex = new Map(); // petName lower -> item/source info
  for (const [sid, src] of Object.entries(sources)) {
    const nm = src.name || '';
    if (!/^Alma:|^Mascota:/i.test(nm)) continue;
    const pn = petNameFromItem(src);
    if (!pn) continue;
    const key = pn.toLowerCase();
    const cur = petSourceIndex.get(key) || { itemId: Number(sid), itemName: nm, petName: pn, npcs: src.npcs || [], containers: src.containers || [], quests: src.quests || 0 };
    if (!cur.npcs.length && (src.npcs || []).length) cur.npcs = src.npcs;
    if (!cur.containers.length && (src.containers || []).length) cur.containers = src.containers;
    if (!cur.quests && src.quests) cur.quests = src.quests;
    petSourceIndex.set(key, cur);
  }
  const petDrops = [];
  for (const s of globalStats) {
    if (s.runs < 2 || !s.itemStats) continue;
    for (const [id, st] of Object.entries(s.itemStats)) {
      if (ODYLE_IDS.has(Number(id))) continue;
      const src = sources[id]; const nm = src?.name || `#${id}`;
      const isSkin = /Apariencia/i.test(nm) || src?.subCategory === 'skinshop';
      const isPetItem = /^Alma:/i.test(nm) || /^Mascota:/i.test(nm) || src?.subCategory === 'vehiclesoul';
      if (!isPetItem && !isSkin) continue;
      const kind = isSkin ? 'Apariencia' : (/^Alma:/i.test(nm) ? 'Alma de mascota' : 'Mascota');
      let petName = isPetItem ? petNameFromItem(src) : null; let petId = null, owned = null, petLevel = null, family = null;
      if (isPetItem) {
        const pc = petsCat.find(p => p.name.toLowerCase() === String(petName).toLowerCase());
        if (pc) { petId = pc.id; family = pc.type; owned = ownedPets.has(String(pc.id)); petLevel = ownedPets.get(String(pc.id)) ?? null; }
      }
      const champion = src?.npcs?.length ? src.npcs.reduce((m, n) => (Number(n.chance) || 0) > (Number(m.chance) || 0) ? n : m, src.npcs[0]) : null;
      petDrops.push({
        dungeonId: s.dungeon, title: titleForRun(s), cat: db[String(s.dungeon)]?.cat || null, runs: s.runs, medianClearMin: s.medianClearMin,
        itemId: Number(id), name: nm, kind, petName, petId, family, owned, petLevel,
        observedPct: Math.min(100, Math.round(st.runsWith / s.runs * 1000) / 10), avgPerRun: Math.round(st.totalCount / s.runs * 100) / 100,
        avgWhenDrops: Math.round(st.totalCount / Math.max(1, st.runsWith) * 100) / 100,
        perHour: s.medianClearMin ? Math.round((st.totalCount / s.runs) * 60 / s.medianClearMin * 100) / 100 : null,
        db: champion ? { npc: champion.name, chancePct: Math.round((Number(champion.chance) || 0) * 10000) / 100, npcCount: src.npcs.length } : null,
        containers: (src?.containers || []).map(c => c.name).slice(0, 2),
      });
    }
  }
  petDrops.sort((a, b) => (b.avgPerRun - a.avgPerRun) || (b.observedPct - a.observedPct));
  const allMissing = petsCat.filter(p => !ownedPets.has(String(p.id)));
  const missingPets = allMissing.map(p => {
    const src = petSourceIndex.get(p.name.toLowerCase());
    const drop = petDrops.find(d => d.petId === p.id) || null;
    return {
      id: p.id, name: p.name, family: p.type,
      drop,
      itemId: src?.itemId ?? null, containers: (src?.containers || []).map(c => c.name).slice(0, 3),
      quests: src?.quests || 0, npcCount: src?.npcs?.length || 0,
      npcMaxChancePct: src?.npcs?.length ? Math.round(Math.max(...src.npcs.map(n => Number(n.chance) || 0)) * 10000) / 100 : null,
      obtainable: !!(drop || src),
    };
  }).sort((a, b) => Number(b.obtainable) - Number(a.obtainable) || (b.drop?.avgPerRun || 0) - (a.drop?.avgPerRun || 0));
  const petByDungeon = {};
  for (const d of petDrops) {
    const k = d.title;
    if (!petByDungeon[k]) petByDungeon[k] = { title: k, runs: d.runs, medianClearMin: d.medianClearMin, cat: d.cat, cadence: d.cat === 'raid' ? 'weekly' : 'repeatable', drops: [], all: [] };
    petByDungeon[k].drops.push(d); petByDungeon[k].all.push(d);
  }
  const petDungeons = Object.values(petByDungeon).map(g => ({
    title: g.title, runs: g.runs, medianClearMin: g.medianClearMin, cat: g.cat, cadence: g.cadence,
    drops: g.drops.sort((a, b) => b.avgPerRun - a.avgPerRun).slice(0, 8),
    totalPerRun: Math.round(g.all.reduce((n, d) => n + d.avgPerRun, 0) * 100) / 100,
  })).sort((a, b) => b.totalPerRun - a.totalPerRun);

  const awakenTop = awakenRows.slice().sort((a, b) => b.stonesPerRun - a.stonesPerRun)[0] || null;
  return {
    generatedAt: Date.now(),
    inventoryKnown,
    globalReleaseAsOf: GLOBAL_RELEASE_AS_OF,
    unavailable: unavailableGlobalList(),
    energy: {
      known: energyKnown, current: energyKnown ? energyNow : null,
      currentCubes40: energyKnown ? Math.floor(Math.max(0, energyNow) / ODYLE.costDefault) : null,
      regenPer3h: ODYLE.regenPer3h, regenPerDay: ODYLE.regenPerDay, regenPerWeek: ODYLE.regenPerWeek,
      capBase: ODYLE.capBase, capMembership: ODYLE.capMembership,
      kinahPerEnergy: ODYLE.kinahPerEnergy, shopKinahPer40: ODYLE.shopKinahPer40,
      defaultCubeCost: ODYLE.costDefault, claimsPerDayAt40: round(ODYLE.regenPerDay / ODYLE.costDefault, 2),
      weeklyCubesAt40: round(ODYLE.regenPerWeek / ODYLE.costDefault, 1),
      fullKinahWeeklyClears: ODYLE.weeklyFullKinah, unclaimedCubeLimit: ODYLE.unclaimedCubeLimit,
      note: 'Cada cubo de recompensa de nivel 45 cuesta 40 de energía Odyle (Exploración temprana: 20 en Krao/Urugugu y 30 en Templo de Fuego). La energía regenera +15 cada 3 h (120/día, 840/semana) y el tope es 560 (840 con membresía). Valor de referencia: 100.000 Kinah por 40 E en el Mercader de la Brisa (2.500 Kinah/E). Desde el 16-dic-2026 sin membresía se inyecta 1 vez por cubo; con membresía hasta 2 veces (80 E).',
    },
    summary: {
      bestValue: bestValue ? {
        id: bestValue.id, title: bestValue.title, cadence: 'repeatable',
        perHour: bestValue.marketValueNetPerHour, perRun: bestValue.marketValueNetPerRun,
        grossPerHour: bestValue.marketValuePerHour, grossPerRun: bestValue.marketValuePerRun,
        energyPerRun: bestValue.energyPerRun, energyValuePerRun: bestValue.energyValuePerRun,
        claimsPerDay: bestValue.claimsPerDay, perDay: bestValue.marketValueNetPerDay,
        energyPerHour: bestValue.energyPerHour,
        clearMin: bestValue.clearMin, clearObserved: bestValue.clearObserved, runsObserved: bestValue.runsObserved,
        kinahPerRun: bestValue.kinah, kinahPerHour: bestValue.kinahPerHour, kinahNetPerHour: bestValue.kinahNetPerHour,
        enhanceStonesPerHour: bestValue.enhanceStonesPerHour, shardsPerHour: bestValue.shardsPerHour, progressPerHour: bestValue.progressPerHour,
        progressPerDay: bestValue.progressPerDay, usefulDrops: bestValue.usefulDrops, observedDrops: bestValue.observedDrops,
        ties: valueTies.length + 1, tieTitles: valueTies.slice(0, 4).map(r => r.title),
      } : null,
      bestProgress: bestProgress ? {
        id: bestProgress.id, title: bestProgress.title, cadence: 'repeatable',
        progressPerHour: bestProgress.progressPerHour, progressPerDay: bestProgress.progressPerDay, progressPerEnergy: bestProgress.progressPerEnergy,
        perHour: bestProgress.marketValueNetPerHour, perRun: bestProgress.marketValueNetPerRun, perDay: bestProgress.marketValueNetPerDay,
        energyPerRun: bestProgress.energyPerRun, claimsPerDay: bestProgress.claimsPerDay,
        clearMin: bestProgress.clearMin, clearObserved: bestProgress.clearObserved, usefulDrops: bestProgress.usefulDrops,
        ties: progressTies.length + 1, tieTitles: progressTies.slice(0, 4).map(r => r.title),
      } : null,
      bestKinah: bestKinah ? {
        id: bestKinah.id, title: bestKinah.title, kinahPerHour: bestKinah.kinahNetPerHour, perRun: bestKinah.kinahNetPerRun,
        grossKinahPerHour: bestKinah.kinahPerHour, grossPerRun: bestKinah.kinah, perDay: bestKinah.kinahNetPerDay,
        energyPerRun: bestKinah.energyPerRun, claimsPerDay: bestKinah.claimsPerDay,
        clearMin: bestKinah.clearMin, clearObserved: bestKinah.clearObserved,
      } : null,
      bestStones: bestStones ? { id: bestStones.id, title: bestStones.title, perHour: bestStones.enhanceStonesPerHour, perRun: bestStones.enhanceStones, energyPerRun: bestStones.energyPerRun, claimsPerDay: bestStones.claimsPerDay, perDay: Math.round(bestStones.enhanceStones * bestStones.claimsPerDay), clearMin: bestStones.clearMin, clearObserved: bestStones.clearObserved } : null,
      bestShards: bestShards ? { id: bestShards.id, title: bestShards.title, perHour: bestShards.shardsPerHour, perRun: bestShards.shards, energyPerRun: bestShards.energyPerRun, claimsPerDay: bestShards.claimsPerDay, perDay: Math.round(bestShards.shards * bestShards.claimsPerDay * 10) / 10, clearMin: bestShards.clearMin, clearObserved: bestShards.clearObserved } : null,
      bestRaid: bestRaid ? {
        id: bestRaid.id, title: bestRaid.title, cadence: 'weekly', perRun: bestRaid.marketValueNetPerRun, grossPerRun: bestRaid.marketValuePerRun,
        kinahPerRun: bestRaid.kinahNetPerRun, grossKinahPerRun: bestRaid.kinah,
        energyPerRun: bestRaid.energyPerRun, energyValuePerRun: bestRaid.energyValuePerRun,
        clearMin: bestRaid.clearMin, clearObserved: bestRaid.clearObserved, runsObserved: bestRaid.runsObserved, membersTxt: bestRaid.membersTxt, gateItemLevel: bestRaid.gateItemLevel,
        gateCombatPower: bestRaid.gateCombatPower, gateEstimated: bestRaid.gateEstimated,
        odyleCost: bestRaid.odyleCost, progressPerRun: bestRaid.progressPerRun, enhanceStones: bestRaid.enhanceStones, shards: bestRaid.shards,
        soulStones: bestRaid.soulStones, soulStoneChancePct: bestRaid.soulStoneChancePct, magicStones: bestRaid.magicStones,
        usefulDrops: bestRaid.usefulDrops, observedDrops: bestRaid.observedDrops, ties: raidTies.length + 1, tieTitles: raidTies.slice(0, 3).map(r => r.title),
      } : null,
      bestPet: petDungeons[0] ? { title: petDungeons[0].title, cadence: petDungeons[0].cadence, runs: petDungeons[0].runs, totalPerRun: petDungeons[0].totalPerRun, topName: petDungeons[0].drops[0]?.name || null, topKind: petDungeons[0].drops[0]?.kind || null, topPct: petDungeons[0].drops[0]?.observedPct || 0, topAvg: petDungeons[0].drops[0]?.avgPerRun || 0 } : null,
      awaken: awakenTop ? { name: awakenTop.baseName, stones: awakenTop.stonesPerRun, shards: awakenTop.shardsPerRun } : null,
      neededCount: needed.size, shortfallCount: [...needed.values()].filter(n => n.shortfall > 0).length,
    },
    contentRows: uniqueRows,
    dailyRows,
    awakenRows,
    materialGuides,
    targets,
    petFarming: {
      collectionSource: useLocalAccountPets ? 'cuenta-local' : 'personaje',
      ownedCount: petsOwnedSrc.length, totalPets: petsCat.length,
      completionPct: petsCat.length ? Math.round(petsOwnedSrc.length / petsCat.length * 1000) / 10 : 0,
      missingCount: allMissing.length, missingObtainableCount: missingPets.filter(p => p.obtainable).length,
      missingPets: missingPets.filter(p => p.obtainable).slice(0, 20),
      missingOther: missingPets.filter(p => !p.obtainable).map(p => p.name),
      topDrops: petDrops.slice(0, 30), petDungeons: petDungeons.slice(0, 12),
    },
  };
}

module.exports = { buildFarm };
