'use strict';
const { fetchJson, cacheGet, cacheSet } = require('./util');

const TRPC = 'https://questlog.gg/aion-2/api/trpc/';
const PRICE_ITEMS = {
  610610013: 'Odyle',
  610610014: 'Odyle de alta pureza',
  610610015: 'Odyle puro',
  610610016: 'Odyle radiante',
};

function effectivePrice(x) {
  if (!x) return null;
  if (x.median7d != null && x.median7d !== 0) return Math.min(x.minPrice, x.median7d * 2);
  return x.minPrice;
}

async function getListings(serverId = 1304, { force = false } = {}) {
  const cacheName = `listings-${serverId}`;
  if (!force) {
    const hit = cacheGet(cacheName);
    if (hit && hit.all) return hit;
  }
  const url = TRPC + 'auctionHouse.getListings?input=' + encodeURIComponent(JSON.stringify({ serverId }));
  const res = await fetchJson(url, {}, 20000);
  const arr = res.json?.result?.data;
  if (!Array.isArray(arr)) throw new Error('Respuesta inesperada de getListings (' + res.status + ')');
  const items = {};
  const all = {};
  let updatedAt = null;
  for (const x of arr) {
    if (x.updatedAt && (!updatedAt || x.updatedAt > updatedAt)) updatedAt = x.updatedAt;
    const price = effectivePrice(x);
    all[x.itemId] = {
      itemId: x.itemId, minPrice: x.minPrice, median7d: x.median7d ?? null, price,
      listings: x.listings ?? null, change24h: x.change24h ?? null, change7d: x.change7d ?? null, updatedAt: x.updatedAt ?? null,
    };
    if (PRICE_ITEMS[x.itemId]) {
      items[x.itemId] = {
        itemId: x.itemId,
        name: PRICE_ITEMS[x.itemId],
        minPrice: x.minPrice,
        median7d: x.median7d ?? null,
        price,
        listings: x.listings ?? null,
        change24h: x.change24h ?? null,
        change7d: x.change7d ?? null,
        spark: Array.isArray(x.spark) ? x.spark.slice(-14) : [],
        updatedAt: x.updatedAt ?? null,
      };
    }
  }
  const data = { serverId, updatedAt, totalListings: arr.length, items, all };
  cacheSet(cacheName, data, 1000 * 60 * 60); // 1 hora
  return data;
}

async function getExchangeRates(serverId = 1304, { force = false } = {}) {
  const cacheName = 'exchange-rates';
  let data = force ? null : cacheGet(cacheName);
  if (!data) {
    const res = await fetchJson(TRPC + 'auctionHouse.getExchangeRates', {}, 20000);
    const all = res.json?.result?.data;
    if (!Array.isArray(all)) throw new Error('Respuesta inesperada de getExchangeRates (' + res.status + ')');
    data = all;
    cacheSet(cacheName, data, 1000 * 60 * 60);
  }
  const row = data.find(x => Number(x.serverId) === Number(serverId));
  if (!row) return null;
  return {
    serverId: row.serverId,
    kinahPerQuna: row.kinahPerQuna,
    chests: row.chests || [],
    trend: row.trend || [],
  };
}

module.exports = { PRICE_ITEMS, effectivePrice, getListings, getExchangeRates };
