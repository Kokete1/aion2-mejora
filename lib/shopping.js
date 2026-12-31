'use strict';
/**
 * «Cosas a comprar»: qué merece la pena comprar en el mercado (precios reales de tu servidor,
 * Questlog) para subir CP.
 *  - Compras directas que dan CP: alas a la venta (según su efecto equipado + colección) y
 *    cuadros de Panteón con precio (CP de sus stats divinos con tu contexto).
 *  - Lista de la compra de mejoras: materiales comerciables (con su precio y cantidad a comprar
 *    descontando tu inventario cuando se conoce) para el próximo paso de cada pieza, por pieza
 *    y agregados.
 */
const catalogs = require('./catalogs');

const PLAYNC_ICON_BASE = 'https://assets.playnccdn.com/static-aion2-gamedata/resources/';
const iconUrl = (ic) => (ic ? PLAYNC_ICON_BASE + ic : null);

function buildShopping(char, opts = {}) {
  const priceMap = opts.priceMap || new Map();
  const next = Array.isArray(opts.next) ? opts.next : [];
  const systems = opts.systems || null;
  const market = opts.market || {};
  const eqCat = catalogs.equipment();
  const itemIcon = (id) => iconUrl(eqCat[String(id)] && eqCat[String(id)].ic);
  const sysList = (systems && systems.systems) || [];

  // ---------- alas ----------
  const alas = sysList.find(s => s.id === 'alas');
  const wm = (alas && alas.meta) || null;
  let wings = { available: false, currentName: null, catalogCount: 0, ownedCount: 0, obtainableCount: 0, listedCount: 0, listed: [], top: [] };
  if (wm && Array.isArray(wm.catalogWings)) {
    const rows = wm.catalogWings.map(w => {
      const p = priceMap.get(Number(w.id));
      const price = p ? Number(p.price) : null;
      const listed = price != null && price > 0 && !w.owned && w.gainIfBought > 0;
      return {
        id: Number(w.id), name: w.name, icon: w.icon, grade: w.grade, gradeEs: w.gradeEs,
        owned: !!w.owned, obtainable: !!w.obtainable, obtainableDungeons: w.obtainableDungeons || [],
        cp: w.mainCp, fullCp0: w.fullCp0, gainIfBought: w.gainIfBought,
        listed, price: listed ? price : null, listings: p ? p.listings ?? null : null, change24h: p ? p.change24h ?? null : null,
        kinahPerCP: listed && w.gainIfBought > 0 ? Math.round(price / w.gainIfBought) : null,
      };
    });
    const uniqByName = (list) => { const seen = new Set(); return list.filter(x => { const k = String(x.name || '').toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); };
    const listedRows = uniqByName(rows.filter(r => r.listed).sort((a, b) => a.kinahPerCP - b.kinahPerCP || b.gainIfBought - a.gainIfBought));
    // Solo alas que se pueden conseguir en Global (mazmorras del catálogo / guía) y que el personaje aún no tiene.
    const topRows = uniqByName(rows.filter(r => !r.owned && r.gainIfBought > 0 && r.obtainable).sort((a, b) => b.gainIfBought - a.gainIfBought || b.cp - a.cp)).slice(0, 6);
    wings = {
      available: true, currentName: wm.equippedName || null, catalogCount: rows.length, ownedCount: wm.ownedCount || 0,
      obtainableCount: rows.filter(r => r.obtainable && !r.owned).length,
      listedCount: listedRows.length, listed: listedRows.slice(0, 12), top: topRows,
    };
  }

  // ---------- panteón (cuadros con precio en tu servidor) ----------
  const pan = sysList.find(s => s.id === 'panteon');
  const pm = (pan && pan.meta) || null;
  const pantheonRows = ((pm && pm.recommendable) || []).filter(x => x && x.cp > 0 && x.price > 0).map(x => ({
    id: Number(x.id), name: x.shortName || x.name, fullName: x.name, icon: itemIcon(x.id), gradeEs: x.gradeEs, typeLabel: x.typeLabel || 'Cuadro',
    cp: x.cp, price: x.price, kinahPerCP: x.kinahPerCP, tag: x.valueTag || null, statsText: x.statsText || '',
  }));
  const ownedRows = ((pm && pm.pricedOwned) || []).filter(x => x && x.price > 0).map(x => ({
    id: Number(x.id), name: x.shortName || x.name, fullName: x.name, icon: itemIcon(x.id), gradeEs: x.gradeEs, typeLabel: x.typeLabel || 'Cuadro',
    cp: x.cp, price: x.price, kinahPerCP: x.kinahPerCP, tag: x.valueTag || null, statsText: x.statsText || '',
  })).sort((a, b) => b.cp - a.cp || a.name.localeCompare(b.name, 'es'));
  const pantheon = { rows: pantheonRows.slice(0, 10), ownedRows: ownedRows.slice(0, 30), count: pantheonRows.length, ownedCount: ownedRows.length, medianKpc: pm ? pm.medianKpc || null : null };

  // ---------- mejoras: materiales a comprar ----------
  const upg = [];
  for (const o of next) {
    if (!o || !o.costSupported || (o.currency || 'kinah') !== 'kinah' || !(o.cpDelta > 0)) continue;
    const inv = !!o.inventoryKnown;
    const mats = (o.materials || []).map(m => {
      const need = m.need != null ? Math.max(0, Math.ceil(m.need - 1e-6)) : Math.max(0, Math.ceil((m.expected || 0) - 1e-6));
      const have = inv && m.have != null ? Math.max(0, Math.floor(m.have)) : null;
      const buy = have != null ? Math.max(0, need - have) : need;
      const price = m.marketPrice != null && m.marketPrice > 0 ? Number(m.marketPrice) : null;
      const cost = price != null ? Math.round(buy * price) : null;
      const p = priceMap.get(Number(m.id));
      return {
        id: Number(m.id), name: m.name, icon: itemIcon(m.id), need, have, buy, price, cost,
        bound: price == null, marketValue: m.marketValue != null ? m.marketValue : null,
        listings: p ? p.listings ?? null : null,
      };
    });
    upg.push({
      id: o.id, slot: o.slot, slotLabel: o.slotLabel, itemName: o.itemName, icon: o.icon || itemIcon(o.itemId), grade: o.grade,
      kind: o.kind, fromLabel: o.fromLabel, toLabel: o.toLabel, cpDelta: o.cpDelta, kinah: o.kinah, totalCost: o.totalCost,
      kinahPerCP: o.kinahPerCP, inventoryKnown: inv, estimated: !!o.estimated, materials: mats,
      buyMats: mats.filter(m => !m.bound && m.buy > 0), boundMats: mats.filter(m => m.bound),
      buyCost: mats.reduce((n, m) => n + (m.cost || 0), 0),
    });
  }
  upg.sort((a, b) => (a.kinahPerCP ?? Infinity) - (b.kinahPerCP ?? Infinity) || b.cpDelta - a.cpDelta);
  // agregado por material para el próximo paso de todas las piezas
  const agg = new Map();
  for (const u of upg) {
    for (const m of u.materials) {
      let e = agg.get(m.id);
      if (!e) { e = { id: m.id, name: m.name, icon: m.icon, price: m.price, listings: m.listings, need: 0, have: u.inventoryKnown ? (m.have || 0) : null, buy: 0, cost: 0, bound: m.bound, upgrades: 0 }; agg.set(m.id, e); }
      e.need += m.need; e.upgrades++;
      if (m.price != null) { e.price = m.price; e.listings = m.listings; e.bound = false; }
    }
  }
  const matRows = [...agg.values()].map(e => {
    const buy = e.have != null ? Math.max(0, e.need - e.have) : e.need;
    return { ...e, buy, cost: e.price != null ? Math.round(buy * e.price) : null };
  }).filter(m => m.buy > 0).sort((a, b) => (b.cost || 0) - (a.cost || 0) || b.need - a.need);
  const upgrades = {
    rows: upg.slice(0, 6), count: upg.length,
    totalCp: upg.reduce((n, u) => n + (u.cpDelta || 0), 0),
    totalCost: upg.reduce((n, u) => n + (u.totalCost || 0), 0),
    inventoryKnown: upg.length ? upg.every(u => u.inventoryKnown) : false,
    materials: {
      rows: matRows.slice(0, 14), count: matRows.length,
      buyCost: matRows.reduce((n, m) => n + (m.cost || 0), 0),
      pricedCount: matRows.filter(m => !m.bound).length, boundCount: matRows.filter(m => m.bound).length,
      totalNeed: matRows.reduce((n, m) => n + m.need, 0),
    },
  };

  // ---------- compras directas que dan CP (alas en venta + cuadros de Panteón) ----------
  const purchases = [];
  for (const w of wings.listed) purchases.push({
    kind: 'wing', id: w.id, name: w.name, icon: w.icon, grade: w.grade, gradeEs: w.gradeEs,
    cp: w.gainIfBought, price: w.price, kinahPerCP: w.kinahPerCP, tag: null,
    sub: `Ala · ${w.listed ? (w.listings != null ? w.listings + ' anuncios' : 'en venta') : 'sin anuncios'}`, statsText: '',
  });
  for (const p of pantheonRows) purchases.push({
    kind: 'pantheon', id: p.id, name: p.name, icon: p.icon, gradeEs: p.gradeEs, cp: p.cp, price: p.price,
    kinahPerCP: p.kinahPerCP, tag: p.tag, sub: `${p.typeLabel} · ${p.statsText}`, statsText: p.statsText, typeLabel: p.typeLabel,
  });
  purchases.sort((a, b) => (a.kinahPerCP ?? Infinity) - (b.kinahPerCP ?? Infinity) || b.cp - a.cp);

  return {
    generatedAt: Date.now(),
    serverId: market.serverId != null ? market.serverId : (char.serverId != null ? char.serverId : null),
    serverName: char.serverName || null,
    priceSource: market.priceSource || 'none',
    marketUpdatedAt: market.updatedAt || null,
    totalListings: market.totalListings != null ? market.totalListings : null,
    priceCount: priceMap.size,
    purchases: purchases.slice(0, 10),
    wings, pantheon, upgrades,
  };
}

module.exports = { buildShopping };
