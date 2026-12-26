'use strict';
/** Modelo de costes esperados a partir del catálogo de Questlog (incluye materiales). */
const catalogs = require('./catalogs');

function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }

/** Intentos esperados dada probabilidad base y corrección por intento (ambas en 1/100 de %: 10000 = 100%). */
function expectedTries(p, fc) {
  if (!p || p <= 0) return null;
  let surv = 1, tries = 0;
  for (let n = 0; n < 400 && surv > 1e-9; n++) {
    tries += surv;
    const prob = Math.min(10000, p + (fc || 0) * n);
    const fail = 1 - prob / 10000;
    if (fail <= 0) break;
    surv *= fail;
  }
  return tries;
}

const _ladders = new Map();
/** Escalera de costes esperados para objetos que se destruyen al fallar (runas). */
function destructiveLadder(it) {
  if (_ladders.has(it.id)) return _ladders.get(it.id);
  const entries = (it.ie || []).filter(e => e.p > 0).sort((a, b) => a.l - b.l);
  let prev = { kinah: 0, mats: new Map() }; // Σ E_j (esperado desde +0 hasta el nivel actual)
  let rPrev = 0; let survival = 1;
  const out = [];
  for (const entry of entries) {
    const p = entry.p / 10000, q = 1 - p;
    const cMats = new Map((entry.it || []).map(([id, name, perTry]) => [Number(id), { id: Number(id), name, perTry }]));
    const E = { kinah: ((entry.gold || 0) + q * prev.kinah) / p, mats: new Map() };
    const ids = new Set([...cMats.keys(), ...prev.mats.keys()]);
    for (const id of ids) {
      const perTry = cMats.get(id)?.perTry || 0;
      const pPrev = prev.mats.get(id)?.expected || 0;
      const exp = (perTry + q * pPrev) / p;
      if (exp > 0) E.mats.set(id, { id, name: cMats.get(id)?.name || prev.mats.get(id)?.name, perTry, expected: exp });
    }
    const rE = q * (1 + rPrev) / p; // runas frescas extra esperadas para superar este paso
    survival *= p;
    const cumMats = new Map();
    for (const [id, m] of prev.mats) cumMats.set(id, { ...m });
    for (const [id, m] of E.mats) {
      const cur = cumMats.get(id);
      cumMats.set(id, { id, name: m.name, expected: (cur?.expected || 0) + m.expected });
    }
    const cumulative = { kinah: prev.kinah + E.kinah, mats: cumMats };
    out.push({ l: entry.l, p, q, entry, E, cumulative, rE, survival, freshToLevel: 1 / survival });
    prev = cumulative; rPrev += rE;
  }
  _ladders.set(it.id, out);
  return out;
}

function buildDestructiveCost(it, fromParam) {
  const ladder = destructiveLadder(it);
  const step = ladder.find(x => x.l === fromParam);
  if (!step) return null;
  const materials = [...step.E.mats.values()].map(m => ({
    id: m.id, name: m.name, perTry: Math.round(m.perTry * 100) / 100, expected: round1(m.expected),
  }));
  const cumMats = [...step.cumulative.mats.values()].map(m => ({ id: m.id, name: m.name, expected: round1(m.expected) }));
  const kinah = Math.round(step.E.kinah);
  return {
    supported: true, source: 'questlog-catalog', kind: 'enhance', currency: 'kinah',
    kinah, kinahPerTry: Math.round(step.entry.gold || 0), tries: round2(1 / step.p),
    baseRate: step.p * 100, correctionRate: 0, failPenalty: step.entry.fp,
    materials, material: materials[0]?.expected ?? 0, materialName: materials[0]?.name ?? null, materialPerTry: materials[0]?.perTry ?? null,
    destructive: true, onFail: 'destroyed', pityPerFail: 0, maxTries: null,
    runeRisk: {
      expectedRunesConsumed: round2(step.rE),
      survivalToTarget: Math.round(step.survival * 10000) / 10000,
      expectedFreshRunesToTarget: round2(step.freshToLevel),
      stepSuccessRate: step.p * 100,
      cumulativeKinahFromZero: Math.round(step.cumulative.kinah),
      cumulativeMaterialsFromZero: cumMats,
    },
    note: '¡Riesgo de destrucción! Si falla, la runa se destruye y pierdes también lo invertido para llegar a este nivel. Sin bonificación por fallos.',
  };
}

