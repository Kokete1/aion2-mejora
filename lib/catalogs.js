'use strict';
/** Carga los catálogos compactos de data/catalogs/*.json.gz (generados por scripts/update-catalogs.js). */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { DATA_DIR } = require('./util');

const DIR = path.join(DATA_DIR, 'catalogs');
const cache = new Map();

function load(name) {
  if (cache.has(name)) return cache.get(name);
  const f = path.join(DIR, name + '.json.gz');
  let data = null;
  try {
    if (fs.existsSync(f)) data = JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));
  } catch (e) { console.warn('[catalogs]', name, e.message); }
  cache.set(name, data);
  return data;
}

function meta() { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'meta.json'), 'utf8')); } catch { return null; } }
function equipment() { return load('equipment') || {}; }
function equipmentItem(id) { return equipment()[String(id)] || null; }
function genus() { return load('genus') || []; }
function titles() { return load('titles') || []; }
function wings() { return load('wings') || []; }
function pets() { return load('pets') || []; }
function monoliths() { return load('monoliths') || []; }
function daevanion() { return load('daevanion') || { boards: [], nodes: [] }; }
function itemSets() { return load('itemSets') || []; }
function skills() { return load('skills') || []; }
function skinsSummary() { return load('skinsSummary') || { total: 0, categories: {} }; }
function gameStats() { return load('gameStats') || {}; }
function dungeonsDb() { return load('dungeonsDb') || {}; }
function sources() { return load('sources') || {}; }
function clearCache() { cache.clear(); }

module.exports = { DIR, meta, equipment, equipmentItem, genus, titles, wings, pets, monoliths, daevanion, itemSets, skills, skinsSummary, gameStats, dungeonsDb, sources, clearCache };
