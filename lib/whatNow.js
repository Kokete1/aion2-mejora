'use strict';
/**
 * «Qué hacer ahora»: resumen accionable del personaje para la vista por defecto.
 *  - improvements: mejoras de equipo (siguiente paso de cada pieza) y de sistemas
 *    (Arcanas, Daevanion, Soul Add, habilidades, piedras de maná…) con:
 *      · cpGain y cpPct = ΔCP / CP actual × 100
 *      · costKinah (Kinah que gastarías ahora; con inventario local si se conoce)
 *      · costTotal (valor total a mercado) y datos de asequibilidad
 *    El cliente calcula el % de Kinah actual con el Kinah que el usuario indique.
 *  - farmCp: mejor contenido para avanzar en CP (mazmorra que más cubre los materiales
 *    de tus próximas mejoras) con el desglose de por qué.
 *  - farmKinah: mejor contenido para Kinah (mazmorra con más Kinah neto tras energía)
 *    con el desglose de por qué.
 */
function round(n, d = 0) { const p = Math.pow(10, d); return Math.round((Number(n) || 0) * p) / p; }
function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('es-ES'); }
function fmtK(n) {
  const v = Number(n) || 0; const a = Math.abs(v);
  if (a >= 1e9) return round(v / 1e9, 2).toLocaleString('es-ES') + ' B';
  if (a >= 1e6) return round(v / 1e6, 2).toLocaleString('es-ES') + ' M';
  if (a >= 1e4) return round(v / 1e3, 1).toLocaleString('es-ES') + ' K';
  return fmtInt(v);
}
function fmtPct(n, d = 1) { return (Number.isFinite(Number(n)) ? round(n, d) : 0).toLocaleString('es-ES') + ' %'; }