function buildCostFromEntry(entry, opts = {}) {
  if (!entry) return null;
  const tries = expectedTries(entry.p, entry.fc || 0);
  if (!tries) return null;
  const gold = entry.gold || 0;
  const items = entry.it || [];
  if (!gold && !items.length) return null;
  const currency = opts.currency || 'kinah';
  const materials = items.map(([id, name, qty]) => ({
    id: Number(id), name, perTry: qty, expected: round1(qty * tries),
  }));
  const kinah = Math.round(gold * tries);
  const fc = entry.fc || 0;
  const out = {
    supported: true,
    source: 'questlog-catalog',
    kind: opts.kind || 'enhance',
    currency,
    kinah,
    kinahPerTry: Math.round(gold),
    tries: round2(tries),
    baseRate: entry.p ? entry.p / 100 : null,
    correctionRate: fc / 100,
    failPenalty: entry.fp || 0,
    materials,
    material: materials[0]?.expected ?? 0,
    materialName: materials[0]?.name ?? null,
    materialPerTry: materials[0]?.perTry ?? null,
    // información de riesgo: en equipo normal el objeto NO se rompe ni baja de nivel
    destructive: false, onFail: 'kept',
    pityPerFail: fc / 100,
    maxTries: entry.p >= 10000 ? 1 : (fc > 0 ? Math.ceil((10000 - entry.p) / fc) + 1 : null),
  };
  if (currency === 'abyss') {
    const abyss = materials.find(m => m.id === 930100003);
    out.abyssPoints = abyss ? Math.round(abyss.expected) : 0;
    out.abyssPerTry = abyss ? abyss.perTry : 0;
  }
  return out;
}

/**
 * Coste de catálogo para un paso de equipo.
 * @param {number|string} itemId
 * @param {'enhance'|'amplify'|'surpass'} kind
 * @param {number} fromParam  enhance: nivel base actual (0..14); amplify: nivel total actual (15..19); surpass: nivel de potencial actual (0..3)
 */
function catalogStepCost(itemId, kind, fromParam, maxEnchant = 15) {
  const it = catalogs.equipmentItem(itemId);
  if (!it) return null;
  let entry = null;
  if (kind === 'enhance') {
    if (!it.ie) return null;
    entry = it.ie.find(e => e.l === fromParam);
    if (!entry || !(entry.p > 0)) return null;
    if (entry.fp < 0) return buildDestructiveCost(it, fromParam);
    return buildCostFromEntry(entry, { kind, currency: 'kinah' });
  }
  if (kind === 'amplify') {
    if (!it.ee) return null;
    // El umbral de ampliación depende del grado: Único +15, Heroico +20 (Épico +20).
    const exceed = Number(fromParam) - (Number(maxEnchant) || 15);
    if (exceed < 0) return null;
    entry = it.ee.find(e => e.l === exceed);
    if (!entry || !(entry.p > 0)) return null;
    return buildCostFromEntry(entry, { kind, currency: 'kinah' });
  }
  if (kind === 'surpass') {
    if (!it.sp) return null;
    entry = it.sp.find(e => e.l === Number(fromParam));
    if (!entry || !(entry.p > 0)) return null;
    return buildCostFromEntry(entry, { kind, currency: 'abyss' });
  }
  return null;
}

function catalogSoulAddCost(itemId) {
  const it = catalogs.equipmentItem(itemId);
  if (!it || !it.sa) return null;
  const sa = it.sa;
  return buildCostFromEntry({ gold: sa.gold || 0, it: sa.it || [], p: sa.p ?? 10000, fc: 0 }, { kind: 'souladd', currency: 'kinah' });
}

/** Añade valor de mercado de los materiales y descuenta inventario disponible. */
function enrichCost(cost, priceMap, inventory, inventoryKnown) {
  if (!cost || !cost.supported) return cost;
  const materials = (cost.materials || []).map(m => {
    const p = priceMap ? priceMap.get(Number(m.id)) : null;
    const have = inventoryKnown ? ((inventory && inventory.get(Number(m.id))) || 0) : null;
    const need = Math.max(0, Math.ceil((m.expected || 0) - 1e-6));
    const marketPrice = p ? Number(p.price) : null;
    const marketValue = marketPrice != null ? Math.round((m.expected || 0) * marketPrice) : null;
    return { ...m, need, have, tracked: !!inventoryKnown, marketPrice, marketValue };
  });
  const kinah = cost.kinah || 0;
  const valued = materials.filter(m => m.marketValue != null);
  const unvalued = materials.filter(m => m.marketValue == null);
  const materialsMarketValue = valued.reduce((n, m) => n + m.marketValue, 0);
  const totalCost = Math.round(kinah + materialsMarketValue);
  let deficitKinah = 0; const reasons = [];
  for (const m of materials) {
    if (inventoryKnown) {
      const have = m.have || 0;
      const short = Math.max(0, m.need - have);
      if (m.marketPrice != null) deficitKinah += short * m.marketPrice;
      else if (short > 0) reasons.push(`Faltan ${short} × ${m.name} (tienes ${have})`);
    }
  }
  const netKinahCost = Math.round(kinah + deficitKinah);
  return {
    ...cost,
    materials,
    materialsMarketValue: Math.round(materialsMarketValue),
    totalCost,
    netKinahCost,
    hasUnvalued: unvalued.length > 0,
    unvaluedMaterials: unvalued.map(m => m.name),
    canWithInventory: { ok: reasons.length === 0, reasons },
    inventoryKnown: !!inventoryKnown,
  };
}

module.exports = { expectedTries, buildCostFromEntry, catalogStepCost, catalogSoulAddCost, enrichCost, round1, round2 };
