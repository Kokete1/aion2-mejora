'use strict';
const ql = require('./questlog');
const costModel = require('./costModel');

const KINAH_ID = 930100031;
const BOUND_KINAH_ID = 930100001;
const ENHANCE_STONE_ID = 930100023;
const ABYSS_ID = 930100003;
const RUNE_SLOTS = new Set([23, 24]);

// Las Runas de enfrentamiento (Clash Rune, ranuras 23-24) se destruyen si falla la mejora y gastan
// Pergamino de mejora de Runa (vinculado): subirlas no siempre es una opción. Se tratan como
// opcionales y quedan fuera de recomendaciones, plan y totales salvo que se pidan expresamente.
function isRuneGear(g) {
  return !!g && (RUNE_SLOTS.has(Number(g.slot)) || String(g.subCategory || '').toLowerCase() === 'rune' || /clash rune|runa de enfrentamiento/i.test(String(g.name || '')));
}
function isRuneOption(o) {
  return !!o && (RUNE_SLOTS.has(Number(o.slot)) || String(o.subCategory || '').toLowerCase() === 'rune' || /clash rune|runa de enfrentamiento/i.test(String(o.itemName || '')));
}

function isLocalChar(char) {
  return char && char.source !== 'custom' && !String(char.key || '').startsWith('nc:');
}

/** Contexto de precios de mercado + inventario para enriquecer costes. */
function contextFor(char, priceMap) {
  const local = isLocalChar(char);
  let inventory = null, inventoryKnown = false;
  if (local) {
    try { inventory = ql.getInventory(char.key); inventoryKnown = true; } catch { inventory = new Map(); inventoryKnown = true; }
  }
  return { priceMap: priceMap || null, inventory, inventoryKnown };
}

function resourcesOf(char) {
  const local = isLocalChar(char);
  const inv = local ? ql.getInventory(char.key) : new Map();
  const known = local;
  const get = (id) => (known ? (inv.get(id) || 0) : null);
  return {
    inventoryKnown: known,
    kinah: get(KINAH_ID),
    boundKinah: get(BOUND_KINAH_ID) ?? 0,
    kinahKnown: known && (inv.has(KINAH_ID) || inv.has(BOUND_KINAH_ID)),
    enhanceStones: get(ENHANCE_STONE_ID),
    enhanceStonesKnown: known && inv.has(ENHANCE_STONE_ID),
    abyssPoints: get(ABYSS_ID),
    inventoryCount: known ? inv.size : null,
  };
}

