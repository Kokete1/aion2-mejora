'use strict';
/**
 * Panteón · modelo de OdyleLab (https://odylelab.com/guides/es/pantheon/).
 *
 * Replica el cálculo de la pestaña Panteón de OdyleLab con su catálogo (lib/odylePantheonData.js):
 *  - CP de una pieza = puntos × suma de pesos de sus stats divinos × factor de escala por CP del personaje.
 *  - Ideal = mejor conjunto del catálogo con 1 coloso, 4 estatuas y 12 cuadros (sin mirar precio).
 *  - Precios de Kinah del mercado de Aion2 Exchange a través de la API pública de OdyleLab
 *    (/api/market?sid=<servidor>&pantheon=1); si no está disponible se usa Questlog como respaldo.
 *  - Ganancia de un cambio = CP de la pieza si hay hueco libre, o CP pieza − CP de la peor pieza colocada
 *    de ese tipo si la categoría está llena (así se ordena «CP / 1M» como en la página).
 *  - Precio por CP (Kinah/CP) y CP por millón de Kinah con esa ganancia.
 *
 * No usa ningún personaje de referencia (Kimura u otro): solo el catálogo, pesos, fórmula y mercado.
 */
const path = require('path');
const DATA = require('./odylePantheonData');
const { CACHE_DIR, ensureDir, readJson, writeJson, fetchJson } = require('./util');

const MARKET_MEM_TTL_MS = 10 * 60 * 1000;
const QUOTE_FRESH_SECONDS = 36 * 3600;
const TYPES = ['colossus', 'statue', 'artwork'];
const STAT_BY_KEY = new Map(DATA.statMeta.map((s) => [s.key, s]));
const ITEM_BY_ID = new Map(DATA.items.map((it) => [it.id, it]));
const ITEM_BY_DECO = new Map();
for (const it of DATA.items) for (const d of it.decos || []) ITEM_BY_DECO.set(Number(d), it.id);
const marketMem = new Map(); // sid -> { at, data }

function clearMarketCache() { marketMem.clear(); }

// Factor de escala de OdyleLab según el CP del personaje: CP <= 15.000 no escala; el resto entre 0,775 y 1,175.
function cpScale(combatPower) {
  const a = Number(combatPower) || 0;
  if (!(a > 15000)) return 1;
  return Math.round((0.5 + 0.5 * Math.min(1.35, Math.max(0.55, a / DATA.cpDivisor))) * 1e4) / 1e4;
}

function statWeightOf(raw) {
  let sum = 0;
  for (const [key] of raw.stats || []) {
    const meta = STAT_BY_KEY.get(key);
    if (meta) sum += meta.weight;
  }
  return sum;
}

/** CP exacto (sin redondear) de una pieza del catálogo para un factor de escala dado. */
function cpExactOf(raw, scale) {
  return (Number(raw.points) || 0) * statWeightOf(raw) * (Number(scale) || 0);
}

/** CP de una pieza por id de OdyleLab y CP del personaje (para pruebas y verificaciones). */
function cpForItem(id, combatPower) {
  const raw = ITEM_BY_ID.get(id);
  if (!raw) return null;
  return Math.round(cpExactOf(raw, cpScale(combatPower)));
}

/** Convierte la respuesta de /api/market?sid=..&pantheon=1 en precios normalizados. */
function normalizeMarketResponse(json, serverId, nowMs = Date.now()) {
  if (!json || Number(json.sid) !== Number(serverId)) return null;
  const captured = Number(json.captured);
  if (!Number.isSafeInteger(captured) || captured <= 0) return null;
  const nowSec = nowMs / 1000;
  const prices = {};
  for (const [mid, arr] of Object.entries(json.pantheon || {})) {
    if (!Array.isArray(arr) || arr.length < 3) continue;
    const price = Number(arr[0]);
    const count = Number(arr[1]);
    const atRaw = Number(arr[2]);
    if (!(price > 0) || !Number.isFinite(price)) continue;
    // Igual que OdyleLab: una cotización con hora inválida o futura no se usa.
    if (!Number.isFinite(atRaw) || atRaw <= 0 || atRaw > captured || atRaw > nowSec + 300) continue;
    const at = Math.round(atRaw);
    const age = Math.max(0, Math.round(nowSec - at));
    const listed = count > 0 && age < QUOTE_FRESH_SECONDS;
    prices[String(mid)] = { price: Math.round(price), count: count > 0 ? Math.round(count) : 0, at, listed, age };
  }
  return {
    ok: true, source: 'odylelab', sid: Number(serverId), capturedAt: captured, fetchedAt: nowMs,
    prices, pricedCount: Object.keys(prices).length, stale: false, error: null,
  };
}