// ---------------------------------------------------------------- mejoras (equipo + sistemas)
function buildImprovements(char, opts) {
  const currentCp = Number(char.combatPower) || 0;
  const resources = opts.resources || {};
  const kinahKnown = !!resources.kinahKnown && resources.kinah != null;
  const kinah = kinahKnown ? Number(resources.kinah) : null;
  const bestKinah = (opts.farm && opts.farm.summary && opts.farm.summary.bestKinah) || null;
  const bestKinahRate = bestKinah && bestKinah.kinahPerHour > 0 ? bestKinah.kinahPerHour : 0;
  const out = [];

  // 1) Equipo: siguiente paso de cada pieza (ya ordenado por Kinah/CP en upgrades.next)
  for (const o of (opts.upgrades && opts.upgrades.next) || []) {
    if (!(o.cpDelta > 0)) continue;
    const cpGain = Math.round(o.cpDelta);
    const cpPct = currentCp > 0 ? round((cpGain / currentCp) * 100, 3) : null;
    const invKnown = !!o.inventoryKnown;
    const fullCost = o.totalCost != null ? Math.round(o.totalCost) : (o.kinah != null ? Math.round(o.kinah) : null);
    // Kinah que gastarías ahora: con tu inventario (netKinahCost) si se conoce; si no, el coste total.
    const nowCost = invKnown ? Math.round(o.netKinahCost ?? o.kinah ?? o.totalCost ?? 0) : fullCost;
    const materialsOk = invKnown && o.canWithInventory ? !!o.canWithInventory.ok : null;
    const materialsNote = materialsOk === false && o.canWithInventory && (o.canWithInventory.reasons || []).length ? o.canWithInventory.reasons[0] : null;
    const materials = (o.materials || []).map(m => ({
      id: Number(m.id), name: m.name, need: Math.max(1, Math.ceil((m.expected || 0) - 1e-6)),
      have: m.have != null ? m.have : null, marketPrice: m.marketPrice != null ? m.marketPrice : null,
    }));
    out.push({
      id: o.id || `${o.slot}:${o.toParam}`, source: 'gear', systemId: 'equipo', systemName: 'Equipo', systemShort: 'Equipo',
      title: `${o.itemName} → ${o.toLabel}`,
      subtitle: [o.slotLabel, o.diffText].filter(Boolean).join(' · '),
      detail: materials.length ? 'Materiales: ' + materials.map(m => `${fmtInt(m.need)} × ${String(m.name).replace(/\s*\(vinculado\)/i, '').trim()}`).join(' + ') : '',
      icon: o.icon || null, grade: o.grade || null, slot: o.slot ?? null, subCategory: o.subCategory || null,
      cpGain, cpPct, costKinah: nowCost, costTotal: fullCost,
      materials: materials.slice(0, 5),
      materialsOk, materialsNote,
      costLabel: 'Kinah', costText: null,
      estimated: !!o.estimated, destructive: !!o.destructive, baseRate: o.baseRate ?? null,
      riskNote: o.baseRate != null && o.baseRate < 100
        ? (o.destructive ? `Runa destructible si falla · ${Math.round(o.baseRate)} % de éxito` : `Fallo ${Math.round(100 - o.baseRate)} % · no se rompe`)
        : null,
      view: 'mejoras', detailView: 'mejoras',
    });
  }

  // 2) Sistemas: acciones con CP (Arcanas, Daevanion, Soul Add, habilidades, maná…)
  for (const s of (opts.systems && opts.systems.systems) || []) {
    if (!s || s.id === 'pvp') continue; // PvP usa Puntos de Abismo: fuera del coste Kinah
    for (const a of s.actions || []) {
      const cpGain = Math.round(Number(a.cpGain) || 0);
      if (!(cpGain > 0)) continue;
      // «Completar colección de títulos: faltan N títulos» es un objetivo a largo plazo, no una acción de ahora.
      if (/^Completar colección/i.test(String(a.title || ''))) continue;
      const cpPct = currentCp > 0 ? round((cpGain / currentCp) * 100, 3) : null;
      const hasKinah = a.costKinah != null && Number.isFinite(Number(a.costKinah));
      const costKinah = hasKinah ? Math.round(Number(a.costKinah)) : null;
      out.push({
        id: `${s.id}:${a.title}`, source: 'system', systemId: s.id, systemName: s.name, systemShort: s.short || s.name,
        title: a.title || s.name, subtitle: s.name, detail: a.detail || '',
        icon: null, grade: null, slot: null,
        cpGain, cpPct, costKinah, costTotal: costKinah, materials: [],
        materialsOk: null, materialsNote: null,
        costLabel: costKinah != null ? 'Kinah' : 'sin coste Kinah', costText: a.costText || null,
        estimated: !!a.estimated, destructive: false, baseRate: null, riskNote: null,
        requiresArcana: !!a.requiresArcana, kind: a.kind || null,
        view: 'sistemas', detailView: 'sistemas', sysId: s.id,
      });
    }
  }

  // Nota de farmeo estimada (si el Kinah actual se conoce en el servidor)
  if (kinah != null && bestKinahRate > 0) {
    for (const x of out) {
      if (x.costKinah == null) { x.farmHours = null; continue; }
      const shortfall = x.materialsOk === false ? null : Math.max(0, x.costKinah - kinah);
      x.farmHours = shortfall > 0 ? round(shortfall / bestKinahRate, 1) : 0;
    }
  }
  return out;
}

function orderImprovements(list) {
  // Por % de mejora: mayor ΔCP/CP actual primero.
  const byMejora = [...list].sort((a, b) => (b.cpPct ?? -1) - (a.cpPct ?? -1) || b.cpGain - a.cpGain || (a.costKinah ?? Infinity) - (b.costKinah ?? Infinity));
  // Por coste Kinah: primero las opciones con coste Kinah conocido, de menor coste absoluto a mayor
  // (el cliente reordena por % del Kinah actual que indique el usuario); después las de coste desconocido.
  const byKinah = [...list].sort((a, b) => {
    const ac = a.costKinah, bc = b.costKinah;
    if (ac != null && bc != null) return ac - bc || (b.cpPct ?? -1) - (a.cpPct ?? -1);
    if (ac != null) return -1;
    if (bc != null) return 1;
    return (b.cpPct ?? -1) - (a.cpPct ?? -1);
  });
  return {
    mejora: byMejora.map(x => x.id),
    kinah: byKinah.map(x => x.id),
  };
}