function enrichCostAndStep(char, gear, step, idx, ctx) {
  const baseCost = step.cost || {};
  let cost;
  if (baseCost.supported && baseCost.currency !== 'abyss') {
    cost = costModel.enrichCost(baseCost, ctx.priceMap, ctx.inventory, ctx.inventoryKnown);
  } else {
    // Pasos en Puntos de Abismo o sin coste: sólo enriquecer materiales para mostrar
    cost = baseCost.supported ? costModel.enrichCost(baseCost, ctx.priceMap, ctx.inventory, ctx.inventoryKnown) : baseCost;
  }
  const isKinah = !!cost.supported && (cost.currency || 'kinah') === 'kinah';
  const cpDelta = step.cpDelta || 0;
  const totalCost = isKinah ? (cost.totalCost ?? cost.kinah ?? 0) : null;
  const directKinah = isKinah ? (cost.kinah ?? 0) : null;
  const kinahPerCP = isKinah && cpDelta > 0 ? Math.round(totalCost / cpDelta) : null;
  const directKinahPerCP = isKinah && cpDelta > 0 ? Math.round(directKinah / cpDelta) : null;
  const cpPerMillion = isKinah && cpDelta > 0 && totalCost > 0 ? Math.round((cpDelta / totalCost) * 1000000) : null;
  const abyssPerCP = !isKinah && cost.supported && cost.currency === 'abyss' && cpDelta > 0 ? Math.round((cost.abyssPoints || 0) / cpDelta) : null;

  // Etiqueta corta de materiales
  const mats = (cost.materials || []).map(m => ({
    id: m.id, name: m.name, expected: m.expected, perTry: m.perTry, need: m.need, have: m.have,
    marketPrice: m.marketPrice, marketValue: m.marketValue, tracked: m.tracked,
  }));
  const materialShort = mats.length ? mats.map(m => {
    const nm = m.name.replace(/\(vinculado\)/i, '').trim();
    return `${nm.split(' ').slice(0, 3).join(' ')} ×${Math.round(m.expected)}`;
  }).join(' + ') : (cost.materialName || '');

  return {
    id: `${gear.slot}:${step.kind || 'step'}:${step.toParam}`,
    slot: gear.slot,
    slotLabel: gear.slotLabel,
    itemId: gear.itemId,
    itemName: gear.name,
    icon: gear.icon,
    grade: gear.grade,
    gradeEs: gear.gradeEs,
    categoryEs: gear.categoryEs,
    subCategory: gear.subCategory || null,
    kind: step.kind,
    fromParam: step.fromParam,
    toParam: step.toParam,
    fromLabel: step.fromLabel,
    toLabel: step.toLabel,
    amplifyLevel: step.amplifyLevel ?? null,
    isNext: idx === 0,
    stepIndex: idx,
    cpDelta,
    cpDiff: step.cpDiff,
    diffText: step.diffText,
    itemLevelDelta: step.itemLevelDelta || 0,
    estimated: !!step.estimated,
    costSupported: !!cost.supported,
    costReason: cost.reason || null,
    costNote: cost.note || null,
    costSource: cost.source || null,
    currency: cost.supported ? (cost.currency || 'kinah') : null,
    kinah: directKinah,
    kinahPerTry: cost.supported ? cost.kinahPerTry : null,
    totalCost,
    netKinahCost: isKinah ? (cost.netKinahCost ?? cost.kinah ?? null) : null,
    materialsMarketValue: isKinah ? (cost.materialsMarketValue ?? 0) : null,
    hasUnvalued: !!cost.hasUnvalued,
    unvaluedMaterials: cost.unvaluedMaterials || [],
    canWithInventory: cost.canWithInventory || { ok: true, reasons: [] },
    inventoryKnown: !!cost.inventoryKnown,
    material: cost.supported ? (cost.material ?? null) : null,
    materialName: cost.materialName || null,
    materialPerTry: cost.materialPerTry ?? null,
    materials: mats,
    materialLabel: mats.length ? 'Materiales' : '',
    materialShort: materialShort || '',
    tries: cost.supported ? cost.tries : null,
    baseRate: cost.supported ? cost.baseRate : null,
    correctionRate: cost.supported ? cost.correctionRate : null,
    destructive: !!cost.destructive,
    onFail: cost.onFail || 'kept',
    pityPerFail: cost.pityPerFail ?? null,
    maxTries: cost.maxTries ?? null,
    runeRisk: cost.runeRisk || null,
    riskNote: cost.note || null,
    abyssPoints: cost.supported ? (cost.abyssPoints || 0) : null,
    kinahPerCP,
    directKinahPerCP,
    cpPerMillion,
    abyssPerCP,
    affordable: {
      kinah: cost.inventoryKnown && isKinah && (cost.kinah != null) ? { known: true, have: ctx.inventory ? (ctx.inventory.get(KINAH_ID) || 0) : 0, need: cost.netKinahCost ?? cost.kinah, ok: (ctx.inventory ? (ctx.inventory.get(KINAH_ID) || 0) : 0) >= (cost.netKinahCost ?? cost.kinah) } : null,
      stones: cost.inventoryKnown && cost.supported ? { known: true, details: mats.map(m => ({ id: m.id, name: m.name, have: m.have || 0, need: m.need || 0, ok: (m.have || 0) >= (m.need || 0), hasMarket: m.marketPrice != null })) } : null,
    },
  };
}

function enrichStep(char, gear, step, idx, ctx) {
  return enrichCostAndStep(char, gear, step, idx, ctx || contextFor(char, null));
}

/** Todas las opciones (pasos) del personaje, con la primera de cada pieza marcada como isNext. */
function allOptions(char, ctx) {
  const c = ctx || contextFor(char, null);
  const out = [];
  for (const gear of char.gear || []) {
    (gear.steps || []).forEach((st, i) => out.push(enrichCostAndStep(char, gear, st, i, c)));
  }
  return out;
}

/** Pasos de potencial PvP (Puntos de Abismo), separados del ranking de Kinah. */
function allPvpOptions(char, ctx) {
  const c = ctx || contextFor(char, null);
  const out = [];
  for (const gear of char.gear || []) {
    (gear.pvpSteps || []).forEach((st, i) => out.push(enrichCostAndStep(char, gear, st, i, c)));
  }
  return out;
}

