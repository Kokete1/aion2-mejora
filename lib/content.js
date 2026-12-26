'use strict';
const path = require('path');
const { DATA_DIR, readJson, round } = require('./util');
const ql = require('./questlog');
const gates = require('./gates');

let dungeonDataCache = null;
function dungeonData() {
  if (!dungeonDataCache) dungeonDataCache = readJson(path.join(DATA_DIR, 'dungeons.json'));
  return dungeonDataCache;
}

let mapIndex = null;
function areaForDungeon(id) {
  if (!mapIndex) {
    mapIndex = new Map();
    const d = dungeonData();
    for (const [area, info] of Object.entries(d.areas)) {
      for (const mapId of info.maps) mapIndex.set(Number(mapId), { area, tags: info.tags || [] });
    }
  }
  return mapIndex.get(Number(id)) || null;
}

function gateFor(area, difficulty) {
  const gates = dungeonData().gates || [];
  const byArea = gates.filter(g => g.area === area);
  if (!byArea.length) return null;
  const exact = byArea.find(g => g.difficulty === difficulty);
  if (exact) return exact;
  const anyDiff = byArea.find(g => g.difficulty === null);
  if (anyDiff) return anyDiff;
  return byArea[0];
}

function priceMap(prices) {
  const m = new Map();
  if (prices && prices.items) {
    for (const [id, p] of Object.entries(prices.items)) {
      const value = p.price ?? p.median7d ?? p.minPrice;
      if (value) m.set(Number(id), Number(value));
    }
  }
  return m;
}

/** Estadísticas de mazmorras a partir de los registros de runs de Questlog. */
function buildDungeonEfficiency(char, prices) {
  if (char.source === 'custom') return { scope: 'personaje', rows: [], totalGroups: 0, custom: true };
  const pMap = priceMap(prices);
  let stats = ql.getRunStats(char.name);
  let scope = 'personaje';
  if (stats.length < 2) {
    // Si el personaje tiene pocos datos, usar los runs de toda la cuenta.
    const all = ql.getRunStats(null);
    if (all.length > stats.length) { stats = all; scope = 'cuenta'; }
  }
  const rows = [];
  for (const s of stats) {
    const info = areaForDungeon(s.dungeon);
    if (!info) continue;
    const diffRaw = String(s.difficulty || 'Normal').toLowerCase();
    const diffKey = diffRaw === 'easy' ? 'easy' : diffRaw === 'hard' ? 'advanced' : 'normal';
    const gate = gates.cpGateFor({ nameEn: info.area, diff: diffKey, cat: 'party', stage: null });
    const gateCp = gate ? gate.combatPower : null;
    let valuePerRun = 0;
    const odyles = [];
    for (const [id, count] of Object.entries(s.odylePerRun || {})) {
      const p = pMap.get(Number(id)) || 0;
      const itemInfo = ql.ODYLE_ITEMS[id] || { name: 'Odyle #' + id };
      valuePerRun += count * p;
      odyles.push({ id: Number(id), name: itemInfo.name, count, price: p, value: Math.round(count * p) });
    }
    const clearMin = s.medianClearMin;
    const valuePerHour = clearMin && clearMin > 0 ? valuePerRun / (clearMin / 60) : null;
    rows.push({
      key: s.key,
      dungeon: s.dungeon,
      area: info.area,
      difficulty: s.difficulty && s.difficulty !== 'Normal' ? s.difficulty : null,
      title: info.area + (s.difficulty && s.difficulty !== 'Normal' ? ` · ${s.difficulty}` : ''),
      tags: info.tags,
      runs: s.runs,
      clears: s.clears,
      medianClearMin: clearMin,
      partySize: s.partySize,
      odyles,
      odylePerRun: s.odylePerRun || {},
      valuePerRun: Math.round(valuePerRun),
      valuePerHour: valuePerHour != null ? Math.round(valuePerHour) : null,
      gateItemLevel: null,
      gateCombatPower: gateCp,
      gateEstimated: !!(gate && gate.estimated),
      unlocked: gateCp == null ? true : Number(char.combatPower || 0) >= gateCp,
      recentAt: s.recentAt,
    });
  }
  rows.sort((a, b) => Number(b.unlocked) - Number(a.unlocked)
    || (b.valuePerHour ?? -1) - (a.valuePerHour ?? -1)
    || b.runs - a.runs);
  return { scope, rows: rows.slice(0, 16), totalGroups: rows.length };
}

/** Checklist semanal/diaria registrada por Questlog + guía de prioridad. */
function buildChecklist(char) {
  if (char.source === 'custom') return { tasks: [], pending: [], done: [], period: null, custom: true };
  const data = dungeonData();
  const guideByTask = new Map((data.weeklyGuide || []).map(g => [g.task, g]));
  let items = [];
  try { items = ql.loadChecklist(char.key); } catch {}
  if (!items.length) items = char.checklist || []; // datos ya guardados en el personaje (si los hay)
  const tasks = items.map(t => {
    const g = guideByTask.get(t.key);
    return {
      ...t,
      priority: g ? g.priority : 5,
      why: g ? g.why : 'Tarea registrada por Questlog.',
      guided: !!g,
    };
  });
  // ordenar: pendientes primero, luego por prioridad
  tasks.sort((a, b) => Number(b.pending) - Number(a.pending) || a.priority - b.priority || a.label.localeCompare(b.label));
  const pending = tasks.filter(t => t.pending);
  const done = tasks.filter(t => !t.pending);
  return { tasks, pending, done, period: tasks[0]?.period || null };
}

function buildGates(char) {
  const cp = Number(char.combatPower || 0);
  const list = gates.season2GateList().map(g => ({
    ...g,
    gateType: 'cp',
    unlocked: cp >= g.combatPower,
  }));
  list.sort((a, b) => a.combatPower - b.combatPower);
  return list;
}

function contentPlan(char, prices) {
  const checklist = buildChecklist(char);
  const dungeons = buildDungeonEfficiency(char, prices);
  const gates = buildGates(char);
  const loot = ql.lootBaseline(char.serverId || 1304);
  const activity = ql.getActivitySummary(char.name);
  const topPending = checklist.pending.filter(t => t.guided).slice(0, 4);
  const topDungeons = dungeons.rows.filter(r => r.unlocked && r.valuePerHour != null).slice(0, 3);
  return {
    checklist, dungeons, gates, loot, activity,
    recommendations: { topPending, topDungeons },
  };
}

module.exports = { dungeonData, areaForDungeon, gateFor, buildDungeonEfficiency, buildChecklist, buildGates, contentPlan };