// ---------------------------------------------------------------- contenido para CP
function dropShort(name) {
  return String(name || '').replace(/\s*\(vinculado\)/i, '').replace('Piedra de superación', 'P. superación').replace('Piedra filosofal', 'P. filosofal').replace('Piedra de mejora', 'P. mejora').trim();
}
function cpDropLine(u, cadence) {
  const per = cadence === 'weekly' ? `${fmtInt(u.expected ?? 0)}/clear` : `${round(u.perHour ?? 0, 2).toLocaleString('es-ES')}/h`;
  const cov = cadence === 'weekly' ? u.coveragePerRunPct : u.coveragePerHourPct;
  const parts = [`${dropShort(u.name)}: ${per}`];
  if (cov > 0) parts.push(`cubre el ${fmtPct(cov)} de lo que te falta${u.runsForNeed ? ` (~${fmtInt(u.runsForNeed)} runs)` : ''}`);
  if (Array.isArray(u.why) && u.why.length) parts.push(`para ${u.why.join(' y ')}`);
  return parts.join(' · ') + (u.viaConversion ? ' (vía fragmento, ref. 1:1)' : '');
}
function energyLine(r) {
  const bits = [];
  if (r.energyPerRun != null) bits.push(`${fmtInt(r.energyPerRun)} E/cubo`);
  if (r.claimsPerDay != null) bits.push(`${round(r.claimsPerDay, 2).toLocaleString('es-ES')} cubos/día de regeneración`);
  if (r.clearMin != null) bits.push(`clear ${round(r.clearMin, 1).toLocaleString('es-ES')} min ${r.clearObserved ? 'observado' : 'estimado'}`);
  return bits.join(' · ');
}
function cpRowWhy(r) {
  const why = [];
  const drops = r.usefulDrops || [];
  if (drops.length) {
    why.push(`Es la que más cubre los materiales de tus próximas mejoras: ${fmtPct(r.progressPerDay)} por día de energía (${fmtPct(r.progressPerHour)} por hora de juego).`);
    for (const u of drops.slice(0, 2)) why.push(cpDropLine(u, 'repeatable') + '.');
  } else if (r.progressPerHour > 0) {
    why.push(`Avanza un ${fmtPct(r.progressPerHour)} por hora de juego (${fmtPct(r.progressPerDay)} por día de energía) en tus mejoras pendientes.`);
  }
  const en = energyLine(r); if (en) why.push(en + '.');
  if (r.kinahNetPerHour > 0) why.push(`Además deja ${fmtK(r.kinahNetPerHour)} Kinah/h netos${r.kinahNetPerDay > 0 ? ` (${fmtK(r.kinahNetPerDay)}/día)` : ''}.`);
  return why;
}
function mapCpRow(r) {
  return {
    id: r.id, title: r.title || r.name, name: r.name, cadence: r.cadence, unlocked: !!r.unlocked,
    gateCombatPower: r.gateCombatPower ?? null, gateEstimated: !!r.gateEstimated, gateNote: r.gateNote || null,
    clearMin: r.clearMin ?? null, clearObserved: !!r.clearObserved,
    energyPerRun: r.energyPerRun ?? null, claimsPerDay: r.claimsPerDay ?? null, energyPerHour: r.energyPerHour ?? null,
    progressPerHour: r.progressPerHour ?? 0, progressPerDay: r.progressPerDay ?? 0, progressPerRun: r.progressPerRun ?? 0,
    progressPerEnergy: r.progressPerEnergy ?? 0,
    kinahNetPerHour: r.kinahNetPerHour ?? 0, kinahNetPerDay: r.kinahNetPerDay ?? 0,
    marketValueNetPerHour: r.marketValueNetPerHour ?? 0,
    usefulDrops: (r.usefulDrops || []).slice(0, 4).map(u => ({
      id: u.id ?? null, name: u.name, perHour: u.perHour ?? null, expected: u.expected ?? null,
      coveragePerHourPct: u.coveragePerHourPct ?? 0, coveragePerRunPct: u.coveragePerRunPct ?? 0,
      runsForNeed: u.runsForNeed ?? null, why: Array.isArray(u.why) ? u.why.slice(0, 2) : [], viaConversion: !!u.viaConversion,
    })),
    why: cpRowWhy(r),
  };
}
function buildFarmCp(farm, char) {
  const empty = { best: null, rows: [], lockedNext: null, note: '' };
  if (!farm || !farm.summary) return { ...empty, note: 'Sin datos de contenido eficiente para este personaje.' };
  const sp = farm.summary.bestProgress;
  const rowsAll = farm.contentRows || [];
  const party = rowsAll.filter(r => r.cadence !== 'weekly');
  const unlockedCp = party.filter(r => r.unlocked && (r.progressPerHour > 0 || r.progressPerDay > 0))
    .sort((a, b) => (b.progressPerDay - a.progressPerDay) || (b.progressPerHour - a.progressPerHour) || (b.marketValueNetPerDay - a.marketValueNetPerDay));
  const rows = unlockedCp.slice(0, 5).map(mapCpRow);
  // Siguiente mazmorra bloqueada por CP (para saber cuánto falta)
  const cpNow = Number(char && char.combatPower) || 0;
  const locked = party.filter(r => !r.unlocked && r.gateCombatPower != null && r.gateCombatPower > cpNow)
    .sort((a, b) => a.gateCombatPower - b.gateCombatPower)[0] || null;
  const lockedNext = locked ? { id: locked.id, title: locked.title, gateCombatPower: locked.gateCombatPower, gateEstimated: !!locked.gateEstimated, missingCp: Math.max(0, locked.gateCombatPower - cpNow) } : null;
  if (!sp) {
    return { best: null, rows, lockedNext, note: 'No hay materiales pendientes con fuente medida en mazmorras desbloqueadas: o ya los tienes cubiertos o no hay pasos con coste.' };
  }
  const srcRow = rowsAll.find(r => r.id === sp.id) || null;
  const drops = sp.usefulDrops || (srcRow && srcRow.usefulDrops) || [];
  const best = {
    id: sp.id, title: sp.title, cadence: sp.cadence || 'repeatable',
    progressPerHour: sp.progressPerHour ?? 0, progressPerDay: sp.progressPerDay ?? 0, progressPerEnergy: sp.progressPerEnergy ?? 0,
    energyPerRun: sp.energyPerRun ?? null, claimsPerDay: sp.claimsPerDay ?? null, clearMin: sp.clearMin ?? null, clearObserved: !!sp.clearObserved,
    perDay: sp.perDay ?? 0, perHour: sp.perHour ?? 0,
    kinahNetPerHour: sp.kinahNetPerHour ?? (srcRow && srcRow.kinahNetPerHour) ?? 0,
    kinahNetPerDay: (srcRow && srcRow.kinahNetPerDay) ?? 0,
    ties: sp.ties || 1, tieTitles: sp.tieTitles || [],
    usefulDrops: (drops || []).slice(0, 4).map(u => ({
      id: u.id ?? null, name: u.name, perHour: u.perHour ?? null, expected: u.expected ?? null,
      coveragePerHourPct: u.coveragePerHourPct ?? 0, coveragePerRunPct: u.coveragePerRunPct ?? 0,
      runsForNeed: u.runsForNeed ?? null, why: Array.isArray(u.why) ? u.why.slice(0, 2) : [], viaConversion: !!u.viaConversion,
    })),
  };
  best.why = cpRowWhy({ ...best, usefulDrops: best.usefulDrops });
  if (best.ties > 1 && best.tieTitles.length) best.why.push(`Empata en avance con ${best.tieTitles.join(', ')} (misma cobertura de materiales).`);
  return { best, rows, lockedNext, note: '' };
}