function bestNextOptions(char, ctx, opts = {}) {
  const c = ctx || contextFor(char, null);
  const { onlyAffordable = false, includeRunes = false } = opts;
  return allOptions(char, c)
    .filter(o => includeRunes || !isRuneOption(o))
    .filter(o => o.isNext && o.costSupported && o.currency === 'kinah' && o.cpDelta > 0)
    .filter(o => {
      if (!onlyAffordable) return true;
      return (!o.canWithInventory || o.canWithInventory.ok);
    })
    .sort((a, b) => a.kinahPerCP - b.kinahPerCP || b.cpDelta - a.cpDelta);
}

/** Plan codicioso: reparte presupuesto Kinah por CP/Kinah; opcionalmente usa el inventario disponible. */
function buildBudgetPlan(char, budgetKinah, opts = {}) {
  const budget = Math.max(0, Math.floor(Number(budgetKinah) || 0));
  const ctx = contextFor(char, opts.priceMap || null);
  const wantInventory = opts.useInventory !== false && ctx.inventoryKnown;
  const includeRunes = !!opts.includeRunes;
  const stock = new Map(wantInventory && ctx.inventory ? ctx.inventory : []);
  // Por defecto las runas de enfrentamiento no entran en el plan: son opcionales y no siempre se pueden subir.
  const gears = (char.gear || []).filter(g => includeRunes || !isRuneGear(g)).map(g => ({
    gear: g,
    steps: (g.steps || []).map((st, i) => enrichCostAndStep(char, g, st, i, ctx)),
    idx: 0,
  }));
  const chosen = [];
  let remaining = budget;
  let totalCP = 0, totalMats = 0, totalAttempts = 0, boughtKinah = 0;
  const initialStock = new Map(stock);

  const canTake = (st) => {
    if (!st.costSupported || st.currency !== 'kinah' || !(st.cpDelta > 0)) return { ok: false, budgetNeed: null };
    if (!wantInventory) return { ok: true, budgetNeed: st.totalCost, cost: st.totalCost, consume: null };
    // Con inventario: materiales ligados/no comerciables deben estar en stock; los comerciables se compran si faltan.
    let spent = st.kinah || 0;
    const consume = [];
    for (const m of st.materials || []) {
      const need = m.need || 0;
      const have = stock.get(m.id) || 0;
      const short = Math.max(0, need - have);
      if (m.marketPrice != null) {
        spent += short * m.marketPrice;
        consume.push([m.id, Math.min(have, need)]);
      } else {
        if (short > 0) return { ok: false, reason: `Faltan ${short} × ${m.name}` };
        consume.push([m.id, need]);
      }
    }
    return { ok: true, budgetNeed: Math.round(spent), cost: st.totalCost, consume };
  };

  for (let iter = 0; iter < 600; iter++) {
    const candidates = [];
    for (const g of gears) {
      const st = g.steps[g.idx];
      if (!st) continue;
      const c = canTake(st);
      if (!c.ok) {
        // Si el siguiente paso no se puede hacer (sin coste, sin stock o sin Kinah), esta pieza deja de avanzar en este plan.
        if (!st.costSupported || st.currency !== 'kinah' || !(st.cpDelta > 0) || (wantInventory && c.reason)) g.idx = g.steps.length;
        continue;
      }
      if (c.budgetNeed <= remaining) candidates.push({ g, st, c });
    }
    if (!candidates.length) break;
    candidates.sort((a, b) => a.st.kinahPerCP - b.st.kinahPerCP || b.st.cpDelta - a.st.cpDelta || a.c.budgetNeed - b.c.budgetNeed);
    const pick = candidates[0];
    if (pick.c.consume) for (const [id, qty] of pick.c.consume) { if (qty > 0) stock.set(id, Math.max(0, (stock.get(id) || 0) - qty)); }
    remaining -= pick.c.budgetNeed;
    boughtKinah += (pick.st.kinah || 0);
    totalCP += pick.st.cpDelta;
    totalMats += pick.st.materials ? pick.st.materials.reduce((n, m) => n + (m.expected || 0), 0) : 0;
    totalAttempts += pick.st.tries || 0;
    chosen.push({
      ...pick.st,
      budgetCost: pick.c.budgetNeed,
      usedInventory: wantInventory,
      runningCP: totalCP,
      runningKinah: budget - remaining,
    });
    pick.g.idx += 1;
  }
  return {
    budget,
    useInventory: wantInventory,
    inventoryKnown: ctx.inventoryKnown,
    spent: budget - remaining,
    remaining,
    kinahDirect: Math.round(boughtKinah),
    totalCP,
    totalMats: Math.round(totalMats),
    totalAttempts: Math.round(totalAttempts * 100) / 100,
    steps: chosen,
    includeRunes,
    note: (wantInventory
      ? 'Plan por Kinah/CP usando tu inventario: descuenta los materiales que ya tienes (stacks de Questlog) y suma al presupuesto solo lo que tendrías que comprar de materiales comerciables. Los materiales ligados sin stock suficiente bloquean ese paso.'
      : 'Plan por Kinah/CP valorando todos los materiales comerciables a precio de mercado (sin límite de stock).')
      + (includeRunes
        ? ' Incluye las runas de enfrentamiento (opcionales: se destruyen si falla la mejora y el coste esperado ya cuenta reconstruirlas).'
        : ' Las runas de enfrentamiento quedan fuera: no siempre son una opción (se destruyen si falla la mejora y gastan pergaminos ligados); activa «Incluir runas» si quieres planificarlas.'),
  };
}