/** Respaldo: precios del mercado de Questlog (mismos ids de objeto) si OdyleLab no responde. */
function marketFromListings(listings) {
  if (!listings) return null;
  const all = listings.all || {};
  const at = Math.floor((Number(listings.updatedAt || listings.capturedAt) || Date.now()) / 1000);
  const prices = {};
  for (const [id, v] of Object.entries(all)) {
    const p = Number(v && v.price);
    if (!(p > 0) || !Number.isFinite(p)) continue;
    prices[String(id)] = { price: Math.round(p), count: Math.max(0, Math.round(Number(v.listings) || 0)), at, listed: false, age: 0, fallback: true };
  }
  const pricedCount = Object.keys(prices).length;
  if (!pricedCount) return null;
  return {
    ok: true, source: 'questlog', sid: Number(listings.serverId) || 0, capturedAt: at, fetchedAt: Date.now(),
    prices, pricedCount, stale: false, error: null,
  };
}

function marketCacheFile(sid) { return path.join(CACHE_DIR, `odyle-market-${Number(sid) || 0}.json`); }
function readDiskMarket(sid) { try { return readJson(marketCacheFile(sid), null); } catch { return null; } }
function writeDiskMarket(sid, data) { try { ensureDir(CACHE_DIR); writeJson(marketCacheFile(sid), { savedAt: Date.now(), data }); } catch {} }

/** Descarga (con caché en memoria y disco) el snapshot de precios de Panteón de OdyleLab para un servidor. */
async function getMarket(serverId, opts = {}) {
  const sid = Number(serverId) || 0;
  if (!sid) return { ok: false, source: 'none', sid: 0, capturedAt: null, fetchedAt: Date.now(), prices: {}, pricedCount: 0, stale: true, error: 'Servidor desconocido' };
  const now = Date.now();
  const mem = marketMem.get(sid);
  if (!opts.force && mem && now - mem.at < MARKET_MEM_TTL_MS) return mem.data;
  let data = null;
  let error = null;
  try {
    const url = `${DATA.marketUrl}?sid=${encodeURIComponent(sid)}&pantheon=1`;
    const r = await fetchJson(url, { headers: { Accept: 'application/json' } }, 7000);
    if (!r.ok || !r.json) throw new Error('OdyleLab respondió HTTP ' + r.status);
    data = normalizeMarketResponse(r.json, sid, Date.now());
    if (!data) throw new Error('Respuesta de OdyleLab no válida');
  } catch (e) {
    error = e && e.message ? e.message : String(e);
    const disk = readDiskMarket(sid);
    if (disk && disk.data && disk.data.ok) data = { ...disk.data, stale: true, error };
    else if (mem && mem.data && mem.data.ok) data = { ...mem.data, stale: true, error };
    else data = { ok: false, source: 'none', sid, capturedAt: null, fetchedAt: Date.now(), prices: {}, pricedCount: 0, stale: true, error };
  }
  if (data.ok && !data.stale) {
    marketMem.set(sid, { at: now, data });
    writeDiskMarket(sid, data);
  } else {
    // Si falló, reintentar como pronto en 1 minuto (sin machacar la API ni bloquear cada petición).
    marketMem.set(sid, { at: now - MARKET_MEM_TTL_MS + 60 * 1000, data });
  }
  return data;
}

function emptyModelCharacter(char) {
  const c = char || {};
  return { key: c.key || null, name: c.name || '', className: c.className || '', classId: c.classId || '' };
}