// ---------------------------------------------------------------- contenido para Kinah
function kinahRowWhy(r) {
  const why = [];
  const gross = r.kinahPerHour != null ? r.kinahPerHour : (r.kinahNetPerHour != null && r.energyPerRun ? r.kinahNetPerHour : null);
  if (r.kinahNetPerHour >= 0) {
    why.push(`Deja ${fmtK(r.kinahNetPerHour)} Kinah/h netos${r.energyValuePerRun ? ` (brutos ${fmtK(r.kinahPerHour)}/h − ${fmtK(r.energyValuePerRun)} de ${fmtInt(r.energyPerRun)} E)` : ''}.`);
  }
  if (r.kinahNetPerRun != null) why.push(`Cada cubo da ${fmtK(r.kinahNetPerRun)} Kinah netos (${fmtInt(r.kinah)} brutos por clear).`);
  const en = energyLine(r); if (en) why.push(en + '.');
  if (r.claimsPerDay != null && r.kinahNetPerDay != null) why.push(`Con la regeneración de energía (${round(r.claimsPerDay, 2).toLocaleString('es-ES')} cubos/día) son ${fmtK(r.kinahNetPerDay)} Kinah/día.`);
  return why;
}
function mapKinahRow(r) {
  return {
    id: r.id, title: r.title || r.name, name: r.name, cadence: r.cadence, unlocked: !!r.unlocked,
    gateCombatPower: r.gateCombatPower ?? null, gateEstimated: !!r.gateEstimated, gateNote: r.gateNote || null,
    clearMin: r.clearMin ?? null, clearObserved: !!r.clearObserved,
    energyPerRun: r.energyPerRun ?? null, energyValuePerRun: r.energyValuePerRun ?? null,
    claimsPerDay: r.claimsPerDay ?? null, kinah: r.kinah ?? 0,
    kinahPerHour: r.kinahPerHour ?? 0, kinahNetPerRun: r.kinahNetPerRun ?? 0, kinahNetPerHour: r.kinahNetPerHour ?? 0, kinahNetPerDay: r.kinahNetPerDay ?? 0,
    why: kinahRowWhy(r),
  };
}
function buildFarmKinah(farm) {
  const empty = { best: null, rows: [], note: '' };
  if (!farm || !farm.summary) return { ...empty, note: 'Sin datos de contenido eficiente para este personaje.' };
  const fk = farm.summary.bestKinah;
  const rowsAll = farm.contentRows || [];
  const party = rowsAll.filter(r => r.cadence !== 'weekly' && r.unlocked && r.kinahNetPerHour > 0)
    .sort((a, b) => (b.kinahNetPerDay - a.kinahNetPerDay) || (b.kinahNetPerHour - a.kinahNetPerHour) || (b.kinahNetPerRun - a.kinahNetPerRun));
  const rows = party.slice(0, 5).map(mapKinahRow);
  if (!fk) return { best: null, rows, note: 'Ninguna mazmorra desbloqueada da Kinah neto positivo con los datos actuales (los cubos descuentan el coste de la energía Odyle).' };
  const srcRow = rowsAll.find(r => r.id === fk.id) || null;
  const kinahPerHour = fk.grossKinahPerHour ?? fk.kinahPerHour ?? 0;
  const energyValue = srcRow && srcRow.energyValuePerRun != null ? srcRow.energyValuePerRun : (srcRow && srcRow.energyPerRun != null ? srcRow.energyPerRun * 2500 : null);
  const best = {
    id: fk.id, title: fk.title, cadence: 'repeatable',
    kinahNetPerHour: fk.kinahPerHour ?? 0, kinahNetPerRun: fk.perRun ?? 0, kinahNetPerDay: fk.perDay ?? 0,
    kinahPerHour, energyPerRun: fk.energyPerRun ?? null, energyValuePerRun: energyValue,
    claimsPerDay: fk.claimsPerDay ?? null, clearMin: fk.clearMin ?? null, clearObserved: !!fk.clearObserved,
    kinahGrossPerRun: srcRow ? srcRow.kinah : null,
  };
  best.why = kinahRowWhy({ ...best, kinah: best.kinahGrossPerRun });
  return { best, rows, note: '' };
}

function buildWhatNow(char, opts = {}) {
  const farm = opts.farm || null;
  const improvements = buildImprovements(char, opts);
  const order = orderImprovements(improvements);
  const byId = new Map(improvements.map(x => [x.id, x]));
  const farmCp = buildFarmCp(farm, char);
  const farmKinah = buildFarmKinah(farm);
  const resources = opts.resources || {};
  return {
    generatedAt: Date.now(),
    character: { name: char.name, combatPower: Number(char.combatPower) || 0, itemLevel: Number(char.itemLevel) || 0, className: char.className || null, classId: char.classId || null },
    kinahDetected: resources.kinahKnown && resources.kinah != null ? Number(resources.kinah) : null,
    improvements,
    improvementOrder: order,
    top: {
      mejora: order.mejora[0] ? byId.get(order.mejora[0]) : null,
      kinah: order.kinah[0] ? byId.get(order.kinah[0]) : null,
    },
    farmCp,
    farmKinah,
  };
}

module.exports = { buildWhatNow, orderImprovements, buildFarmCp, buildFarmKinah };