function upgradeSummary(char, ctx) {
  const c = ctx || contextFor(char, null);
  const opts = allOptions(char, c);
  const supportedAll = opts.filter(o => o.costSupported && o.currency === 'kinah' && o.cpDelta > 0);
  // Los totales, recomendaciones y materiales necesarios no cuentan las runas de enfrentamiento (opcionales).
  const supported = supportedAll.filter(o => !isRuneOption(o));
  const runeSupported = supportedAll.filter(isRuneOption);
  const next = bestNextOptions(char, c);
  const pvp = allPvpOptions(char, c).filter(o => o.costSupported && o.cpDelta > 0);
  const totalPossibleCP = supported.reduce((n, o) => n + o.cpDelta, 0);
  const totalPossibleCost = supported.reduce((n, o) => n + (o.totalCost || 0), 0);
  const totalPossibleKinah = supported.reduce((n, o) => n + (o.kinah || 0), 0);
  const totalMaterialsMarket = supported.reduce((n, o) => n + (o.materialsMarketValue || 0), 0);
  const unsupported = opts.filter(o => !o.costSupported);
  const collectMats = (list) => {
    const out = {};
    for (const o of list) for (const m of o.materials || []) {
      if (!out[m.id]) out[m.id] = { id: m.id, name: m.name, expected: 0, marketPrice: m.marketPrice ?? null };
      out[m.id].expected += m.expected || 0;
    }
    return Object.values(out).map(m => ({ ...m, expected: Math.round(m.expected * 10) / 10 }));
  };
  return {
    resources: resourcesOf(char),
    nextCount: next.length,
    totalSteps: supported.length,
    totalPossibleCP,
    totalPossibleCost,
    totalPossibleKinah,
    totalMaterialsMarket,
    bestNext: next.slice(0, 5),
    pvpCount: pvp.length,
    pvpPotentialCP: pvp.reduce((n, o) => n + o.cpDelta, 0),
    materialsNeeded: collectMats(supported),
    // Runas de enfrentamiento: aparte, opcionales y fuera de totales/recomendaciones por defecto.
    runeSteps: runeSupported.length,
    runeNextCount: runeSupported.filter(o => o.isNext).length,
    runePossibleCP: runeSupported.reduce((n, o) => n + o.cpDelta, 0),
    runePossibleCost: runeSupported.reduce((n, o) => n + (o.totalCost || 0), 0),
    runePossibleKinah: runeSupported.reduce((n, o) => n + (o.kinah || 0), 0),
    runePossibleMaterialsMarket: runeSupported.reduce((n, o) => n + (o.materialsMarketValue || 0), 0),
    runeMaterialsNeeded: collectMats(runeSupported),
    unsupportedCount: unsupported.length,
    unsupportedExamples: [...new Set(unsupported.map(o => `${o.itemName} (${o.costReason || 'sin coste'})`))].slice(0, 8),
  };
}

module.exports = { resourcesOf, contextFor, allOptions, allPvpOptions, bestNextOptions, buildBudgetPlan, upgradeSummary, enrichStep, isLocalChar, isRuneOption, isRuneGear };