/** Construye el modelo completo de Panteón de OdyleLab para un personaje. */
function buildModel(char, market) {
  const c = char || {};
  const combatPower = Math.max(0, Number(c.combatPower) || 0);
  const scale = cpScale(combatPower);
  const ownedSet = new Set((Array.isArray(c.pantheonOwned) ? c.pantheonOwned : []).map(Number).filter(Number.isFinite));
  const prices = (market && market.prices) || {};

  // 1) Piezas del catálogo con CP y precio de mercado.
  const items = DATA.items.map((raw) => {
    const statsInfo = (raw.stats || []).map(([key, points]) => {
      const meta = STAT_BY_KEY.get(key) || { key, label: key, god: '', weight: 0 };
      const pts = Number(points) || 0;
      return { key, label: meta.label, god: meta.god, points: pts, weight: meta.weight, cp: Math.round(pts * meta.weight * scale) };
    });
    const cpExact = Math.round(cpExactOf(raw, scale) * 1e6) / 1e6;
    const cp = Math.round(cpExact);
    const q = raw.marketId != null ? prices[String(raw.marketId)] : null;
    const price = q && Number(q.price) > 0 ? Math.round(Number(q.price)) : null;
    const catalogId = raw.catalogId != null ? Number(raw.catalogId) : null;
    const owned = (catalogId != null && ownedSet.has(catalogId)) || (raw.marketId != null && ownedSet.has(Number(raw.marketId)));
    return {
      id: raw.id, name: raw.name, nameEs: raw.nameEs, shortName: raw.shortName, type: raw.type, typeLabel: raw.typeLabel,
      points: raw.points, statsInfo, statsText: statsInfo.map((s) => `${s.label} +${s.points}`).join(' · '),
      source: raw.source, shopPrice: raw.shopPrice != null ? Number(raw.shopPrice) : null,
      marketId: raw.marketId != null ? Number(raw.marketId) : null, catalogId,
      cp, cpExact, price,
      quote: q ? { listed: !!q.listed, count: q.count || 0, at: q.at || null, age: q.age == null ? null : q.age } : null,
      kinahPerCp: price != null && cpExact > 0 ? Math.round(price / cpExact) : null,
      cpPerMillion: price != null && price > 0 ? Math.round(cpExact / (price / 1e6)) : null,
      owned, placed: false, slot: null, ideal: false, idealRank: null,
      swapGain: 0, swapKind: 'none', swapFrom: null, swapFromName: null,
      swapKinahPerCp: null, swapCpPerMillion: null,
    };
  });
  const byId = new Map(items.map((x) => [x.id, x]));

  // 2) Disposición actual (Questlog / tablas del juego: [{ slot, deco }]).
  const pieces = [];
  const unknown = [];
  for (const p of (Array.isArray(c.pantheon) ? c.pantheon : [])) {
    const slot = Number(p && p.slot);
    const deco = Number(p && p.deco);
    const id = ITEM_BY_DECO.get(deco);
    const it = id ? byId.get(id) : null;
    if (!it) { unknown.push({ slot, deco }); continue; }
    if (!it.placed) { it.placed = true; it.slot = slot; }
    pieces.push({ slot, deco, id: it.id, type: it.type, name: it.shortName, cp: it.cp });
  }
  const currentByType = { colossus: { count: 0, cp: 0 }, statue: { count: 0, cp: 0 }, artwork: { count: 0, cp: 0 } };
  let currentExact = 0;
  for (const p of pieces) {
    const it = byId.get(p.id);
    currentExact += it.cpExact;
    currentByType[it.type].count++;
    currentByType[it.type].cp += it.cpExact;
  }
  for (const type of TYPES) currentByType[type].cp = Math.round(currentByType[type].cp);

  // 3) Ideal: mejor 1 coloso + 4 estatuas + 12 cuadros por CP (empates: orden del catálogo de OdyleLab).
  const ideal = { colossus: [], statue: [], artwork: [], count: 0, totalCp: 0 };
  let idealExact = 0;
  for (const type of TYPES) {
    const top = items.filter((x) => x.type === type).sort((a, b) => b.cpExact - a.cpExact).slice(0, DATA.capacity[type]);
    top.forEach((it, i) => {
      it.ideal = true; it.idealRank = i + 1;
      ideal[type].push(it.id); ideal.count++;
      idealExact += it.cpExact;
    });
  }
  ideal.totalCp = Math.round(idealExact);

  // 4) Ganancia de meter cada pieza (hueco libre o sustituyendo la peor pieza colocada de su tipo) y precio/CP.
  for (const type of TYPES) {
    const cap = DATA.capacity[type];
    const placed = pieces.map((p) => byId.get(p.id)).filter((x) => x.type === type).sort((a, b) => a.cpExact - b.cpExact);
    const worst = placed[0] || null;
    const hasEmpty = placed.length < cap;
    for (const it of items) {
      if (it.type !== type) continue;
      if (it.placed) { it.swapGain = 0; it.swapKind = 'placed'; it.swapFrom = null; it.swapFromName = null; continue; }
      let gainExact = 0;
      let kind = 'none';
      let from = null;
      if (hasEmpty) { gainExact = it.cpExact; kind = 'empty'; }
      else if (worst) { gainExact = it.cpExact - worst.cpExact; kind = 'replace'; from = worst; }
      it.swapGain = Math.round(gainExact) || 0;
      it.swapKind = kind;
      it.swapFrom = from ? from.id : null;
      it.swapFromName = from ? from.shortName : null;
      if (it.price != null && it.price > 0 && gainExact > 0.5) {
        it.swapKinahPerCp = Math.round(it.price / gainExact);
        it.swapCpPerMillion = Math.round(gainExact / (it.price / 1e6));
      }
    }
  }

  // 5) Cambios ideales: qué piezas del ideal faltan y contra qué pieza colocada se cambiarían.
  const idealIdsAll = [...ideal.colossus, ...ideal.statue, ...ideal.artwork];
  const missingIdeal = idealIdsAll.filter((id) => !byId.get(id).placed);
  const bestSwaps = [];
  for (const type of TYPES) {
    const cap = DATA.capacity[type];
    const missing = ideal[type].map((id) => byId.get(id)).filter((x) => x && !x.placed).sort((a, b) => b.cpExact - a.cpExact);
    const placed = pieces.map((p) => byId.get(p.id)).filter((x) => x.type === type).sort((a, b) => a.cpExact - b.cpExact);
    let empty = Math.max(0, cap - placed.length);
    let wi = 0;
    for (const it of missing) {
      if (empty > 0) {
        bestSwaps.push({ type, typeLabel: it.typeLabel, inId: it.id, inName: it.shortName, outId: null, outName: null, gain: Math.round(it.cpExact), kind: 'empty' });
        empty--;
      } else if (wi < placed.length) {
        const out = placed[wi++];
        const gain = Math.round(it.cpExact - out.cpExact);
        if (gain > 0) bestSwaps.push({ type, typeLabel: it.typeLabel, inId: it.id, inName: it.shortName, outId: out.id, outName: out.shortName, gain, kind: 'replace' });
      }
    }
  }
  bestSwaps.sort((a, b) => b.gain - a.gain);

  // 6) Efectos divinos de lo colocado (puntos y CP estimado).
  const deityMap = new Map(DATA.statMeta.map((s) => [s.key, { key: s.key, label: s.label, god: s.god, weight: s.weight, points: 0 }]));
  for (const p of pieces) {
    const it = byId.get(p.id);
    for (const s of it.statsInfo) {
      const d = deityMap.get(s.key);
      if (d) d.points += s.points;
    }
  }
  const deities = [...deityMap.values()].map((d) => ({ ...d, cp: Math.round(d.points * d.weight * scale) }));

  const mkt = market && market.ok
    ? {
      ok: true, source: market.source || 'odylelab', sid: Number(market.sid) || Number(c.serverId) || 0,
      capturedAt: market.capturedAt || null, stale: !!market.stale, error: market.error || null,
      pricedCount: Number(market.pricedCount) || Object.keys(prices).length,
    }
    : {
      ok: false, source: (market && market.source) || 'none', sid: Number(c.serverId) || 0, capturedAt: null,
      stale: true, error: (market && market.error) || 'Precios no disponibles', pricedCount: 0,
    };

  return {
    source: DATA.source, sourceUrl: DATA.sourceUrl, guideUrl: DATA.guideUrl, extractedAt: DATA.extractedAt,
    capacity: DATA.capacity, weights: DATA.statMeta,
    character: { ...emptyModelCharacter(c), combatPower: Math.round(combatPower), scale },
    market: mkt,
    items, ideal,
    current: { pieces, unknown, count: pieces.length, totalCp: Math.round(currentExact), capacity: 17, byType: currentByType },
    currentTotalCp: Math.round(currentExact) || 0, idealTotalCp: Math.round(idealExact) || 0,
    gain: Math.round(idealExact - currentExact) || 0,
    missingIdeal, idealPlacedCount: idealIdsAll.length - missingIdeal.length,
    deities, bestSwaps,
  };
}

module.exports = {
  DATA, TYPES, cpScale, cpForItem, cpExactOf, normalizeMarketResponse, marketFromListings, getMarket, buildModel,
  ITEM_BY_ID, ITEM_BY_DECO, clearMarketCache,
};
